import { isAivalyticsProdDomain, isSupabaseConfigured } from '../lib/supabaseClient';
import { getAuthSession, isAuthenticatedAdmin } from './authSession';

export interface CohortDecisionSummary {
  phase: string;
  certification: string;
  type: string;
  choiceLabel: string;
  timestamp: string;
}

export interface CohortLearnerRecord {
  id: string;
  name: string;
  team: string;
  project?: 'northstar' | 'wispr';
  currentPhase?: number;
  phaseLabel: string;
  certification: string;
  researchTime: number;
  costPerComplaint?: number;
  deliveryMargin?: number;
  daysRemaining?: number;
  wrongFraudDecisions?: number;
  runMode?: 'graded' | 'practice';
  trust: number;
  morale: number;
  budget: number;
  progress: number;
  decisionCount: number;
  latestDecision: string;
  decisions: CohortDecisionSummary[];
  updatedAt: number;
}

export interface CohortSharedState {
  learners: Record<string, CohortLearnerRecord>;
  mentorFeedback: string | null;
  phaseLockEnabled: boolean;
  unlockedPhase: number;
  decisionSplits: Record<string, Record<string, { label: string; count: number }>>;
}

export const COHORT_STORAGE_KEY = 'aivalytics-sim-v2-cohort';
export const COHORT_CHANNEL_NAME = 'aivalytics-sim-v2-cohort';
const LEARNER_ID_KEY = 'aivalytics-sim-v2-learner-id';

const INITIAL_COHORT_STATE: CohortSharedState = {
  learners: {},
  mentorFeedback: null,
  phaseLockEnabled: false,
  unlockedPhase: 1,
  decisionSplits: {},
};

const listeners = new Set<(state: CohortSharedState) => void>();
let remoteMirrorState: CohortSharedState = {
  ...INITIAL_COHORT_STATE,
  phaseLockEnabled: isSupabaseConfigured,
  unlockedPhase: isSupabaseConfigured ? 0 : 1,
};
let broadcastChannel: BroadcastChannel | null = null;
let listenersAttached = false;

function getChannel(): BroadcastChannel | null {
  if (isSupabaseConfigured || typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') {
    return null;
  }
  if (!broadcastChannel) {
    broadcastChannel = new BroadcastChannel(COHORT_CHANNEL_NAME);
  }
  return broadcastChannel;
}

function normalizeState(raw: unknown): CohortSharedState {
  if (!raw || typeof raw !== 'object') {
    return { ...INITIAL_COHORT_STATE };
  }
  const obj = raw as Partial<CohortSharedState>;
  return {
    learners:
      obj.learners && typeof obj.learners === 'object' ? obj.learners : {},
    mentorFeedback:
      typeof obj.mentorFeedback === 'string' ? obj.mentorFeedback : null,
    phaseLockEnabled: Boolean(obj.phaseLockEnabled),
    unlockedPhase:
      typeof obj.unlockedPhase === 'number'
        ? Math.max(0, Math.min(8, obj.unlockedPhase))
        : 1,
    decisionSplits:
      obj.decisionSplits && typeof obj.decisionSplits === 'object'
        ? obj.decisionSplits
        : {},
  };
}

export function getOrCreateLearnerId(): string {
  const auth = getAuthSession();
  if (auth.userId) return auth.userId;
  if (isSupabaseConfigured || isAivalyticsProdDomain()) return 'unauthenticated';
  if (typeof window === 'undefined') return 'learner-ssr';
  try {
    const existing = window.localStorage.getItem(LEARNER_ID_KEY);
    if (existing) return existing;
    const generated = `learner-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 7)}`;
    window.localStorage.setItem(LEARNER_ID_KEY, generated);
    return generated;
  } catch {
    return `learner-${Math.random().toString(36).slice(2, 8)}`;
  }
}

export function getCohortState(): CohortSharedState {
  if (isSupabaseConfigured) return remoteMirrorState;
  if (typeof window === 'undefined') return { ...INITIAL_COHORT_STATE };
  try {
    const raw = window.localStorage.getItem(COHORT_STORAGE_KEY);
    if (!raw) return { ...INITIAL_COHORT_STATE };
    return normalizeState(JSON.parse(raw));
  } catch {
    return { ...INITIAL_COHORT_STATE };
  }
}

export function isCohortPhaseUnlocked(phase: number): boolean {
  if (isAuthenticatedAdmin()) return true;
  const st = getCohortState();
  if (!st.phaseLockEnabled) return true;
  return phase <= st.unlockedPhase;
}

export function applyRemoteCohortPatch(patch: Partial<CohortSharedState>): void {
  remoteMirrorState = normalizeState({
    ...remoteMirrorState,
    ...patch,
  });
  notifyListeners(remoteMirrorState);
}

function notifyListeners(state: CohortSharedState) {
  listeners.forEach((cb) => {
    try {
      cb(state);
    } catch {
      // Ignore subscriber errors so other listeners continue receiving updates
    }
  });
}

function persistAndBroadcast(next: CohortSharedState) {
  if (isSupabaseConfigured) {
    remoteMirrorState = normalizeState(next);
    notifyListeners(remoteMirrorState);
    return;
  }
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(COHORT_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  try {
    getChannel()?.postMessage({ type: 'COHORT_STATE_UPDATE', payload: next });
  } catch {
    // Ignore closed channel errors
  }
  notifyListeners(next);
}

function ensureGlobalListeners() {
  if (isSupabaseConfigured || typeof window === 'undefined' || listenersAttached) return;
  listenersAttached = true;

  window.addEventListener('storage', (e) => {
    if (e.key === COHORT_STORAGE_KEY) {
      notifyListeners(getCohortState());
    }
  });

  const ch = getChannel();
  if (ch) {
    ch.addEventListener('message', (event) => {
      const data = event.data as
        | { type?: string; payload?: unknown }
        | undefined;
      if (data?.type === 'COHORT_STATE_UPDATE' && data.payload) {
        notifyListeners(normalizeState(data.payload));
      } else {
        notifyListeners(getCohortState());
      }
    });
  }
}

export function subscribeCohortState(
  cb: (state: CohortSharedState) => void
): () => void {
  ensureGlobalListeners();
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function publishLearnerProgress(record: CohortLearnerRecord): void {
  const curr = getCohortState();
  persistAndBroadcast({
    ...curr,
    learners: {
      ...curr.learners,
      [record.id]: record,
    },
  });
}

export function sendMentorFeedback(text: string): void {
  const curr = getCohortState();
  const trimmed = text.trim();
  persistAndBroadcast({
    ...curr,
    mentorFeedback: trimmed.length > 0 ? trimmed : null,
  });
}

export function setCohortPhaseLock(
  phaseLockEnabled: boolean,
  unlockedPhase: number
): void {
  const curr = getCohortState();
  persistAndBroadcast({
    ...curr,
    phaseLockEnabled,
    unlockedPhase: Math.max(0, Math.min(8, unlockedPhase)),
  });
}

export function recordCohortDecisionSplit(
  missionId: string,
  choiceId: string,
  choiceLabel: string
): void {
  const curr = getCohortState();
  const nodeMap = curr.decisionSplits[missionId] ?? {};
  const prev = nodeMap[choiceId];
  persistAndBroadcast({
    ...curr,
    decisionSplits: {
      ...curr.decisionSplits,
      [missionId]: {
        ...nodeMap,
        [choiceId]: {
          label: choiceLabel,
          count: (prev?.count ?? 0) + 1,
        },
      },
    },
  });
}
