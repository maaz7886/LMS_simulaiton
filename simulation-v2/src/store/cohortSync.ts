import { isSupabaseConfigured } from '../lib/supabaseClient';
import { getAuthSession } from './authSession';

export type LiveMcqOptionKey = 'A' | 'B' | 'C' | 'D';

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

export interface LiveMcqQuestion {
  id: string;
  question: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  optimal: LiveMcqOptionKey;
  explanation: string;
  isCustom?: boolean;
}

export interface LiveMcqResponse {
  learnerId: string;
  learnerName: string;
  team: string;
  option: LiveMcqOptionKey;
  rationale: string;
  timestamp: string;
}

export interface CohortSharedState {
  learners: Record<string, CohortLearnerRecord>;
  activeMcq: LiveMcqQuestion | null;
  mcqRevealed: boolean;
  responses: LiveMcqResponse[];
  customMcqs: LiveMcqQuestion[];
  mentorFeedback: string | null;
  phaseLockEnabled: boolean;
  unlockedPhase: number;
  decisionSplits: Record<string, Record<string, { label: string; count: number }>>;
}

export const COHORT_STORAGE_KEY = 'aivalytics-sim-v2-cohort';
export const COHORT_CHANNEL_NAME = 'aivalytics-sim-v2-cohort';
const LEARNER_ID_KEY = 'aivalytics-sim-v2-learner-id';

export const SEEDED_MCQS: LiveMcqQuestion[] = [
  {
    id: 'mcq-account-selection',
    question:
      'Phase 1 Discovery: Which pilot target should Wispr Flow prioritize first to prove measurable ROI on 40-minute manual account prep?',
    options: {
      A: 'Account A — High-intent PQL with active usage spikes, clear 40m research bottleneck, and an accessible champion',
      B: 'Account B — Cold enterprise prospect with zero product usage and a 9-month procurement freeze',
      C: 'Account C — Small churned trialist asking for free custom features before committing',
      D: 'All three simultaneously — spread engineering and sales bandwidth equally across every segment',
    },
    optimal: 'A',
    explanation:
      'AI Product Management requires sharp beachhead selection: Account A has verified PQL signals, acute prep-time pain, and fast feedback loops, avoiding wasted runway on cold or misaligned accounts.',
  },
  {
    id: 'mcq-costar-latency',
    question:
      'Phase 2 GenAI Fundamentals: FlowPulse V1 is hitting $4,200/mo in token costs and 18s latency. What is the optimal architectural fix?',
    options: {
      A: 'Stuff full 50-page PDFs into a frontier reasoning model on every click to maximize accuracy',
      B: 'Apply CO-STAR structured prompting, pre-cache Tier-1 company facts, and trim context windows for <5s latency',
      C: 'Have reps manually copy-paste account notes into ChatGPT instead of building an integrated pipeline',
      D: 'Disable caching and double the max output tokens so every brief includes full raw transcripts',
    },
    optimal: 'B',
    explanation:
      'CO-STAR prompting + Tier-1 caching cuts redundant tokens and brings latency under 5 seconds while preserving executive-ready signal quality and protecting budget.',
  },
  {
    id: 'mcq-autonomy-gate',
    question:
      'Phase 4 Agents & Orchestration: How should FlowPulse V2 handle automated outbound emails and CRM updates?',
    options: {
      A: 'Full autonomous send to all prospects without review to maximize daily email volume',
      B: 'Disable all agent workflows and revert to manual spreadsheet tracking',
      C: '4-zone n8n orchestration with RBAC data isolation and a mandatory Human Approval Gate before external sends',
      D: 'Allow the agent to auto-DM LinkedIn connections using unverified scraped data',
    },
    optimal: 'C',
    explanation:
      'Enterprise AI orchestration balances speed with governance: RBAC isolation prevents cross-tenant/confidential leaks and a Human Approval Gate protects customer trust.',
  },
];

const INITIAL_COHORT_STATE: CohortSharedState = {
  learners: {},
  activeMcq: null,
  mcqRevealed: false,
  responses: [],
  customMcqs: [],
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
    activeMcq: obj.activeMcq ?? null,
    mcqRevealed: Boolean(obj.mcqRevealed),
    responses: Array.isArray(obj.responses) ? obj.responses : [],
    customMcqs: Array.isArray(obj.customMcqs) ? obj.customMcqs : [],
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
  if (isSupabaseConfigured) return 'unauthenticated';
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
  const auth = getAuthSession();
  if (isSupabaseConfigured && auth.role === 'ADMIN') return true;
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

export function pushLiveMcq(mcq: LiveMcqQuestion): void {
  const curr = getCohortState();
  persistAndBroadcast({
    ...curr,
    activeMcq: mcq,
    mcqRevealed: false,
    responses: [],
  });
}

export function closeLiveMcq(): void {
  const curr = getCohortState();
  persistAndBroadcast({
    ...curr,
    activeMcq: null,
    mcqRevealed: false,
  });
}

export function revealLiveMcq(): void {
  const curr = getCohortState();
  if (!curr.activeMcq) return;
  persistAndBroadcast({
    ...curr,
    mcqRevealed: true,
  });
}

export function submitMcqResponse(resp: LiveMcqResponse): void {
  const curr = getCohortState();
  const filtered = curr.responses.filter(
    (r) => r.learnerId !== resp.learnerId
  );
  persistAndBroadcast({
    ...curr,
    responses: [...filtered, resp],
  });
}

export function addCustomMcq(mcq: LiveMcqQuestion): void {
  const curr = getCohortState();
  const entry: LiveMcqQuestion = { ...mcq, isCustom: true };
  const filtered = curr.customMcqs.filter((q) => q.id !== entry.id);
  persistAndBroadcast({
    ...curr,
    customMcqs: [...filtered, entry],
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
