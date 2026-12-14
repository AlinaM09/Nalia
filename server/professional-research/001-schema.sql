-- CANDIDATE. Execute only in a dedicated approved nalia_research database.
-- Never apply to the existing synthetic service/database.
BEGIN;
DO $$ BEGIN IF current_database() <> 'nalia_research' THEN RAISE EXCEPTION 'Wrong database'; END IF; END $$;
CREATE SCHEMA IF NOT EXISTS nalia_research;
CREATE TABLE nalia_research.cohorts (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 domain text NOT NULL CHECK(domain IN ('AMG','AMF','AML','BFKT')),
 capability_digest text NOT NULL UNIQUE CHECK(length(capability_digest)=64),
 state text NOT NULL DEFAULT 'paused' CHECK(state IN ('paused','open','closed')),
 expires_at timestamptz NOT NULL,
 capacity integer NOT NULL CHECK(capacity>0)
);
CREATE TABLE nalia_research.invitations (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 cohort_id bigint NOT NULL REFERENCES nalia_research.cohorts(id),
 token_digest text NOT NULL UNIQUE CHECK(length(token_digest)=64),
 expires_at timestamptz NOT NULL,
 consent_version text NOT NULL,
 UNIQUE(id,cohort_id)
);
CREATE TABLE nalia_research.responses (
 invitation_id bigint PRIMARY KEY,
 cohort_id bigint NOT NULL,
 session_id text NOT NULL,
 source_blob text NOT NULL,
 consent_sha256 text NOT NULL,
 payload_digest text NOT NULL,
 payload jsonb NOT NULL,
 received_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(invitation_id,cohort_id) REFERENCES nalia_research.invitations(id,cohort_id),
 UNIQUE(cohort_id,session_id)
);
REVOKE ALL ON SCHEMA nalia_research FROM PUBLIC;
REVOKE ALL ON ALL TABLES IN SCHEMA nalia_research FROM PUBLIC;
COMMIT;
