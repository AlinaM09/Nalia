-- Staging-only least-privilege group. Apply as the schema owner.
-- The operator creates a separate LOGIN role and grants this group privately.
-- Do not put database passwords in migrations.
BEGIN;
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='nalia_stage_runtime') THEN
   CREATE ROLE nalia_stage_runtime NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
 END IF;
END $$;
ALTER ROLE nalia_stage_runtime NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
REVOKE ALL ON SCHEMA nalia_stage FROM nalia_stage_runtime;
REVOKE ALL ON ALL TABLES IN SCHEMA nalia_stage FROM nalia_stage_runtime;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA nalia_stage FROM nalia_stage_runtime;
GRANT USAGE ON SCHEMA nalia_stage TO nalia_stage_runtime;
GRANT SELECT, INSERT ON nalia_stage.cohorts,nalia_stage.invitations,nalia_stage.responses,nalia_stage.snapshots,nalia_stage.releases,nalia_stage.expert_assignments,nalia_stage.ratings TO nalia_stage_runtime;
GRANT SELECT, INSERT, UPDATE ON nalia_stage.access_routes TO nalia_stage_runtime;
GRANT UPDATE (phase,closed_at) ON nalia_stage.cohorts TO nalia_stage_runtime;
GRANT UPDATE (revoked_at,consumed_at) ON nalia_stage.invitations TO nalia_stage_runtime;
GRANT UPDATE (revoked_at) ON nalia_stage.expert_assignments TO nalia_stage_runtime;
GRANT DELETE ON nalia_stage.responses TO nalia_stage_runtime;
GRANT SELECT, INSERT ON nalia_stage.precollection_panels,nalia_stage.precollection_reviews TO nalia_stage_runtime;
GRANT UPDATE (report,cancelled) ON nalia_stage.precollection_panels TO nalia_stage_runtime;
GRANT UPDATE (payload,submitted_at) ON nalia_stage.precollection_reviews TO nalia_stage_runtime;
GRANT INSERT ON nalia_stage.audit TO nalia_stage_runtime;
GRANT USAGE ON SEQUENCE nalia_stage.audit_sequence_seq TO nalia_stage_runtime;
COMMIT;
