import { paidThrough } from "./daily-signal.js";

const API = "https://api.anam.ai/v1";
const error = (message, status) => Response.json({ error: message }, { status });

// Only the internal Worker binding can prepare a ticket. Anam credentials and
// the personalized persona stay on the server, outside the browser.
export class DailyDeadline {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.storage = ctx.storage;
    this.env = env;
  }

  async fetch(request) {
    if (new URL(request.url).pathname === "/prepare") {
      const job = await request.json();
      // The pinned SDK reads the token type before it contacts the engine.
      const ticket = "nina.eyJ0eXBlIjoiZXBoZW1lcmFsIn0." + crypto.randomUUID();
      const expires = (job.issued + 120) * 1000;
      await this.storage.transaction(async (tx) => {
        await tx.put("job", { ...job, ticket, expires });
        await tx.setAlarm(expires);
      });
      return Response.json({ sessionToken: ticket });
    }
    const job = await this.storage.transaction(async (tx) => {
      const current = await tx.get("job");
      if (!current || request.headers.get("Authorization") !== "Bearer " + current.ticket) return null;
      await tx.delete("job");
      return current;
    });
    if (!job) return error("Invalid or consumed ticket", 401);
    const cutoff = await paidThrough(this.env.NINA_MEMORY_DB, job.userId, job.issued);
    if (cutoff > job.paidUntil) {
      // A renewal arrived between admission and redemption. This user holds the
      // only open reservation. Only increase daily units, never the wallet hold.
      const result = await this.env.NINA_MEMORY_DB.prepare(
        `UPDATE nina_daily_calls SET daily=MIN(100-wallet,
          100-(SELECT COALESCE(SUM(credits),0) FROM nina_daily_usage WHERE user_id=? AND day=?))
          WHERE id=? AND user_id=? AND used IS NULL RETURNING daily`,
      )
        .bind(job.userId, job.day, job.sessionId, job.userId)
        .first();
      if (!result) return error("Reservation closed", 409);
      job.daily = result.daily;
    }
    const now = Date.now();
    const dailyMs = Math.min(job.daily * 6000, Math.max(0, cutoff * 1000 - now));
    const fundedMs = dailyMs + job.wallet * 6000;
    const seconds = Math.ceil(fundedMs / 1000);
    if (seconds < 1 || now >= job.expires) {
      await this.releaseUnused(job);
      return error("Start a new call", 409);
    }
    const deadline = now + fundedMs;
    const response = await fetch(API + "/engine/session", {
      method: "POST",
      headers: { Authorization: "Bearer " + this.env.ANAM_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({
        clientLabel: job.clientLabel,
        personaConfig: { ...job.personaConfig, maxSessionLengthSeconds: seconds },
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) {
      if (response.status >= 400 && response.status < 500) await this.releaseUnused(job);
      return error("Unable to start session", 502);
    }
    const session = await response.json();
    if (!session.sessionId) return error("Invalid engine response", 502);
    await this.storage.transaction(async (tx) => {
      await tx.put("engine", { id: session.sessionId, deadline });
      await tx.setAlarm(deadline);
    });
    if (Date.now() >= deadline) {
      await this.alarm();
      return error("Paid time has ended", 409);
    }
    return Response.json(session);
  }

  releaseUnused(job) {
    return this.env.NINA_MEMORY_DB.prepare(
      "UPDATE nina_daily_calls SET used=0,wallet_used=0 WHERE id=? AND user_id=? AND used IS NULL",
    )
      .bind(job.sessionId, job.userId)
      .run();
  }

  async alarm() {
    // Serialize cleanup with the ticket claim. An alarm queued during an
    // engine request can observe an empty store and safely return.
    await this.ctx.blockConcurrencyWhile(async () => {
      const job = await this.storage.get("job");
      if (job && Date.now() >= job.expires) {
        await this.releaseUnused(job);
        await this.storage.delete("job");
      }
      const engine = await this.storage.get("engine");
      if (!engine || Date.now() < engine.deadline) return;
      const response = await fetch(API + "/sessions/" + encodeURIComponent(engine.id) + "/stop", {
        method: "POST",
        headers: { Authorization: "Bearer " + this.env.ANAM_API_KEY },
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok) throw new Error("Retry provider stop");
      await this.storage.delete("engine");
    });
  }
}
