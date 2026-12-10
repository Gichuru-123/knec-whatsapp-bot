ALTER TABLE conversation.outbox
  ADD COLUMN payload jsonb;

UPDATE conversation.outbox
SET payload = jsonb_build_object('kind', 'text', 'fallbackText', body)
WHERE payload IS NULL;

ALTER TABLE conversation.outbox
  ALTER COLUMN payload SET NOT NULL,
  ADD CONSTRAINT conversation_outbox_payload_object
    CHECK (jsonb_typeof(payload) = 'object');
