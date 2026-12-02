import assert from "node:assert/strict";
import test from "node:test";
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
