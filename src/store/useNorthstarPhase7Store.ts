import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { simZustandStorage } from './simStorage';
import { isCohortPhaseUnlocked } from './cohortSync';
import { useNorthstarPhase6Store } from './useNorthstarPhase6Store';
import {
  PHASE7_BACKLOG_ITEMS,
  PHASE7_CATEGORIZABLE_METRICS,
  PHASE7_EVAL_DATASET,
  PHASE7_EXPERIMENT_CONFIGS,
  PHASE7_MCQS,
  Phase7McqOptionKey,
} from '../data/northstarPhase7Data';

export type Phase7Scene = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export type Phase7DrawerMode =
  | null
  | 'perf_review'
  | 'metric_literacy'
  | 'observability_logs'
  | 'eval_dataset'
  | 'unit_economics'
  | 'backlog_rice'
  | 'improvement_exp'
  | 'stakeholder_review'
  | 'optimization_scorecard'
  | 'phase7_complete'
  | 'p7_notes_drawer';

export type EvalVerdict = '' | 'Match' | 'Mismatch' | 'Needs Review';

export interface Phase7Attempt {
  selected: Phase7McqOptionKey;
  isCorrectFirstTry: boolean;
  isCorrectLatest: boolean;
  attempts: number;
}

export interface Phase7Note {
  id: string;
  source: string;
  text: string;
  createdAt: string;
}

export interface NorthstarPhase7State {
  phase7Locked: boolean;
  phase7Active: boolean;
  phase7Paused: boolean;
  phase8Locked: boolean;
  practiceMode: boolean;
  scene: Phase7Scene;
  unlockedScenes: Phase7Scene[];
  activeDrawer: Phase7DrawerMode;

  // Scene 02: Metric categorization
  metricCategories: Record<string, string>;

  // Scene 03: Log investigation
  logInvestigationNote: string;
  investigatedLogIds: string[];

  // Scene 04: 30-case evaluation dataset (learner inputs)
  evalAssessments: Record<string, { verdict: EvalVerdict; note: string }>;

  // Scene 05: Unit economics inputs
  econModified: boolean;
  econInputs: {
    monthlyVolume: number;
    prevManualCostPerComplaint: number;
    newHumanReviewCostPerComplaint: number;
    aiTokenCostPerComplaint: number;
    monthlyInfraCost: number;
    monthlyEscalationCost: number;
    monthlyMaintenanceCost: number;
    oneTimeImplementationCost: number;
    capacityVsCashNote: string;
  };

  // Scene 06: Backlog prioritization
  selectedBacklogIds: string[];
  backlogJustification: string;

  // Scene 07: Continuous improvement experiment
  selectedExperimentConfig: string;
  experimentDesign: {
    hypothesis: string;
    independentVar: string;
    baseline: string;
    successMetric: string;
    guardrailMetric: string;
    evalSample: string;
    acceptanceThreshold: string;
    decisionCriteria: string;
  };

  // Scene 08: Stakeholder performance review
  stakeholderComm: {
    whatImproved: string;
    targetsMissed: string;
    identifiedRisks: string;
    recommendedImprovements: string;
    expectedImpact: string;
    requiredResources: string;
    expandPilotDecision: '' | 'Hold & Optimize First' | 'Expand Now';
  };

  // Scene 09: Approval
  reportSubmitted: boolean;
  approvedForPhase8: boolean;
  instructorReviewed: boolean;
  instructorFeedback: string;

  notes: Phase7Note[];
  mcqAnswers: Record<string, Phase7Attempt>;

  // Actions
  unlockPhase7: () => void;
  lockPhase7: () => void;
  unlockPhase8: () => void;
  lockPhase8: () => void;
  enterPhase7: (allowPracticeOverride?: boolean) => { entered: boolean; practiceMode: boolean; reason?: string };
  exitToPhase6: () => void;
  togglePhase7Pause: () => void;
  openDrawer: (drawer: Phase7DrawerMode) => void;
  closeDrawer: () => void;
  unlockScene: (scene: Phase7Scene) => void;

  setMetricCategory: (metricId: string, cat: string) => void;
  toggleInvestigatedLog: (id: string) => void;
  setLogInvestigationNote: (note: string) => void;
  setEvalCase: (id: string, verdict: EvalVerdict, note?: string) => void;
  updateEconInputs: (patch: Partial<NorthstarPhase7State['econInputs']>) => void;
  toggleBacklogItem: (id: string) => void;
  setBacklogJustification: (text: string) => void;
  setExperimentConfig: (configId: string) => void;
  updateExperimentDesign: (patch: Partial<NorthstarPhase7State['experimentDesign']>) => void;
  updateStakeholderComm: (patch: Partial<NorthstarPhase7State['stakeholderComm']>) => void;

  submitOptimizationReport: () => boolean;
  approveInstructorReview: (approved: boolean, feedback: string) => void;
  addNote: (source: string, text: string) => void;
  removeNote: (id: string) => void;
  submitMcq: (mcqId: string, option: Phase7McqOptionKey) => void;
  resetPhase7: () => void;
}

export function computePhase7Economics(e: NorthstarPhase7State['econInputs']) {
  const vol = Math.max(1, e.monthlyVolume);
  const prevMonthlyCost = vol * e.prevManualCostPerComplaint;
  const variableNewCost = vol * (e.newHumanReviewCostPerComplaint + e.aiTokenCostPerComplaint);
  const fixedMonthlyOpCost = e.monthlyInfraCost + e.monthlyEscalationCost + e.monthlyMaintenanceCost;
  const newMonthlyOpCost = variableNewCost + fixedMonthlyOpCost;
  const costPerComplaint = newMonthlyOpCost / vol;
  const monthlySavings = prevMonthlyCost - newMonthlyOpCost;
  const annualizedSavings = monthlySavings * 12;
  const paybackMonths =
    monthlySavings > 0 ? e.oneTimeImplementationCost / monthlySavings : Infinity;
  const roiPct =
    e.oneTimeImplementationCost > 0
      ? ((annualizedSavings - e.oneTimeImplementationCost) / e.oneTimeImplementationCost) * 100
      : 0;
  const unitMarginPerComplaint =
    e.prevManualCostPerComplaint - (e.newHumanReviewCostPerComplaint + e.aiTokenCostPerComplaint);
  const breakEvenVolume =
    unitMarginPerComplaint > 0 ? Math.ceil(fixedMonthlyOpCost / unitMarginPerComplaint) : Infinity;

  return {
    prevMonthlyCost,
    newMonthlyOpCost,
    costPerComplaint,
    monthlySavings,
    annualizedSavings,
    paybackMonths,
    roiPct,
    breakEvenVolume,
  };
}

export function computePhase7EvalMetrics(assessments: Record<string, { verdict: EvalVerdict; note: string }>) {
  const totalCases = PHASE7_EVAL_DATASET.length;
  const evaluated = PHASE7_EVAL_DATASET.filter((c) => Boolean(assessments[c.id]?.verdict)).length;
  const matches = PHASE7_EVAL_DATASET.filter((c) => assessments[c.id]?.verdict === 'Match').length;
  const mismatches = PHASE7_EVAL_DATASET.filter((c) => assessments[c.id]?.verdict === 'Mismatch').length;
  const accuracyPct = evaluated > 0 ? Math.round((matches / evaluated) * 100) : 0;
  return { totalCases, evaluated, matches, mismatches, accuracyPct };
}

function scorePhase7Attempt(points: number, attempt?: Phase7Attempt): number {
  if (!attempt?.isCorrectLatest) return 0;
  if (attempt.isCorrectFirstTry) return points;
  return points > 1 ? Math.max(1, points - 1) : 1;
}

export function computePhase7SequentialUnlockedScenes(s: {
  mcqAnswers: Record<string, Phase7Attempt>;
}): Phase7Scene[] {
  const unlocked: Phase7Scene[] = [1, 2];
  const mcqsDoneFor = (scene: number) =>
    PHASE7_MCQS.filter((m) => m.scene === scene).every((m) => Boolean(s.mcqAnswers[m.id]?.isCorrectLatest));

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

  if (!mcqsDoneFor(8)) return unlocked;
  unlocked.push(9);

  return unlocked;
}

export function computePhase7Totals(s: NorthstarPhase7State) {
  let metricLiteracyPoints = 0;
  let perfObservabilityMcqPoints = 0;
  let modelEvalMcqPoints = 0;
  let unitEconMcqPoints = 0;
  let optimizationMcqPoints = 0;
  for (const m of PHASE7_MCQS) {
    const pts = scorePhase7Attempt(m.points, s.mcqAnswers[m.id]);
    if (m.part === 'metric_literacy') metricLiteracyPoints += pts;
    else if (m.part === 'perf_observability') perfObservabilityMcqPoints += pts;
    else if (m.part === 'model_eval') modelEvalMcqPoints += pts;
    else if (m.part === 'unit_economics') unitEconMcqPoints += pts;
    else if (m.part === 'optimization_decisions') optimizationMcqPoints += pts;
  }
  metricLiteracyPoints = Math.min(20, metricLiteracyPoints);
  perfObservabilityMcqPoints = Math.min(10, perfObservabilityMcqPoints);
  modelEvalMcqPoints = Math.min(10, modelEvalMcqPoints);
  unitEconMcqPoints = Math.min(10, unitEconMcqPoints);
  optimizationMcqPoints = Math.min(10, optimizationMcqPoints);

  // Q26 — Performance metrics + EXE-901..906 logs + 30-case evaluation (20 marks)
  const correctCats = PHASE7_CATEGORIZABLE_METRICS.filter(
    (m) => s.metricCategories[m.id] === m.correct
  ).length;
  const catPts = Math.round((correctCats / PHASE7_CATEGORIZABLE_METRICS.length) * 5);
  const logPts = Math.min(3, Math.round((s.investigatedLogIds.length / 6) * 3)) + (s.logInvestigationNote.trim().length >= 15 ? 2 : 0);
  const evalSummary = computePhase7EvalMetrics(s.evalAssessments);
  const withNotes = PHASE7_EVAL_DATASET.filter(
    (c) => Boolean(s.evalAssessments[c.id]?.verdict) && (s.evalAssessments[c.id]?.note.trim().length ?? 0) >= 4
  ).length;
  const evalPts =
    Math.min(7, Math.round((evalSummary.evaluated / evalSummary.totalCases) * 7)) +
    Math.min(3, Math.round((withNotes / 5) * 3));
  const q26Points = Math.min(20, catPts + logPts + evalPts);

  // Q27 — Unit economics & business value (10 marks; 0 pts on untouched defaults)
  const econ = computePhase7Economics(s.econInputs);
  const econHasInputs = s.econModified && s.econInputs.monthlyVolume > 0 && s.econInputs.oneTimeImplementationCost > 0;
  const econNoteValid = s.econInputs.capacityVsCashNote.trim().length >= 15;
  const q27Points = Math.min(
    10,
    (econHasInputs && Number.isFinite(econ.costPerComplaint) ? 6 : 0) + (econNoteValid ? 4 : 0)
  );

  // Q28 — Backlog, controlled experiment & stakeholder report (10 marks)
  const safetyChosen = s.selectedBacklogIds.filter((id) =>
    PHASE7_BACKLOG_ITEMS.find((b) => b.id === id && b.safetyCritical)
  ).length;
  const backlogPts =
    Math.min(2, Math.floor(safetyChosen / 2)) + (s.backlogJustification.trim().length >= 12 ? 1 : 0);
  const expCfg = PHASE7_EXPERIMENT_CONFIGS.find((c) => c.id === s.selectedExperimentConfig);
  const expFields = Object.values(s.experimentDesign).filter((v) => v.trim().length >= 6).length;
  const expPts = (expCfg?.governanceCompliant ? 2 : 0) + Math.round((expFields / 8) * 2);
  const commFields = [
    s.stakeholderComm.whatImproved,
    s.stakeholderComm.targetsMissed,
    s.stakeholderComm.identifiedRisks,
    s.stakeholderComm.recommendedImprovements,
    s.stakeholderComm.expectedImpact,
    s.stakeholderComm.requiredResources,
  ].filter((v) => v.trim().length >= 6).length;
  const commPts =
    Math.round((commFields / 6) * 2) +
    (s.stakeholderComm.expandPilotDecision === 'Hold & Optimize First' ? 1 : 0);
  const q28Points = Math.min(10, backlogPts + expPts + commPts);

  const total = Math.min(
    100,
    metricLiteracyPoints +
      perfObservabilityMcqPoints +
      modelEvalMcqPoints +
      unitEconMcqPoints +
      optimizationMcqPoints +
      q26Points +
      q27Points +
      q28Points
  );

  return {
    metricLiteracyPoints,
    perfObservabilityMcqPoints,
    modelEvalMcqPoints,
    unitEconMcqPoints,
    optimizationMcqPoints,
    q26Points,
    q27Points,
    q28Points,
    // Compatibility aliases
    mcqPoints: metricLiteracyPoints,
    perfAnalysisPoints: perfObservabilityMcqPoints + catPts + logPts,
    evalPoints: modelEvalMcqPoints + evalPts,
    economicsPoints: unitEconMcqPoints + q27Points,
    optimizationPoints: optimizationMcqPoints + q28Points,
    total,
  };
}

const INITIAL_PHASE7_DATA = {
  phase7Locked: false,
  phase7Active: false,
  phase7Paused: false,
  phase8Locked: false,
  practiceMode: false,
  scene: 1 as Phase7Scene,
  unlockedScenes: [1] as Phase7Scene[],
  activeDrawer: null as Phase7DrawerMode,

  metricCategories: {} as Record<string, string>,
  logInvestigationNote: '',
  investigatedLogIds: [] as string[],
  evalAssessments: {} as Record<string, { verdict: EvalVerdict; note: string }>,

  econModified: false,
  econInputs: {
    monthlyVolume: 6000,
    prevManualCostPerComplaint: 35,
    newHumanReviewCostPerComplaint: 9,
    aiTokenCostPerComplaint: 1.5,
    monthlyInfraCost: 1200,
    monthlyEscalationCost: 2400,
    monthlyMaintenanceCost: 1800,
    oneTimeImplementationCost: 48000,
    capacityVsCashNote: '',
  },

  selectedBacklogIds: [] as string[],
  backlogJustification: '',
  selectedExperimentConfig: '',
  experimentDesign: {
    hypothesis: '',
    independentVar: '',
    baseline: '',
    successMetric: '',
    guardrailMetric: '',
    evalSample: '',
    acceptanceThreshold: '',
    decisionCriteria: '',
  },

  stakeholderComm: {
    whatImproved: '',
    targetsMissed: '',
    identifiedRisks: '',
    recommendedImprovements: '',
    expectedImpact: '',
    requiredResources: '',
    expandPilotDecision: '' as '' | 'Hold & Optimize First' | 'Expand Now',
  },

  reportSubmitted: false,
  approvedForPhase8: false,
  instructorReviewed: false,
  instructorFeedback: '',

  notes: [] as Phase7Note[],
  mcqAnswers: {} as Record<string, Phase7Attempt>,
};

export const useNorthstarPhase7Store = create<NorthstarPhase7State>()(
  persist(
    (set, get) => ({
      ...INITIAL_PHASE7_DATA,

      unlockPhase7: () => set({ phase7Locked: false }),
      lockPhase7: () => set({ phase7Locked: true, phase7Active: false, activeDrawer: null }),
      unlockPhase8: () => set({ phase8Locked: false }),
      lockPhase8: () => set({ phase8Locked: true }),
      enterPhase7: (allowPracticeOverride = true) => {
        if (!isCohortPhaseUnlocked(7)) {
          return {
            entered: false,
            practiceMode: false,
            reason: 'Waiting for your instructor to unlock Phase 7.',
          };
        }
        const p6 = useNorthstarPhase6Store.getState();
        const p6Approved = p6.phase6Outcome === 'Approved for controlled pilot' && p6.instructorReviewed && !p6.practiceMode;
        if (!p6Approved && !allowPracticeOverride) {
          return {
            entered: false,
            practiceMode: false,
            reason:
              'Phase 6 Deployment & Change Management must be approved in Graded Mode before entering Phase 7.',
          };
        }
        const isPractice = !p6Approved && allowPracticeOverride;
        set({ phase7Active: true, phase7Locked: false, practiceMode: isPractice });
        return { entered: true, practiceMode: isPractice };
      },
      exitToPhase6: () => set({ phase7Active: false, activeDrawer: null }),
      togglePhase7Pause: () => set((s) => ({ phase7Paused: !s.phase7Paused })),
      openDrawer: (drawer) => set({ activeDrawer: drawer }),
      closeDrawer: () => set({ activeDrawer: null }),
      unlockScene: (scene) =>
        set((s) => {
          const allowed = computePhase7SequentialUnlockedScenes(s);
          return {
            scene: allowed.includes(scene) ? scene : s.scene,
            unlockedScenes: allowed,
          };
        }),

      setMetricCategory: (metricId, cat) =>
        set((s) => ({ metricCategories: { ...s.metricCategories, [metricId]: cat } })),
      toggleInvestigatedLog: (id) =>
        set((s) => ({
          investigatedLogIds: s.investigatedLogIds.includes(id)
            ? s.investigatedLogIds.filter((x) => x !== id)
            : [...s.investigatedLogIds, id],
        })),
      setLogInvestigationNote: (note) => set({ logInvestigationNote: note }),
      setEvalCase: (id, verdict, note) =>
        set((s) => ({
          evalAssessments: {
            ...s.evalAssessments,
            [id]: { verdict, note: note !== undefined ? note : s.evalAssessments[id]?.note ?? '' },
          },
        })),
      updateEconInputs: (patch) => set((s) => ({ econModified: true, econInputs: { ...s.econInputs, ...patch } })),
      toggleBacklogItem: (id) =>
        set((s) => ({
          selectedBacklogIds: s.selectedBacklogIds.includes(id)
            ? s.selectedBacklogIds.filter((x) => x !== id)
            : [...s.selectedBacklogIds, id],
        })),
      setBacklogJustification: (text) => set({ backlogJustification: text }),
      setExperimentConfig: (configId) => {
        const cfg = PHASE7_EXPERIMENT_CONFIGS.find((c) => c.id === configId);
        if (!cfg || !cfg.governanceCompliant) return; // Never permit governance-violating configs
        set({ selectedExperimentConfig: configId });
      },
      updateExperimentDesign: (patch) =>
        set((s) => ({ experimentDesign: { ...s.experimentDesign, ...patch } })),
      updateStakeholderComm: (patch) =>
        set((s) => ({ stakeholderComm: { ...s.stakeholderComm, ...patch } })),

      submitOptimizationReport: () => {
        const s = get();
        const totals = computePhase7Totals(s);
        const ok = totals.total >= 70 && totals.evalPoints >= 10 && totals.optimizationPoints >= 12;
        set({ reportSubmitted: true, approvedForPhase8: false });
        return ok;
      },

      approveInstructorReview: (approved, feedback) => {
        const s = get();
        const totals = computePhase7Totals(s);
        if (approved && (totals.evalPoints < 10 || totals.optimizationPoints < 12)) {
          set({
            instructorReviewed: true,
            approvedForPhase8: false,
            instructorFeedback:
              feedback || 'Approval blocked: complete AI evaluation dataset and safety-prioritized optimization experiment first.',
          });
          return;
        }
        set({
          instructorReviewed: true,
          approvedForPhase8: approved,
          instructorFeedback: feedback,
          reportSubmitted: true,
          phase8Locked: approved ? false : s.phase8Locked,
        });
      },

      addNote: (source, text) =>
        set((s) => {
          if (s.notes.some((n) => n.source === source && n.text === text)) return s;
          return {
            notes: [
              ...s.notes,
              { id: `p7n_${Date.now()}_${Math.random()}`, source, text, createdAt: new Date().toISOString() },
            ],
          };
        }),
      removeNote: (id) => set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),

      submitMcq: (mcqId, option) =>
        set((s) => {
          const q = PHASE7_MCQS.find((m) => m.id === mcqId);
          if (!q) return s;
          const prev = s.mcqAnswers[mcqId];
          const isCorrect = q.correct === option;
          const nextAnswers: Record<string, Phase7Attempt> = {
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
            unlockedScenes: computePhase7SequentialUnlockedScenes({ mcqAnswers: nextAnswers }),
          };
        }),

      resetPhase7: () =>
        set((s) => ({
          ...INITIAL_PHASE7_DATA,
          phase7Locked: s.phase7Locked,
          phase7Active: s.phase7Active,
          phase8Locked: s.phase8Locked,
        })),
    }),
    {
      name: 'northstar-3d-phase7-v1',
      storage: simZustandStorage,
      version: 2,
      migrate: (persisted: unknown, version: number) => {
        const state = (persisted ?? {}) as Record<string, unknown>;
        if (version < 2) {
          const rawMcq = (state.mcqAnswers ?? {}) as Record<string, Phase7Attempt>;
          const validIds = new Set(PHASE7_MCQS.map((m) => m.id));
          const cleanedMcq: Record<string, Phase7Attempt> = {};
          for (const [k, v] of Object.entries(rawMcq)) {
            if (validIds.has(k)) cleanedMcq[k] = v;
          }
          return { ...state, mcqAnswers: cleanedMcq, scene: 1, unlockedScenes: [1] };
        }
        return state;
      },
    }
  )
);
