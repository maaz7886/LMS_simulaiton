import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { simZustandStorage } from './simStorage';
import {
  DocumentId,
  McqOptionKey,
  PHASE1_CERTIFICATIONS,
  PHASE1_DECISIONS,
  PHASE1_MCQS,
  PHASE1_PROCESS_MAP_ROWS,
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

export function computePhase1Totals(s: NorthstarPhase1State) {
  let mcqPoints = 0;
  for (const m of PHASE1_MCQS) {
    const a = s.mcqAnswers[m.id];
    if (a?.isCorrectLatest) {
      mcqPoints += a.isCorrectFirstTry ? m.points : Math.max(3, m.points - 1);
    }
  }

  const docPts = Math.min(3, s.reviewedDocs.length) * 1.5;
  const finPts = s.reviewedFinance ? 1.5 : 0;
  const stepsCount = Object.values(s.investigatedTickets).reduce((acc, arr) => acc + arr.length, 0);
  const ticketPts = Math.min(6, Math.round((stepsCount / 6) * 6));
  const notePts = Math.min(3, s.notes.length);
  const invPoints = Math.min(15, Math.round(docPts + finPts + ticketPts + notePts));

  const processPoints = s.processMapSubmitted ? s.processMapScore : 0;

  let decisionPoints = 0;
  for (const d of PHASE1_DECISIONS) {
    const a = s.decisionAnswers[d.id];
    if (a?.isCorrectLatest) decisionPoints += d.points;
  }

  const total = Math.min(100, mcqPoints + invPoints + processPoints + decisionPoints);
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

  return { mcqPoints, invPoints, processPoints, decisionPoints, total, band, certifications };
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
        set((s) => ({
          reviewedDocs: s.reviewedDocs.includes(docId) ? s.reviewedDocs : [...s.reviewedDocs, docId],
        })),

      setCalculatorHours: (hours) =>
        set({
          calculatorHours: Math.max(0, Number.isFinite(hours) ? hours : 0),
          reviewedFinance: true,
        }),

      recordTicketStep: (ticketId, step) =>
        set((s) => {
          const existing = s.investigatedTickets[ticketId] ?? [];
          if (existing.includes(step)) return s;
          return {
            investigatedTickets: {
              ...s.investigatedTickets,
              [ticketId]: [...existing, step],
            },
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
          const unlocked = new Set<Phase1Scene>(s.unlockedScenes);
          if (nextAnswers.mcq1?.isCorrectLatest && nextAnswers.mcq2?.isCorrectLatest && s.reviewedDocs.length >= 3) {
            unlocked.add(3);
          }
          if (nextAnswers.mcq3?.isCorrectLatest && nextAnswers.mcq4?.isCorrectLatest && s.reviewedFinance) {
            unlocked.add(4);
          }
          if (nextAnswers.mcq5?.isCorrectLatest) {
            unlocked.add(5);
          }
          return {
            mcqAnswers: nextAnswers,
            unlockedScenes: Array.from(unlocked),
          };
        }),

      submitDecision: (decId, option, justification) =>
        set((s) => {
          const d = PHASE1_DECISIONS.find((x) => x.id === decId);
          if (!d) return s;
          const prev = s.decisionAnswers[decId];
          const isCorrect = d.correct === option;
          return {
            decisionAnswers: {
              ...s.decisionAnswers,
              [decId]: {
                firstAttempt: prev?.firstAttempt ?? option,
                latestAttempt: option,
                isCorrectFirstTry: prev ? prev.isCorrectFirstTry : isCorrect,
                isCorrectLatest: isCorrect,
                justification: justification ?? prev?.justification,
              },
            },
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
        let correctCells = 0;
        for (const r of PHASE1_PROCESS_MAP_ROWS) {
          const c = s.processMap[r.key];
          if (c.exactTask === r.answerKey.exactTask) correctCells += 1;
          if (c.requiredInfo === r.answerKey.requiredInfo) correctCells += 1;
          if (c.owner === r.answerKey.owner) correctCells += 1;
          if (c.bottlenecks === r.answerKey.bottlenecks) correctCells += 1;
        }
        const score = Math.round((correctCells / 16) * 40);
        const shouldPenalize = stepsCount < 3 && !s.skippedShadowingPenaltyApplied;

        set((prev) => ({
          processMapSubmitted: true,
          processMapScore: score,
          processMapFlaggedAmbiguous: score < 30,
          skippedShadowingPenaltyApplied: prev.skippedShadowingPenaltyApplied || shouldPenalize,
          scene: 6,
          unlockedScenes: Array.from(new Set([...prev.unlockedScenes, 5, 6])) as Phase1Scene[],
        }));

        return { needsShadowWarning: false, applyPenalty: shouldPenalize };
      },

      setRecommendations: (text) => set({ recommendations: text }),
      tickTimer: () => set((s) => ({ timerSeconds: Math.max(0, s.timerSeconds - 1) })),
      toggleTimer: () => set((s) => ({ timerRunning: !s.timerRunning })),

      unlockScene: (scene) =>
        set((s) => ({
          scene,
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
      version: 2,
      migrate: (persisted: unknown) => {
        const state = (persisted ?? {}) as Record<string, unknown>;
        return { ...state, phase2Locked: false };
      },
    }
  )
);
