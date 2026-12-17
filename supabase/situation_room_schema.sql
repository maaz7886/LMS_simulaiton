-- AIValytics Situation Room — Supabase PostgreSQL + Realtime Schema
-- Run this in your Supabase SQL Editor when connecting a live Supabase project.

-- 1. Portfolio Company Simulations
CREATE TABLE IF NOT EXISTS public.sr_projects (
  slug TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  tagline TEXT NOT NULL,
  category TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'COMING_SOON' CHECK (status IN ('ACTIVE', 'COMING_SOON')),
  valuation TEXT,
  employees TEXT,
  growth TEXT,
  team_note TEXT,
  ceo_mandate TEXT,
  stakeholders JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Certification Decision Gates
CREATE TABLE IF NOT EXISTS public.sr_gates (
  id TEXT PRIMARY KEY,
  project_slug TEXT NOT NULL REFERENCES public.sr_projects(slug) ON DELETE CASCADE,
  gate_number INTEGER NOT NULL,
  title TEXT NOT NULL,
  certification_badge TEXT NOT NULL,
  scenario TEXT NOT NULL,
  options JSONB NOT NULL DEFAULT '[]'::jsonb,
  optimal_option TEXT NOT NULL CHECK (optimal_option IN ('A', 'B', 'C', 'D')),
  is_unlocked BOOLEAN NOT NULL DEFAULT FALSE,
  is_locked_for_debrief BOOLEAN NOT NULL DEFAULT FALSE,
  timer_ends_at TIMESTAMPTZ,
  debrief_summary TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (project_slug, gate_number)
);

-- 3. Learner Submissions (Real-Time Cold-Call & Heatmap Feed)
CREATE TABLE IF NOT EXISTS public.sr_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_slug TEXT NOT NULL REFERENCES public.sr_projects(slug) ON DELETE CASCADE,
  gate_id TEXT NOT NULL REFERENCES public.sr_gates(id) ON DELETE CASCADE,
  gate_number INTEGER NOT NULL,
  learner_name TEXT NOT NULL,
  learner_email TEXT NOT NULL,
  team TEXT NOT NULL,
  track TEXT NOT NULL CHECK (track IN ('Explore', 'Grow', 'Lead')),
  selected_option TEXT NOT NULL CHECK (selected_option IN ('A', 'B', 'C', 'D')),
  rationale TEXT NOT NULL DEFAULT '',
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (gate_id, learner_email)
);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.sr_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sr_gates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sr_submissions ENABLE ROW LEVEL SECURITY;

-- Policies for cohort live simulation (anon + authenticated)
CREATE POLICY "sr_projects_read_all" ON public.sr_projects
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "sr_projects_write_all" ON public.sr_projects
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

CREATE POLICY "sr_gates_read_all" ON public.sr_gates
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "sr_gates_write_all" ON public.sr_gates
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

CREATE POLICY "sr_submissions_read_all" ON public.sr_submissions
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "sr_submissions_insert_all" ON public.sr_submissions
  FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "sr_submissions_delete_all" ON public.sr_submissions
  FOR DELETE TO anon, authenticated USING (true);

-- 5. Enable Supabase Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.sr_projects;
ALTER PUBLICATION supabase_realtime ADD TABLE public.sr_gates;
ALTER PUBLICATION supabase_realtime ADD TABLE public.sr_submissions;
