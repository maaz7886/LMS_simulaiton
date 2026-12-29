import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { simZustandStorage } from './simStorage';
import {
  DocumentId,
  McqOptionKey,
  PHASE1_CERTIFICATIONS,
  PHASE1_DECISIONS,
  PHASE1_MCQS,
  PHASE1_SHORT_ANSWERS,
  ProcessRowCellValues,
  ProcessRowKey,
  TicketId,
  WorkflowStepIndex,
} from '../data/northstarPhase1Data';

export type Phase1Scene = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type Phase1DrawerMode =
  | null
  | 'ravi_docs'
  | 'vikram_finance'
  | 'meera_floor'
  | 'pm_workstation'
  | 'ravi_debrief'
  | 'phase1_complete'
  | 'notes_drawer';

export interface Phase1Note {
  id: string;
  source: string;
  text: string;
  createdAt: string;
}

export interface Phase1Attempt {
  firstAttempt: McqOptionKey | null;
  latestAttempt: McqOptionKey | null;
  isCorrectFirstTry: boolean;
  isCorrectLatest: boolean;
  justification?: string;
}

export type ProcessMapGrid = Record<ProcessRowKey, ProcessRowCellValues>;

const EMPTY_MAP: ProcessMapGrid = {
  row1: { exactTask: '', requiredInfo: '', owner: '', bottlenecks: '', notes: '', evidenceRef: '' },
  row2: { exactTask: '', requiredInfo: '', owner: '', bottlenecks: '', notes: '', evidenceRef: '' },
  row3: { exactTask: '', requiredInfo: '', owner: '', bottlenecks: '', notes: '', evidenceRef: '' },
  row4: { exactTask: '', requiredInfo: '', owner: '', bottlenecks: '', notes: '', evidenceRef: '' },
};

const PROCESS_MAP_MCQ_IDS = ['p1_q17', 'p1_q18', 'p1_q19', 'p1_q20'] as const;
const COMMERCIAL_MCQ_IDS = ['p1_q1', 'p1_q2', 'p1_q3', 'p1_q4'] as const;
const INVESTIGATION_MCQ_IDS = [
  'p1_q5',
  'p1_q6',
  'p1_q7',
  'p1_q9',
  'p1_q10',
  'p1_q11',
  'p1_q13',
  'p1_q14',
  'p1_q15',
] as const;

export function scorePhase1ShortAnswer(id: string, text: string): {
  score: 0 | 1 | 2;
  metA: boolean;
  metB: boolean;
  provisional: true;
} {
  const def = PHASE1_SHORT_ANSWERS.find((x) => x.id === id);
  const norm = (text || '').trim().toLowerCase();
  if (!def || norm.length < 15) {
    return { score: 0, metA: false, metB: false, provisional: true };
  }
  const metA = def.rubricCriteria.criterionA.keywords.some((kw) => norm.includes(kw));
  const metB = def.rubricCriteria.criterionB.keywords.some((kw) => norm.includes(kw));
  const score = ((metA ? 1 : 0) + (metB ? 1 : 0)) as 0 | 1 | 2;
  return { score, metA, metB, provisional: true };
}

function scoreAttemptPoints(points: number, attempt?: Phase1Attempt): number {
  if (!attempt?.isCorrectLatest) return 0;
  if (attempt.isCorrectFirstTry) return points;
  return points > 1 ? Math.max(1, points - 1) : 1;
}

function parseAsIsOptionToCell(optionText: string, prev?: ProcessRowCellValues): ProcessRowCellValues {
  const parts = optionText.split('|').map((s) => s.trim());
  return {
    exactTask: parts[0] || optionText,
    requiredInfo: parts[1] || '',
    owner: parts[2] || '',
    bottlenecks: parts[3] || '',
    notes: prev?.notes ?? '',
    evidenceRef: prev?.evidenceRef ?? '',
  };
}

export interface NorthstarPhase1State {
  scene: Phase1Scene;
  unlockedScenes: Phase1Scene[];
  activeDrawer: Phase1DrawerMode;
  assignmentAccepted: boolean;
  senderProfileViewed: boolean;
  reviewedDocs: DocumentId[];
  reviewedFinance: boolean;
  calculatorHours: number;
  investigatedTickets: Record<TicketId, WorkflowStepIndex[]>;
  askedQuestions: Record<string, boolean>;
  notes: Phase1Note[];
  mcqAnswers: Record<string, Phase1Attempt>;
  shortAnswers: Record<string, string>;
  decisionAnswers: Record<string, Phase1Attempt>;
  processMap: ProcessMapGrid;
  processMapSubmitted: boolean;
  processMapScore: number;
  processMapFlaggedAmbiguous: boolean;
  recommendations: string;
  skippedShadowingPenaltyApplied: boolean;
  timerSeconds: number;
  timerRunning: boolean;
  phase2Locked: boolean;

  openDrawer: (drawer: Phase1DrawerMode) => void;
  closeDrawer: () => void;
  viewSenderProfile: () => void;
  acceptAssignment: () => void;
  markDocReviewed: (docId: DocumentId) => void;
  setCalculatorHours: (hours: number) => void;
  recordTicketStep: (ticketId: TicketId, step: WorkflowStepIndex) => void;
  recordQuestionAsked: (key: string) => void;
  addNote: (source: string, text: string) => void;
  removeNote: (id: string) => void;
  submitMcq: (mcqId: string, option: McqOptionKey) => void;
  submitShortAnswer: (saId: 'p1_q8' | 'p1_q12' | 'p1_q16', text: string) => void;
  submitDecision: (decId: string, option: McqOptionKey, justification?: string) => void;
  updateMapCell: (row: ProcessRowKey, field: keyof ProcessRowCellValues, value: string) => void;
  submitProcessMap: (confirmSkip?: boolean) => { needsShadowWarning: boolean; applyPenalty: boolean };
  setRecommendations: (text: string) => void;
  tickTimer: () => void;
  toggleTimer: () => void;
  unlockScene: (scene: Phase1Scene) => void;
  unlockPhase2: () => void;
  lockPhase2: () => void;
  completePhase1: () => void;
  resetPhase1: () => void;
}

function checkPhase1Unlocks(s: {
  reviewedDocs: DocumentId[];
  reviewedFinance: boolean;
  investigatedTickets: Record<TicketId, WorkflowStepIndex[]>;
  mcqAnswers: Record<string, Phase1Attempt>;
  shortAnswers: Record<string, string>;
  processMapSubmitted: boolean;
  decisionAnswers: Record<string, Phase1Attempt>;
}): Phase1Scene[] {
  const unlocked = new Set<Phase1Scene>([1]);
  unlocked.add(2);

  if (
    s.reviewedDocs.length >= 3 &&
    s.mcqAnswers.p1_q1?.isCorrectLatest &&
    s.mcqAnswers.p1_q2?.isCorrectLatest
  ) {
    unlocked.add(3);
  }
  if (
    s.reviewedFinance &&
    s.mcqAnswers.p1_q3?.isCorrectLatest &&
    s.mcqAnswers.p1_q4?.isCorrectLatest
  ) {
    unlocked.add(4);
  }
  const stepsCount = Object.values(s.investigatedTickets).reduce((acc, arr) => acc + arr.length, 0);
  const allInvMcqsOk = INVESTIGATION_MCQ_IDS.every((id) => Boolean(s.mcqAnswers[id]?.isCorrectLatest));
  const allShortAnswered = PHASE1_SHORT_ANSWERS.every(
    (sa) => (s.shortAnswers[sa.id] ?? '').trim().length >= 15
  );
  if (stepsCount >= 3 && allInvMcqsOk && allShortAnswered) {
    unlocked.add(5);
  }
  if (s.processMapSubmitted) {
    unlocked.add(6);
  }
  const allDecsOk = PHASE1_DECISIONS.every((d) => Boolean(s.decisionAnswers[d.id]?.isCorrectLatest));
  if (s.processMapSubmitted && allDecsOk) {
    unlocked.add(7);
  }
  return Array.from(unlocked).sort((a, b) => a - b) as Phase1Scene[];
}

export function computePhase1Totals(s: NorthstarPhase1State) {
  // Part 1 — Commercial and discovery judgment (Q1–Q4, 25 marks)
  let commercialPoints = 0;
  for (const id of COMMERCIAL_MCQ_IDS) {
    const m = PHASE1_MCQS.find((x) => x.id === id);
    if (m) commercialPoints += scoreAttemptPoints(m.points, s.mcqAnswers[id]);
  }
  commercialPoints = Math.min(25, commercialPoints);

  // Part 2 — Complaint floor investigation (9 MCQs × 1 + 3 Short Answers × 2 = 15 marks)
  let invMcqPoints = 0;
  for (const id of INVESTIGATION_MCQ_IDS) {
    const m = PHASE1_MCQS.find((x) => x.id === id);
    if (m) invMcqPoints += scoreAttemptPoints(m.points, s.mcqAnswers[id]);
  }
  let shortAnswerPoints = 0;
  for (const sa of PHASE1_SHORT_ANSWERS) {
    shortAnswerPoints += scorePhase1ShortAnswer(sa.id, s.shortAnswers?.[sa.id] ?? '').score;
  }
  const invPoints = Math.min(15, invMcqPoints + shortAnswerPoints);

  // Part 3 — As-Is Process Map (Q17–Q20, 4 × 10 = 40 marks)
  let processPoints = 0;
  if (s.processMapSubmitted) {
    for (const id of PROCESS_MAP_MCQ_IDS) {
      const m = PHASE1_MCQS.find((x) => x.id === id);
      if (m) processPoints += scoreAttemptPoints(m.points, s.mcqAnswers[id]);
    }
    processPoints = Math.min(40, processPoints);
  }

  // Part 4 — Managerial decisions (Q21–Q24, 4 × 5 = 20 marks)
  let decisionPoints = 0;
  for (const d of PHASE1_DECISIONS) {
    decisionPoints += scoreAttemptPoints(d.points, s.decisionAnswers[d.id]);
  }
  decisionPoints = Math.min(20, decisionPoints);

  const total = Math.min(100, commercialPoints + invPoints + processPoints + decisionPoints);
  const badgeStatus = total >= 60 ? ('Demonstrated' as const) : ('Developing' as const);
  const certifications = PHASE1_CERTIFICATIONS.map((c) => ({
    ...c,
    status: badgeStatus,
  }));
  const band =
    total >= 85
      ? 'Distinction · Ready for Phase 2'
      : total >= 70
      ? 'Proficient · Strong Current-State Discovery'
      : total >= 50
      ? 'Developing · Review Policy & Bottleneck Evidence'
      : 'Needs Further Investigation';

  return {
    commercialPoints,
    mcqPoints: commercialPoints, // compatibility alias (25 max)
    invMcqPoints,
    shortAnswerPoints,
    shortAnswerProvisional: true,
    invPoints,
    processPoints,
    decisionPoints,
    total,
    band,
    certifications,
  };
}

const INITIAL_DATA = {
  scene: 1 as Phase1Scene,
  unlockedScenes: [1] as Phase1Scene[],
  activeDrawer: null as Phase1DrawerMode,
  assignmentAccepted: false,
  senderProfileViewed: false,
  reviewedDocs: [] as DocumentId[],
  reviewedFinance: false,
  calculatorHours: 1000,
  investigatedTickets: { 'NS-001': [], 'NS-002': [], 'NS-003': [] } as Record<TicketId, WorkflowStepIndex[]>,
  askedQuestions: {} as Record<string, boolean>,
  notes: [] as Phase1Note[],
  mcqAnswers: {} as Record<string, Phase1Attempt>,
  shortAnswers: { p1_q8: '', p1_q12: '', p1_q16: '' } as Record<string, string>,
  decisionAnswers: {} as Record<string, Phase1Attempt>,
  processMap: EMPTY_MAP,
  processMapSubmitted: false,
  processMapScore: 0,
  processMapFlaggedAmbiguous: false,
  recommendations: '',
  skippedShadowingPenaltyApplied: false,
  timerSeconds: 300,
  timerRunning: false,
  phase2Locked: false,
};

export const useNorthstarPhase1Store = create<NorthstarPhase1State>()(
  persist(
    (set, get) => ({
      ...INITIAL_DATA,

      openDrawer: (drawer) => set({ activeDrawer: drawer }),
      closeDrawer: () => set({ activeDrawer: null }),
      viewSenderProfile: () => set({ senderProfileViewed: true }),
      acceptAssignment: () =>
        set((s) => ({
          assignmentAccepted: true,
          scene: 2,
          unlockedScenes: Array.from(new Set([...s.unlockedScenes, 1, 2])) as Phase1Scene[],
        })),

      markDocReviewed: (docId) =>
        set((s) => {
          const reviewedDocs = s.reviewedDocs.includes(docId)
            ? s.reviewedDocs
            : [...s.reviewedDocs, docId];
          const gates = checkPhase1Unlocks({ ...s, reviewedDocs });
          return {
            reviewedDocs,
            unlockedScenes: Array.from(new Set([...s.unlockedScenes, ...gates])) as Phase1Scene[],
          };
        }),

      setCalculatorHours: (hours) =>
        set((s) => {
          const gates = checkPhase1Unlocks({ ...s, reviewedFinance: true });
          return {
            calculatorHours: Math.max(0, Number.isFinite(hours) ? hours : 0),
            reviewedFinance: true,
            unlockedScenes: Array.from(new Set([...s.unlockedScenes, ...gates])) as Phase1Scene[],
          };
        }),

      recordTicketStep: (ticketId, step) =>
        set((s) => {
          const existing = s.investigatedTickets[ticketId] ?? [];
          if (existing.includes(step)) return s;
          const investigatedTickets = {
            ...s.investigatedTickets,
            [ticketId]: [...existing, step],
          };
          const gates = checkPhase1Unlocks({ ...s, investigatedTickets });
          return {
            investigatedTickets,
            unlockedScenes: Array.from(new Set([...s.unlockedScenes, ...gates])) as Phase1Scene[],
          };
        }),

      recordQuestionAsked: (key) =>
        set((s) => ({
          askedQuestions: { ...s.askedQuestions, [key]: true },
        })),

      addNote: (source, text) =>
        set((s) => {
          if (s.notes.some((n) => n.source === source && n.text === text)) return s;
          return {
            notes: [
              ...s.notes,
              { id: `n_${Date.now()}_${Math.random()}`, source, text, createdAt: new Date().toISOString() },
            ],
          };
        }),

      removeNote: (id) =>
        set((s) => ({
          notes: s.notes.filter((n) => n.id !== id),
        })),

      submitMcq: (mcqId, option) =>
        set((s) => {
          const q = PHASE1_MCQS.find((m) => m.id === mcqId);
          if (!q) return s;
          const prev = s.mcqAnswers[mcqId];
          const isCorrect = q.correct === option;
          const nextAnswers: Record<string, Phase1Attempt> = {
            ...s.mcqAnswers,
            [mcqId]: {
              firstAttempt: prev?.firstAttempt ?? option,
              latestAttempt: option,
              isCorrectFirstTry: prev ? prev.isCorrectFirstTry : isCorrect,
              isCorrectLatest: isCorrect,
            },
          };

          // Keep processMap synced for Phase 2–4 continuity when Q17–Q20 are answered
          const nextProcessMap = q.rowKey
            ? {
                ...s.processMap,
                [q.rowKey]: parseAsIsOptionToCell(q.options[option], s.processMap[q.rowKey]),
              }
            : s.processMap;

          const gates = checkPhase1Unlocks({ ...s, mcqAnswers: nextAnswers });
          return {
            mcqAnswers: nextAnswers,
            processMap: nextProcessMap,
            unlockedScenes: Array.from(new Set([...s.unlockedScenes, ...gates])) as Phase1Scene[],
          };
        }),

      submitShortAnswer: (saId, text) =>
        set((s) => {
          const shortAnswers = {
            ...(s.shortAnswers ?? {}),
            [saId]: text,
          };
          const gates = checkPhase1Unlocks({ ...s, shortAnswers });
          return {
            shortAnswers,
            unlockedScenes: Array.from(new Set([...s.unlockedScenes, ...gates])) as Phase1Scene[],
          };
        }),

      submitDecision: (decId, option, justification) =>
        set((s) => {
          const d = PHASE1_DECISIONS.find((x) => x.id === decId);
          if (!d) return s;
          const prev = s.decisionAnswers[decId];
          const isCorrect = d.correct === option;
          const nextDecisionAnswers: Record<string, Phase1Attempt> = {
            ...s.decisionAnswers,
            [decId]: {
              firstAttempt: prev?.firstAttempt ?? option,
              latestAttempt: option,
              isCorrectFirstTry: prev ? prev.isCorrectFirstTry : isCorrect,
              isCorrectLatest: isCorrect,
              justification: justification ?? prev?.justification,
            },
          };
          const gates = checkPhase1Unlocks({ ...s, decisionAnswers: nextDecisionAnswers });
          return {
            decisionAnswers: nextDecisionAnswers,
            unlockedScenes: Array.from(new Set([...s.unlockedScenes, ...gates])) as Phase1Scene[],
          };
        }),

      updateMapCell: (row, field, value) =>
        set((s) => ({
          processMap: {
            ...s.processMap,
            [row]: { ...s.processMap[row], [field]: value },
          },
        })),

      submitProcessMap: (confirmSkip = false) => {
        const s = get();
        const stepsCount = Object.values(s.investigatedTickets).reduce((acc, arr) => acc + arr.length, 0);
        if (stepsCount < 3 && !confirmSkip) {
          return { needsShadowWarning: true, applyPenalty: false };
        }
        let score = 0;
        const nextProcessMap: ProcessMapGrid = { ...s.processMap };
        for (const id of PROCESS_MAP_MCQ_IDS) {
          const q = PHASE1_MCQS.find((x) => x.id === id);
          if (!q || !q.rowKey) continue;
          const ans = s.mcqAnswers[id];
          if (ans?.latestAttempt) {
            nextProcessMap[q.rowKey] = parseAsIsOptionToCell(
              q.options[ans.latestAttempt],
              s.processMap[q.rowKey]
            );
          }
          score += scoreAttemptPoints(q.points, ans);
        }
        score = Math.min(40, score);
        const shouldPenalize = stepsCount < 3 && !s.skippedShadowingPenaltyApplied;

        set((prev) => ({
          processMap: nextProcessMap,
          processMapSubmitted: true,
          processMapScore: score,
          processMapFlaggedAmbiguous: score < 30,
          skippedShadowingPenaltyApplied: prev.skippedShadowingPenaltyApplied || shouldPenalize,
          scene: Math.max(prev.scene, 6) as Phase1Scene,
          unlockedScenes: Array.from(new Set([...prev.unlockedScenes, 5, 6])) as Phase1Scene[],
        }));

        return { needsShadowWarning: false, applyPenalty: shouldPenalize };
      },

      setRecommendations: (text) => set({ recommendations: text }),
      tickTimer: () => set((s) => ({ timerSeconds: Math.max(0, s.timerSeconds - 1) })),
      toggleTimer: () => set((s) => ({ timerRunning: !s.timerRunning })),

      unlockScene: (scene) =>
        set((s) => ({
          // Revisiting an earlier mission must not rewind progress.
          scene: Math.max(s.scene, scene) as Phase1Scene,
          unlockedScenes: Array.from(new Set([...s.unlockedScenes, scene])) as Phase1Scene[],
        })),

      unlockPhase2: () => set({ phase2Locked: false }),
      lockPhase2: () => set({ phase2Locked: true }),

      completePhase1: () =>
        set((s) => ({
          scene: 7,
          activeDrawer: 'phase1_complete',
          phase2Locked: false,
          unlockedScenes: Array.from(new Set([...s.unlockedScenes, 7])) as Phase1Scene[],
        })),

      resetPhase1: () => set({ ...INITIAL_DATA }),
    }),
    {
      name: 'northstar-3d-phase1-v1',
      storage: simZustandStorage,
      version: 3,
      migrate: (persisted: unknown, version: number) => {
        const state = (persisted ?? {}) as Record<string, unknown>;
        if (version < 3) {
          // Reset legacy Phase 1 question/map answers cleanly to the new 24-item bank
          return {
            ...INITIAL_DATA,
            reviewedDocs: Array.isArray(state.reviewedDocs) ? state.reviewedDocs : [],
            reviewedFinance: Boolean(state.reviewedFinance),
            calculatorHours:
              typeof state.calculatorHours === 'number' ? state.calculatorHours : 1000,
            investigatedTickets: state.investigatedTickets ?? INITIAL_DATA.investigatedTickets,
            notes: Array.isArray(state.notes) ? state.notes : [],
            assignmentAccepted: Boolean(state.assignmentAccepted),
            senderProfileViewed: Boolean(state.senderProfileViewed),
            phase2Locked: false,
          };
        }
        return { ...INITIAL_DATA, ...state, phase2Locked: false };
      },
    }
  )
);
