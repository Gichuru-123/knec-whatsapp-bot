ALTER TABLE conversation.outbox ADD COLUMN route_token text;

ALTER TABLE conversation.outbox ADD CONSTRAINT outbox_route_token_format
  CHECK (route_token IS NULL OR route_token ~ '^v1\.[A-Za-z0-9_-]{16}\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]{22}$');
