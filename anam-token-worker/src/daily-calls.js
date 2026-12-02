import { dailyState, paidThrough } from "./daily-signal.js";
import { getSignalCreditBalance, SignalCreditError } from "./credits.js";

const openCall = (db, userId) =>
  db.prepare("SELECT * FROM nina_daily_calls WHERE user_id=? AND used IS NULL").bind(userId).first();
const label = (id) => "nina-daily-" + id;
const seconds = () => Math.floor(Date.now() / 1000);
const busy = () => {
  throw new SignalCreditError("session_pending", "Your previous live session is still settling");
};

export async function finalizeDailyCall(env, call, now = seconds(), fetcher = fetch) {
  // Only the server-minted client label and provider-reported duration release the hold.
  const url = new URL("https://api.anam.ai/v1/sessions");
  url.searchParams.set("search", label(call.id));
  const response = await fetcher(url, {
    headers: { Authorization: "Bearer " + env.ANAM_API_KEY },
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) busy();
  const records = (await response.json()).data;
  if (!Array.isArray(records)) busy();
  const match = records.find((session) => session.clientLabel === label(call.id));
  if (match && (!match.endTime || !Number.isSafeInteger(match.sessionLengthMs) || match.sessionLengthMs < 0))
    return false;
  if (!match && now < call.issued + 900) return false;
  const used = match ? Math.min(call.daily + call.wallet, Math.ceil(match.sessionLengthMs / 6000)) : 0;
  const db = env.NINA_MEMORY_DB;
  const start = match ? Date.parse(match.startTime) : call.issued * 1000;
  if (!Number.isFinite(start)) busy();
  const midnight = Date.parse(call.day + "T00:00:00Z") + 86400000;
  // Attribute each six-second unit to the day in which it began. The single open
  // reservation excludes concurrent spending on either side of the boundary.
  const cutoff = (await paidThrough(db, call.user_id, call.issued)) * 1000;
  const end = start + (match?.sessionLengthMs || 0);
  const intersect = (a, b) => Math.max(0, Math.min(end, b) - Math.max(start, a));
  const budget = await db
    .prepare(
      "SELECT 100-COALESCE(SUM(credits),0) AS remaining FROM nina_daily_usage WHERE user_id=? AND day=? AND call_id<>?",
    )
    .bind(call.user_id, call.day, call.id)
    .first();
  const firstMs = Math.min(budget.remaining * 6000, intersect(-Infinity, Math.min(midnight, cutoff)));
  const nextMs = Math.min(600000, intersect(midnight, cutoff));
  const firstDaily = Math.ceil(firstMs / 6000);
  const nextDaily = Math.ceil(nextMs / 6000);
  const walletUsed = Math.min(call.wallet, Math.ceil(Math.max(0, end - start - firstMs - nextMs) / 6000));
  const nextDay = new Date(midnight).toISOString().slice(0, 10);
  const posting = (day, credits) =>
    db
      .prepare(
        `INSERT OR IGNORE INTO nina_daily_usage(call_id,user_id,day,credits)
    SELECT id,user_id,?,? FROM nina_daily_calls WHERE id=? AND user_id=? AND used IS NULL`,
      )
      .bind(day, credits, call.id, call.user_id);
  await db.batch([
    posting(call.day, firstDaily),
    posting(nextDay, nextDaily),
    db
      .prepare("UPDATE nina_daily_calls SET used=?, wallet_used=? WHERE id=? AND user_id=? AND used IS NULL")
      .bind(used, walletUsed, call.id, call.user_id),
  ]);
  return true;
}

export async function refreshDailyReservation(env, userId, now = seconds()) {
  const db = env.NINA_MEMORY_DB;
  const call = await openCall(db, userId);
  if (!call || (!call.client_ended && now - call.issued < 120)) return;
  // Coalesce repeated UI refreshes. Provider failures keep the reservation intact.
  const claim = await db
    .prepare("UPDATE nina_daily_calls SET last_checked=? WHERE id=? AND used IS NULL AND last_checked<?")
    .bind(now, call.id, now - 5)
    .run();
  if (claim.meta.changes) {
    try {
      await finalizeDailyCall(env, call, now);
    } catch {
      /* A later refresh or session start retries reconciliation. */
    }
  }
}

export async function reserveDailyCall(env, userId, now = seconds()) {
  const db = env.NINA_MEMORY_DB;
  const existing = await openCall(db, userId);
  if (existing && !(await finalizeDailyCall(env, existing, now))) busy();
  const state = await dailyState(env, userId, now);
  if (!state.paidUntil) return null;
  const wallet = await getSignalCreditBalance(env, userId);
  const paidUntil = state.paidUntil;
  const secondsLeft = paidUntil - now;
  if (secondsLeft <= 0) return null;
  const dailyLimit = Math.min(100, Math.ceil(secondsLeft / 6));
  const day = new Date(now * 1000).toISOString().slice(0, 10);
  const sessionId = crypto.randomUUID();
  const insert = await db
    .prepare(
      `WITH budget AS (
      SELECT MAX(0,100-COALESCE(SUM(credits),0)) AS available
      FROM nina_daily_usage WHERE user_id=? AND day=?
    ), amounts AS (
      SELECT MIN(?,available) AS daily, MIN(balance, 100-MIN(?,available)) AS wallet
      FROM budget, signal_credit_accounts WHERE user_id=?
    )
    INSERT OR IGNORE INTO nina_daily_calls(id,user_id,day,issued,daily,wallet)
    SELECT ?,?,?,?,daily,wallet FROM amounts WHERE daily+wallet>0`,
    )
    .bind(userId, day, dailyLimit, dailyLimit, userId, sessionId, userId, day, now)
    .run();
  if (!insert.meta.changes) {
    if (await openCall(db, userId)) busy();
    throw new SignalCreditError("insufficient_credits", "No live time remaining");
  }
  const call = await db.prepare("SELECT * FROM nina_daily_calls WHERE id=?").bind(sessionId).first();
  const duration = Math.min(call.daily * 6, secondsLeft) + call.wallet * 6;
  const deadline =
    secondsLeft <= 120 + 600 + 30
      ? {
          paidUntil,
          issued: now,
          day,
          userId,
          sessionId,
          daily: call.daily,
          wallet: call.wallet,
          clientLabel: label(sessionId),
        }
      : null;
  return {
    sessionId,
    bypass: false,
    balance: wallet.balance + state.remaining,
    remainingSeconds: duration,
    settlementSeconds: 30,
    deadline,
    dailyToken: { maxSessions: 1, expiresInSeconds: 120, clientLabel: label(sessionId) },
    maxSessionLengthSeconds: duration,
  };
}

export async function dailyCallAction(env, userId, sessionId, action, now = seconds()) {
  const db = env.NINA_MEMORY_DB;
  const call = await db
    .prepare("SELECT * FROM nina_daily_calls WHERE user_id=? AND id=?")
    .bind(userId, sessionId || "")
    .first();
  if (!call) return null;
  if (action === "activate" && call.activated === null)
    await db
      .prepare("UPDATE nina_daily_calls SET activated=? WHERE id=? AND activated IS NULL")
      .bind(now, sessionId)
      .run();
  if (action === "end" && call.used === null) {
    await db.prepare("UPDATE nina_daily_calls SET client_ended=1 WHERE id=?").bind(call.id).run();
    await refreshDailyReservation(env, userId, now);
  }
  const elapsed = Math.max(0, now - (call.activated ?? now));
  const cutoff = await paidThrough(db, userId, call.issued);
  const remainingSeconds = Math.max(
    0,
    Math.min((call.daily + call.wallet) * 6 - elapsed, cutoff + call.wallet * 6 - now),
  );
  const status =
    action === "end" || call.used !== null
      ? "ended"
      : remainingSeconds === 0
        ? "exhausted"
        : action === "ready"
          ? "ready"
          : "active";
  return { status, remainingSeconds, settlementSeconds: 30, trialActivationPending: false };
}
