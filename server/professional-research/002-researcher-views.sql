-- CANDIDATE. Dedicated research database only, apply with migration owner.
BEGIN;
DO $$ BEGIN
 IF current_database() <> 'nalia_research' THEN RAISE EXCEPTION 'Wrong database'; END IF;
 IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='nalia_research_reader') THEN
   CREATE ROLE nalia_research_reader NOLOGIN;
 END IF;
END $$;
CREATE VIEW nalia_research.cohort_summary AS
SELECT c.id AS cohort_id,c.domain,c.state,c.expires_at,c.capacity,
 count(r.invitation_id)::integer AS completed_sessions,
 max(r.received_at) AS latest_received_at
FROM nalia_research.cohorts c LEFT JOIN nalia_research.responses r ON r.cohort_id=c.id
GROUP BY c.id,c.domain,c.state,c.expires_at,c.capacity;
CREATE VIEW nalia_research.response_export AS
SELECT c.domain,r.cohort_id,r.session_id,r.source_blob,r.consent_sha256,
 r.payload_digest,r.received_at,r.payload
FROM nalia_research.responses r JOIN nalia_research.cohorts c ON c.id=r.cohort_id;
REVOKE ALL ON nalia_research.cohort_summary,nalia_research.response_export FROM PUBLIC;
GRANT USAGE ON SCHEMA nalia_research TO nalia_research_reader;
GRANT SELECT ON nalia_research.cohort_summary,nalia_research.response_export TO nalia_research_reader;
COMMIT;
