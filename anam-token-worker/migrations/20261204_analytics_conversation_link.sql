ALTER TABLE nina_analytics_sessions
  ADD COLUMN linked_conversation_id TEXT REFERENCES conversations(conversation_id) ON DELETE SET NULL;
ALTER TABLE nina_analytics_sessions
  ADD COLUMN transcript_link_method TEXT NOT NULL DEFAULT 'legacy'
    CHECK (transcript_link_method IN ('legacy', 'explicit', 'verified_session'));
CREATE UNIQUE INDEX nina_analytics_one_call_per_conversation
  ON nina_analytics_sessions(linked_conversation_id) WHERE linked_conversation_id IS NOT NULL;
