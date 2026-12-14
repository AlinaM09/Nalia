-- Restricted participant runtime: no direct SELECT/UPDATE/DELETE on study tables.
BEGIN;
DO $$ BEGIN
 IF current_database() <> 'nalia_research' THEN RAISE EXCEPTION 'Wrong database'; END IF;
 IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='nalia_research_writer') THEN
   CREATE ROLE nalia_research_writer NOLOGIN;
 END IF;
END $$;
CREATE FUNCTION nalia_research.issue_invitation(p_domain text,p_cap text,p_token text,p_consent text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE v_id bigint; v_capacity integer;
BEGIN
 IF p_domain NOT IN ('AMG','AMF','AML','BFKT') OR p_cap !~ '^[a-f0-9]{64}$' OR p_token !~ '^[a-f0-9]{64}$' OR coalesce(length(p_consent),0) NOT BETWEEN 1 AND 128 THEN RETURN false; END IF;
 SELECT id,capacity INTO v_id,v_capacity FROM nalia_research.cohorts
 WHERE domain=p_domain AND capability_digest=p_cap AND state='open' AND expires_at>now() FOR UPDATE;
 IF NOT FOUND THEN RETURN false; END IF;
 IF (SELECT count(*) FROM nalia_research.invitations WHERE cohort_id=v_id)>=v_capacity THEN RETURN false; END IF;
 INSERT INTO nalia_research.invitations(cohort_id,token_digest,expires_at,consent_version)
 VALUES(v_id,p_token,now()+interval '24 hours',p_consent);
 RETURN true;
END $$;
CREATE FUNCTION nalia_research.save_response(p_domain text,p_token text,p_sid text,p_blob text,p_consent_hash text,p_checksum text,p_payload jsonb)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE v_id bigint; v_cohort bigint; v_expiry timestamptz; v_consent text; v_state text; v_domain text; v_old text;
BEGIN
 IF p_domain NOT IN ('AMG','AMF','AML','BFKT') OR p_token !~ '^[a-f0-9]{64}$' OR p_checksum !~ '^[a-f0-9]{64}$'
 OR p_consent_hash !~ '^[a-f0-9]{64}$' OR p_blob !~ '^[a-f0-9]{40}$'
 OR p_sid IS NULL OR p_payload IS NULL OR octet_length(p_payload::text)>32768
 OR (p_payload->>'mode') IS DISTINCT FROM 'research'
 OR (p_payload->'consent_given') IS DISTINCT FROM 'true'::jsonb
 OR (p_payload->>'session_id') IS DISTINCT FROM p_sid THEN RETURN 'rejected'; END IF;
 SELECT i.id,i.cohort_id,i.expires_at,i.consent_version,c.state,c.domain
 INTO v_id,v_cohort,v_expiry,v_consent,v_state,v_domain
 FROM nalia_research.invitations i JOIN nalia_research.cohorts c ON c.id=i.cohort_id
 WHERE i.token_digest=p_token FOR UPDATE OF c,i;
 IF NOT FOUND OR v_domain<>p_domain OR v_consent IS DISTINCT FROM (p_payload->>'consent_version') THEN RETURN 'rejected'; END IF;
 SELECT payload_digest INTO v_old FROM nalia_research.responses WHERE invitation_id=v_id;
 IF FOUND THEN
   IF v_old=p_checksum THEN RETURN 'duplicate'; ELSE RETURN 'rejected'; END IF;
 END IF;
 IF v_expiry<=now() OR v_state<>'open' THEN RETURN 'rejected'; END IF;
 IF EXISTS(SELECT 1 FROM nalia_research.responses WHERE cohort_id=v_cohort AND session_id=p_sid) THEN RETURN 'rejected'; END IF;
 INSERT INTO nalia_research.responses(invitation_id,cohort_id,session_id,source_blob,consent_sha256,payload_digest,payload)
 VALUES(v_id,v_cohort,p_sid,p_blob,p_consent_hash,p_checksum,p_payload);
 RETURN 'accepted';
END $$;
REVOKE ALL ON FUNCTION nalia_research.issue_invitation(text,text,text,text) FROM PUBLIC;
REVOKE ALL ON FUNCTION nalia_research.save_response(text,text,text,text,text,text,jsonb) FROM PUBLIC;
GRANT USAGE ON SCHEMA nalia_research TO nalia_research_writer;
GRANT EXECUTE ON FUNCTION nalia_research.issue_invitation(text,text,text,text) TO nalia_research_writer;
GRANT EXECUTE ON FUNCTION nalia_research.save_response(text,text,text,text,text,text,jsonb) TO nalia_research_writer;
COMMIT;
