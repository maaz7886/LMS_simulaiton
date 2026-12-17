'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  GateSubmission,
  LearnerProfile,
  OptionKey,
  PortfolioProject,
  SimulationGate,
} from '@/types/situationRoom';
import {
  SEED_PORTFOLIO_PROJECTS,
  SEED_WISPR_FLOW_GATES,
} from '@/data/situationRoomSeed';
import { isSupabaseConfigured, supabase } from '@/lib/supabase/client';

const STORAGE_KEYS = {
  PROJECTS: 'sr_projects_v1',
  GATES: 'sr_gates_v1',
  SUBMISSIONS: 'sr_submissions_v1',
  LEARNER: 'sr_learner_profile_v1',
};

const CHANNEL_NAME = 'aivalytics-situation-room-sync';

interface SubmitDecisionInput {
  projectSlug: string;
  gateId: string;
  gateNumber: number;
  selectedOption: OptionKey;
  rationale: string;
}

interface SituationRoomContextValue {
  projects: PortfolioProject[];
  gates: SimulationGate[];
  submissions: GateSubmission[];
  learnerProfile: LearnerProfile | null;
  isLoading: boolean;
  isRealtimeConnected: boolean;
  saveLearnerProfile: (profile: LearnerProfile) => void;
  clearLearnerProfile: () => void;
  submitDecision: (input: SubmitDecisionInput) => Promise<{ ok: boolean; error?: string }>;
  unlockGate: (gateId: string) => Promise<void>;
  startGateTimer: (gateId: string, seconds?: number) => Promise<void>;
  lockAndRevealConsequence: (gateId: string) => Promise<void>;
  resetGate: (gateId: string) => Promise<void>;
  upsertGate: (gate: SimulationGate) => Promise<void>;
  toggleProjectStatus: (slug: string, status: 'ACTIVE' | 'COMING_SOON') => Promise<void>;
}

const SituationRoomContext = createContext<SituationRoomContextValue | undefined>(undefined);

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const SituationRoomProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [projects, setProjects] = useState<PortfolioProject[]>(SEED_PORTFOLIO_PROJECTS);
  const [gates, setGates] = useState<SimulationGate[]>(SEED_WISPR_FLOW_GATES);
  const [submissions, setSubmissions] = useState<GateSubmission[]>([]);
  const [learnerProfile, setLearnerProfile] = useState<LearnerProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRealtimeConnected, setIsRealtimeConnected] = useState(false);

  const broadcastSync = useCallback((type: 'SYNC_ALL') => {
    if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') return;
    try {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      ch.postMessage({ type, at: Date.now() });
      ch.close();
    } catch {
      // Ignore BroadcastChannel errors in restricted contexts
    }
  }, []);

  const loadFromLocalStorage = useCallback(() => {
    if (typeof window === 'undefined') return;
    const storedProjects = safeParse<PortfolioProject[]>(
      localStorage.getItem(STORAGE_KEYS.PROJECTS),
      SEED_PORTFOLIO_PROJECTS
    );
    const storedGates = safeParse<SimulationGate[]>(
      localStorage.getItem(STORAGE_KEYS.GATES),
      SEED_WISPR_FLOW_GATES
    );
    const storedSubs = safeParse<GateSubmission[]>(
      localStorage.getItem(STORAGE_KEYS.SUBMISSIONS),
      []
    );
    const storedLearner = safeParse<LearnerProfile | null>(
      localStorage.getItem(STORAGE_KEYS.LEARNER),
      null
    );

    if (!localStorage.getItem(STORAGE_KEYS.PROJECTS)) {
      localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(SEED_PORTFOLIO_PROJECTS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.GATES)) {
      localStorage.setItem(STORAGE_KEYS.GATES, JSON.stringify(SEED_WISPR_FLOW_GATES));
    }

    setProjects(storedProjects);
    setGates(storedGates);
    setSubmissions(storedSubs);
    setLearnerProfile(storedLearner);
    setIsRealtimeConnected(true);
    setIsLoading(false);
  }, []);

  const fetchFromSupabase = useCallback(async () => {
    try {
      const [projRes, gateRes, subRes] = await Promise.all([
        supabase.from('sr_projects').select('*').order('created_at', { ascending: true }),
        supabase.from('sr_gates').select('*').order('gate_number', { ascending: true }),
        supabase.from('sr_submissions').select('*').order('submitted_at', { ascending: false }),
      ]);

      if (!projRes.error && projRes.data && projRes.data.length > 0) {
        setProjects(
          projRes.data.map((row) => ({
            slug: row.slug,
            name: row.name,
            tagline: row.tagline,
            category: row.category,
            status: row.status,
            valuation: row.valuation ?? undefined,
            employees: row.employees ?? undefined,
            growth: row.growth ?? undefined,
            teamNote: row.team_note ?? undefined,
            ceoMandate: row.ceo_mandate ?? undefined,
            stakeholders: row.stakeholders ?? [],
          }))
        );
      } else if (!projRes.error && (!projRes.data || projRes.data.length === 0)) {
        // Auto-seed projects if table is empty
        await supabase.from('sr_projects').upsert(
          SEED_PORTFOLIO_PROJECTS.map((p) => ({
            slug: p.slug,
            name: p.name,
            tagline: p.tagline,
            category: p.category,
            status: p.status,
            valuation: p.valuation ?? null,
            employees: p.employees ?? null,
            growth: p.growth ?? null,
            team_note: p.teamNote ?? null,
            ceo_mandate: p.ceoMandate ?? null,
            stakeholders: p.stakeholders,
          }))
        );
      }

      if (!gateRes.error && gateRes.data && gateRes.data.length > 0) {
        setGates(
          gateRes.data.map((row) => ({
            id: row.id,
            projectSlug: row.project_slug,
            gateNumber: row.gate_number,
            title: row.title,
            certificationBadge: row.certification_badge,
            scenario: row.scenario,
            options: row.options ?? [],
            optimalOption: row.optimal_option,
            isUnlocked: row.is_unlocked,
            isLockedForDebrief: row.is_locked_for_debrief,
            timerEndsAt: row.timer_ends_at,
            debriefSummary: row.debrief_summary ?? '',
          }))
        );
      } else if (!gateRes.error && (!gateRes.data || gateRes.data.length === 0)) {
        await supabase.from('sr_gates').upsert(
          SEED_WISPR_FLOW_GATES.map((g) => ({
            id: g.id,
            project_slug: g.projectSlug,
            gate_number: g.gateNumber,
            title: g.title,
            certification_badge: g.certificationBadge,
            scenario: g.scenario,
            options: g.options,
            optimal_option: g.optimalOption,
            is_unlocked: g.isUnlocked,
            is_locked_for_debrief: g.isLockedForDebrief,
            timer_ends_at: g.timerEndsAt,
            debrief_summary: g.debriefSummary,
          }))
        );
      }

      if (!subRes.error && subRes.data) {
        setSubmissions(
          subRes.data.map((row) => ({
            id: row.id,
            projectSlug: row.project_slug,
            gateId: row.gate_id,
            gateNumber: row.gate_number,
            learnerName: row.learner_name,
            learnerEmail: row.learner_email,
            team: row.team,
            track: row.track,
            selectedOption: row.selected_option,
            rationale: row.rationale ?? '',
            submittedAt: row.submitted_at,
          }))
        );
      }
    } catch {
      // Fallback to local state if Supabase request fails
      loadFromLocalStorage();
    } finally {
      setIsLoading(false);
    }
  }, [loadFromLocalStorage]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const storedLearner = safeParse<LearnerProfile | null>(
      localStorage.getItem(STORAGE_KEYS.LEARNER),
      null
    );
    if (storedLearner) {
      setLearnerProfile(storedLearner);
    }

    if (!isSupabaseConfigured) {
      loadFromLocalStorage();

      const handleStorage = (e: StorageEvent) => {
        if (
          e.key === STORAGE_KEYS.PROJECTS ||
          e.key === STORAGE_KEYS.GATES ||
          e.key === STORAGE_KEYS.SUBMISSIONS
        ) {
          loadFromLocalStorage();
        }
      };
      window.addEventListener('storage', handleStorage);

      let ch: BroadcastChannel | null = null;
      if (typeof BroadcastChannel !== 'undefined') {
        ch = new BroadcastChannel(CHANNEL_NAME);
        ch.onmessage = () => {
          loadFromLocalStorage();
        };
      }

      return () => {
        window.removeEventListener('storage', handleStorage);
        if (ch) ch.close();
      };
    }

    fetchFromSupabase();

    const channel = supabase
      .channel('situation-room-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'sr_projects' },
        () => fetchFromSupabase()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'sr_gates' },
        () => fetchFromSupabase()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'sr_submissions' },
        () => fetchFromSupabase()
      )
      .subscribe((status) => {
        setIsRealtimeConnected(status === 'SUBSCRIBED');
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchFromSupabase, loadFromLocalStorage]);

  const saveLearnerProfile = useCallback((profile: LearnerProfile) => {
    setLearnerProfile(profile);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.LEARNER, JSON.stringify(profile));
    }
  }, []);

  const clearLearnerProfile = useCallback(() => {
    setLearnerProfile(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEYS.LEARNER);
    }
  }, []);

  const persistLocalGates = useCallback(
    (nextGates: SimulationGate[]) => {
      setGates(nextGates);
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.GATES, JSON.stringify(nextGates));
        broadcastSync('SYNC_ALL');
      }
    },
    [broadcastSync]
  );

  const persistLocalSubmissions = useCallback(
    (nextSubs: GateSubmission[]) => {
      setSubmissions(nextSubs);
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.SUBMISSIONS, JSON.stringify(nextSubs));
        broadcastSync('SYNC_ALL');
      }
    },
    [broadcastSync]
  );

  const persistLocalProjects = useCallback(
    (nextProjects: PortfolioProject[]) => {
      setProjects(nextProjects);
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(nextProjects));
        broadcastSync('SYNC_ALL');
      }
    },
    [broadcastSync]
  );

  const submitDecision = useCallback(
    async (input: SubmitDecisionInput): Promise<{ ok: boolean; error?: string }> => {
      if (!learnerProfile) {
        return { ok: false, error: 'Please complete your learner profile first.' };
      }

      const targetGate = gates.find((g) => g.id === input.gateId);
      if (!targetGate || !targetGate.isUnlocked) {
        return { ok: false, error: 'This gate is currently locked.' };
      }
      if (targetGate.isLockedForDebrief) {
        return { ok: false, error: 'Submissions are locked for instructor debrief.' };
      }

      const alreadySubmitted = submissions.some(
        (s) =>
          s.gateId === input.gateId &&
          s.learnerEmail.toLowerCase() === learnerProfile.email.toLowerCase()
      );
      if (alreadySubmitted) {
        return { ok: false, error: 'Decision already locked for this gate.' };
      }

      const newSubmission: GateSubmission = {
        id:
          typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : `sub-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        projectSlug: input.projectSlug,
        gateId: input.gateId,
        gateNumber: input.gateNumber,
        learnerName: learnerProfile.fullName.trim(),
        learnerEmail: learnerProfile.email.trim().toLowerCase(),
        team: learnerProfile.team,
        track: learnerProfile.track,
        selectedOption: input.selectedOption,
        rationale: input.rationale.trim(),
        submittedAt: new Date().toISOString(),
      };

      if (!isSupabaseConfigured) {
        persistLocalSubmissions([newSubmission, ...submissions]);
        return { ok: true };
      }

      const { error } = await supabase.from('sr_submissions').insert({
        project_slug: newSubmission.projectSlug,
        gate_id: newSubmission.gateId,
        gate_number: newSubmission.gateNumber,
        learner_name: newSubmission.learnerName,
        learner_email: newSubmission.learnerEmail,
        team: newSubmission.team,
        track: newSubmission.track,
        selected_option: newSubmission.selectedOption,
        rationale: newSubmission.rationale,
        submitted_at: newSubmission.submittedAt,
      });

      if (error) {
        return { ok: false, error: error.message };
      }
      await fetchFromSupabase();
      return { ok: true };
    },
    [fetchFromSupabase, gates, learnerProfile, persistLocalSubmissions, submissions]
  );

  const unlockGate = useCallback(
    async (gateId: string) => {
      if (!isSupabaseConfigured) {
        persistLocalGates(
          gates.map((g) =>
            g.id === gateId
              ? { ...g, isUnlocked: true, isLockedForDebrief: false }
              : g
          )
        );
        return;
      }
      await supabase
        .from('sr_gates')
        .update({
          is_unlocked: true,
          is_locked_for_debrief: false,
          updated_at: new Date().toISOString(),
        })
        .eq('id', gateId);
      await fetchFromSupabase();
    },
    [fetchFromSupabase, gates, persistLocalGates]
  );

  const startGateTimer = useCallback(
    async (gateId: string, seconds = 180) => {
      const endsAt = new Date(Date.now() + seconds * 1000).toISOString();
      if (!isSupabaseConfigured) {
        persistLocalGates(
          gates.map((g) =>
            g.id === gateId
              ? { ...g, isUnlocked: true, isLockedForDebrief: false, timerEndsAt: endsAt }
              : g
          )
        );
        return;
      }
      await supabase
        .from('sr_gates')
        .update({
          is_unlocked: true,
          is_locked_for_debrief: false,
          timer_ends_at: endsAt,
          updated_at: new Date().toISOString(),
        })
        .eq('id', gateId);
      await fetchFromSupabase();
    },
    [fetchFromSupabase, gates, persistLocalGates]
  );

  const lockAndRevealConsequence = useCallback(
    async (gateId: string) => {
      if (!isSupabaseConfigured) {
        persistLocalGates(
          gates.map((g) =>
            g.id === gateId
              ? { ...g, isUnlocked: true, isLockedForDebrief: true, timerEndsAt: null }
              : g
          )
        );
        return;
      }
      await supabase
        .from('sr_gates')
        .update({
          is_unlocked: true,
          is_locked_for_debrief: true,
          timer_ends_at: null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', gateId);
      await fetchFromSupabase();
    },
    [fetchFromSupabase, gates, persistLocalGates]
  );

  const resetGate = useCallback(
    async (gateId: string) => {
      if (!isSupabaseConfigured) {
        persistLocalSubmissions(submissions.filter((s) => s.gateId !== gateId));
        persistLocalGates(
          gates.map((g) =>
            g.id === gateId
              ? { ...g, isUnlocked: true, isLockedForDebrief: false, timerEndsAt: null }
              : g
          )
        );
        return;
      }
      await supabase.from('sr_submissions').delete().eq('gate_id', gateId);
      await supabase
        .from('sr_gates')
        .update({
          is_unlocked: true,
          is_locked_for_debrief: false,
          timer_ends_at: null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', gateId);
      await fetchFromSupabase();
    },
    [fetchFromSupabase, gates, persistLocalGates, persistLocalSubmissions, submissions]
  );

  const upsertGate = useCallback(
    async (gate: SimulationGate) => {
      if (!isSupabaseConfigured) {
        const exists = gates.some((g) => g.id === gate.id);
        const next = exists
          ? gates.map((g) => (g.id === gate.id ? gate : g))
          : [...gates, gate];
        next.sort((a, b) => a.gateNumber - b.gateNumber);
        persistLocalGates(next);
        return;
      }
      await supabase.from('sr_gates').upsert({
        id: gate.id,
        project_slug: gate.projectSlug,
        gate_number: gate.gateNumber,
        title: gate.title,
        certification_badge: gate.certificationBadge,
        scenario: gate.scenario,
        options: gate.options,
        optimal_option: gate.optimalOption,
        is_unlocked: gate.isUnlocked,
        is_locked_for_debrief: gate.isLockedForDebrief,
        timer_ends_at: gate.timerEndsAt,
        debrief_summary: gate.debriefSummary,
        updated_at: new Date().toISOString(),
      });
      await fetchFromSupabase();
    },
    [fetchFromSupabase, gates, persistLocalGates]
  );

  const toggleProjectStatus = useCallback(
    async (slug: string, status: 'ACTIVE' | 'COMING_SOON') => {
      if (!isSupabaseConfigured) {
        persistLocalProjects(
          projects.map((p) => (p.slug === slug ? { ...p, status } : p))
        );
        return;
      }
      await supabase.from('sr_projects').update({ status }).eq('slug', slug);
      await fetchFromSupabase();
    },
    [fetchFromSupabase, persistLocalProjects, projects]
  );

  const value = useMemo<SituationRoomContextValue>(
    () => ({
      projects,
      gates,
      submissions,
      learnerProfile,
      isLoading,
      isRealtimeConnected,
      saveLearnerProfile,
      clearLearnerProfile,
      submitDecision,
      unlockGate,
      startGateTimer,
      lockAndRevealConsequence,
      resetGate,
      upsertGate,
      toggleProjectStatus,
    }),
    [
      projects,
      gates,
      submissions,
      learnerProfile,
      isLoading,
      isRealtimeConnected,
      saveLearnerProfile,
      clearLearnerProfile,
      submitDecision,
      unlockGate,
      startGateTimer,
      lockAndRevealConsequence,
      resetGate,
      upsertGate,
      toggleProjectStatus,
    ]
  );

  return (
    <SituationRoomContext.Provider value={value}>
      {children}
    </SituationRoomContext.Provider>
  );
};

export function useSituationRoom(): SituationRoomContextValue {
  const ctx = useContext(SituationRoomContext);
  if (!ctx) {
    throw new Error('useSituationRoom must be used within a SituationRoomProvider');
  }
  return ctx;
}
