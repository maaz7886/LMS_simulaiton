import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { LEARNER_DEFAULTS } from '../data/characters';
import { DocumentId } from '../data/documents';
import { LocationId } from '../data/locations';
import { TicketId, WorkflowStepIndex } from '../data/tickets';
import {
  CONCEPTUAL_MCQS,
  MANAGERIAL_DECISIONS,
  McqOptionKey,
  PROCESS_MAP_ROWS,
  ProcessRowCellValues,
  ProcessRowKey,
} from '../data/assessments';

export type NavSection =
  | 'my_office'
  | 'current_assignment'
  | 'people'
  | 'documents'
  | 'investigation_notes'
  | 'my_workstation'
  | 'deliverables'
  | 'skills_progress';

export type SceneId = 1 | 2 | 3 | 4 | 5 | 6 | 7; // 7 = Phase 1 Completed

export interface InvestigationNote {
  id: string;
  source: string;
  text: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  from: string;
  role: string;
  title: string;
  message: string;
  unread: boolean;
  timestamp: string;
}

export interface AnswerAttemptRecord {
  firstAttempt: McqOptionKey | null;
  latestAttempt: McqOptionKey | null;
  isCorrectFirstTry: boolean;
  isCorrectLatest: boolean;
  justification?: string;
}

export type ProcessMapState = Record<ProcessRowKey, ProcessRowCellValues>;

const EMPTY_PROCESS_MAP: ProcessMapState = {
  row1: { exactTask: '', requiredInfo: '', owner: '', bottlenecks: '', notes: '', evidenceRef: '' },
  row2: { exactTask: '', requiredInfo: '', owner: '', bottlenecks: '', notes: '', evidenceRef: '' },
  row3: { exactTask: '', requiredInfo: '', owner: '', bottlenecks: '', notes: '', evidenceRef: '' },
  row4: { exactTask: '', requiredInfo: '', owner: '', bottlenecks: '', notes: '', evidenceRef: '' },
};

export interface Phase1State {
  learnerName: string;
  activeNav: NavSection;
  currentScene: SceneId;
  unlockedScenes: SceneId[];
  unlockedLocations: LocationId[];
  activeLocation: LocationId;
  paused: boolean;
  phase2Locked: boolean;

  // Onboarding & Assignment
  enteredOffice: boolean;
  assignmentAccepted: boolean;
  senderProfileViewed: boolean;

  // Investigation Tracking (15 pts max, duplicate-point proof)
  reviewedDocs: DocumentId[];
  reviewedFinanceIllustration: boolean;
  investigatedTickets: Record<TicketId, WorkflowStepIndex[]>;
  askedStepQuestions: Record<string, boolean>;
  investigationNotes: InvestigationNote[];

  // Interactive Finance Calculator
  calculatorHours: number;

  // Assessments (MCQs 25 pts, Decisions 20 pts, Process Map 40 pts)
  mcqAnswers: Record<string, AnswerAttemptRecord>;
  decisionAnswers: Record<string, AnswerAttemptRecord>;
  processMap: ProcessMapState;
  processMapSubmitted: boolean;
  processMapScore: number;
  processMapFlaggedAmbiguous: boolean;
  learnerRecommendations: string;

  // Consequences
  skippedShadowingPenaltyApplied: boolean;
  daysLostPenalty: number;
  trustPenaltyPercent: number;
  consequenceMessages: string[];

  // Timing
  startedAtMs: number;
  completedAtMs: number | null;
  workstationTimerSeconds: number;
  workstationTimerRunning: boolean;

  // Notifications
  notifications: NotificationItem[];

  // Actions
  setLearnerName: (name: string) => void;
  setActiveNav: (nav: NavSection) => void;
  goToScene: (scene: SceneId, location?: LocationId) => void;
  enterOffice: () => void;
  acceptAssignment: () => void;
  markSenderProfileViewed: () => void;
  markDocReviewed: (docId: DocumentId) => void;
  markFinanceReviewed: () => void;
  setCalculatorHours: (hours: number) => void;
  recordTicketStep: (ticketId: TicketId, step: WorkflowStepIndex) => void;
  recordStepQuestionAsked: (key: string) => void;
  addInvestigationNote: (source: string, text: string) => void;
  submitMcq: (mcqId: string, option: McqOptionKey) => void;
  submitDecision: (decId: string, option: McqOptionKey, justification?: string) => void;
  updateProcessMapCell: (
    row: ProcessRowKey,
    field: keyof ProcessRowCellValues,
    value: string
  ) => void;
  saveProcessMapDraft: () => void;
  submitProcessMap: (skipWarningConfirmed?: boolean) => { needsShadowWarning: boolean };
  setLearnerRecommendations: (text: string) => void;
  tickWorkstationTimer: () => void;
  toggleWorkstationTimer: () => void;
  completePhase1: () => void;
  markNotificationsRead: () => void;

  // Instructor Mode Actions
  instructorUnlockScene: (scene: SceneId) => void;
  instructorTogglePause: () => void;
  instructorPreviewCompletion: () => void;
  resetSimulation: () => void;
}

const INITIAL_STATE = {
  learnerName: LEARNER_DEFAULTS.fallbackName,
  activeNav: 'my_office' as NavSection,
  currentScene: 1 as SceneId,
  unlockedScenes: [1] as SceneId[],
  unlockedLocations: ['reception'] as LocationId[],
  activeLocation: 'reception' as LocationId,
  paused: false,
  phase2Locked: true,

  enteredOffice: false,
  assignmentAccepted: false,
  senderProfileViewed: false,

  reviewedDocs: [] as DocumentId[],
  reviewedFinanceIllustration: false,
  investigatedTickets: {
    'NS-001': [],
    'NS-002': [],
    'NS-003': [],
  } as Record<TicketId, WorkflowStepIndex[]>,
  askedStepQuestions: {} as Record<string, boolean>,
  investigationNotes: [] as InvestigationNote[],

  calculatorHours: 1000,

  mcqAnswers: {} as Record<string, AnswerAttemptRecord>,
  decisionAnswers: {} as Record<string, AnswerAttemptRecord>,
  processMap: EMPTY_PROCESS_MAP,
  processMapSubmitted: false,
  processMapScore: 0,
  processMapFlaggedAmbiguous: false,
  learnerRecommendations: '',

  skippedShadowingPenaltyApplied: false,
  daysLostPenalty: 0,
  trustPenaltyPercent: 0,
  consequenceMessages: [] as string[],

  startedAtMs: Date.now(),
  completedAtMs: null as number | null,
  workstationTimerSeconds: 300,
  workstationTimerRunning: false,

  notifications: [] as NotificationItem[],
};

export function computePhase1Score(s: Phase1State) {
  // 1. MCQs: 25 pts (5 pts each, based on latest correct answer, no duplicates)
  let mcqPoints = 0;
  CONCEPTUAL_MCQS.forEach((q) => {
    if (s.mcqAnswers[q.id]?.isCorrectLatest) mcqPoints += q.points;
  });

  // 2. Investigation & Evidence: 15 pts
  let invPoints = 0;
  if (s.reviewedDocs.includes('doc_client_req')) invPoints += 2;
  if (s.reviewedDocs.includes('doc_supplier_comp')) invPoints += 2;
  if (s.reviewedDocs.includes('doc_contract_summary')) invPoints += 2;
  if (s.reviewedFinanceIllustration) invPoints += 2;
  (['NS-001', 'NS-002', 'NS-003'] as TicketId[]).forEach((tid) => {
    if ((s.investigatedTickets[tid]?.length ?? 0) >= 4) invPoints += 2;
  });
  if (s.investigationNotes.length >= 1) invPoints += 1;

  // 3. Process Map: 40 pts (calculated deterministically)
  const processPoints = s.processMapScore;

  // 4. Managerial Decisions: 20 pts (6 + 7 + 7)
  let decisionPoints = 0;
  MANAGERIAL_DECISIONS.forEach((d) => {
    if (s.decisionAnswers[d.id]?.isCorrectLatest) decisionPoints += d.points;
  });

  const total = Math.min(100, mcqPoints + invPoints + processPoints + decisionPoints);
  const band =
    total >= 90
      ? 'Excellent'
      : total >= 75
        ? 'Competent'
        : total >= 60
          ? 'Improvement required'
          : 'Guided revision';

  return { mcqPoints, invPoints, processPoints, decisionPoints, total, band };
}

export const usePhase1Store = create<Phase1State>()(
  persist(
    (set, get) => ({
      ...INITIAL_STATE,

      setLearnerName: (learnerName) => set({ learnerName: learnerName || LEARNER_DEFAULTS.fallbackName }),

      setActiveNav: (activeNav) => set({ activeNav }),

      goToScene: (scene, location) => {
        const s = get();
        if (!s.unlockedScenes.includes(scene)) return;
        set({
          currentScene: scene,
          activeLocation: location ?? s.activeLocation,
          activeNav: scene === 5 ? 'my_workstation' : 'my_office',
        });
      },

      enterOffice: () => {
        const s = get();
        const name = s.learnerName || LEARNER_DEFAULTS.fallbackName;
        const notif: NotificationItem = {
          id: 'notif-ravi-welcome',
          from: 'Ravi Menon',
          role: 'Delivery Head',
          title: 'New Assignment: Northstar Bank Account',
          message: `Welcome aboard, ${name}. I have assigned you to our Northstar Bank account. Before you take responsibility for the project, I would like you to understand how this account operates. Please come to my cabin. I have your first assignment ready.`,
          unread: true,
          timestamp: '09:30 AM',
        };
        set({
          enteredOffice: true,
          startedAtMs: s.enteredOffice ? s.startedAtMs : Date.now(),
          notifications: s.notifications.length === 0 ? [notif] : s.notifications,
        });
      },

      acceptAssignment: () => {
        const s = get();
        const unlockedScenes = Array.from(new Set([...s.unlockedScenes, 2 as SceneId]));
        const unlockedLocations = Array.from(
          new Set([...s.unlockedLocations, 'delivery_cabin' as LocationId, 'client_meeting' as LocationId])
        );
        set({
          assignmentAccepted: true,
          unlockedScenes,
          unlockedLocations,
          notifications: s.notifications.map((n) => ({ ...n, unread: false })),
        });
      },

      markSenderProfileViewed: () => set({ senderProfileViewed: true }),

      markDocReviewed: (docId) => {
        const s = get();
        if (s.reviewedDocs.includes(docId)) return;
        set({ reviewedDocs: [...s.reviewedDocs, docId] });
      },

      markFinanceReviewed: () => {
        if (!get().reviewedFinanceIllustration) {
          set({ reviewedFinanceIllustration: true });
        }
      },

      setCalculatorHours: (calculatorHours) => set({ calculatorHours }),

      recordTicketStep: (ticketId, step) => {
        const s = get();
        const prev = s.investigatedTickets[ticketId] ?? [];
        if (prev.includes(step)) return;
        const nextSteps = [...prev, step].sort((a, b) => a - b);
        const nextMap = { ...s.investigatedTickets, [ticketId]: nextSteps };

        // Check if at least 1 ticket has all 4 steps and MCQ5 is answered, or unlock Scene 5 once all 3 tickets are explored + MCQ5
        const allThreeDone = (['NS-001', 'NS-002', 'NS-003'] as TicketId[]).every(
          (id) => (nextMap[id]?.length ?? 0) >= 4
        );
        const mcq5Done = Boolean(s.mcqAnswers.mcq5?.latestAttempt);

        set({
          investigatedTickets: nextMap,
          unlockedScenes:
            allThreeDone && mcq5Done
              ? Array.from(new Set([...s.unlockedScenes, 5 as SceneId]))
              : s.unlockedScenes,
          unlockedLocations:
            allThreeDone && mcq5Done
              ? Array.from(new Set([...s.unlockedLocations, 'pm_workstation' as LocationId]))
              : s.unlockedLocations,
        });
      },

      recordStepQuestionAsked: (key) => {
        const s = get();
        if (s.askedStepQuestions[key]) return;
        set({ askedStepQuestions: { ...s.askedStepQuestions, [key]: true } });
      },

      addInvestigationNote: (source, text) => {
        const s = get();
        if (s.investigationNotes.some((n) => n.text === text)) return;
        set({
          investigationNotes: [
            {
              id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              source,
              text,
              createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            },
            ...s.investigationNotes,
          ],
        });
      },

      submitMcq: (mcqId, option) => {
        const s = get();
        const q = CONCEPTUAL_MCQS.find((m) => m.id === mcqId);
        if (!q) return;
        const isCorrect = option === q.correct;
        const prev = s.mcqAnswers[mcqId];
        const nextAnswers: Record<string, AnswerAttemptRecord> = {
          ...s.mcqAnswers,
          [mcqId]: {
            firstAttempt: prev?.firstAttempt ?? option,
            latestAttempt: option,
            isCorrectFirstTry: prev ? prev.isCorrectFirstTry : isCorrect,
            isCorrectLatest: isCorrect,
          },
        };

        let nextScenes = [...s.unlockedScenes];
        let nextLocs = [...s.unlockedLocations];

        // Unlock Finance Dept after MCQ1 & MCQ2 in Scene 2
        if (nextAnswers.mcq1?.latestAttempt && nextAnswers.mcq2?.latestAttempt) {
          if (!nextScenes.includes(3)) nextScenes.push(3);
          if (!nextLocs.includes('finance_dept')) nextLocs.push('finance_dept');
        }
        // Unlock Complaint Delivery Floor after MCQ3 & MCQ4 in Scene 3
        if (nextAnswers.mcq3?.latestAttempt && nextAnswers.mcq4?.latestAttempt) {
          if (!nextScenes.includes(4)) nextScenes.push(4);
          if (!nextLocs.includes('delivery_floor')) nextLocs.push('delivery_floor');
        }
        // Unlock PM Workstation after MCQ5 & tickets in Scene 4
        const allThreeDone = (['NS-001', 'NS-002', 'NS-003'] as TicketId[]).every(
          (id) => (s.investigatedTickets[id]?.length ?? 0) >= 4
        );
        if (nextAnswers.mcq5?.latestAttempt && allThreeDone) {
          if (!nextScenes.includes(5)) nextScenes.push(5);
          if (!nextLocs.includes('pm_workstation')) nextLocs.push('pm_workstation');
        }

        set({
          mcqAnswers: nextAnswers,
          unlockedScenes: nextScenes,
          unlockedLocations: nextLocs,
        });
      },

      submitDecision: (decId, option, justification) => {
        const s = get();
        const d = MANAGERIAL_DECISIONS.find((x) => x.id === decId);
        if (!d) return;
        const isCorrect = option === d.correct;
        const prev = s.decisionAnswers[decId];
        set({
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
        });
      },

      updateProcessMapCell: (row, field, value) => {
        const s = get();
        set({
          processMap: {
            ...s.processMap,
            [row]: {
              ...s.processMap[row],
              [field]: value,
            },
          },
        });
      },

      saveProcessMapDraft: () => {
        const s = get();
        if (!s.consequenceMessages.includes('Process map draft saved locally.')) {
          set({
            consequenceMessages: ['Process map draft saved locally.', ...s.consequenceMessages],
          });
        }
      },

      submitProcessMap: (skipWarningConfirmed = false) => {
        const s = get();
        const allThreeDone = (['NS-001', 'NS-002', 'NS-003'] as TicketId[]).every(
          (id) => (s.investigatedTickets[id]?.length ?? 0) >= 4
        );

        if (!allThreeDone && !skipWarningConfirmed) {
          return { needsShadowWarning: true };
        }

        let score = 0;
        let ambiguous = false;
        PROCESS_MAP_ROWS.forEach((def) => {
          const cell = s.processMap[def.key];
          if (cell.exactTask === def.answerKey.exactTask) score += 2;
          if (cell.requiredInfo === def.answerKey.requiredInfo) score += 3;
          if (cell.owner === def.answerKey.owner) score += 2;
          if (cell.bottlenecks === def.answerKey.bottlenecks) score += 3;
          if (cell.notes && cell.notes.trim().length > 0) ambiguous = true;
        });

        const applyShadowPenalty = !allThreeDone && !s.skippedShadowingPenaltyApplied;
        const nextDaysLost = applyShadowPenalty ? s.daysLostPenalty + 5 : s.daysLostPenalty;
        const nextTrustLost = applyShadowPenalty
          ? s.trustPenaltyPercent + 10
          : s.trustPenaltyPercent;

        const nextMsgs = [...s.consequenceMessages];
        if (applyShadowPenalty) {
          nextMsgs.unshift(
            'Consequence recorded: Submitted without full complaint shadowing (-5 project days, -10% client trust carried forward).'
          );
        } else {
          nextMsgs.unshift(
            `As-Is Process Map submitted (${score}/40 pts). Return to Ravi’s Cabin for Scene 06 debrief.`
          );
        }

        const notif: NotificationItem = {
          id: 'notif-ravi-scene6',
          from: 'Ravi Menon',
          role: 'Delivery Head',
          title: 'Process Map Received — Final Debrief',
          message: `${s.learnerName}, I have reviewed your as-is process map. Come back to my cabin so we can walk through your observations.`,
          unread: true,
          timestamp: '01:15 PM',
        };

        set({
          processMapSubmitted: true,
          processMapScore: score,
          processMapFlaggedAmbiguous: ambiguous,
          skippedShadowingPenaltyApplied: s.skippedShadowingPenaltyApplied || applyShadowPenalty,
          daysLostPenalty: nextDaysLost,
          trustPenaltyPercent: nextTrustLost,
          consequenceMessages: nextMsgs,
          unlockedScenes: Array.from(new Set([...s.unlockedScenes, 6 as SceneId])),
          notifications: s.notifications.some((n) => n.id === notif.id)
            ? s.notifications
            : [notif, ...s.notifications],
        });

        return { needsShadowWarning: false };
      },

      setLearnerRecommendations: (learnerRecommendations) => set({ learnerRecommendations }),

      tickWorkstationTimer: () => {
        const s = get();
        if (!s.workstationTimerRunning || s.paused) return;
        if (s.workstationTimerSeconds <= 0) {
          set({ workstationTimerRunning: false });
          return;
        }
        set({ workstationTimerSeconds: s.workstationTimerSeconds - 1 });
      },

      toggleWorkstationTimer: () =>
        set((s) => ({ workstationTimerRunning: !s.workstationTimerRunning })),

      completePhase1: () => {
        const s = get();
        set({
          completedAtMs: s.completedAtMs ?? Date.now(),
          currentScene: 7,
          unlockedScenes: Array.from(new Set([...s.unlockedScenes, 7 as SceneId])),
        });
      },

      markNotificationsRead: () =>
        set((s) => ({
          notifications: s.notifications.map((n) => ({ ...n, unread: false })),
        })),

      instructorUnlockScene: (scene) => {
        const s = get();
        const locMap: Record<SceneId, LocationId> = {
          1: 'reception',
          2: 'delivery_cabin',
          3: 'finance_dept',
          4: 'delivery_floor',
          5: 'pm_workstation',
          6: 'delivery_cabin',
          7: 'pm_workstation',
        };
        set({
          unlockedScenes: Array.from(new Set([...s.unlockedScenes, scene])),
          unlockedLocations: Array.from(new Set([...s.unlockedLocations, locMap[scene]])),
          currentScene: scene,
          enteredOffice: true,
        });
      },

      instructorTogglePause: () => set((s) => ({ paused: !s.paused })),

      instructorPreviewCompletion: () =>
        set((s) => ({
          enteredOffice: true,
          unlockedScenes: Array.from(new Set([...s.unlockedScenes, 7 as SceneId])),
          currentScene: 7,
          completedAtMs: s.completedAtMs ?? Date.now(),
        })),

      resetSimulation: () =>
        set({
          ...INITIAL_STATE,
          startedAtMs: Date.now(),
        }),
    }),
    {
      name: 'northstar-phase1-sim-v1',
    }
  )
);
