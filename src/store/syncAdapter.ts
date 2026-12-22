import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import { getAuthSession, isAuthenticatedAdmin } from './authSession';
import {
  applyRemoteCohortPatch,
  CohortLearnerRecord,
  getCohortState,
  publishLearnerProgress,
  recordCohortDecisionSplit,
  subscribeCohortState,
} from './cohortSync';

export interface PhaseLockSnapshot {
  phaseLockEnabled: boolean;
  unlockedPhase: number;
  source: 'supabase' | 'local';
}

export interface SyncResult<T = void> {
  ok: boolean;
  data?: T;
  phaseLocked?: boolean;
  error?: string;
}

export function isSupabaseSyncActive(): boolean {
  if (!isSupabaseConfigured || !supabase) return false;
  const auth = getAuthSession();
  return auth.status === 'authenticated' && Boolean(auth.userId);
}

function formatSupabaseWriteError(
  err: { code?: string; message?: string; details?: string } | null,
  phase?: number
): { phaseLocked: boolean; error: string } {
  const rawMsg = err?.message || 'Database write failed.';
  const isPhaseLocked =
    /phase\s+\d+\s+is\s+locked/i.test(rawMsg) ||
    (err?.code === '42501' && /row-level security|policy/i.test(rawMsg));

  if (isPhaseLocked) {
    const match = rawMsg.match(/Phase\s+(\d+)\s+is\s+locked/i);
    const lockedNum = match?.[1] ?? (phase !== undefined ? String(phase) : '');
    return {
      phaseLocked: true,
      error: lockedNum
        ? `Phase ${lockedNum} is locked by your instructor. Wait for your instructor to unlock it.`
        : 'This phase is currently locked by your instructor.',
    };
  }

  return {
    phaseLocked: false,
    error: rawMsg,
  };
}

/**
 * Subscribe learners to cohort phase-lock and mentor feedback state.
 * Uses Supabase Realtime (`sr_cohort_state`) when configured;
 * falls back to `BroadcastChannel('aivalytics-sim-v2-cohort')` + `localStorage`.
 */
export function subscribeCohortPhaseLock(
  projectId: 'northstar' | 'wispr',
  cohort: string | null,
  onChange: (snapshot: PhaseLockSnapshot) => void
): () => void {
  if (!isSupabaseConfigured || !supabase || !cohort) {
    const emitLocal = () => {
      const local = getCohortState();
      onChange({
        phaseLockEnabled: local.phaseLockEnabled,
        unlockedPhase: local.unlockedPhase,
        source: 'local',
      });
    };
    emitLocal();
    return subscribeCohortState((next) => {
      onChange({
        phaseLockEnabled: next.phaseLockEnabled,
        unlockedPhase: next.unlockedPhase,
        source: 'local',
      });
    });
  }

  let active = true;

  const applyRow = (row: {
    unlocked_phase?: number | null;
    phase_lock_enabled?: boolean | null;
    mentor_feedback?: string | null;
  } | null) => {
    const defaultLocked = projectId === 'northstar';
    const lockEnabled =
      row && typeof row.phase_lock_enabled === 'boolean'
        ? row.phase_lock_enabled
        : defaultLocked;
    const unlockedPhase =
      row && typeof row.unlocked_phase === 'number'
        ? Math.max(0, Math.min(8, row.unlocked_phase))
        : projectId === 'wispr'
          ? 6
          : 0;

    applyRemoteCohortPatch({
      phaseLockEnabled: lockEnabled,
      unlockedPhase,
      mentorFeedback:
        typeof row?.mentor_feedback === 'string' && row.mentor_feedback.trim().length > 0
          ? row.mentor_feedback
          : null,
    });

    onChange({
      phaseLockEnabled: lockEnabled,
      unlockedPhase,
      source: 'supabase',
    });
  };

  const fetchInitial = async () => {
    if (!supabase || !active) return;
    const { data, error } = await supabase
      .from('sr_cohort_state')
      .select('unlocked_phase, phase_lock_enabled, mentor_feedback')
      .eq('cohort', cohort)
      .eq('project_id', projectId)
      .maybeSingle();

    if (!active) return;
    if (error) {
      applyRow(null);
      return;
    }
    applyRow(data ?? null);
  };

  void fetchInitial();

  const channel = supabase
    .channel(`sr-cohort-state:${cohort}:${projectId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'sr_cohort_state',
        filter: `cohort=eq.${cohort}`,
      },
      (payload) => {
        if (!active) return;
        const row = (payload.new || payload.old) as
          | {
              project_id?: string;
              unlocked_phase?: number;
              phase_lock_enabled?: boolean;
              mentor_feedback?: string | null;
            }
          | undefined;
        if (row?.project_id && row.project_id !== projectId) return;
        if (payload.eventType === 'DELETE') {
          applyRow(null);
          return;
        }
        applyRow(row ?? null);
      }
    )
    .subscribe();

  return () => {
    active = false;
    if (supabase) {
      void supabase.removeChannel(channel);
    }
  };
}

export interface RemoteRunResumePayload {
  isNew: boolean;
  runId: string;
  runMode: 'graded' | 'practice';
  status: 'in_progress' | 'halted' | 'completed';
  currentPhase: number;
  kpis: Record<string, unknown>;
  simState: Record<string, unknown>;
  decisions: Array<{
    id: string;
    phase: number;
    decisionKey: string;
    optionKey: string;
    optionLabel: string;
    certification: string;
    decisionType: string;
    createdAt: string;
  }>;
  outputs: Array<{
    id: string;
    phase: number;
    outputKey: string;
    content: Record<string, unknown>;
    updatedAt: string;
  }>;
}

export async function ensureLearnerRun(params: {
  projectId: 'northstar' | 'wispr';
  currentPhase: number;
  kpis: Record<string, unknown>;
  simState?: Record<string, unknown>;
  forceNewRun?: boolean;
  createIfMissing?: boolean;
  signal?: AbortSignal;
}): Promise<SyncResult<RemoteRunResumePayload>> {
  if (!isSupabaseSyncActive() || !supabase) {
    return { ok: true };
  }

  const auth = getAuthSession();
  if (!auth.userId || !auth.cohort) {
    return {
      ok: false,
      error: auth.error || 'Missing authenticated LMS cohort for this learner.',
    };
  }

  if (!params.forceNewRun) {
    let existingQuery = supabase
      .from('sr_learner_runs')
      .select('id, run_mode, status, current_phase, kpis, sim_state')
      .eq('user_id', auth.userId)
      .eq('project_id', params.projectId)
      .order('created_at', { ascending: false })
      .limit(1);
    if (params.signal) existingQuery = existingQuery.abortSignal(params.signal);

    const { data: existing, error: fetchErr } = await existingQuery.maybeSingle();

    if (params.signal?.aborted) {
      return { ok: false };
    }

    if (!fetchErr && existing?.id) {
      let decQuery = supabase
        .from('sr_decisions')
        .select('id, phase, decision_key, option_key, option_label, certification, decision_type, created_at')
        .eq('run_id', existing.id)
        .order('created_at', { ascending: true });
      let outQuery = supabase
        .from('sr_outputs')
        .select('id, phase, output_key, content, updated_at')
        .eq('run_id', existing.id)
        .order('phase', { ascending: true });
      if (params.signal) {
        decQuery = decQuery.abortSignal(params.signal);
        outQuery = outQuery.abortSignal(params.signal);
      }

      const [decRes, outRes] = await Promise.all([decQuery, outQuery]);
      if (params.signal?.aborted) {
        return { ok: false };
      }

      return {
        ok: true,
        data: {
          isNew: false,
          runId: existing.id,
          runMode: existing.run_mode === 'practice' ? 'practice' : 'graded',
          status:
            existing.status === 'halted' || existing.status === 'completed'
              ? existing.status
              : 'in_progress',
          currentPhase:
            typeof existing.current_phase === 'number'
              ? existing.current_phase
              : params.currentPhase,
          kpis: (existing.kpis ?? {}) as Record<string, unknown>,
          simState: (existing.sim_state ?? {}) as Record<string, unknown>,
          decisions: (decRes.data ?? []).map((d) => ({
            id: d.id,
            phase: d.phase,
            decisionKey: d.decision_key,
            optionKey: d.option_key,
            optionLabel: d.option_label || '',
            certification: d.certification || '',
            decisionType: d.decision_type || '',
            createdAt: d.created_at,
          })),
          outputs: (outRes.data ?? []).map((o) => ({
            id: o.id,
            phase: o.phase,
            outputKey: o.output_key,
            content: (o.content ?? {}) as Record<string, unknown>,
            updatedAt: o.updated_at,
          })),
        },
      };
    }

    if (params.createIfMissing === false) {
      return { ok: true };
    }
  }

  let insertQuery = supabase
    .from('sr_learner_runs')
    .insert({
      user_id: auth.userId,
      cohort: auth.cohort,
      project_id: params.projectId,
      current_phase: Math.max(1, Math.min(8, params.currentPhase)),
      kpis: params.kpis,
      sim_state: params.simState ?? {},
      status: 'in_progress',
    })
    .select('id, run_mode, status, current_phase, kpis, sim_state');
  if (params.signal) insertQuery = insertQuery.abortSignal(params.signal);

  const { data: inserted, error: insertErr } = await insertQuery.single();

  if (params.signal?.aborted) {
    return { ok: false };
  }

  if (insertErr || !inserted) {
    const parsed = formatSupabaseWriteError(insertErr, params.currentPhase);
    return { ok: false, phaseLocked: parsed.phaseLocked, error: parsed.error };
  }

  return {
    ok: true,
    data: {
      isNew: true,
      runId: inserted.id,
      runMode: inserted.run_mode === 'practice' ? 'practice' : 'graded',
      status: 'in_progress',
      currentPhase: inserted.current_phase ?? params.currentPhase,
      kpis: (inserted.kpis ?? params.kpis) as Record<string, unknown>,
      simState: (inserted.sim_state ?? params.simState ?? {}) as Record<string, unknown>,
      decisions: [],
      outputs: [],
    },
  };
}

export async function updateLearnerRunProgress(params: {
  runId: string | null;
  currentPhase: number;
  kpis: Record<string, unknown>;
  simState?: Record<string, unknown>;
  status: 'in_progress' | 'halted' | 'completed';
  localRecord: CohortLearnerRecord;
}): Promise<SyncResult> {
  if (!isSupabaseConfigured || !supabase) {
    publishLearnerProgress(params.localRecord);
    return { ok: true };
  }

  const auth = getAuthSession();
  if (!isSupabaseSyncActive() || !params.runId || !auth.userId) {
    return { ok: true };
  }

  const patch: Record<string, unknown> = {
    current_phase: Math.max(1, Math.min(8, params.currentPhase)),
    kpis: params.kpis,
    status: params.status,
  };
  if (params.simState !== undefined) {
    patch.sim_state = params.simState;
  }

  const { error } = await supabase
    .from('sr_learner_runs')
    .update(patch)
    .eq('id', params.runId)
    .eq('user_id', auth.userId);

  if (error) {
    const parsed = formatSupabaseWriteError(error, params.currentPhase);
    return { ok: false, phaseLocked: parsed.phaseLocked, error: parsed.error };
  }

  return { ok: true };
}

export async function saveDecisionRecord(params: {
  runId: string | null;
  phase: number;
  decisionKey: string;
  optionKey: string;
  optionLabel: string;
  certification?: string;
  decisionType?: string;
}): Promise<SyncResult> {
  if (!isSupabaseConfigured || !supabase) {
    recordCohortDecisionSplit(
      params.decisionKey,
      params.optionKey,
      params.optionLabel
    );
    return { ok: true };
  }

  if (!isSupabaseSyncActive()) {
    return { ok: true };
  }

  const auth = getAuthSession();
  if (!auth.userId || !auth.cohort || !params.runId) {
    return {
      ok: false,
      error: 'Active LMS run not initialized yet. Try re-entering the office.',
    };
  }

  const { error } = await supabase.from('sr_decisions').insert({
    run_id: params.runId,
    user_id: auth.userId,
    cohort: auth.cohort,
    phase: Math.max(1, Math.min(8, params.phase)),
    decision_key: params.decisionKey,
    option_key: params.optionKey,
    option_label: params.optionLabel,
    certification: params.certification ?? '',
    decision_type: params.decisionType ?? '',
  });

  if (error) {
    const parsed = formatSupabaseWriteError(error, params.phase);
    return { ok: false, phaseLocked: parsed.phaseLocked, error: parsed.error };
  }

  return { ok: true };
}

export async function saveOutputRecord(params: {
  runId: string | null;
  phase: number;
  outputKey: string;
  content: Record<string, unknown>;
}): Promise<SyncResult> {
  if (!isSupabaseSyncActive() || !supabase) {
    return { ok: true };
  }

  if (!params.runId) {
    return {
      ok: false,
      error: 'Active LMS run not initialized yet. Try re-entering the office.',
    };
  }

  const { error } = await supabase.from('sr_outputs').upsert(
    {
      run_id: params.runId,
      phase: Math.max(1, Math.min(8, params.phase)),
      output_key: params.outputKey,
      content: params.content,
    },
    { onConflict: 'run_id,phase,output_key' }
  );

  if (error) {
    const parsed = formatSupabaseWriteError(error, params.phase);
    return { ok: false, phaseLocked: parsed.phaseLocked, error: parsed.error };
  }

  return { ok: true };
}

// ============================================================================
// Instructor Live-Class Data, Phase Controls & Realtime (ADMIN)
// ============================================================================

export interface InstructorLearnerRunRow {
  runId: string;
  userId: string;
  learnerName: string;
  learnerEmail: string;
  cohort: string;
  runMode: 'graded' | 'practice';
  status: 'in_progress' | 'halted' | 'completed';
  currentPhase: number;
  phaseLabel: string;
  resolutionTime: number;
  pricePerComplaint: number;
  deliveryMargin: number;
  budget: number;
  daysRemaining: number;
  clientTrust: number;
  teamMorale: number;
  wrongFraudDecisions: number;
  progress: number;
  latestDecision: string;
  updatedAt: string;
}

export interface InstructorOutputRow {
  id: string;
  runId: string;
  phase: number;
  outputKey: string;
  content: Record<string, unknown>;
  updatedAt: string;
}

export interface InstructorDecisionRow {
  id: string;
  runId: string;
  userId: string;
  learnerName: string;
  learnerEmail: string;
  cohort: string;
  runMode: 'graded' | 'practice';
  phase: number;
  decisionKey: string;
  optionKey: string;
  optionLabel: string;
  certification: string;
  decisionType: string;
  createdAt: string;
}

export interface InstructorSplitRow {
  phase: number;
  decisionKey: string;
  optionKey: string;
  optionLabel: string;
  voteCount: number;
  totalVotes: number;
  pct: number;
}

export interface InstructorCohortSnapshot {
  unlockedPhase: number;
  phaseLockEnabled: boolean;
  mentorFeedback: string | null;
  runs: InstructorLearnerRunRow[];
  decisions: InstructorDecisionRow[];
  splits: InstructorSplitRow[];
  outputsByRun: Record<string, InstructorOutputRow[]>;
}

export async function fetchAvailableCohorts(): Promise<string[]> {
  if (!isSupabaseConfigured || !supabase || !isAuthenticatedAdmin()) {
    return [];
  }

  const set = new Set<string>();
  const [usersRes, statesRes, runsRes] = await Promise.all([
    supabase.from('User').select('cohort, term'),
    supabase.from('sr_cohort_state').select('cohort'),
    supabase.from('sr_learner_runs').select('cohort'),
  ]);

  for (const row of usersRes.data ?? []) {
    const val = (row.cohort || row.term || '').trim();
    if (val) set.add(val);
  }
  for (const row of statesRes.data ?? []) {
    if (row.cohort?.trim()) set.add(row.cohort.trim());
  }
  for (const row of runsRes.data ?? []) {
    if (row.cohort?.trim()) set.add(row.cohort.trim());
  }

  return Array.from(set).sort();
}

async function upsertCohortStateFields(
  cohort: string,
  projectId: 'northstar' | 'wispr',
  patch: Record<string, unknown>
): Promise<SyncResult> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Instructor Admin access requires Supabase LMS authentication.' };
  }
  if (!isAuthenticatedAdmin()) {
    return { ok: false, error: 'Instructor Admin access required (ADMIN role).' };
  }

  const auth = getAuthSession();
  const { data: existing } = await supabase
    .from('sr_cohort_state')
    .select('unlocked_phase, phase_lock_enabled, mentor_feedback')
    .eq('cohort', cohort)
    .eq('project_id', projectId)
    .maybeSingle();

  const { error } = await supabase.from('sr_cohort_state').upsert(
    {
      cohort,
      project_id: projectId,
      unlocked_phase: existing?.unlocked_phase ?? (projectId === 'wispr' ? 6 : 0),
      phase_lock_enabled: existing?.phase_lock_enabled ?? (projectId === 'northstar'),
      mentor_feedback: existing?.mentor_feedback ?? null,
      ...patch,
      updated_by: auth.userId,
    },
    { onConflict: 'cohort,project_id' }
  );

  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

export async function setRemoteCohortPhaseLock(
  cohort: string,
  projectId: 'northstar' | 'wispr',
  phaseLockEnabled: boolean,
  unlockedPhase: number
): Promise<SyncResult> {
  return upsertCohortStateFields(cohort, projectId, {
    phase_lock_enabled: phaseLockEnabled,
    unlocked_phase: Math.max(0, Math.min(8, unlockedPhase)),
  });
}

export async function sendRemoteMentorFeedback(
  cohort: string,
  projectId: 'northstar' | 'wispr',
  text: string
): Promise<SyncResult> {
  const trimmed = text.trim();
  return upsertCohortStateFields(cohort, projectId, {
    mentor_feedback: trimmed.length > 0 ? trimmed : null,
  });
}

export async function fetchInstructorCohortSnapshot(
  cohort: string,
  projectId: 'northstar' | 'wispr'
): Promise<SyncResult<InstructorCohortSnapshot>> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase not configured.' };
  }
  if (!isAuthenticatedAdmin()) {
    return { ok: false, error: 'Instructor Admin access required (ADMIN role).' };
  }

  const [stateRes, runsRes, usersRes, splitsRes] = await Promise.all([
    supabase
      .from('sr_cohort_state')
      .select('unlocked_phase, phase_lock_enabled, mentor_feedback')
      .eq('cohort', cohort)
      .eq('project_id', projectId)
      .maybeSingle(),
    supabase
      .from('sr_learner_runs')
      .select('id, user_id, cohort, project_id, run_mode, current_phase, kpis, status, updated_at')
      .eq('cohort', cohort)
      .eq('project_id', projectId)
      .order('updated_at', { ascending: false }),
    supabase.from('User').select('id, email, fullName, cohort, term'),
    supabase.rpc('sr_get_decision_splits', {
      p_cohort: cohort,
      p_project_id: projectId,
    }),
  ]);

  if (runsRes.error) {
    return { ok: false, error: runsRes.error.message };
  }

  const userById = new Map<string, { fullName: string; email: string }>();
  for (const u of usersRes.data ?? []) {
    userById.set(u.id, {
      fullName: u.fullName || u.email || 'Learner',
      email: u.email || '',
    });
  }

  const rawRuns = runsRes.data ?? [];
  const runIds = rawRuns.map((r) => r.id);

  const [decisionsRes, outputsRes] =
    runIds.length > 0
      ? await Promise.all([
          supabase
            .from('sr_decisions')
            .select(
              'id, run_id, user_id, cohort, phase, decision_key, option_key, option_label, certification, decision_type, created_at'
            )
            .in('run_id', runIds)
            .order('created_at', { ascending: true }),
          supabase
            .from('sr_outputs')
            .select('id, run_id, phase, output_key, content, updated_at')
            .in('run_id', runIds)
            .order('phase', { ascending: true }),
        ])
      : [{ data: [], error: null }, { data: [], error: null }];

  const runs: InstructorLearnerRunRow[] = rawRuns.map((r) => {
    const k = (r.kpis ?? {}) as Record<string, unknown>;
    const profile = userById.get(r.user_id);
    const num = (v: unknown, fallback: number) =>
      typeof v === 'number' ? v : fallback;
    const str = (v: unknown, fallback: string) =>
      typeof v === 'string' && v.trim() ? v : fallback;
    return {
      runId: r.id,
      userId: r.user_id,
      learnerName:
        profile?.fullName ||
        str(k.learnerName, `Learner ${String(r.user_id).slice(0, 6)}`),
      learnerEmail: profile?.email || str(k.learnerEmail, ''),
      cohort: r.cohort,
      runMode: r.run_mode === 'practice' ? 'practice' : 'graded',
      status:
        r.status === 'halted' || r.status === 'completed'
          ? r.status
          : 'in_progress',
      currentPhase: r.current_phase ?? 1,
      phaseLabel: str(k.phaseLabel, `Phase ${r.current_phase ?? 1}`),
      resolutionTime: num(k.resolutionTime, projectId === 'northstar' ? 72 : 40),
      pricePerComplaint: num(k.pricePerComplaint, projectId === 'northstar' ? 12 : 0),
      deliveryMargin: num(k.deliveryMargin, projectId === 'northstar' ? 22 : 0),
      budget: num(k.budget, projectId === 'northstar' ? 150000 : 500000),
      daysRemaining: num(k.daysRemaining, 30),
      clientTrust: num(k.clientTrust, projectId === 'northstar' ? 60 : 70),
      teamMorale: num(k.teamMorale, projectId === 'northstar' ? 65 : 75),
      wrongFraudDecisions: num(k.wrongFraudDecisions, 0),
      progress: num(k.progress, 0),
      latestDecision: str(k.latestDecision, 'Session started'),
      updatedAt: r.updated_at,
    };
  });

  const runById = new Map(runs.map((r) => [r.runId, r]));
  const decisions: InstructorDecisionRow[] = (decisionsRes.data ?? []).map((d) => {
    const run = runById.get(d.run_id);
    const profile = userById.get(d.user_id);
    return {
      id: d.id,
      runId: d.run_id,
      userId: d.user_id,
      learnerName:
        run?.learnerName ||
        profile?.fullName ||
        `Learner ${String(d.user_id).slice(0, 6)}`,
      learnerEmail: run?.learnerEmail || profile?.email || '',
      cohort: d.cohort,
      runMode: run?.runMode || 'graded',
      phase: d.phase,
      decisionKey: d.decision_key,
      optionKey: d.option_key,
      optionLabel: d.option_label || d.option_key,
      certification: d.certification || '',
      decisionType: d.decision_type || '',
      createdAt: d.created_at,
    };
  });

  const outputsByRun: Record<string, InstructorOutputRow[]> = {};
  for (const o of outputsRes.data ?? []) {
    if (!outputsByRun[o.run_id]) outputsByRun[o.run_id] = [];
    outputsByRun[o.run_id].push({
      id: o.id,
      runId: o.run_id,
      phase: o.phase,
      outputKey: o.output_key,
      content: (o.content ?? {}) as Record<string, unknown>,
      updatedAt: o.updated_at,
    });
  }

  const splits: InstructorSplitRow[] = (
    (splitsRes.data as Array<{
      phase: number;
      decision_key: string;
      option_key: string;
      option_label: string;
      vote_count: number;
      total_votes: number;
      pct: number;
    }>) ?? []
  ).map((s) => ({
    phase: s.phase,
    decisionKey: s.decision_key,
    optionKey: s.option_key,
    optionLabel: s.option_label || s.option_key,
    voteCount: Number(s.vote_count),
    totalVotes: Number(s.total_votes),
    pct: Number(s.pct),
  }));

  const defaultLock = projectId === 'northstar';
  return {
    ok: true,
    data: {
      unlockedPhase:
        typeof stateRes.data?.unlocked_phase === 'number'
          ? stateRes.data.unlocked_phase
          : projectId === 'wispr'
            ? 6
            : 0,
      phaseLockEnabled:
        typeof stateRes.data?.phase_lock_enabled === 'boolean'
          ? stateRes.data.phase_lock_enabled
          : defaultLock,
      mentorFeedback:
        typeof stateRes.data?.mentor_feedback === 'string' &&
        stateRes.data.mentor_feedback.trim().length > 0
          ? stateRes.data.mentor_feedback
          : null,
      runs,
      decisions,
      splits,
      outputsByRun,
    },
  };
}

export function subscribeInstructorCohort(
  cohort: string,
  onUpdate: () => void
): () => void {
  if (!isSupabaseConfigured || !supabase || !cohort || !isAuthenticatedAdmin()) {
    return () => {};
  }

  let active = true;
  let debounceTimer: ReturnType<typeof setTimeout> | null = null;

  const scheduleUpdate = () => {
    if (!active) return;
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      debounceTimer = null;
      if (active) onUpdate();
    }, 150);
  };

  const channel = supabase
    .channel(`sr-instructor:${cohort}`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'sr_cohort_state', filter: `cohort=eq.${cohort}` },
      scheduleUpdate
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'sr_learner_runs', filter: `cohort=eq.${cohort}` },
      scheduleUpdate
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'sr_decisions', filter: `cohort=eq.${cohort}` },
      scheduleUpdate
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'sr_outputs' },
      scheduleUpdate
    )
    .subscribe();

  return () => {
    active = false;
    if (debounceTimer) {
      clearTimeout(debounceTimer);
      debounceTimer = null;
    }
    if (supabase) {
      void supabase.removeChannel(channel);
    }
  };
}

function escapeCsvCell(val: unknown): string {
  const str = String(val ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportCsvDownload(
  filename: string,
  headers: string[],
  rows: unknown[][]
): void {
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((r) => r.map(escapeCsvCell).join(',')),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
