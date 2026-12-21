-- ============================================================================
-- AIvalytics Situation Room V2 — Full Simulation & Instructor Control Schema
-- Applied on top of the existing LMS Supabase database (`public."User"` + `auth.users`).
-- Preserves all LMS tables and `supabase/situation_room_schema.sql` (`sr_projects`,
-- `sr_gates`, `sr_submissions`) while adding RLS-protected, Realtime-enabled tables
-- for `simulation-v2/` (Project 01 Northstar Phases 1-8 & Project 02 Wispr Flow).
-- ============================================================================

CREATE SCHEMA IF NOT EXISTS private;

REVOKE ALL ON SCHEMA private FROM PUBLIC, anon;
GRANT USAGE ON SCHEMA private TO postgres, service_role, authenticated;

-- ----------------------------------------------------------------------------
-- 1. Core Tables
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.sr_cohort_state (
  cohort TEXT NOT NULL,
  project_id TEXT NOT NULL CHECK (project_id IN ('northstar', 'wispr')),
  unlocked_phase INTEGER NOT NULL DEFAULT 0 CHECK (unlocked_phase BETWEEN 0 AND 8),
  phase_lock_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  active_mcq JSONB,
  mcq_revealed BOOLEAN NOT NULL DEFAULT FALSE,
  custom_mcqs JSONB NOT NULL DEFAULT '[]'::jsonb,
  mentor_feedback TEXT,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (cohort, project_id)
);

CREATE TABLE IF NOT EXISTS public.sr_learner_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  cohort TEXT NOT NULL,
  project_id TEXT NOT NULL CHECK (project_id IN ('northstar', 'wispr')),
  run_mode TEXT NOT NULL DEFAULT 'graded' CHECK (run_mode IN ('graded', 'practice')),
  current_phase INTEGER NOT NULL DEFAULT 1 CHECK (current_phase BETWEEN 1 AND 8),
  kpis JSONB NOT NULL DEFAULT '{}'::jsonb,
  sim_state JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'halted', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Guarantee at most one graded run per (user_id, project_id)
CREATE UNIQUE INDEX IF NOT EXISTS sr_learner_runs_one_graded_idx
  ON public.sr_learner_runs (user_id, project_id)
  WHERE run_mode = 'graded';

CREATE INDEX IF NOT EXISTS sr_learner_runs_cohort_project_idx
  ON public.sr_learner_runs (cohort, project_id);

CREATE INDEX IF NOT EXISTS sr_learner_runs_user_project_idx
  ON public.sr_learner_runs (user_id, project_id);

CREATE TABLE IF NOT EXISTS public.sr_decisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  run_id UUID NOT NULL REFERENCES public.sr_learner_runs(id) ON DELETE CASCADE,
  user_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  cohort TEXT NOT NULL,
  phase INTEGER NOT NULL CHECK (phase BETWEEN 1 AND 8),
  decision_key TEXT NOT NULL,
  option_key TEXT NOT NULL,
  option_label TEXT NOT NULL DEFAULT '',
  certification TEXT NOT NULL DEFAULT '',
  decision_type TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS sr_decisions_run_id_idx
  ON public.sr_decisions (run_id);

CREATE INDEX IF NOT EXISTS sr_decisions_user_id_idx
  ON public.sr_decisions (user_id);

CREATE INDEX IF NOT EXISTS sr_decisions_cohort_phase_key_idx
  ON public.sr_decisions (cohort, phase, decision_key);

CREATE TABLE IF NOT EXISTS public.sr_outputs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  run_id UUID NOT NULL REFERENCES public.sr_learner_runs(id) ON DELETE CASCADE,
  phase INTEGER NOT NULL CHECK (phase BETWEEN 1 AND 8),
  output_key TEXT NOT NULL,
  content JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (run_id, phase, output_key)
);

CREATE INDEX IF NOT EXISTS sr_outputs_run_phase_idx
  ON public.sr_outputs (run_id, phase);

CREATE TABLE IF NOT EXISTS public.sr_mcq_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cohort TEXT NOT NULL,
  project_id TEXT NOT NULL CHECK (project_id IN ('northstar', 'wispr')),
  mcq_id TEXT NOT NULL,
  user_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  learner_name TEXT NOT NULL,
  team TEXT NOT NULL,
  option TEXT NOT NULL CHECK (option IN ('A', 'B', 'C', 'D')),
  rationale TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (cohort, project_id, mcq_id, user_id)
);

CREATE INDEX IF NOT EXISTS sr_mcq_responses_cohort_proj_mcq_idx
  ON public.sr_mcq_responses (cohort, project_id, mcq_id);

CREATE INDEX IF NOT EXISTS sr_mcq_responses_user_idx
  ON public.sr_mcq_responses (user_id);

-- ----------------------------------------------------------------------------
-- 2. Private SECURITY DEFINER Identity & Cohort Helpers
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION private.sr_is_admin()
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_email TEXT;
  v_is_admin BOOLEAN := FALSE;
BEGIN
  IF v_uid IS NULL THEN
    RETURN FALSE;
  END IF;

  SELECT au.email INTO v_email
  FROM auth.users au
  WHERE au.id = v_uid;

  SELECT EXISTS (
    SELECT 1
    FROM public."User" u
    WHERE u.role::text = 'ADMIN'
      AND (
        u.id = v_uid::text
        OR (v_email IS NOT NULL AND lower(u.email) = lower(v_email))
      )
  )
  INTO v_is_admin;

  RETURN COALESCE(v_is_admin, FALSE);
END;
$$;

CREATE OR REPLACE FUNCTION private.sr_my_cohort()
RETURNS TEXT
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_email TEXT;
  v_cohort TEXT;
BEGIN
  IF v_uid IS NULL THEN
    RETURN NULL;
  END IF;

  SELECT au.email INTO v_email
  FROM auth.users au
  WHERE au.id = v_uid;

  SELECT NULLIF(btrim(COALESCE(u.cohort, u.term)), '')
  INTO v_cohort
  FROM public."User" u
  WHERE u.id = v_uid::text
     OR (v_email IS NOT NULL AND lower(u.email) = lower(v_email))
  ORDER BY (u.id = v_uid::text) DESC
  LIMIT 1;

  RETURN v_cohort;
END;
$$;

CREATE OR REPLACE FUNCTION private.sr_is_phase_open(
  p_cohort TEXT,
  p_project_id TEXT,
  p_phase INTEGER
)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_lock_enabled BOOLEAN;
  v_unlocked_phase INTEGER;
BEGIN
  SELECT cs.phase_lock_enabled, cs.unlocked_phase
  INTO v_lock_enabled, v_unlocked_phase
  FROM public.sr_cohort_state cs
  WHERE cs.cohort = p_cohort
    AND cs.project_id = p_project_id;

  IF NOT FOUND THEN
    -- Project 01 fails closed at Phase 0 until Instructor unlocks; Project 02 runs open unless locked
    IF p_project_id = 'wispr' THEN
      RETURN TRUE;
    END IF;
    RETURN FALSE;
  END IF;

  IF COALESCE(v_lock_enabled, TRUE) = FALSE THEN
    RETURN TRUE;
  END IF;

  RETURN p_phase <= COALESCE(v_unlocked_phase, 0);
END;
$$;

REVOKE ALL ON FUNCTION private.sr_is_admin() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION private.sr_my_cohort() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION private.sr_is_phase_open(TEXT, TEXT, INTEGER) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.sr_is_admin(), private.sr_my_cohort(), private.sr_is_phase_open(TEXT, TEXT, INTEGER) TO postgres, service_role, authenticated;

-- ----------------------------------------------------------------------------
-- 3. Server-Side Enforcement Triggers
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION private.sr_touch_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sr_cohort_state_updated_at ON public.sr_cohort_state;
CREATE TRIGGER trg_sr_cohort_state_updated_at
  BEFORE UPDATE ON public.sr_cohort_state
  FOR EACH ROW EXECUTE FUNCTION private.sr_touch_updated_at();

DROP TRIGGER IF EXISTS trg_sr_learner_runs_updated_at ON public.sr_learner_runs;
CREATE TRIGGER trg_sr_learner_runs_updated_at
  BEFORE UPDATE ON public.sr_learner_runs
  FOR EACH ROW EXECUTE FUNCTION private.sr_touch_updated_at();

DROP TRIGGER IF EXISTS trg_sr_outputs_updated_at ON public.sr_outputs;
CREATE TRIGGER trg_sr_outputs_updated_at
  BEFORE UPDATE ON public.sr_outputs
  FOR EACH ROW EXECUTE FUNCTION private.sr_touch_updated_at();

DROP TRIGGER IF EXISTS trg_sr_mcq_responses_updated_at ON public.sr_mcq_responses;
CREATE TRIGGER trg_sr_mcq_responses_updated_at
  BEFORE UPDATE ON public.sr_mcq_responses
  FOR EACH ROW EXECUTE FUNCTION private.sr_touch_updated_at();

-- Enforce run_mode server-side: first run per (user_id, project_id) = 'graded',
-- subsequent runs = 'practice'; immutable ownership/cohort/run_mode for learners.
CREATE OR REPLACE FUNCTION private.sr_enforce_run_mode()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_has_prior_run BOOLEAN;
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF v_uid IS NOT NULL THEN
      NEW.user_id := v_uid;
      IF NOT private.sr_is_admin() THEN
        NEW.cohort := COALESCE(private.sr_my_cohort(), NEW.cohort);
      END IF;
    END IF;

    PERFORM pg_advisory_xact_lock(
      hashtext(COALESCE(NEW.user_id::text, '') || ':' || COALESCE(NEW.project_id, ''))
    );

    SELECT EXISTS (
      SELECT 1
      FROM public.sr_learner_runs r
      WHERE r.user_id = NEW.user_id
        AND r.project_id = NEW.project_id
    )
    INTO v_has_prior_run;

    NEW.run_mode := CASE WHEN v_has_prior_run THEN 'practice' ELSE 'graded' END;
    RETURN NEW;
  END IF;

  IF NOT private.sr_is_admin() THEN
    NEW.user_id := OLD.user_id;
    NEW.cohort := OLD.cohort;
    NEW.project_id := OLD.project_id;
    NEW.run_mode := OLD.run_mode;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sr_learner_runs_enforce_mode ON public.sr_learner_runs;
CREATE TRIGGER trg_sr_learner_runs_enforce_mode
  BEFORE INSERT OR UPDATE ON public.sr_learner_runs
  FOR EACH ROW EXECUTE FUNCTION private.sr_enforce_run_mode();

-- Enforce cohort phase locks server-side on sr_decisions and sr_outputs
CREATE OR REPLACE FUNCTION private.sr_enforce_phase_lock()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_run RECORD;
  v_unlocked_phase INTEGER := 0;
BEGIN
  SELECT r.id, r.user_id, r.cohort, r.project_id
  INTO v_run
  FROM public.sr_learner_runs r
  WHERE r.id = NEW.run_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Run % not found', NEW.run_id
      USING ERRCODE = '23503';
  END IF;

  IF TG_TABLE_NAME = 'sr_decisions' THEN
    NEW.user_id := v_run.user_id;
    NEW.cohort := v_run.cohort;
  END IF;

  IF private.sr_is_admin() THEN
    RETURN NEW;
  END IF;

  IF v_uid IS NULL OR v_run.user_id <> v_uid THEN
    RAISE EXCEPTION 'Cannot write % for another learner''s run', TG_TABLE_NAME
      USING ERRCODE = '42501';
  END IF;

  IF NOT private.sr_is_phase_open(v_run.cohort, v_run.project_id, NEW.phase) THEN
    SELECT COALESCE(cs.unlocked_phase, 0)
    INTO v_unlocked_phase
    FROM public.sr_cohort_state cs
    WHERE cs.cohort = v_run.cohort
      AND cs.project_id = v_run.project_id;

    RAISE EXCEPTION 'Phase % is locked for cohort % (unlocked_phase = %)',
      NEW.phase, v_run.cohort, COALESCE(v_unlocked_phase, 0)
      USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sr_decisions_phase_lock ON public.sr_decisions;
CREATE TRIGGER trg_sr_decisions_phase_lock
  BEFORE INSERT OR UPDATE ON public.sr_decisions
  FOR EACH ROW EXECUTE FUNCTION private.sr_enforce_phase_lock();

DROP TRIGGER IF EXISTS trg_sr_outputs_phase_lock ON public.sr_outputs;
CREATE TRIGGER trg_sr_outputs_phase_lock
  BEFORE INSERT OR UPDATE ON public.sr_outputs
  FOR EACH ROW EXECUTE FUNCTION private.sr_enforce_phase_lock();

-- ----------------------------------------------------------------------------
-- 4. Row Level Security
-- ----------------------------------------------------------------------------

ALTER TABLE public.sr_cohort_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sr_learner_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sr_decisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sr_outputs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sr_mcq_responses ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.sr_cohort_state, public.sr_learner_runs, public.sr_decisions, public.sr_outputs, public.sr_mcq_responses
  FROM PUBLIC, anon;

GRANT SELECT, INSERT, UPDATE ON public.sr_cohort_state TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.sr_learner_runs TO authenticated;
GRANT SELECT, INSERT ON public.sr_decisions TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.sr_outputs TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sr_mcq_responses TO authenticated;

-- sr_cohort_state: learners read own cohort only; ADMIN reads & updates any cohort
DROP POLICY IF EXISTS "sr_cohort_state_select" ON public.sr_cohort_state;
CREATE POLICY "sr_cohort_state_select"
  ON public.sr_cohort_state
  FOR SELECT
  TO authenticated
  USING (
    (SELECT private.sr_is_admin())
    OR cohort = (SELECT private.sr_my_cohort())
  );

DROP POLICY IF EXISTS "sr_cohort_state_insert_admin" ON public.sr_cohort_state;
CREATE POLICY "sr_cohort_state_insert_admin"
  ON public.sr_cohort_state
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT private.sr_is_admin()));

DROP POLICY IF EXISTS "sr_cohort_state_update_admin" ON public.sr_cohort_state;
CREATE POLICY "sr_cohort_state_update_admin"
  ON public.sr_cohort_state
  FOR UPDATE
  TO authenticated
  USING ((SELECT private.sr_is_admin()))
  WITH CHECK ((SELECT private.sr_is_admin()));

-- sr_learner_runs: learners insert/update/read own rows only; ADMIN reads all
DROP POLICY IF EXISTS "sr_learner_runs_select" ON public.sr_learner_runs;
CREATE POLICY "sr_learner_runs_select"
  ON public.sr_learner_runs
  FOR SELECT
  TO authenticated
  USING (
    (SELECT private.sr_is_admin())
    OR user_id = (SELECT auth.uid())
  );

DROP POLICY IF EXISTS "sr_learner_runs_insert" ON public.sr_learner_runs;
CREATE POLICY "sr_learner_runs_insert"
  ON public.sr_learner_runs
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT private.sr_is_admin())
    OR (
      user_id = (SELECT auth.uid())
      AND cohort = (SELECT private.sr_my_cohort())
    )
  );

DROP POLICY IF EXISTS "sr_learner_runs_update" ON public.sr_learner_runs;
CREATE POLICY "sr_learner_runs_update"
  ON public.sr_learner_runs
  FOR UPDATE
  TO authenticated
  USING (
    (SELECT private.sr_is_admin())
    OR user_id = (SELECT auth.uid())
  )
  WITH CHECK (
    (SELECT private.sr_is_admin())
    OR user_id = (SELECT auth.uid())
  );

-- sr_decisions: learners insert own rows & read ONLY own rows; ADMIN reads all
DROP POLICY IF EXISTS "sr_decisions_select" ON public.sr_decisions;
CREATE POLICY "sr_decisions_select"
  ON public.sr_decisions
  FOR SELECT
  TO authenticated
  USING (
    (SELECT private.sr_is_admin())
    OR user_id = (SELECT auth.uid())
  );

DROP POLICY IF EXISTS "sr_decisions_insert" ON public.sr_decisions;
CREATE POLICY "sr_decisions_insert"
  ON public.sr_decisions
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT private.sr_is_admin())
    OR (
      user_id = (SELECT auth.uid())
      AND cohort = (SELECT private.sr_my_cohort())
      AND EXISTS (
        SELECT 1
        FROM public.sr_learner_runs r
        WHERE r.id = run_id
          AND r.user_id = (SELECT auth.uid())
          AND private.sr_is_phase_open(r.cohort, r.project_id, phase)
      )
    )
  );

-- sr_outputs: learners insert/update/read own run outputs only; ADMIN reads all
DROP POLICY IF EXISTS "sr_outputs_select" ON public.sr_outputs;
CREATE POLICY "sr_outputs_select"
  ON public.sr_outputs
  FOR SELECT
  TO authenticated
  USING (
    (SELECT private.sr_is_admin())
    OR EXISTS (
      SELECT 1
      FROM public.sr_learner_runs r
      WHERE r.id = run_id
        AND r.user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "sr_outputs_insert" ON public.sr_outputs;
CREATE POLICY "sr_outputs_insert"
  ON public.sr_outputs
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT private.sr_is_admin())
    OR EXISTS (
      SELECT 1
      FROM public.sr_learner_runs r
      WHERE r.id = run_id
        AND r.user_id = (SELECT auth.uid())
        AND private.sr_is_phase_open(r.cohort, r.project_id, phase)
    )
  );

DROP POLICY IF EXISTS "sr_outputs_update" ON public.sr_outputs;
CREATE POLICY "sr_outputs_update"
  ON public.sr_outputs
  FOR UPDATE
  TO authenticated
  USING (
    (SELECT private.sr_is_admin())
    OR EXISTS (
      SELECT 1
      FROM public.sr_learner_runs r
      WHERE r.id = run_id
        AND r.user_id = (SELECT auth.uid())
    )
  )
  WITH CHECK (
    (SELECT private.sr_is_admin())
    OR EXISTS (
      SELECT 1
      FROM public.sr_learner_runs r
      WHERE r.id = run_id
        AND r.user_id = (SELECT auth.uid())
        AND private.sr_is_phase_open(r.cohort, r.project_id, phase)
    )
  );

-- sr_mcq_responses: learners manage & read ONLY own answers; ADMIN reads cohort answers
DROP POLICY IF EXISTS "sr_mcq_responses_select" ON public.sr_mcq_responses;
CREATE POLICY "sr_mcq_responses_select"
  ON public.sr_mcq_responses
  FOR SELECT
  TO authenticated
  USING (
    (SELECT private.sr_is_admin())
    OR user_id = (SELECT auth.uid())
  );

DROP POLICY IF EXISTS "sr_mcq_responses_insert" ON public.sr_mcq_responses;
CREATE POLICY "sr_mcq_responses_insert"
  ON public.sr_mcq_responses
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT private.sr_is_admin())
    OR (
      user_id = (SELECT auth.uid())
      AND cohort = (SELECT private.sr_my_cohort())
    )
  );

DROP POLICY IF EXISTS "sr_mcq_responses_update" ON public.sr_mcq_responses;
CREATE POLICY "sr_mcq_responses_update"
  ON public.sr_mcq_responses
  FOR UPDATE
  TO authenticated
  USING (
    (SELECT private.sr_is_admin())
    OR user_id = (SELECT auth.uid())
  )
  WITH CHECK (
    (SELECT private.sr_is_admin())
    OR (
      user_id = (SELECT auth.uid())
      AND cohort = (SELECT private.sr_my_cohort())
    )
  );

DROP POLICY IF EXISTS "sr_mcq_responses_delete_admin" ON public.sr_mcq_responses;
CREATE POLICY "sr_mcq_responses_delete_admin"
  ON public.sr_mcq_responses
  FOR DELETE
  TO authenticated
  USING ((SELECT private.sr_is_admin()));

-- ----------------------------------------------------------------------------
-- 5. Aggregated Decision Split RPC (Never Exposes Peer Rows)
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.sr_get_decision_splits(
  p_cohort TEXT DEFAULT NULL,
  p_project_id TEXT DEFAULT 'northstar'
)
RETURNS TABLE (
  phase INTEGER,
  decision_key TEXT,
  option_key TEXT,
  option_label TEXT,
  vote_count BIGINT,
  total_votes BIGINT,
  pct NUMERIC
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_target_cohort TEXT;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;

  IF private.sr_is_admin() THEN
    v_target_cohort := COALESCE(NULLIF(btrim(p_cohort), ''), private.sr_my_cohort());
  ELSE
    v_target_cohort := private.sr_my_cohort();
  END IF;

  IF v_target_cohort IS NULL THEN
    RETURN;
  END IF;

  RETURN QUERY
  WITH counts AS (
    SELECT
      d.phase,
      d.decision_key,
      d.option_key,
      MAX(NULLIF(d.option_label, '')) AS option_label,
      COUNT(*)::BIGINT AS vote_count
    FROM public.sr_decisions d
    JOIN public.sr_learner_runs r ON r.id = d.run_id
    WHERE d.cohort = v_target_cohort
      AND r.project_id = p_project_id
    GROUP BY d.phase, d.decision_key, d.option_key
  ),
  totals AS (
    SELECT
      c.phase,
      c.decision_key,
      SUM(c.vote_count)::BIGINT AS total_votes
    FROM counts c
    GROUP BY c.phase, c.decision_key
  )
  SELECT
    c.phase,
    c.decision_key,
    c.option_key,
    COALESCE(c.option_label, c.option_key) AS option_label,
    c.vote_count,
    t.total_votes,
    ROUND((c.vote_count::NUMERIC / NULLIF(t.total_votes, 0)) * 100, 1) AS pct
  FROM counts c
  JOIN totals t
    ON t.phase = c.phase AND t.decision_key = c.decision_key
  ORDER BY c.phase, c.decision_key, c.option_key;
END;
$$;

REVOKE ALL ON FUNCTION public.sr_get_decision_splits(TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.sr_get_decision_splits(TEXT, TEXT) TO authenticated;

-- ----------------------------------------------------------------------------
-- 6. Supabase Realtime Publication
-- ----------------------------------------------------------------------------

DO $$
DECLARE
  v_table TEXT;
BEGIN
  FOREACH v_table IN ARRAY ARRAY[
    'sr_cohort_state',
    'sr_learner_runs',
    'sr_decisions',
    'sr_outputs',
    'sr_mcq_responses'
  ]
  LOOP
    IF NOT EXISTS (
      SELECT 1
      FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime'
        AND schemaname = 'public'
        AND tablename = v_table
    ) THEN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', v_table);
    END IF;
  END LOOP;
END;
$$;
