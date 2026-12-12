-- NALIA private STAGING database; synthetic records only.
-- Run through an authorized migration role in an isolated database.
BEGIN;
CREATE SCHEMA IF NOT EXISTS nalia_stage;
CREATE TABLE IF NOT EXISTS nalia_stage.cohorts (
 id uuid PRIMARY KEY,
 domain text NOT NULL CHECK(domain IN ('AMF','BFKT','AML','AMG')),
 instrument text NOT NULL,
 catalog_digest text NOT NULL CHECK(catalog_digest ~ '^[0-9a-f]{64}$'),
 phase text NOT NULL DEFAULT 'paused' CHECK(phase IN ('paused','open','closed')),
 created_at timestamptz NOT NULL DEFAULT now(),
 closed_at timestamptz,
 CHECK((phase='closed')=(closed_at IS NOT NULL))
);
CREATE TABLE IF NOT EXISTS nalia_stage.access_routes (
 role text NOT NULL CHECK(role IN ('participant','expert')),
 domain text NOT NULL CHECK(domain IN ('AMF','BFKT','AML','AMG')),
 cohort_id uuid NOT NULL REFERENCES nalia_stage.cohorts(id),
 PRIMARY KEY(role,domain)
);
CREATE TABLE IF NOT EXISTS nalia_stage.invitations (
 id uuid PRIMARY KEY,
 cohort_id uuid NOT NULL REFERENCES nalia_stage.cohorts(id),
 token_digest text NOT NULL UNIQUE CHECK(token_digest ~ '^[0-9a-f]{64}$'),
 expires_at timestamptz NOT NULL,
 revoked_at timestamptz,
 consumed_at timestamptz,
 UNIQUE(id,cohort_id)
);
CREATE TABLE IF NOT EXISTS nalia_stage.responses (
 invitation_id uuid PRIMARY KEY,
 cohort_id uuid NOT NULL,
 submission_digest text NOT NULL CHECK(submission_digest ~ '^[0-9a-f]{64}$'),
 payload jsonb NOT NULL,
 submitted_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(invitation_id,cohort_id) REFERENCES nalia_stage.invitations(id,cohort_id)
);
CREATE TABLE IF NOT EXISTS nalia_stage.snapshots (
 id uuid PRIMARY KEY,
 cohort_id uuid NOT NULL UNIQUE REFERENCES nalia_stage.cohorts(id),
 profile jsonb NOT NULL,
 digest text NOT NULL CHECK(digest ~ '^[0-9a-f]{64}$'),
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(id,cohort_id)
);
CREATE TABLE IF NOT EXISTS nalia_stage.releases (
 snapshot_id uuid PRIMARY KEY REFERENCES nalia_stage.snapshots(id),
 profile jsonb NOT NULL,
 digest text NOT NULL CHECK(digest ~ '^[0-9a-f]{64}$'),
 rule text NOT NULL,
 released_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS nalia_stage.expert_assignments (
 id uuid PRIMARY KEY,
 snapshot_id uuid NOT NULL REFERENCES nalia_stage.releases(snapshot_id),
 evaluator_code text NOT NULL CHECK(evaluator_code ~ '^DEMO-[A-Z0-9-]{1,24}$'),
 token_digest text NOT NULL UNIQUE CHECK(token_digest ~ '^[0-9a-f]{64}$'),
 expires_at timestamptz NOT NULL,
 revoked_at timestamptz,
 UNIQUE(snapshot_id,evaluator_code),
 UNIQUE(id,snapshot_id)
);
CREATE TABLE IF NOT EXISTS nalia_stage.ratings (
 assignment_id uuid PRIMARY KEY,
 snapshot_id uuid NOT NULL,
 payload jsonb NOT NULL,
 submission_digest text NOT NULL CHECK(submission_digest ~ '^[0-9a-f]{64}$'),
 submitted_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(assignment_id,snapshot_id) REFERENCES nalia_stage.expert_assignments(id,snapshot_id)
);
CREATE TABLE IF NOT EXISTS nalia_stage.audit (
 sequence bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 cohort_id uuid NOT NULL REFERENCES nalia_stage.cohorts(id),
 event text NOT NULL CHECK(event IN ('create','open','paused','closed','release','invite','revoke','withdraw','assign','revoke_expert')),
 happened_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS nalia_stage.precollection_panels (
 id uuid PRIMARY KEY,
 domain text NOT NULL CHECK(domain IN ('AMF','BFKT','AML','AMG')),
 catalog_digest text NOT NULL CHECK(catalog_digest ~ '^[0-9a-f]{64}
REVOKE ALL ON ALL TABLES IN SCHEMA nalia_stage FROM PUBLIC;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA nalia_stage FROM PUBLIC;
COMMIT;
),
 target integer NOT NULL CHECK(target BETWEEN 1 AND 20),
 created_at timestamptz NOT NULL DEFAULT now(),
 cancelled boolean NOT NULL DEFAULT false,
 report jsonb
);
CREATE TABLE IF NOT EXISTS nalia_stage.precollection_reviews (
 panel_id uuid NOT NULL REFERENCES nalia_stage.precollection_panels(id),
 code text NOT NULL CHECK(code ~ '^DEMO-[0-9]{1,2}
REVOKE ALL ON ALL TABLES IN SCHEMA nalia_stage FROM PUBLIC;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA nalia_stage FROM PUBLIC;
COMMIT;
),
 token_digest text NOT NULL UNIQUE CHECK(token_digest ~ '^[0-9a-f]{64}
REVOKE ALL ON ALL TABLES IN SCHEMA nalia_stage FROM PUBLIC;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA nalia_stage FROM PUBLIC;
COMMIT;
),
 expires_at timestamptz NOT NULL,
 payload jsonb,
 submitted_at timestamptz,
 PRIMARY KEY(panel_id,code),
 CHECK((payload IS NULL)=(submitted_at IS NULL))
);
REVOKE ALL ON SCHEMA nalia_stage FROM PUBLIC;
REVOKE ALL ON ALL TABLES IN SCHEMA nalia_stage FROM PUBLIC;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA nalia_stage FROM PUBLIC;
COMMIT;
