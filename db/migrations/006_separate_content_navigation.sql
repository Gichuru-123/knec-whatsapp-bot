ALTER TABLE conversation.outbox
  DROP CONSTRAINT outbox_conversation_id_event_id_key;

ALTER TABLE conversation.outbox
  ADD COLUMN sequence_position smallint NOT NULL DEFAULT 1,
  ADD COLUMN sequence_count smallint NOT NULL DEFAULT 1,
  ADD CONSTRAINT outbox_sequence_bounds CHECK (
    sequence_count BETWEEN 1 AND 4 AND
    sequence_position BETWEEN 1 AND sequence_count
  ),
  ADD CONSTRAINT outbox_event_sequence_unique
    UNIQUE (conversation_id, event_id, sequence_position);

ALTER TABLE conversation.outbox
  DROP CONSTRAINT outbox_outcome_check,
  ADD CONSTRAINT outbox_outcome_check
    CHECK (outcome IN ('accepted','failed','uncertain','lease_expired','dependency_failed'));

CREATE INDEX outbox_event_sequence
  ON conversation.outbox(conversation_id,event_id,sequence_position);
