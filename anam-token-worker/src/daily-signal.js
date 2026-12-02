// Payments and entitlement use internal Clerk-resolved user IDs throughout.
import { StripePurchaseError, stripeClient, verifySalePrice } from "./stripe.js";

export const DAILY_EUR_CENTS = 7999;
export const dailyPrice = (env) =>
  /^(sk|rk)_test_/.test(env.STRIPE_SECRET_KEY || "")
    ? env.STRIPE_PRICE_DAILY_SIGNAL
    : "price_1UiIdk5JckUXomBnPfebNAAB";
export const dailyAvailable = (env) =>
  env.NINA_DAILY_SALES === "true" && Boolean(dailyPrice(env) && env.NINA_DAILY_PORTAL_CONFIG);
const current = (db, user) =>
  db.prepare("SELECT * FROM nina_daily_checkouts WHERE user_id=? AND closed=0").bind(user).first();
const objectId = (value) => (typeof value === "string" ? value : value?.id);
const refuse = (message, status = 409) => {
  throw new StripePurchaseError("daily_signal_unavailable", message, status);
};
const nowSeconds = () => Math.floor(Date.now() / 1000);

export async function dailyCheckout(env, user, stripe = stripeClient(env)) {
  if (!dailyAvailable(env)) refuse("Daily Signal is unavailable", 503);
  const db = env.NINA_MEMORY_DB;
  const now = nowSeconds();
  if ((await dailyState(env, user.id, now)).paidUntil)
    refuse("Your paid subscription period is still active");
  await db
    .prepare("INSERT OR IGNORE INTO nina_daily_checkouts(id,user_id,price_id,created_at) VALUES(?,?,?,?)")
    .bind(crypto.randomUUID(), user.id, dailyPrice(env), now)
    .run();
  const row = await current(db, user.id);
  if (!row || row.subscription_id) refuse("Manage your existing subscription");
  const metadata = { nina_daily_checkout: row.id };
  let session;
  if (row.session_id) session = await stripe.checkout.sessions.retrieve(row.session_id);
  else {
    // Never recreate an ambiguous attempt after Stripe's idempotency retention window.
    if (now - row.created_at >= 86400) refuse("Checkout requires reconciliation");
    await verifySalePrice(stripe, row.price_id, DAILY_EUR_CENTS, true);
    session = await stripe.checkout.sessions.create(
      {
        mode: "subscription",
        line_items: [{ price: row.price_id, quantity: 1 }],
        client_reference_id: row.id,
        metadata,
        subscription_data: { metadata },
        success_url: "https://parallelvisionlabel.com/?ninaDaily=return",
        cancel_url: "https://parallelvisionlabel.com/?credits=1",
      },
      { idempotencyKey: "nina-daily-" + row.id },
    );
    await db
      .prepare(
        "UPDATE nina_daily_checkouts SET session_id=? WHERE id=? AND (session_id IS NULL OR session_id=?)",
      )
      .bind(session.id, row.id, session.id)
      .run();
  }
  if (session.status === "expired") {
    await db
      .prepare(
        "UPDATE nina_daily_checkouts SET closed=1,status='expired' WHERE id=? AND subscription_id IS NULL",
      )
      .bind(row.id)
      .run();
    refuse("Checkout expired. Please try again");
  }
  if (session.status !== "open" || !session.url) refuse("Subscription payment is being confirmed");
  return { sessionId: session.id, url: session.url };
}

export async function dailyPortal(env, user, stripe = stripeClient(env)) {
  const row = await current(env.NINA_MEMORY_DB, user.id);
  if (!row?.customer_id || !env.NINA_DAILY_PORTAL_CONFIG) refuse("No manageable subscription");
  const portal = await stripe.billingPortal.sessions.create({
    customer: row.customer_id,
    configuration: env.NINA_DAILY_PORTAL_CONFIG,
    return_url: "https://parallelvisionlabel.com/?credits=1",
  });
  return { url: portal.url };
}

export async function processDailyEvent(env, event, stripe) {
  const obj = event.data.object;
  if (
    event.type === "checkout.session.expired" &&
    obj.mode === "subscription" &&
    obj.metadata?.nina_daily_checkout
  ) {
    await env.NINA_MEMORY_DB.prepare(
      "UPDATE nina_daily_checkouts SET closed=1,status='expired' WHERE id=? AND subscription_id IS NULL AND (session_id IS NULL OR session_id=?)",
    )
      .bind(obj.metadata.nina_daily_checkout, obj.id)
      .run();
    return { handled: true };
  }
  const invoiceEvent = ["invoice.paid", "invoice.payment_failed"].includes(event.type);
  const subscriptionEvent = [
    "customer.subscription.created",
    "customer.subscription.updated",
    "customer.subscription.deleted",
  ].includes(event.type);
  if (!invoiceEvent && !subscriptionEvent) return null;
  const subId = invoiceEvent
    ? objectId(obj.parent?.subscription_details?.subscription || obj.subscription)
    : obj.id;
  if (!subId) return { ignored: true };
  const hint = invoiceEvent
    ? obj.parent?.subscription_details?.metadata || obj.subscription_details?.metadata
    : obj.metadata;
  const id =
    hint?.nina_daily_checkout ||
    (invoiceEvent ? (await stripe.subscriptions.retrieve(subId)).metadata?.nina_daily_checkout : null);
  if (!id) return { ignored: true };
  const db = env.NINA_MEMORY_DB;
  const row = await db.prepare("SELECT * FROM nina_daily_checkouts WHERE id=?").bind(id).first();
  const sub = await stripe.subscriptions.retrieve(subId);
  if (sub.metadata?.nina_daily_checkout !== id) refuse("Invalid subscription binding");
  if (!row || (row.subscription_id && row.subscription_id !== sub.id)) refuse("Unknown subscription");
  const customer = objectId(sub.customer);
  if (!customer || (row.customer_id && row.customer_id !== customer)) refuse("Invalid subscription customer");
  const items = sub.items?.data;
  if (items?.length !== 1 || items[0].quantity !== 1 || items[0].price.id !== row.price_id)
    refuse("Invalid subscription items");
  const terminal = ["incomplete_expired", "canceled"].includes(sub.status);
  const status = sub.cancel_at_period_end || sub.cancel_at ? "canceling" : sub.status;
  // Version check prevents a slow, stale fetch from overwriting a concurrent reconciliation.
  const updated = await db
    .prepare(
      `UPDATE nina_daily_checkouts SET subscription_id=?,customer_id=?,status=?,closed=MAX(closed,?),version=version+1
    WHERE id=? AND version=? AND (subscription_id IS NULL OR subscription_id=?)`,
    )
    .bind(sub.id, customer, terminal ? sub.status : status, Number(terminal), id, row.version, sub.id)
    .run();
  if (!updated.meta.changes) refuse("Retry subscription reconciliation", 503);
  if (event.type !== "invoice.paid") return { handled: true };
  const invoice = await stripe.invoices.retrieve(obj.id);
  const lines = invoice.lines?.data;
  const line = lines?.length === 1 && !invoice.lines.has_more ? lines[0] : null;
  const price = objectId(line?.pricing?.price_details?.price || line?.price);
  const start = line?.period?.start,
    end = line?.period?.end;
  if (
    invoice.status !== "paid" ||
    invoice.currency !== "eur" ||
    invoice.amount_paid !== DAILY_EUR_CENTS ||
    invoice.amount_due !== DAILY_EUR_CENTS ||
    objectId(invoice.customer) !== customer ||
    objectId(invoice.parent?.subscription_details?.subscription || invoice.subscription) !== sub.id ||
    !["subscription_create", "subscription_cycle"].includes(invoice.billing_reason) ||
    !line ||
    price !== row.price_id ||
    line.quantity !== 1 ||
    !Number.isSafeInteger(start) ||
    !Number.isSafeInteger(end) ||
    end <= start ||
    end - start > 31 * 86400 + 3600
  )
    refuse("Invalid paid Daily Signal invoice");
  await db
    .prepare(
      "INSERT INTO nina_daily_periods(invoice_id,checkout_id,starts,ends) VALUES(?,?,?,?) ON CONFLICT(invoice_id) DO NOTHING",
    )
    .bind(invoice.id, id, start, end)
    .run();
  return { handled: true };
}

// Walk adjoining paid invoices. A failed or missing renewal creates no interval.
export async function paidThrough(db, userId, at) {
  const row = await db
    .prepare(
      `WITH RECURSIVE periods AS (
    SELECT p.starts,p.ends FROM nina_daily_periods p JOIN nina_daily_checkouts c ON c.id=p.checkout_id
    WHERE c.user_id=?
  ), covered(ends) AS (
    SELECT ends FROM periods WHERE starts<=? AND ends>?
    UNION SELECT p.ends FROM periods p JOIN covered c ON p.starts<=c.ends AND p.ends>c.ends
  ) SELECT MAX(ends) AS cutoff FROM covered`,
    )
    .bind(userId, at, at)
    .first();
  return row?.cutoff || 0;
}

export async function dailyState(env, userId, now = nowSeconds()) {
  const day = new Date(now * 1000).toISOString().slice(0, 10);
  const db = env.NINA_MEMORY_DB;
  const row = await db
    .prepare(
      `SELECT c.status,c.customer_id,c.closed,
    (SELECT MAX(p.ends) FROM nina_daily_periods p WHERE p.checkout_id=c.id AND p.starts<=? AND p.ends>?) AS paid_until
    FROM nina_daily_checkouts c WHERE c.user_id=? ORDER BY paid_until DESC,c.closed,c.created_at DESC LIMIT 1`,
    )
    .bind(now, now, userId)
    .first();
  const usage = row?.paid_until
    ? await db
        .prepare(
          `SELECT (SELECT COALESCE(SUM(credits),0) FROM nina_daily_usage WHERE user_id=? AND day=?)
    + COALESCE((SELECT CASE WHEN day=? THEN daily ELSE daily+wallet END FROM nina_daily_calls
      WHERE user_id=? AND used IS NULL AND (day=? OR date(day,'+1 day')=?)),0) AS consumed`,
        )
        .bind(userId, day, day, userId, day, day)
        .first()
    : null;
  const paidUntil = row?.paid_until ? await paidThrough(db, userId, now) : 0;
  const remaining = paidUntil ? Math.max(0,100-usage.consumed) : 0;
  return {
    amountEurCents: DAILY_EUR_CENTS,
    status: row?.paid_until
      ? row.closed
        ? "canceling"
        : row.status
      : row?.status === "active"
        ? "awaiting_payment"
        : row?.status || "none",
    paidUntil,
    remaining,
    remainingSeconds: Math.min(remaining * 6, Math.max(0, paidUntil - now)),
    nextReset: new Date((Math.floor(now / 86400) + 1) * 86400000).toISOString(),
    manageable: Boolean(row?.customer_id && !row.closed),
    available: dailyAvailable(env),
  };
}

export async function cancelDailyForDeletion(env, userId) {
  const row = await current(env.NINA_MEMORY_DB, userId);
  if (!row) return;
  const stripe = stripeClient(env);
  let subscription = row.subscription_id;
  if (!subscription) {
    if (!row.session_id) refuse("A checkout is still being created");
    const session = await stripe.checkout.sessions.retrieve(row.session_id);
    if (session.status === "open") await stripe.checkout.sessions.expire(session.id);
    else if (session.status !== "expired") {
      subscription = objectId(session.subscription);
      if (!subscription) refuse("A subscription payment is being confirmed");
    }
  }
  if (subscription) {
    const sub = await stripe.subscriptions.retrieve(subscription);
    if (sub.metadata?.nina_daily_checkout !== row.id) refuse("Unknown subscription");
    if (!["canceled", "incomplete_expired"].includes(sub.status))
      await stripe.subscriptions.cancel(subscription);
  }
}
