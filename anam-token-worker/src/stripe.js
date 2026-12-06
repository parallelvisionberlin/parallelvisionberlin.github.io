import { processDailyEvent } from "./daily-signal.js";
import Stripe from "stripe";
import { creditSignalCredits, getSignalCreditBalance } from "./credits.js";
import { rewardQualifyingReferral } from "./referrals.js";
import { hashNinaMetaEmail, sendNinaMetaEvent } from "./meta-capi.js";

const PACKS = [
  [200,1199,"price_1UiIdI5JckUXomBn64ofGfax"],
  [300,1599,"price_1UD2BP5JckUXomBnRm5cSScY"],
  [600,2799,"price_1UD2BW5JckUXomBnZUbqS4kE"],
  [1200,4999,"price_1UiIdJ5JckUXomBnlZgmThM6"],
  [3000,9999,"price_1UiIdJ5JckUXomBn7UoO4Tjs"]
];

const CHECKOUT_SESSION_ID_PATTERN = /^cs_[A-Za-z0-9_]+$/;

export class StripePurchaseError extends Error {
  constructor(code, message, status = 400) {
    super(message);
    this.name = "StripePurchaseError";
    this.code = code;
    this.status = status;
  }
}

export function signalCreditCatalog(env = {}) {
  const enabled = new Set((env.NINA_ENABLED_PACKS ?? "signal_300,signal_600").split(","));
  const test = /^(sk|rk)_test_/.test(env.STRIPE_SECRET_KEY || "");
  return Object.fromEntries(PACKS.map(([credits, amountEurCents, livePrice]) => {
    const packId = "signal_" + credits;
    const stripePriceId = test ? env["STRIPE_PRICE_" + packId.toUpperCase()] : livePrice;
    return [packId, {packId, credits, amountEurCents, stripePriceId, enabled: enabled.has(packId) && Boolean(stripePriceId)}];
  }));
}

function configuredPack(env, packId) {
  const pack = signalCreditCatalog(env)[packId];
  if (!pack?.enabled) throw new StripePurchaseError("invalid_pack", "Unknown or disabled Signal Credit pack");
  if (!pack.stripePriceId) throw new StripePurchaseError("stripe_not_configured", "Signal Credit purchases are unavailable", 503);
  return pack;
}

export function stripeClient(env) {
  if (!env.STRIPE_SECRET_KEY) throw new StripePurchaseError("stripe_not_configured", "Signal Credit purchases are unavailable", 503);
  return new Stripe(env.STRIPE_SECRET_KEY, {
    httpClient: Stripe.createFetchHttpClient(),
    maxNetworkRetries: 2
  });
}

export async function verifySalePrice(stripe,id,cents,monthly=false) {
  const price = await stripe.prices.retrieve(id);
  if (!price.active || price.id !== id || price.currency !== "eur" || price.unit_amount !== cents ||
      (monthly ? price.type !== "recurring" || price.recurring?.interval !== "month" || price.recurring?.interval_count !== 1
        : price.type !== "one_time")) {
    throw new StripePurchaseError("price_unavailable","Checkout price is unavailable",503);
  }
}

function checkoutBase(origin) {
  return /^http:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?$/.test(origin)
    ? origin
    : "https://parallelvisionlabel.com";
}

function checkoutUrls(origin) {
  const base = checkoutBase(origin);
  return {
    successUrl: `${base}/?ninaCredits=success&session_id={CHECKOUT_SESSION_ID}`,
    cancelUrl: `${base}/?ninaCredits=cancel`
  };
}

function metaCommerceData(pack, purchaseId = "") {
  const customData = {
    currency: "EUR",
    value: pack.amountEurCents / 100,
    contentIds: [pack.packId],
    contentType: "product",
    numItems: 1
  };
  if (purchaseId) customData.orderId = purchaseId;
  return customData;
}

function configuredMetaTestEventCode(env) {
  const code = typeof env?.META_TEST_EVENT_CODE === "string" ? env.META_TEST_EVENT_CODE.trim() : "";
  return /^TEST\d+$/.test(code) ? code : "";
}

async function sendMetaCommerceEvent(env, {
  eventName, eventId, eventSourceUrl, email = "", emailHash = "", pack, purchaseId = ""
}) {
  if (typeof env?.META_CAPI_ACCESS_TOKEN !== "string" || !env.META_CAPI_ACCESS_TOKEN) return false;
  try {
    await sendNinaMetaEvent(env, {
      eventName,
      eventId,
      eventSourceUrl,
      email,
      emailHash,
      customData: metaCommerceData(pack, purchaseId),
      testEventCode: configuredMetaTestEventCode(env)
    });
    return true;
  } catch (error) {
    console.error("nina_meta_commerce_event_failed", JSON.stringify({
      eventName,
      code: typeof error?.code === "string" ? error.code.slice(0, 80) : "",
      name: typeof error?.name === "string" ? error.name.slice(0, 80) : "Error"
    }));
    return false;
  }
}

async function markCreationFailed(env, purchaseId) {
  const now = new Date().toISOString();
  await env.NINA_MEMORY_DB.prepare(`
    UPDATE signal_credit_purchases SET status = 'creation_failed', updated_at = ?
    WHERE id = ? AND status = 'creating'
  `).bind(now, purchaseId).run();
}

export async function createSignalCreditCheckout(env, identity, packId, origin, client = null) {
  const pack = configuredPack(env, packId);
  let stripe;
  const purchaseId = crypto.randomUUID();
  const metaEmailHash = await hashNinaMetaEmail(identity?.user?.email || "");
  const now = new Date().toISOString();
  await env.NINA_MEMORY_DB.prepare(`
    INSERT INTO signal_credit_purchases
      (id, user_id, pack_id, credits, stripe_price_id, stripe_checkout_session_id,
       stripe_payment_intent_id, currency, amount_total, status, created_at, updated_at, paid_at)
    VALUES (?, ?, ?, ?, ?, NULL, NULL, 'eur', ?, 'creating', ?, ?, NULL)
  `).bind(purchaseId, identity.user.id, pack.packId, pack.credits, pack.stripePriceId, pack.amountEurCents, now, now).run();

  const urls = checkoutUrls(origin);
  const metadata = {
    purchase_id: purchaseId,
    user_id: identity.user.id,
    clerk_user_id: identity.clerkUserId,
    pack_id: pack.packId,
    credits: String(pack.credits)
  };
  if (metaEmailHash) metadata.meta_em = metaEmailHash;

  let session;
  try {
    stripe = client || stripeClient(env);
    await verifySalePrice(stripe,pack.stripePriceId,pack.amountEurCents);
    session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [{ price: pack.stripePriceId, quantity: 1 }],
      success_url: urls.successUrl,
      cancel_url: urls.cancelUrl,
      client_reference_id: purchaseId,
      metadata
    }, { idempotencyKey: `signal-credit-purchase-${purchaseId}` });
  } catch (error) {
    await markCreationFailed(env, purchaseId);
    throw error;
  }
  if (!session?.id || !session?.url) {
    await markCreationFailed(env, purchaseId);
    throw new StripePurchaseError("invalid_stripe_response", "Unable to create checkout", 502);
  }
  await env.NINA_MEMORY_DB.prepare(`
    UPDATE signal_credit_purchases
    SET stripe_checkout_session_id = ?, status = 'open', updated_at = ?
    WHERE id = ? AND status = 'creating'
  `).bind(session.id, new Date().toISOString(), purchaseId).run();

  await sendMetaCommerceEvent(env, {
    eventName: "InitiateCheckout",
    eventId: purchaseId,
    eventSourceUrl: `${checkoutBase(origin)}/`,
    email: identity?.user?.email || "",
    emailHash: metaEmailHash,
    pack
  });

  return { sessionId: session.id, url: session.url };
}

async function purchaseForSession(env, session) {
  const purchaseId = typeof session?.metadata?.purchase_id === "string" ? session.metadata.purchase_id : "";
  if (!purchaseId || session.client_reference_id !== purchaseId || !session.id) {
    throw new StripePurchaseError("invalid_metadata", "Invalid purchase metadata");
  }
  const purchase = await env.NINA_MEMORY_DB.prepare(`
    SELECT id, user_id, pack_id, credits, stripe_price_id, stripe_checkout_session_id,
           stripe_payment_intent_id, currency, amount_total, status, created_at, updated_at, paid_at
    FROM signal_credit_purchases WHERE id = ? LIMIT 1
  `).bind(purchaseId).first();
  if (!purchase || (purchase.stripe_checkout_session_id && purchase.stripe_checkout_session_id !== session.id)) {
    throw new StripePurchaseError("purchase_mismatch", "Purchase does not match Checkout Session");
  }
  return purchase;
}

async function purchaseForOwnedCheckoutSession(env, userId, sessionId) {
  if (typeof sessionId !== "string" || (sessionId.length > 255 || !CHECKOUT_SESSION_ID_PATTERN.test(sessionId))) {
    throw new StripePurchaseError("invalid_checkout_session", "Invalid Checkout Session");
  }
  const purchase = await env.NINA_MEMORY_DB.prepare(`
    SELECT id, user_id, pack_id, credits, stripe_price_id, stripe_checkout_session_id,
           stripe_payment_intent_id, currency, amount_total, status, created_at, updated_at, paid_at
    FROM signal_credit_purchases
    WHERE stripe_checkout_session_id = ? AND user_id = ? LIMIT 1
  `).bind(sessionId, userId).first();
  if (!purchase) throw new StripePurchaseError("checkout_not_found", "Checkout Session not found", 404);
  return purchase;
}

function paymentIntentId(session) {
  if (typeof session.payment_intent === "string") return session.payment_intent;
  return typeof session.payment_intent?.id === "string" ? session.payment_intent.id : null;
}

async function validatePaidSession(env, stripe, eventSession, purchase) {
  // The row is the immutable server quote. Retired packs and old prices still settle.
  const pack = {packId: purchase.pack_id, credits: purchase.credits,
    stripePriceId: purchase.stripe_price_id, amountEurCents: purchase.amount_total};
  const session = await stripe.checkout.sessions.retrieve(eventSession.id, { expand: ["line_items.data.price"] });
  const lineItems = session?.line_items?.data;
  const line = Array.isArray(lineItems) && lineItems.length === 1 ? lineItems[0] : null;
  const actualPriceId = typeof line?.price === "string" ? line.price : line?.price?.id;
  const metadata = session?.metadata || {};
  const matches = session.mode === "payment"
    && session.id === eventSession.id
    && session.payment_status === "paid"
    && session.client_reference_id === purchase.id
    && metadata.purchase_id === purchase.id
    && metadata.user_id === purchase.user_id
    && metadata.pack_id === pack.packId
    && metadata.credits === String(pack.credits)
    && purchase.credits === pack.credits
    && purchase.stripe_price_id === pack.stripePriceId
    && actualPriceId === pack.stripePriceId
    && line?.quantity === 1
    && String(session.currency || "").toLowerCase() === "eur"
    && String(purchase.currency).toLowerCase() === "eur"
    && Number(session.amount_total) === pack.amountEurCents
    && Number(purchase.amount_total) === pack.amountEurCents;
  if (!matches) throw new StripePurchaseError("purchase_validation_failed", "Paid purchase validation failed");
  return { pack, session };
}

async function fulfillPaidSession(env, stripe, eventSession) {
  const purchase = await purchaseForSession(env, eventSession);
  const { pack, session } = await validatePaidSession(env, stripe, eventSession, purchase);
  const result = await creditSignalCredits(env, purchase.user_id, pack.credits, {
    source: "stripe_checkout",
    referenceId: session.id,
    description: "Signal Credit purchase"
  });
  const now = new Date().toISOString();
  await env.NINA_MEMORY_DB.prepare(`
    UPDATE signal_credit_purchases
    SET stripe_checkout_session_id = ?, stripe_payment_intent_id = ?, status = 'paid', updated_at = ?, paid_at = COALESCE(paid_at, ?)
    WHERE id = ? AND status != 'paid'
  `).bind(session.id, paymentIntentId(session), now, now, purchase.id).run();
  const referralReward = await rewardQualifyingReferral(env, purchase.user_id, pack.credits);

  await sendMetaCommerceEvent(env, {
    eventName: "Purchase",
    eventId: purchase.id,
    eventSourceUrl: "https://parallelvisionlabel.com/",
    emailHash: typeof session?.metadata?.meta_em === "string" ? session.metadata.meta_em : "",
    pack,
    purchaseId: purchase.id
  });

  return { fulfilled: true, idempotent: result.idempotent, referralReward };
}

async function markSessionStatus(env, eventSession, status) {
  const purchase = await purchaseForSession(env, eventSession);
  if (purchase.status === "paid") return { fulfilled: false, status: "paid" };
  const now = new Date().toISOString();
  await env.NINA_MEMORY_DB.prepare(`
    UPDATE signal_credit_purchases
    SET stripe_checkout_session_id = COALESCE(stripe_checkout_session_id, ?),
        stripe_payment_intent_id = COALESCE(stripe_payment_intent_id, ?), status = ?, updated_at = ?
    WHERE id = ? AND status != 'paid'
  `).bind(eventSession.id, paymentIntentId(eventSession), status, now, purchase.id).run();
  return { fulfilled: false, status };
}

export async function reconcileSignalCreditCheckout(env, identity, sessionId, client = null) {
  const userId = identity?.user?.id || identity?.user?.user_id;
  if (!userId) throw new StripePurchaseError("invalid_user", "Account authentication required", 401);
  let purchase = await purchaseForOwnedCheckoutSession(env, userId, sessionId);
  if (purchase.status === "paid") {
    const account = await getSignalCreditBalance(env, userId);
    return { status: "paid", paymentStatus: "paid", sessionId, balance: account.balance, fulfilled: false, idempotent: true };
  }
  const stripe = client || stripeClient(env);
  const session = await stripe.checkout.sessions.retrieve(sessionId, { expand: ["line_items.data.price"] });
  if (!session?.id || session.id !== sessionId) throw new StripePurchaseError("checkout_mismatch", "Checkout Session mismatch", 502);
  if (session.payment_status === "paid") {
    const fulfilled = await fulfillPaidSession(env, stripe, session);
    const account = await getSignalCreditBalance(env, userId);
    return { status: "paid", paymentStatus: "paid", sessionId, balance: account.balance, ...fulfilled };
  }
  if (session.status === "expired") {
    await markSessionStatus(env, session, "expired");
    purchase = await purchaseForOwnedCheckoutSession(env, userId, sessionId);
  }
  const account = await getSignalCreditBalance(env, userId);
  return {
    status: ["failed", "expired"].includes(purchase.status) ? purchase.status : "open",
    paymentStatus: typeof session.payment_status === "string" ? session.payment_status : "unpaid",
    sessionId, balance: account.balance, fulfilled: false
  };
}

export async function processStripeEvent(env, event, client = null) {
  const session = event?.data?.object;
  const stripe = client || stripeClient(env);
  if (env.NINA_DAILY_SCHEMA === "true") {
    const result = await processDailyEvent(env, event, stripe);
    if (result) return result;
  }
  if (session?.mode === "subscription") return {ignored:true};
  if (event.type === "checkout.session.completed") {
    if (session?.mode !== "payment" || session?.payment_status !== "paid") return { fulfilled: false, status: "open" };
    return fulfillPaidSession(env, stripe, session);
  }
  if (event.type === "checkout.session.async_payment_succeeded") return fulfillPaidSession(env, stripe, session);
  if (event.type === "checkout.session.async_payment_failed") return markSessionStatus(env, session, "failed");
  if (event.type === "checkout.session.expired") return markSessionStatus(env, session, "expired");
  return { fulfilled: false, ignored: true };
}

export async function verifyAndProcessStripeWebhook(env, rawBody, signature, client = null) {
  if (!env.STRIPE_WEBHOOK_SECRET || !signature) throw new StripePurchaseError("invalid_signature", "Invalid Stripe signature");
  const stripe = client || stripeClient(env);
  let event;
  try {
    event = await stripe.webhooks.constructEventAsync(
      rawBody,
      signature,
      env.STRIPE_WEBHOOK_SECRET,
      undefined,
      Stripe.createSubtleCryptoProvider()
    );
  } catch {
    throw new StripePurchaseError("invalid_signature", "Invalid Stripe signature");
  }
  if (event.livemode !== /^(sk|rk)_live_/.test(env.STRIPE_SECRET_KEY || "")) {
    throw new StripePurchaseError("invalid_mode","Unexpected Stripe event mode");
  }
  return processStripeEvent(env, event, stripe);
}
