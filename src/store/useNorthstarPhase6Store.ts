import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { simZustandStorage } from './simStorage';
import { isCohortPhaseUnlocked } from './cohortSync';
import { useNorthstarPhase5Store } from './useNorthstarPhase5Store';
import {
  PHASE6_MCQS,
  PHASE6_READINESS_ITEMS,
  Phase6McqOptionKey,
} from '../data/northstarPhase6Data';

export type Phase6Scene = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type Phase6DrawerMode =
  | null
  | 'deploy_kickoff'
  | 'deploy_strategy'
  | 'readiness_review'
  | 'change_mgmt'
  | 'training_sop'
  | 'pilot_planner'
  | 'incident_response'
  | 'pilot_scorecard'
  | 'phase6_complete'
  | 'p6_notes_drawer';

export type ReadinessStatus = '' | 'Verified' | 'Pending' | 'Blocked' | 'Not Applicable';

export type Phase6Outcome =
  | 'Pending Submission'
  | 'Approved for controlled pilot'
  | 'Conditional approval'
  | 'Rejected — revisions required';

export interface Phase6Attempt {
  selected: Phase6McqOptionKey;
  isCorrectFirstTry: boolean;
  isCorrectLatest: boolean;
  attempts: number;
}

export interface Phase6Note {
  id: string;
  source: string;
  text: string;
  createdAt: string;
}

export interface NorthstarPhase6State {
  phase6Locked: boolean;
  phase6Active: boolean;
  phase6Paused: boolean;
  phase7Locked: boolean;
  practiceMode: boolean;
  scene: Phase6Scene;
  unlockedScenes: Phase6Scene[];
  activeDrawer: Phase6DrawerMode;

  // Scene 02: Deployment strategy
  selectedDeployOption: string;
  deployJustification: string;
  deployStrategy: {
    pilotScope: string;
    eligibleCategories: string;
    participatingAnalysts: string;
    pilotDuration: string;
    comparisonMethod: string;
    expansionCriteria: string;
    stopConditions: string;
    rollbackTriggers: string;
    responsibleStakeholders: string;
  };

  // Scene 03: Operational Readiness Review
  readinessStates: Record<string, { status: ReadinessStatus; note: string }>;

  // Scene 04: Organizational Change Management
  changePlan: {
    stakeholderConcerns: string;
    communicationStrategy: string;
    trainingRequirements: string;
    revisedResponsibilities: string;
    adoptionSupport: string;
    feedbackMechanisms: string;
    escalationProcedures: string;
  };

  // Scene 05: Training & SOP Transformation
  trainingPlan: {
    learningObjectives: string;
    participants: string;
    trainingActivities: string;
    sopDocumentation: string;
    competencyAssessment: string;
    supportChannels: string;
  };
  trainingScenarioChoice: Phase6McqOptionKey | '';

  // Scene 06: Pilot Rollout Planner
  pilotConfig: {
    analystCount: number;
    complaintVolume: number;
    durationWeeks: number;
    rationale: string;
    baselineComparison: string;
    complaintEligibility: string;
    humanApprovalReq: string;
    monitoringFrequency: string;
    reportingResp: string;
    dailyReview: string;
    escalationThresholds: string;
    stopConditions: string;
  };
  simulatedPilotRun: boolean;

  // Scene 07: Incident Response & Rollback
  incidentReport: {
    description: string;
    detectionMethod: string;
    severity: '' | 'Critical' | 'High' | 'Medium' | 'Low';
    businessImpact: string;
    immediateContainment: string;
    investigationOwner: string;
    correctiveAction: string;
    retestRequirements: string;
    preventionMeasures: string;
    operationalAction: '' | 'Pause affected path' | 'Full rollback to manual SOP' | 'Continue unaffected paths only';
  };

  // Scene 08: Pilot Authorization & Scorecard
  scorecardSubmitted: boolean;
  phase6Outcome: Phase6Outcome;
  instructorReviewed: boolean;
  instructorFeedback: string;

  notes: Phase6Note[];
  mcqAnswers: Record<string, Phase6Attempt>;
  decisionAnswers: Record<string, Phase6Attempt>;

  // Actions
  unlockPhase6: () => void;
  lockPhase6: () => void;
  unlockPhase7: () => void;
  lockPhase7: () => void;
  enterPhase6: (allowPracticeOverride?: boolean) => { entered: boolean; practiceMode: boolean; reason?: string };
  exitToPhase5: () => void;
  togglePhase6Pause: () => void;
  openDrawer: (drawer: Phase6DrawerMode) => void;
  closeDrawer: () => void;
  unlockScene: (scene: Phase6Scene) => void;

  setDeployOption: (opt: string, justification: string) => void;
  updateDeployStrategy: (patch: Partial<NorthstarPhase6State['deployStrategy']>) => void;
  setReadinessItem: (id: string, status: ReadinessStatus, note?: string) => void;
  updateChangePlan: (patch: Partial<NorthstarPhase6State['changePlan']>) => void;
  updateTrainingPlan: (patch: Partial<NorthstarPhase6State['trainingPlan']>) => void;
  setTrainingScenarioChoice: (choice: Phase6McqOptionKey) => void;
  updatePilotConfig: (patch: Partial<NorthstarPhase6State['pilotConfig']>) => void;
  runSimulatedPilot: () => void;
  updateIncidentReport: (patch: Partial<NorthstarPhase6State['incidentReport']>) => void;

  submitPilotScorecard: () => Phase6Outcome;
  approveInstructorReview: (outcome: Phase6Outcome, feedback: string) => void;

  addNote: (source: string, text: string) => void;
  removeNote: (id: string) => void;
  submitMcq: (mcqId: string, option: Phase6McqOptionKey) => void;
  submitDecision: (decId: string, option: Phase6McqOptionKey) => void;
  resetPhase6: () => void;
}

export function computeReadinessSummary(states: Record<string, { status: ReadinessStatus; note: string }>) {
  const assessedCount = PHASE6_READINESS_ITEMS.filter((item) => Boolean(states[item.id]?.status)).length;
  const criticalBlocked = PHASE6_READINESS_ITEMS.some((item) => {
    if (!item.critical) return false;
    const st = states[item.id]?.status;
    return !st || st === 'Pending' || st === 'Blocked';
  });
  const anyBlocked = PHASE6_READINESS_ITEMS.some((item) => states[item.id]?.status === 'Blocked');
  const label: 'Not Ready' | 'Conditionally Ready' | 'Ready for Controlled Pilot' =
    assessedCount < PHASE6_READINESS_ITEMS.length || anyBlocked
      ? 'Not Ready'
      : criticalBlocked
      ? 'Conditionally Ready'
      : 'Ready for Controlled Pilot';
  return { assessedCount, criticalBlocked, anyBlocked, label };
}

function scorePhase6Attempt(points: number, attempt?: Phase6Attempt): number {
  if (!attempt?.isCorrectLatest) return 0;
  if (attempt.isCorrectFirstTry) return points;
  return points > 1 ? Math.max(1, points - 1) : 1;
}

export function computePhase6SequentialUnlockedScenes(s: {
  mcqAnswers: Record<string, Phase6Attempt>;
}): Phase6Scene[] {
  const unlocked: Phase6Scene[] = [1];
  const mcqsDoneFor = (scene: number) =>
    PHASE6_MCQS.filter((m) => m.scene === scene).every((m) => Boolean(s.mcqAnswers[m.id]?.isCorrectLatest));

  if (!mcqsDoneFor(1)) return unlocked;
  unlocked.push(2);

  if (!mcqsDoneFor(2)) return unlocked;
  unlocked.push(3);

  if (!mcqsDoneFor(3)) return unlocked;
  unlocked.push(4);

  if (!mcqsDoneFor(4)) return unlocked;
  unlocked.push(5);

  if (!mcqsDoneFor(5)) return unlocked;
  unlocked.push(6);

  if (!mcqsDoneFor(6)) return unlocked;
  unlocked.push(7);

  if (!mcqsDoneFor(7)) return unlocked;
  unlocked.push(8);

  return unlocked;
}

export function computePhase6Totals(s: NorthstarPhase6State) {
  let deployJudgmentPoints = 0;
  let deployStrategyMcqPoints = 0;
  let readinessMcqPoints = 0;
  let changeTrainingMcqPoints = 0;
  let incidentMcqPoints = 0;
  for (const m of PHASE6_MCQS) {
    const pts = scorePhase6Attempt(m.points, s.mcqAnswers[m.id]);
    if (m.part === 'deploy_judgment') deployJudgmentPoints += pts;
    else if (m.part === 'deploy_strategy') deployStrategyMcqPoints += pts;
    else if (m.part === 'readiness_rollout') readinessMcqPoints += pts;
    else if (m.part === 'change_training') changeTrainingMcqPoints += pts;
    else if (m.part === 'incident_decisions') incidentMcqPoints += pts;
  }
  deployJudgmentPoints = Math.min(20, deployJudgmentPoints);
  deployStrategyMcqPoints = Math.min(10, deployStrategyMcqPoints);
  readinessMcqPoints = Math.min(10, readinessMcqPoints);
  changeTrainingMcqPoints = Math.min(10, changeTrainingMcqPoints);
  incidentMcqPoints = Math.min(12, incidentMcqPoints);

  // Q25 — Deployment, readiness & controlled pilot planner (20 marks)
  let q25Strategy = 0;
  if (s.selectedDeployOption === 'controlled_pilot') q25Strategy += 4;
  else if (s.selectedDeployOption) q25Strategy += 1;
  if (s.deployJustification.trim().length >= 15) q25Strategy += 2;
  const filledStrategyFields = Object.values(s.deployStrategy).filter((v) => v.trim().length >= 6).length;
  q25Strategy += Math.round((filledStrategyFields / 9) * 4);
  q25Strategy = Math.min(10, q25Strategy);

  const readiness = computeReadinessSummary(s.readinessStates);
  const readinessPts = Math.round((readiness.assessedCount / PHASE6_READINESS_ITEMS.length) * 5);
  const pilotTextFields = [
    s.pilotConfig.rationale,
    s.pilotConfig.baselineComparison,
    s.pilotConfig.complaintEligibility,
    s.pilotConfig.humanApprovalReq,
    s.pilotConfig.monitoringFrequency,
    s.pilotConfig.reportingResp,
    s.pilotConfig.dailyReview,
    s.pilotConfig.escalationThresholds,
    s.pilotConfig.stopConditions,
  ];
  const filledPilotFields = pilotTextFields.filter((v) => v.trim().length >= 6).length;
  const pilotPts = Math.round((filledPilotFields / 9) * 4) + (s.simulatedPilotRun ? 1 : 0);
  const q25Points = Math.min(20, q25Strategy + readinessPts + pilotPts);

  // Q26 — Change, training & SOP transformation (10 marks)
  const filledChange = Object.values(s.changePlan).filter((v) => v.trim().length >= 8).length;
  const filledTraining = Object.values(s.trainingPlan).filter((v) => v.trim().length >= 8).length;
  const q26Points = Math.min(
    10,
    Math.round((filledChange / 7) * 5) + Math.round((filledTraining / 6) * 5)
  );

  // Q27 — Incident & controlled pilot authorization package (8 marks)
  const incFields = [
    s.incidentReport.description,
    s.incidentReport.detectionMethod,
    s.incidentReport.businessImpact,
    s.incidentReport.immediateContainment,
    s.incidentReport.investigationOwner,
    s.incidentReport.correctiveAction,
    s.incidentReport.retestRequirements,
    s.incidentReport.preventionMeasures,
  ].filter((v) => v.trim().length >= 6).length;
  const q27Points = Math.min(
    8,
    Math.round((incFields / 8) * 6) +
      (s.incidentReport.severity ? 1 : 0) +
      (s.incidentReport.operationalAction ? 1 : 0)
  );

  const provisionalTotal = Math.min(
    100,
    deployJudgmentPoints +
      deployStrategyMcqPoints +
      readinessMcqPoints +
      changeTrainingMcqPoints +
      incidentMcqPoints +
      q25Points +
      q26Points +
      q27Points
  );
  const total = provisionalTotal;

  return {
    deployJudgmentPoints,
    deployStrategyMcqPoints,
    readinessMcqPoints,
    changeTrainingMcqPoints,
    incidentMcqPoints,
    q25Points,
    q26Points,
    q27Points,
    // Compatibility aliases
    mcqPoints: deployJudgmentPoints,
    strategyPoints: deployStrategyMcqPoints + q25Strategy,
    readinessAndPilotPoints: readinessMcqPoints + readinessPts + pilotPts,
    changeAndTrainingPoints: changeTrainingMcqPoints + q26Points,
    incidentAndDecisionPoints: incidentMcqPoints + q27Points,
    provisionalTotal,
    total,
    pendingInstructorReview: !s.instructorReviewed,
  };
}

const INITIAL_READINESS: Record<string, { status: ReadinessStatus; note: string }> = Object.fromEntries(
  PHASE6_READINESS_ITEMS.map((item) => [item.id, { status: '', note: '' }])
);

const INITIAL_PHASE6_DATA = {
  phase6Locked: false,
  phase6Active: false,
  phase6Paused: false,
  phase7Locked: false,
  practiceMode: false,
  scene: 1 as Phase6Scene,
  unlockedScenes: [1] as Phase6Scene[],
  activeDrawer: null as Phase6DrawerMode,

  selectedDeployOption: '',
  deployJustification: '',
  deployStrategy: {
    pilotScope: '',
    eligibleCategories: '',
    participatingAnalysts: '',
    pilotDuration: '',
    comparisonMethod: '',
    expansionCriteria: '',
    stopConditions: '',
    rollbackTriggers: '',
    responsibleStakeholders: '',
  },

  readinessStates: INITIAL_READINESS,

  changePlan: {
    stakeholderConcerns: '',
    communicationStrategy: '',
    trainingRequirements: '',
    revisedResponsibilities: '',
    adoptionSupport: '',
    feedbackMechanisms: '',
    escalationProcedures: '',
  },

  trainingPlan: {
    learningObjectives: '',
    participants: '',
    trainingActivities: '',
    sopDocumentation: '',
    competencyAssessment: '',
    supportChannels: '',
  },
  trainingScenarioChoice: '' as Phase6McqOptionKey | '',

  pilotConfig: {
    analystCount: 10,
    complaintVolume: 500,
    durationWeeks: 2,
    rationale: '',
    baselineComparison: '',
    complaintEligibility: '',
    humanApprovalReq: '',
    monitoringFrequency: '',
    reportingResp: '',
    dailyReview: '',
    escalationThresholds: '',
    stopConditions: '',
  },
  simulatedPilotRun: false,

  incidentReport: {
    description: '',
    detectionMethod: '',
    severity: '' as '' | 'Critical' | 'High' | 'Medium' | 'Low',
    businessImpact: '',
    immediateContainment: '',
    investigationOwner: '',
    correctiveAction: '',
    retestRequirements: '',
    preventionMeasures: '',
    operationalAction: '' as '' | 'Pause affected path' | 'Full rollback to manual SOP' | 'Continue unaffected paths only',
  },

  scorecardSubmitted: false,
  phase6Outcome: 'Pending Submission' as Phase6Outcome,
  instructorReviewed: false,
  instructorFeedback: '',

  notes: [] as Phase6Note[],
  mcqAnswers: {} as Record<string, Phase6Attempt>,
  decisionAnswers: {} as Record<string, Phase6Attempt>,
};

export const useNorthstarPhase6Store = create<NorthstarPhase6State>()(
  persist(
    (set, get) => ({
      ...INITIAL_PHASE6_DATA,

      unlockPhase6: () => set({ phase6Locked: false }),
      lockPhase6: () => set({ phase6Locked: true, phase6Active: false, activeDrawer: null }),
      unlockPhase7: () => set({ phase7Locked: false }),
      lockPhase7: () => set({ phase7Locked: true }),
      enterPhase6: (allowPracticeOverride = true) => {
        if (!isCohortPhaseUnlocked(6)) {
          return {
            entered: false,
            practiceMode: false,
            reason: 'Waiting for your instructor to unlock Phase 6.',
          };
        }
        const p5 = useNorthstarPhase5Store.getState();
        const p5Approved = p5.uatOutcome === 'Approved for controlled pilot' && p5.instructorReviewed && !p5.practiceMode;
        if (!p5Approved && !allowPracticeOverride) {
          return {
            entered: false,
            practiceMode: false,
            reason:
              'Phase 5 UAT & workflow must be instructor-approved in Graded Mode before entering Phase 6. Ask your instructor for Practice Mode if previewing early.',
          };
        }
        const isPractice = !p5Approved && allowPracticeOverride;
        set({ phase6Active: true, phase6Locked: false, practiceMode: isPractice });
        return { entered: true, practiceMode: isPractice };
      },
      exitToPhase5: () => set({ phase6Active: false, activeDrawer: null }),
      togglePhase6Pause: () => set((s) => ({ phase6Paused: !s.phase6Paused })),
      openDrawer: (drawer) => set({ activeDrawer: drawer }),
      closeDrawer: () => set({ activeDrawer: null }),
      unlockScene: (scene) =>
        set((s) => {
          const allowed = computePhase6SequentialUnlockedScenes(s);
          return {
            scene: allowed.includes(scene) ? scene : s.scene,
            unlockedScenes: allowed,
          };
        }),

      setDeployOption: (opt, justification) =>
        set({ selectedDeployOption: opt, deployJustification: justification }),
      updateDeployStrategy: (patch) =>
        set((s) => ({ deployStrategy: { ...s.deployStrategy, ...patch } })),
      setReadinessItem: (id, status, note) =>
        set((s) => ({
          readinessStates: {
            ...s.readinessStates,
            [id]: { status, note: note !== undefined ? note : s.readinessStates[id]?.note ?? '' },
          },
        })),
      updateChangePlan: (patch) => set((s) => ({ changePlan: { ...s.changePlan, ...patch } })),
      updateTrainingPlan: (patch) => set((s) => ({ trainingPlan: { ...s.trainingPlan, ...patch } })),
      setTrainingScenarioChoice: (choice) => set({ trainingScenarioChoice: choice }),
      updatePilotConfig: (patch) => set((s) => ({ pilotConfig: { ...s.pilotConfig, ...patch } })),
      runSimulatedPilot: () => {
        const s = get();
        const r = computeReadinessSummary(s.readinessStates);
        if (r.label !== 'Ready for Controlled Pilot') return;
        set({ simulatedPilotRun: true });
      },
      updateIncidentReport: (patch) =>
        set((s) => ({ incidentReport: { ...s.incidentReport, ...patch } })),

      submitPilotScorecard: () => {
        const s = get();
        const totals = computePhase6Totals(s);
        const r = computeReadinessSummary(s.readinessStates);
        let outcome: Phase6Outcome;
        if (r.anyBlocked || r.label === 'Not Ready' || totals.q25Points < 12 || totals.q27Points < 5) {
          outcome = 'Rejected — revisions required';
        } else if (r.criticalBlocked || totals.total < 70 || !s.simulatedPilotRun) {
          outcome = 'Conditional approval';
        } else {
          outcome = 'Approved for controlled pilot';
        }
        set({ scorecardSubmitted: true, phase6Outcome: outcome });
        return outcome;
      },

      approveInstructorReview: (outcome, feedback) => {
        const s = get();
        const r = computeReadinessSummary(s.readinessStates);
        if (outcome === 'Approved for controlled pilot' && (r.label !== 'Ready for Controlled Pilot' || !s.simulatedPilotRun)) {
          set({
            instructorReviewed: true,
            phase6Outcome: 'Rejected — revisions required',
            instructorFeedback:
              feedback || 'Approval blocked: all critical operational readiness checks must be Verified and pilot planner completed.',
            scorecardSubmitted: true,
          });
          return;
        }
        set({
          instructorReviewed: true,
          phase6Outcome: outcome,
          instructorFeedback: feedback,
          scorecardSubmitted: true,
          phase7Locked: outcome === 'Approved for controlled pilot' ? false : s.phase7Locked,
        });
      },

      addNote: (source, text) =>
        set((s) => {
          if (s.notes.some((n) => n.source === source && n.text === text)) return s;
          return {
            notes: [
              ...s.notes,
              { id: `p6n_${Date.now()}_${Math.random()}`, source, text, createdAt: new Date().toISOString() },
            ],
          };
        }),
      removeNote: (id) => set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),

      submitMcq: (mcqId, option) =>
        set((s) => {
          const q = PHASE6_MCQS.find((m) => m.id === mcqId);
          if (!q) return s;
          const prev = s.mcqAnswers[mcqId];
          const isCorrect = q.correct === option;
          const nextAnswers: Record<string, Phase6Attempt> = {
            ...s.mcqAnswers,
            [mcqId]: {
              selected: option,
              isCorrectFirstTry: prev ? prev.isCorrectFirstTry : isCorrect,
              isCorrectLatest: isCorrect,
              attempts: (prev?.attempts ?? 0) + 1,
            },
          };
          return {
            mcqAnswers: nextAnswers,
            unlockedScenes: computePhase6SequentialUnlockedScenes({ mcqAnswers: nextAnswers }),
          };
        }),

      submitDecision: (_decId, _option) => set((s) => s),

      resetPhase6: () =>
        set((s) => ({
          ...INITIAL_PHASE6_DATA,
          phase6Locked: s.phase6Locked,
          phase6Active: s.phase6Active,
          phase7Locked: s.phase7Locked,
        })),
    }),
    {
      name: 'northstar-3d-phase6-v1',
      storage: simZustandStorage,
      version: 2,
      migrate: (persisted: unknown, version: number) => {
        const state = (persisted ?? {}) as Record<string, unknown>;
        if (version < 2) {
          const rawMcq = (state.mcqAnswers ?? {}) as Record<string, Phase6Attempt>;
          const validIds = new Set(PHASE6_MCQS.map((m) => m.id));
          const cleanedMcq: Record<string, Phase6Attempt> = {};
          for (const [k, v] of Object.entries(rawMcq)) {
            if (validIds.has(k)) cleanedMcq[k] = v;
          }
          return {
            ...state,
            mcqAnswers: cleanedMcq,
            decisionAnswers: {},
            scene: 1,
            unlockedScenes: [1],
          };
        }
        return state;
      },
    }
  )
);
