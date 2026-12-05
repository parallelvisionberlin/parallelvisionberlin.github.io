import assert from "node:assert/strict";
import test from "node:test";
import Stripe from "stripe";
import { DailyDeadline } from "../src/daily-deadline.js";
import { verifyAndProcessStripeWebhook } from "../src/stripe.js";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { dailyCheckout, dailyPortal, dailyState, processDailyEvent } from "../src/daily-signal.js";
import { reserveDailyCall, finalizeDailyCall, dailyCallAction } from "../src/daily-calls.js";
import { creditSignalCredits, getSignalCreditBalance } from "../src/credits.js";

const day = Date.parse("2026-12-01T00:00Z") / 1000;
function setup() {
  const sql = new DatabaseSync(":memory:");
  sql.exec("CREATE TABLE users(id TEXT PRIMARY KEY); INSERT INTO users VALUES('alice'),('bob')");
  for (const migration of ["0003_signal_credits", "20261202_daily_signal"])
    sql.exec(readFileSync(new URL("../migrations/" + migration + ".sql", import.meta.url), "utf8"));
  const db = {
    prepare(query) {
      const stmt = sql.prepare(query);
      let args = [];
      return {
        bind(...values) {
          args = values;
          return this;
        },
        first() {
          return stmt.get(...args);
        },
        run() {
          return { meta: { changes: stmt.run(...args).changes } };
        },
      };
    },
    batch(stmts) {
      sql.exec("BEGIN");
      try {
        const rows = stmts.map((stmt) => stmt.run());
        sql.exec("COMMIT");
        return rows;
      } catch (error) {
        sql.exec("ROLLBACK");
        throw error;
      }
    },
  };
  const env = {
    NINA_MEMORY_DB: db,
    STRIPE_SECRET_KEY: "sk_test_mock",
    NINA_DAILY_SALES: "true",
    STRIPE_PRICE_DAILY_SIGNAL: "price_test",
    NINA_DAILY_PORTAL_CONFIG: "bpc_test",
  };
  return { env, sql };
}
function fixtures(sql) {
  sql.exec(
    "INSERT INTO nina_daily_checkouts(id,user_id,price_id,created_at) VALUES('attempt','alice','price_test',0)",
  );
  const sub = {
    id: "sub_a",
    customer: "cus_a",
    metadata: { nina_daily_checkout: "attempt" },
    status: "active",
    items: { data: [{ quantity: 1, price: { id: "price_test" } }] },
  };
  const invoice = {
    id: "in_1",
    customer: sub.customer,
    subscription: sub.id,
    amount_due: 7999,
    amount_paid: 7999,
    status: "paid",
    currency: "eur",
    billing_reason: "subscription_create",
    lines: {
      has_more: false,
      data: [{ price: "price_test", quantity: 1, period: { start: day, end: day + 31 * 86400 } }],
    },
  };
  const stripe = {
    subscriptions: { retrieve: async () => sub },
    invoices: { retrieve: async () => invoice },
  };
  return { sub, invoice, stripe };
}
const event = (type, object) => ({ type, data: { object } });
const queryCall = (sql, id) => sql.prepare("SELECT * FROM nina_daily_calls WHERE id=?").get(id);
function provider(call, start, credits) {
  return async () =>
    Response.json({
      data: [
        {
          clientLabel: "nina-daily-" + call.id,
          startTime: new Date(start * 1000).toISOString(),
          endTime: new Date((start + credits * 6) * 1000).toISOString(),
          sessionLengthMs: credits * 6000,
        },
      ],
    });
}

test("only verified paid invoices grant time; renewal, replay and stale events preserve paid periods", async () => {
  const { env, sql } = setup(),
    { sub, invoice, stripe } = fixtures(sql);
  await processDailyEvent(env, event("customer.subscription.created", sub), stripe);
  assert.equal((await dailyState(env, "alice", day)).remaining, 0);
  await processDailyEvent(env, event("invoice.paid", invoice), stripe);
  await processDailyEvent(env, event("invoice.paid", invoice), stripe);
  assert.equal(sql.prepare("SELECT COUNT(*) n FROM nina_daily_periods").get().n, 1);
  sub.cancel_at_period_end = true;
  await processDailyEvent(env, event("customer.subscription.updated", sub), stripe);
  assert.equal((await dailyState(env, "alice", day + 1)).status, "canceling");
  sub.status = "past_due";
  sub.cancel_at_period_end = false;
  await processDailyEvent(env, event("invoice.payment_failed", invoice), stripe);
  assert.equal((await dailyState(env, "alice", day + 31 * 86400)).remaining, 0);
  assert.equal((await dailyState(env, "alice", day + 30 * 86400)).remaining, 100);
  sub.status = "active";
  invoice.id = "in_2";
  invoice.billing_reason = "subscription_cycle";
  invoice.lines.data[0].period = { start: day + 31 * 86400, end: day + 62 * 86400 };
  await processDailyEvent(env, event("invoice.paid", invoice), stripe);
  assert.equal((await dailyState(env, "alice", day + 32 * 86400)).remaining, 100);
  sub.status = "canceled";
  await processDailyEvent(env, event("customer.subscription.deleted", sub), stripe);
  await processDailyEvent(env, event("customer.subscription.updated", { ...sub, status: "active" }), stripe);
  assert.equal(sql.prepare("SELECT closed FROM nina_daily_checkouts").get().closed, 1);
  assert.equal((await dailyState(env, "alice", day + 62 * 86400)).remaining, 0);
  assert.equal((await dailyState(env, "bob", day)).remaining, 0);
  invoice.amount_paid = 1;
  await assert.rejects(() => processDailyEvent(env, event("invoice.paid", invoice), stripe), /Invalid paid/);
});

test("checkout retries share an idempotency key and portal binds the customer on the server", async () => {
  const { env, sql } = setup(),
    keys = new Set();
  const session = { id: "cs_test", status: "open", url: "https://checkout.stripe.com/test" };
  const stripe = {
    prices: {
      retrieve: async (id) => ({
        id,
        active: true,
        type: "recurring",
        currency: "eur",
        unit_amount: 7999,
        recurring: { interval: "month", interval_count: 1 },
      }),
    },
    checkout: {
      sessions: {
        create: async (request, options) => {
          keys.add(options.idempotencyKey);
          assert.deepEqual(request.line_items, [{ price: "price_test", quantity: 1 }]);
          return session;
        },
        retrieve: async () => session,
      },
    },
    billingPortal: {
      sessions: {
        create: async (params) => {
          assert.equal(params.customer, "cus_owned");
          return { url: "https://billing.stripe.com/test" };
        },
      },
    },
  };
  await Promise.all([1, 2].map(() => dailyCheckout(env, { id: "alice" }, stripe)));
  assert.equal(keys.size, 1);
  assert.equal(sql.prepare("SELECT COUNT(*) n FROM nina_daily_checkouts").get().n, 1);
  sql.exec("UPDATE nina_daily_checkouts SET subscription_id='sub_owned',customer_id='cus_owned'");
  await assert.rejects(() => dailyCheckout(env, { id: "alice" }, stripe), /existing subscription/);
  await assert.rejects(() => dailyPortal(env, { id: "bob" }, stripe), /No manageable/);
  assert.ok((await dailyPortal(env, { id: "alice" }, stripe)).url);
  await assert.rejects(
    () => dailyCheckout({ ...env, NINA_DAILY_SALES: "false" }, { id: "bob" }, stripe),
    /unavailable/,
  );
});

test("simultaneous calls share one daily allowance, UTC resets, and only verified usage consumes the wallet", async () => {
  const { env, sql } = setup(),
    { invoice, stripe } = fixtures(sql);
  await processDailyEvent(env, event("invoice.paid", invoice), stripe);
  await creditSignalCredits(env, "alice", 40, { source: "stripe_checkout", referenceId: "test" });
  const start = day + 3600;
  const attempts = await Promise.allSettled([1, 2].map(() => reserveDailyCall(env, "alice", start)));
  assert.equal(attempts.filter((a) => a.status === "fulfilled").length, 1);
  const first = attempts.find((a) => a.status === "fulfilled").value;
  assert.equal(first.dailyToken.maxSessions, 1);
  assert.equal(first.maxSessionLengthSeconds, 600);
  const call = queryCall(sql, first.sessionId);
  assert.equal(await dailyCallAction(env, "bob", call.id, "activate", start), null);
  await finalizeDailyCall(env, call, start + 480, provider(call, start, 80));
  assert.equal((await dailyState(env, "alice", start + 481)).remaining, 20);
  const second = await reserveDailyCall(env, "alice", start + 482);
  const mixed = queryCall(sql, second.sessionId);
  assert.deepEqual([mixed.daily, mixed.wallet], [20, 40]);
  const confirm = () => finalizeDailyCall(env, mixed, start + 700, provider(mixed, start + 482, 30));
  await Promise.all([confirm(), confirm()]);
  assert.equal((await dailyState(env, "alice", start + 701)).remaining, 0);
  assert.equal((await getSignalCreditBalance(env, "alice")).balance, 30);
  const third = await reserveDailyCall(env, "alice", start + 702);
  assert.equal(queryCall(sql, third.sessionId).daily, 0);
  const last = queryCall(sql, third.sessionId);
  await finalizeDailyCall(env, last, start + 890, provider(last, start + 702, 30));
  await assert.rejects(() => reserveDailyCall(env, "alice", start + 891), /No live time/);
  assert.equal((await dailyState(env, "alice", day + 86400)).remaining, 100);
});

test("a call straddling midnight posts real usage to both UTC dates", async () => {
  const { env, sql } = setup(),
    { invoice, stripe } = fixtures(sql);
  await processDailyEvent(env, event("invoice.paid", invoice), stripe);
  const start = day + 86400 - 30;
  const issued = await reserveDailyCall(env, "alice", start);
  const call = queryCall(sql, issued.sessionId);
  await finalizeDailyCall(env, call, start + 90, provider(call, start, 15));
  assert.equal((await dailyState(env, "alice", start + 90)).remaining, 90);
  assert.equal(sql.prepare("SELECT credits FROM nina_daily_usage WHERE day='2026-12-01'").get().credits, 5);
});

const expiry = day + 31 * 86400;
function engineFixture(t, env, start) {
  const values = new Map();
  const storage = {
    get: (key) => values.get(key),
    put: (key, value) => values.set(key, value),
    delete: (key) => values.delete(key),
    transaction: (fn) => fn(storage),
    setAlarm: (deadline) => values.set("alarm", deadline),
  };
  const gate = new DailyDeadline({ storage, blockConcurrencyWhile: (fn) => fn() }, env);
  const clock = { now: start * 1000 };
  t.mock.method(Date, "now", () => clock.now);
  const requests = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    requests.push({ url, options });
    return Response.json({ sessionId: "engine-owned" });
  });
  return { gate, clock, requests, values };
}
async function prepareGate(gate, reservation) {
  const result = await gate.fetch(
    new Request("https://internal/prepare", {
      method: "POST",
      body: JSON.stringify({ ...reservation.deadline, personaConfig: { name: "Nina" } }),
    }),
  );
  return (await result.json()).sessionToken;
}
function redeem(gate, ticket) {
  return gate.fetch(
    new Request("https://internal/start", { method: "POST", headers: { Authorization: "Bearer " + ticket } }),
  );
}

for (const lead of [121, 119, 30, 6]) {
  for (const purchased of [0, 10]) {
    test(`engine admission ${lead}s before expiry, ${purchased} purchased credits`, async (t) => {
      const { env, sql } = setup();
      const { invoice, stripe } = fixtures(sql);
      await processDailyEvent(env, event("invoice.paid", invoice), stripe);
      if (purchased)
        await creditSignalCredits(env, "alice", purchased, {
          source: "stripe_checkout",
          referenceId: "wallet",
        });
      const start = expiry - lead;
      const engine = engineFixture(t, env, start);
      const reservation = await reserveDailyCall(env, "alice", start);
      const token = await prepareGate(engine.gate, reservation);
      assert.equal((await redeem(engine.gate, "another-ticket")).status, 401);
      assert.equal((await redeem(engine.gate, token)).status, 200);
      assert.equal((await redeem(engine.gate, token)).status, 401);
      const permitted = lead + purchased * 6;
      const startBody = JSON.parse(engine.requests[0].options.body);
      assert.equal(startBody.personaConfig.maxSessionLengthSeconds, permitted);
      assert.equal(startBody.clientLabel, "nina-daily-" + reservation.sessionId);
      assert.equal(engine.values.get("alarm"), (start + permitted) * 1000);
      await dailyCallAction(env, "alice", reservation.sessionId, "activate", start);
      engine.clock.now = expiry * 1000;
      assert.equal(
        (await dailyCallAction(env, "alice", reservation.sessionId, "tick", expiry)).remainingSeconds,
        purchased * 6,
      );
      await engine.gate.alarm();
      assert.equal(engine.requests.length, purchased ? 1 : 2);
      engine.clock.now = (start + permitted) * 1000;
      await engine.gate.alarm();
      assert.ok(engine.requests[1].url.endsWith("/sessions/engine-owned/stop"));
      const call = queryCall(sql, reservation.sessionId);
      await finalizeDailyCall(env, call, start + permitted, provider(call, start, permitted / 6));
      assert.equal(queryCall(sql, call.id).wallet_used, purchased);
      assert.equal(sql.prepare("SELECT SUM(credits) n FROM nina_daily_usage").get().n, Math.ceil(lead / 6));
      assert.equal((await getSignalCreditBalance(env, "alice")).balance, 0);
      assert.equal(await reserveDailyCall(env, "alice", expiry + 61), null);
    });
  }
}
test("an unclaimed ticket returns the wallet hold; a late redemption cannot open an unfunded call", async (t) => {
  const { env, sql } = setup(),
    { invoice, stripe } = fixtures(sql);
  await processDailyEvent(env, event("invoice.paid", invoice), stripe);
  const engine = engineFixture(t, env, expiry - 6);
  let r = await reserveDailyCall(env, "alice", expiry - 6);
  let ticket = await prepareGate(engine.gate, r);
  engine.clock.now = expiry * 1000;
  assert.equal((await redeem(engine.gate, ticket)).status, 409);
  assert.equal(queryCall(sql, r.sessionId).used, 0);
  await creditSignalCredits(env, "alice", 10, { source: "stripe_checkout", referenceId: "wallet" });
  r = await reserveDailyCall(env, "alice", expiry - 5);
  ticket = await prepareGate(engine.gate, r);
  engine.clock.now = (expiry + 115) * 1000;
  await engine.gate.alarm();
  assert.equal((await getSignalCreditBalance(env, "alice")).balance, 10);
  assert.equal((await redeem(engine.gate, ticket)).status, 401);
  assert.equal(engine.requests.length, 0);
});

test("signed webhook, failed renewal, paid recovery and replay settle against the right UTC dates", async (t) => {
  const { env, sql } = setup(),
    { invoice, stripe, sub } = fixtures(sql);
  Object.assign(env, { NINA_DAILY_SCHEMA: "true", STRIPE_WEBHOOK_SECRET: "whsec_local_fixture" });
  const sdk = new Stripe(env.STRIPE_SECRET_KEY);
  stripe.webhooks = sdk.webhooks;
  const deliver = async (type, object, tamper = false) => {
    const payload = JSON.stringify({ id: "evt_" + object.id, type, livemode: false, data: { object } });
    const signature = sdk.webhooks.generateTestHeaderString({ payload, secret: env.STRIPE_WEBHOOK_SECRET });
    return verifyAndProcessStripeWebhook(env, tamper ? payload + " " : payload, signature, stripe);
  };
  await assert.rejects(deliver("invoice.paid", invoice, true), /signature/);
  await deliver("invoice.paid", invoice);
  const start = expiry - 6,
    engine = engineFixture(t, env, start);
  const r = await reserveDailyCall(env, "alice", start);
  const token = await prepareGate(engine.gate, r);
  invoice.id = "in_renew";
  invoice.billing_reason = "subscription_cycle";
  invoice.lines.data[0].period = { start: expiry, end: expiry + 31 * 86400 };
  sub.status = "past_due";
  await deliver("invoice.payment_failed", invoice);
  assert.equal((await dailyState(env, "alice", expiry)).remaining, 0);
  sub.status = "active";
  await deliver("invoice.paid", invoice);
  await deliver("invoice.paid", invoice);
  await deliver("invoice.payment_failed", invoice);
  assert.equal((await redeem(engine.gate, token)).status, 200);
  assert.equal(JSON.parse(engine.requests[0].options.body).personaConfig.maxSessionLengthSeconds, 600);
  const call = queryCall(sql, r.sessionId);
  await finalizeDailyCall(env, call, start + 36, provider(call, start, 6));
  assert.equal((await dailyState(env, "alice", expiry + 30)).remaining, 95);
  assert.equal(queryCall(sql, call.id).wallet_used, 0);
  assert.equal(sql.prepare("SELECT COUNT(*) n FROM nina_daily_periods").get().n, 2);
});

test("the deployment entrypoint exposes only workerd handlers and the deadline class", async () => {
  const worker = await import("../src/worker/index.js");
  assert.deepEqual(Object.keys(worker).sort(), ["DailyDeadline", "default"]);
  assert.equal(worker.DailyDeadline, DailyDeadline);
  assert.equal(typeof worker.default.fetch, "function");
  assert.equal(typeof worker.default.scheduled, "function");
});

test("a fractional final second is admitted and the alarm retains the exact expiry", async t => {
  const { env, sql } = setup();
  const { invoice, stripe } = fixtures(sql);
  await processDailyEvent(env, event("invoice.paid", invoice), stripe);
  const engine = engineFixture(t, env, expiry - 1);
  const reservation = await reserveDailyCall(env, "alice", expiry - 1);
  const token = await prepareGate(engine.gate, reservation);
  engine.clock.now = expiry * 1000 - 500;
  assert.equal((await redeem(engine.gate, token)).status, 200);
  assert.equal(JSON.parse(engine.requests[0].options.body).personaConfig.maxSessionLengthSeconds, 1);
  assert.equal(engine.values.get("alarm"), expiry * 1000);
});
