CREATE SCHEMA feedback;

CREATE TABLE feedback.submissions (
  id uuid PRIMARY KEY,
  intake_id uuid NOT NULL UNIQUE,
  reference_code text NOT NULL UNIQUE
    CHECK (reference_code ~ '^NURU-[CF]-[0-9]{8}-[A-Z2-9]{6}$'),
  submission_type text NOT NULL CHECK (submission_type IN ('complaint','feedback')),
  service_area text NOT NULL CHECK (char_length(service_area) BETWEEN 1 AND 80),
  category text NOT NULL CHECK (char_length(category) BETWEEN 1 AND 80),
  description text NOT NULL CHECK (char_length(description) BETWEEN 1 AND 2000),
  participant_reference text NOT NULL
    CHECK (participant_reference ~ '^v[1-9][0-9]*:[0-9a-f]{64}$'),
  conversation_id text NOT NULL
    CHECK (conversation_id ~ '^v[1-9][0-9]*:[0-9a-f]{64}$'),
  originating_event_id text NOT NULL CHECK (originating_event_id ~ '^[0-9a-f]{64}$'),
  consent_at timestamptz NOT NULL,
  privacy_notice_version text NOT NULL
    CHECK (privacy_notice_version ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}-v[1-9][0-9]*$'),
  status text NOT NULL DEFAULT 'received'
    CHECK (status IN ('received','under_review','referred','resolved','closed')),
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  updated_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  UNIQUE (conversation_id, originating_event_id),
  CHECK (participant_reference = conversation_id)
);

CREATE INDEX feedback_submissions_created ON feedback.submissions(created_at DESC);
CREATE INDEX feedback_submissions_status ON feedback.submissions(status, created_at DESC);
CREATE INDEX feedback_submissions_participant ON feedback.submissions(participant_reference, created_at DESC);

CREATE TABLE feedback.status_history (
  id uuid PRIMARY KEY,
  submission_id uuid NOT NULL REFERENCES feedback.submissions(id),
  previous_status text CHECK (previous_status IS NULL OR previous_status IN ('received','under_review','referred','resolved','closed')),
  new_status text NOT NULL CHECK (new_status IN ('received','under_review','referred','resolved','closed')),
  actor_identifier text NOT NULL CHECK (char_length(actor_identifier) BETWEEN 1 AND 100),
  reason text NOT NULL CHECK (char_length(reason) BETWEEN 1 AND 500),
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  CHECK ((previous_status IS NULL) = (new_status = 'received'))
);

CREATE INDEX feedback_status_history_submission ON feedback.status_history(submission_id, created_at, id);

CREATE FUNCTION feedback.reject_status_history_mutation()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'feedback status history is append-only';
END;
$$;

CREATE TRIGGER feedback_status_history_append_only
BEFORE UPDATE OR DELETE ON feedback.status_history
FOR EACH ROW EXECUTE FUNCTION feedback.reject_status_history_mutation();

CREATE VIEW feedback.management_submissions AS
SELECT s.reference_code, s.submission_type, s.service_area, s.category,
  s.description, s.status, s.consent_at, s.privacy_notice_version,
  s.created_at, s.updated_at
FROM feedback.submissions s;

REVOKE ALL ON SCHEMA feedback FROM PUBLIC;
REVOKE ALL ON ALL TABLES IN SCHEMA feedback FROM PUBLIC;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA feedback FROM PUBLIC;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'knec_runtime') THEN
    REVOKE ALL ON ALL TABLES IN SCHEMA feedback FROM knec_runtime;
    GRANT USAGE ON SCHEMA feedback TO knec_runtime;
    GRANT SELECT, INSERT ON feedback.submissions TO knec_runtime;
    GRANT SELECT, INSERT ON feedback.status_history TO knec_runtime;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'knec_feedback_reporter') THEN
    REVOKE ALL ON ALL TABLES IN SCHEMA feedback FROM knec_feedback_reporter;
    GRANT USAGE ON SCHEMA feedback TO knec_feedback_reporter;
    GRANT SELECT ON feedback.management_submissions TO knec_feedback_reporter;
  END IF;
END;
$$;
