-- Additive. Historical purchases and existing wallet rows are untouched.
CREATE TABLE IF NOT EXISTS nina_daily_checkouts (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  price_id TEXT NOT NULL, created_at INTEGER NOT NULL, session_id TEXT UNIQUE,
  customer_id TEXT, subscription_id TEXT UNIQUE, status TEXT NOT NULL DEFAULT 'pending',
  closed INTEGER NOT NULL DEFAULT 0, version INTEGER NOT NULL DEFAULT 0
);
CREATE UNIQUE INDEX IF NOT EXISTS nina_daily_one_checkout ON nina_daily_checkouts(user_id) WHERE closed=0;
CREATE TABLE IF NOT EXISTS nina_daily_periods (
  invoice_id TEXT PRIMARY KEY, checkout_id TEXT NOT NULL REFERENCES nina_daily_checkouts(id) ON DELETE CASCADE,
  starts INTEGER NOT NULL, ends INTEGER NOT NULL CHECK(ends>starts)
);
CREATE TABLE IF NOT EXISTS nina_daily_calls (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day TEXT NOT NULL, issued INTEGER NOT NULL, daily INTEGER NOT NULL CHECK(daily BETWEEN 0 AND 100),
  wallet INTEGER NOT NULL CHECK(wallet BETWEEN 0 AND 100), used INTEGER CHECK(used BETWEEN 0 AND daily+wallet),
  client_ended INTEGER NOT NULL DEFAULT 0, last_checked INTEGER NOT NULL DEFAULT 0,
  wallet_used INTEGER CHECK(wallet_used BETWEEN 0 AND wallet), activated INTEGER, CHECK(daily+wallet BETWEEN 1 AND 100)
);
CREATE UNIQUE INDEX IF NOT EXISTS nina_daily_one_call ON nina_daily_calls(user_id) WHERE used IS NULL;
CREATE INDEX IF NOT EXISTS nina_daily_day_usage ON nina_daily_calls(user_id,day);
-- Hold wallet units atomically with the provider reservation. Only verified unused units return.
CREATE TRIGGER IF NOT EXISTS nina_daily_hold AFTER INSERT ON nina_daily_calls WHEN NEW.wallet>0 BEGIN
  INSERT INTO signal_credit_transactions(id,user_id,amount,type,source,reference_id,description,created_at)
  VALUES(lower(hex(randomblob(16))),NEW.user_id,-NEW.wallet,'debit','anam_reservation','hold:'||NEW.id,'Live time reserved',strftime('%Y-%m-%dT%H:%M:%fZ','now'));
END;
CREATE TRIGGER IF NOT EXISTS nina_daily_release AFTER UPDATE OF used ON nina_daily_calls
WHEN OLD.used IS NULL AND NEW.used IS NOT NULL AND NEW.wallet>COALESCE(NEW.wallet_used,0) BEGIN
  INSERT INTO signal_credit_transactions(id,user_id,amount,type,source,reference_id,description,created_at)
  VALUES(lower(hex(randomblob(16))),NEW.user_id,NEW.wallet-COALESCE(NEW.wallet_used,0),'credit','anam_release','release:'||NEW.id,'Unused live time returned',strftime('%Y-%m-%dT%H:%M:%fZ','now'));
END;
-- A call may straddle UTC midnight. Its final daily debits are dated by provider time.
CREATE TABLE IF NOT EXISTS nina_daily_usage (
  call_id TEXT NOT NULL REFERENCES nina_daily_calls(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, day TEXT NOT NULL,
  credits INTEGER NOT NULL CHECK(credits BETWEEN 0 AND 100), PRIMARY KEY(call_id,day)
);
CREATE INDEX IF NOT EXISTS nina_daily_usage_day ON nina_daily_usage(user_id,day);
