import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { simZustandStorage } from './simStorage';
import { useNorthstarPhase5Store } from './useNorthstarPhase5Store';
import {
  PHASE6_DECISIONS,
  PHASE6_MCQS,
  PHASE6_READINESS_ITEMS,
  PHASE6_TRAINING_SCENARIO,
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

export function computePhase6Totals(s: NorthstarPhase6State) {
  // 1. MCQs & concepts: 20 marks
  let mcqPoints = 0;
  for (const m of PHASE6_MCQS) {
    const a = s.mcqAnswers[m.id];
    if (a?.isCorrectLatest) {
      mcqPoints += a.isCorrectFirstTry ? m.points : Math.max(3, m.points - 1);
    }
  }

  // 2. Deployment strategy: 20 marks
  let strategyPoints = 0;
  if (s.selectedDeployOption === 'controlled_pilot') strategyPoints += 6;
  else if (s.selectedDeployOption) strategyPoints += 2;
  if (s.deployJustification.trim().length >= 15) strategyPoints += 4;
  const filledStrategyFields = Object.values(s.deployStrategy).filter((v) => v.trim().length >= 6).length;
  strategyPoints += Math.round((filledStrategyFields / 9) * 10);
  strategyPoints = Math.min(20, strategyPoints);

  // 3. Readiness & pilot planning: 20 marks
  const readiness = computeReadinessSummary(s.readinessStates);
  const readinessPts = Math.round((readiness.assessedCount / PHASE6_READINESS_ITEMS.length) * 10);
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
  const pilotPts = Math.round((filledPilotFields / 9) * 8) + (s.simulatedPilotRun ? 2 : 0);
  const readinessAndPilotPoints = Math.min(20, readinessPts + pilotPts);

  // 4. Change management & training: 20 marks
  const filledChange = Object.values(s.changePlan).filter((v) => v.trim().length >= 8).length;
  const filledTraining = Object.values(s.trainingPlan).filter((v) => v.trim().length >= 8).length;
  const changePts = Math.round((filledChange / 7) * 8);
  const trainPts = Math.round((filledTraining / 6) * 8);
  const scenarioPts = s.trainingScenarioChoice === PHASE6_TRAINING_SCENARIO.correct ? 4 : 0;
  const changeAndTrainingPoints = Math.min(20, changePts + trainPts + scenarioPts);

  // 5. Incident management & decisions: 20 marks
  let decPts = 0;
  for (const d of PHASE6_DECISIONS) {
    const a = s.decisionAnswers[d.id];
    if (a?.isCorrectLatest) decPts += d.points;
  }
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
  const incPts =
    Math.round((incFields / 8) * 8) +
    (s.incidentReport.severity ? 1 : 0) +
    (s.incidentReport.operationalAction ? 1 : 0);
  const incidentAndDecisionPoints = Math.min(20, decPts + incPts);

  const provisionalTotal = Math.min(
    100,
    mcqPoints + strategyPoints + readinessAndPilotPoints + changeAndTrainingPoints + incidentAndDecisionPoints
  );
  const instructorBonus = s.instructorReviewed && s.phase6Outcome === 'Approved for controlled pilot' ? 0 : 0;
  const total = Math.min(100, provisionalTotal + instructorBonus);

  return {
    mcqPoints,
    strategyPoints,
    readinessAndPilotPoints,
    changeAndTrainingPoints,
    incidentAndDecisionPoints,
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
        set((s) => ({
          scene,
          unlockedScenes: Array.from(new Set([...s.unlockedScenes, scene])) as Phase6Scene[],
        })),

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
        if (r.anyBlocked || r.label === 'Not Ready' || totals.strategyPoints < 12 || totals.incidentAndDecisionPoints < 12) {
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
          return {
            mcqAnswers: {
              ...s.mcqAnswers,
              [mcqId]: {
                selected: option,
                isCorrectFirstTry: prev ? prev.isCorrectFirstTry : isCorrect,
                isCorrectLatest: isCorrect,
                attempts: (prev?.attempts ?? 0) + 1,
              },
            },
          };
        }),

      submitDecision: (decId, option) =>
        set((s) => {
          const q = PHASE6_DECISIONS.find((d) => d.id === decId);
          if (!q) return s;
          const prev = s.decisionAnswers[decId];
          const isCorrect = q.correct === option;
          return {
            decisionAnswers: {
              ...s.decisionAnswers,
              [decId]: {
                selected: option,
                isCorrectFirstTry: prev ? prev.isCorrectFirstTry : isCorrect,
                isCorrectLatest: isCorrect,
                attempts: (prev?.attempts ?? 0) + 1,
              },
            },
          };
        }),

      resetPhase6: () =>
        set((s) => ({
          ...INITIAL_PHASE6_DATA,
          phase6Locked: s.phase6Locked,
          phase6Active: s.phase6Active,
          phase7Locked: s.phase7Locked,
        })),
    }),
    { name: 'northstar-3d-phase6-v1', storage: simZustandStorage }
  )
);
