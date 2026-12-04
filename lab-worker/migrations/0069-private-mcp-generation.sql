-- Additive private connector records. Existing jobs and credit ledgers remain authoritative.
CREATE TABLE IF NOT EXISTS lab_mcp_intents(
  id TEXT PRIMARY KEY, owner_id TEXT NOT NULL, oauth_subject TEXT NOT NULL,
  request_key TEXT NOT NULL, request_hash TEXT NOT NULL, request_json TEXT NOT NULL CHECK(json_valid(request_json)),
  count INTEGER NOT NULL CHECK(count BETWEEN 1 AND 4),
  state TEXT NOT NULL CHECK(state IN ('pending','approved','submitting','finished','uncertain')),
  created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL, approved_at INTEGER,
  UNIQUE(owner_id,request_key)
);
CREATE TABLE IF NOT EXISTS lab_mcp_slots(
  intent_id TEXT NOT NULL REFERENCES lab_mcp_intents(id), slot INTEGER NOT NULL CHECK(slot BETWEEN 0 AND 3),
  state TEXT NOT NULL CHECK(state IN ('submitting','submitted','uncertain')), quote_id TEXT, job_id TEXT,
  PRIMARY KEY(intent_id,slot), UNIQUE(job_id)
);
CREATE TABLE IF NOT EXISTS lab_mcp_audit(
  id TEXT PRIMARY KEY, owner_id TEXT NOT NULL, intent_id TEXT NOT NULL REFERENCES lab_mcp_intents(id),
  event TEXT NOT NULL, created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS lab_mcp_audit_intent ON lab_mcp_audit(intent_id,created_at);
INSERT OR IGNORE INTO lab_migrations(id,applied_at)
VALUES ('0069-private-mcp-generation',CAST(strftime('%s','now') AS INTEGER)*1000);
