import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { simZustandStorage } from './simStorage';
import {
  OpportunityRowId,
  PHASE3_DECISIONS,
  PHASE3_MCQS,
  PHASE3_OPPORTUNITY_ACTIVITIES,
  Phase3McqOptionKey,
} from '../data/northstarPhase3Data';

export type Phase3Scene = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type Phase3DrawerMode =
  | null
  | 'ravi_charter_handoff'
  | 'ankit_concepts'
  | 'opportunity_matrix'
  | 'model_economics'
  | 'architecture_choice'
  | 'feasibility_prioritization'
  | 'feasibility_report'
  | 'ravi_ankit_presentation'
  | 'phase3_complete'
  | 'p3_notes_drawer';

export interface Phase3Note {
  id: string;
  source: string;
  text: string;
  createdAt: string;
}

export interface Phase3Attempt {
  firstAttempt: Phase3McqOptionKey | null;
  latestAttempt: Phase3McqOptionKey | null;
  isCorrectFirstTry: boolean;
  isCorrectLatest: boolean;
  justification?: string;
}

export interface OpportunityRowAssessment {
  technologies: string[];
  dataRequired: string;
  humanInvolvement: 'Minimal (Exception Only)' | 'Co-Pilot / Review' | 'Mandatory Specialist Oversight' | '';
  feasibility: number; // 1..5
  businessValue: number; // 1..5
  repetitive: boolean;
  requiresReasoning: boolean;
  dataAvailable: boolean;
  predefinedRules: boolean;
  humanJudgmentNeeded: boolean;
  risks: string;
}

export interface PrioritizationScores {
  businessValue: number; // 1..5
  technicalFeasibility: number; // 1..5
  operationalComplexity: number; // 1..5
  risk: number; // 1..5
  dataReadiness: number; // 1..5
}

export interface FeasibilityReportData {
  projectBackground: string;
  charterReference: string;
  existingProcessSummary: string;
  identifiedOpportunities: string;
  recommendedTechnology: string;
  conceptualArchitecture: string;
  modelSelectionRationale: string;
  estimatedOperatingCosts: string;
  technicalRequirements: string;
  businessValueAssessment: string;
  technicalDependencies: string;
  risksAndMitigation: string;
  humanInTheLoop: string;
  assumptionsToValidate: string;
  recommendedPilotScope: string;
  nextSteps: string;
  approvalStatus: 'Draft' | 'Submitted for Review' | 'Revision Requested' | 'Approved';
}

export interface FeasibilityRubricResult {
  total: number; // out of 30
  breakdown: {
    alignmentWithObjectives: number; // 4
    techSelectionJustification: number; // 6
    conceptualArchitecture: number; // 4
    costAnalysis: number; // 4
    technicalFeasibilityDeps: number; // 4
    riskAndHumanOversight: number; // 5
    pilotScopeAndNextSteps: number; // 3
  };
  missingFeedback: string[];
  flaggedForInstructorReview: string[];
  approved: boolean;
}

export function evaluateOpportunityMatrix(
  matrix: Record<OpportunityRowId, OpportunityRowAssessment>
): number {
  let score = 0;
  for (const def of PHASE3_OPPORTUNITY_ACTIVITIES) {
    const row = matrix[def.id];
    if (!row) continue;
    let rowPts = 0;
    if (row.technologies.length > 0) rowPts += 2;
    if (row.dataRequired.trim().length >= 8) rowPts += 1.5;
    if (row.humanInvolvement) rowPts += 1.5;
    if (row.feasibility >= 1 && row.businessValue >= 1) rowPts += 1;
    // Reward safety/human-oversight alignment without punishing defensible combinations
    const hasSafeOversight =
      !def.requiresHumanOversight ||
      row.humanInvolvement === 'Co-Pilot / Review' ||
      row.humanInvolvement === 'Mandatory Specialist Oversight' ||
      row.humanJudgmentNeeded;
    if (hasSafeOversight) rowPts += 1.5;
    score += rowPts;
  }
  return Math.min(30, Math.round(score));
}

export function evaluateFeasibilityReport(
  report: FeasibilityReportData,
  state: Pick<
    NorthstarPhase3State,
    | 'opportunityMatrix'
    | 'modelSelections'
    | 'archLogic'
    | 'archOutputs'
    | 'costCalc'
    | 'prioritization'
    | 'notes'
  >
): FeasibilityRubricResult {
  const missingFeedback: string[] = [];
  const flaggedForInstructorReview: string[] = [
    'Technology selection rationale & trade-offs',
    'Risk mitigation & human-in-the-loop governance narrative',
  ];

  // 1. Alignment with project objectives (4 pts) — checks charter reference + background + value
  const hasCharterRef =
    report.charterReference.trim().length >= 15 && report.projectBackground.trim().length >= 15;
  const hasValue = report.businessValueAssessment.trim().length >= 15;
  const alignmentWithObjectives = (hasCharterRef ? 2 : 0) + (hasValue ? 2 : 0);
  if (alignmentWithObjectives < 3) {
    missingFeedback.push('Link the recommendation explicitly to the Approved Project Charter and business value.');
  }

  // 2. Technology selection & justification (6 pts) — cross-checks Scene 03 matrix + Scene 04 models + report fields
  const matrixScore = evaluateOpportunityMatrix(state.opportunityMatrix);
  const allModelsPicked = Object.values(state.modelSelections).filter(Boolean).length >= 4;
  const hasTechSummary =
    report.identifiedOpportunities.trim().length >= 15 &&
    report.recommendedTechnology.trim().length >= 15 &&
    report.modelSelectionRationale.trim().length >= 15;
  const techSelectionJustification =
    (matrixScore >= 20 ? 2 : 0) + (allModelsPicked ? 2 : 0) + (hasTechSummary ? 2 : 0);
  if (techSelectionJustification < 4) {
    missingFeedback.push('Complete Scene 03 Opportunity Matrix, Scene 04 Model Selection (4 tasks), and justify technology choices.');
  }

  // 3. Conceptual architecture (4 pts) — cross-checks Scene 05 architecture components & human approval
  const hasArchLogic = state.archLogic.length >= 2;
  const hasArchHumanApproval =
    state.archLogic.includes('Human approval') || state.archOutputs.includes('Human approval');
  const hasArchText = report.conceptualArchitecture.trim().length >= 15;
  const conceptualArchitecture =
    (hasArchLogic ? 1 : 0) + (hasArchHumanApproval ? 1 : 0) + (hasArchText ? 2 : 0);
  if (!hasArchHumanApproval) {
    missingFeedback.push('Conceptual architecture (Scene 05) must include a Human approval control.');
  } else if (conceptualArchitecture < 3) {
    missingFeedback.push('Describe the Input -> Logic -> Output conceptual architecture clearly.');
  }

  // 4. Cost analysis (4 pts) — checks Scene 04 cost calculator inputs > 0 + cost field + TCO awareness
  const calcValid = state.costCalc.monthlyVolume > 0 && state.costCalc.callsPerComplaint > 0;
  const hasCostText = report.estimatedOperatingCosts.trim().length >= 15;
  const costAnalysis = (calcValid ? 2 : 0) + (hasCostText ? 2 : 0);
  if (costAnalysis < 3) {
    missingFeedback.push('Include valid AI Cost Calculator estimates and summarize operating/TCO costs.');
  }

  // 5. Technical feasibility & dependencies (4 pts) — checks Scene 06 prioritization + dependencies/assumptions
  const prioCount = Object.keys(state.prioritization).length;
  const hasDepsAndAssumptions =
    report.technicalDependencies.trim().length >= 15 &&
    report.assumptionsToValidate.trim().length >= 15 &&
    report.technicalRequirements.trim().length >= 15;
  const technicalFeasibilityDeps = (prioCount >= 4 ? 2 : 0) + (hasDepsAndAssumptions ? 2 : 0);
  if (technicalFeasibilityDeps < 3) {
    missingFeedback.push('Score all 4 opportunities in Scene 06 Prioritization and document dependencies, requirements & assumptions.');
  }

  // 6. Risk management & human oversight (5 pts) — mandatory fraud/oversight safety check!
  const hitlLower = report.humanInTheLoop.toLowerCase();
  const risksLower = report.risksAndMitigation.toLowerCase();
  const mentionsOversight =
    hitlLower.includes('fraud') || hitlLower.includes('human') || hitlLower.includes('approv');
  const unsafeAutoFraud =
    (hitlLower.includes('auto-approve fraud') || hitlLower.includes('autonomous fraud')) &&
    !hitlLower.includes('never') &&
    !hitlLower.includes('no ');
  const hasRiskContent = risksLower.length >= 15 && hitlLower.length >= 15;
  const riskAndHumanOversight =
    unsafeAutoFraud ? 0 : (hasRiskContent ? 3 : 0) + (mentionsOversight ? 2 : 0);
  if (unsafeAutoFraud || riskAndHumanOversight < 4) {
    missingFeedback.push('Human-in-the-loop & Risk sections must explicitly enforce human oversight on suspected fraud and financial approvals.');
  }

  // 7. Pilot scope & next steps (3 pts)
  const hasPilot =
    report.recommendedPilotScope.trim().length >= 12 &&
    report.nextSteps.trim().length >= 12;
  const pilotScopeAndNextSteps = hasPilot ? 3 : 0;
  if (!hasPilot) {
    missingFeedback.push('Define a manageable recommended pilot scope and clear Phase 4 next steps.');
  }

  const total =
    alignmentWithObjectives +
    techSelectionJustification +
    conceptualArchitecture +
    costAnalysis +
    technicalFeasibilityDeps +
    riskAndHumanOversight +
    pilotScopeAndNextSteps;

  const approved = total >= 21 && missingFeedback.length === 0 && !unsafeAutoFraud;

  return {
    total,
    breakdown: {
      alignmentWithObjectives,
      techSelectionJustification,
      conceptualArchitecture,
      costAnalysis,
      technicalFeasibilityDeps,
      riskAndHumanOversight,
      pilotScopeAndNextSteps,
    },
    missingFeedback,
    flaggedForInstructorReview,
    approved,
  };
}

const EMPTY_OPPORTUNITY_ROW = (defaultData: string): OpportunityRowAssessment => ({
  technologies: [],
  dataRequired: defaultData,
  humanInvolvement: '',
  feasibility: 3,
  businessValue: 3,
  repetitive: true,
  requiresReasoning: false,
  dataAvailable: true,
  predefinedRules: true,
  humanJudgmentNeeded: false,
  risks: '',
});

const INITIAL_OPPORTUNITY_MATRIX: Record<OpportunityRowId, OpportunityRowAssessment> = {
  opp1: EMPTY_OPPORTUNITY_ROW('Customer complaint text, card/account ID'),
  opp2: EMPTY_OPPORTUNITY_ROW('Verified Transaction ID, date, core ledger API'),
  opp3: EMPTY_OPPORTUNITY_ROW('Versioned Northstar SOPs, verified txn record'),
  opp4: EMPTY_OPPORTUNITY_ROW('Investigation findings, SOP citation, human approval'),
};

const INITIAL_PRIORITIZATION: Record<OpportunityRowId, PrioritizationScores> = {
  opp1: { businessValue: 4, technicalFeasibility: 4, operationalComplexity: 2, risk: 2, dataReadiness: 4 },
  opp2: { businessValue: 5, technicalFeasibility: 4, operationalComplexity: 2, risk: 2, dataReadiness: 3 },
  opp3: { businessValue: 4, technicalFeasibility: 3, operationalComplexity: 3, risk: 4, dataReadiness: 3 },
  opp4: { businessValue: 4, technicalFeasibility: 4, operationalComplexity: 2, risk: 3, dataReadiness: 4 },
};

const EMPTY_REPORT: FeasibilityReportData = {
  projectBackground: '',
  charterReference: '',
  existingProcessSummary: '',
  identifiedOpportunities: '',
  recommendedTechnology: '',
  conceptualArchitecture: '',
  modelSelectionRationale: '',
  estimatedOperatingCosts: '',
  technicalRequirements: '',
  businessValueAssessment: '',
  technicalDependencies: '',
  risksAndMitigation: '',
  humanInTheLoop: '',
  assumptionsToValidate: '',
  recommendedPilotScope: '',
  nextSteps: '',
  approvalStatus: 'Draft',
};

export interface NorthstarPhase3State {
  phase3Locked: boolean;
  phase3Active: boolean;
  phase3Paused: boolean;
  phase4Locked: boolean;
  scene: Phase3Scene;
  unlockedScenes: Phase3Scene[];
  activeDrawer: Phase3DrawerMode;

  charterReviewChecks: string[];
  viewedConcepts: string[];
  opportunityMatrix: Record<OpportunityRowId, OpportunityRowAssessment>;
  modelSelections: Record<string, string>;
  modelJustifications: Record<string, string>;
  costCalc: {
    monthlyVolume: number;
    avgInputTokens: number;
    avgOutputTokens: number;
    callsPerComplaint: number;
    inputPricePer1M: number;
    outputPricePer1M: number;
  };
  archInputs: string[];
  archLogic: string[];
  archOutputs: string[];
  prioritization: Record<OpportunityRowId, PrioritizationScores>;

  notes: Phase3Note[];
  mcqAnswers: Record<string, Phase3Attempt>;
  decisionAnswers: Record<string, Phase3Attempt>;
  report: FeasibilityReportData;
  reportSubmitted: boolean;
  reportRubric: FeasibilityRubricResult | null;

  unlockPhase3: () => void;
  lockPhase3: () => void;
  enterPhase3: () => void;
  exitToPhase2: () => void;
  togglePhase3Pause: () => void;
  openDrawer: (drawer: Phase3DrawerMode) => void;
  closeDrawer: () => void;
  toggleCharterCheck: (id: string) => void;
  markConceptViewed: (id: string) => void;
  updateOpportunityRow: (id: OpportunityRowId, patch: Partial<OpportunityRowAssessment>) => void;
  setModelSelection: (taskId: string, modelId: string) => void;
  setModelJustification: (taskId: string, text: string) => void;
  updateCostCalc: (patch: Partial<NorthstarPhase3State['costCalc']>) => void;
  toggleArchComponent: (lane: 'archInputs' | 'archLogic' | 'archOutputs', comp: string) => void;
  updatePrioritization: (id: OpportunityRowId, patch: Partial<PrioritizationScores>) => void;
  addNote: (source: string, text: string) => void;
  removeNote: (id: string) => void;
  submitMcq: (mcqId: string, option: Phase3McqOptionKey) => void;
  submitDecision: (decId: string, option: Phase3McqOptionKey, justification?: string) => void;
  updateReportField: (field: keyof FeasibilityReportData, value: string) => void;
  saveReportDraft: () => void;
  submitReportForReview: () => FeasibilityRubricResult;
  unlockScene: (scene: Phase3Scene) => void;
  resetPhase3: () => void;
}

export function computePhase3Costs(c: NorthstarPhase3State['costCalc']) {
  const inputCostPerCall = (Math.max(0, c.avgInputTokens) / 1_000_000) * Math.max(0, c.inputPricePer1M);
  const outputCostPerCall = (Math.max(0, c.avgOutputTokens) / 1_000_000) * Math.max(0, c.outputPricePer1M);
  const costPerCall = inputCostPerCall + outputCostPerCall;
  const costPerComplaint = costPerCall * Math.max(0, c.callsPerComplaint);
  const monthlyApiCost = costPerComplaint * Math.max(0, c.monthlyVolume);
  return { costPerCall, costPerComplaint, monthlyApiCost };
}

export function computePhase3Totals(s: NorthstarPhase3State) {
  let mcqPoints = 0;
  for (const m of PHASE3_MCQS) {
    const a = s.mcqAnswers[m.id];
    if (a?.isCorrectLatest) {
      mcqPoints += a.isCorrectFirstTry ? m.points : Math.max(3, m.points - 1);
    }
  }

  const matrixPoints = evaluateOpportunityMatrix(s.opportunityMatrix);

  let decisionPoints = 0;
  for (const d of PHASE3_DECISIONS) {
    const a = s.decisionAnswers[d.id];
    if (a?.isCorrectLatest) decisionPoints += d.points;
  }

  const reportPoints = s.reportSubmitted && s.reportRubric ? s.reportRubric.total : 0;

  const total = Math.min(100, mcqPoints + matrixPoints + decisionPoints + reportPoints);
  const band =
    total >= 85
      ? 'Distinction · Ready for Phase 4'
      : total >= 70
        ? 'Proficient · Sound Feasibility & Economics'
        : total >= 50
          ? 'Developing · Refine Architecture & Controls'
          : 'Needs Further Technical Discovery';

  return { mcqPoints, matrixPoints, decisionPoints, reportPoints, total, band };
}

const INITIAL_PHASE3_DATA = {
  phase3Locked: false,
  phase3Active: false,
  phase3Paused: false,
  phase4Locked: false,
  scene: 1 as Phase3Scene,
  unlockedScenes: [1] as Phase3Scene[],
  activeDrawer: null as Phase3DrawerMode,

  charterReviewChecks: [] as string[],
  viewedConcepts: [] as string[],
  opportunityMatrix: INITIAL_OPPORTUNITY_MATRIX,
  modelSelections: {} as Record<string, string>,
  modelJustifications: {} as Record<string, string>,
  costCalc: {
    monthlyVolume: 12000,
    avgInputTokens: 900,
    avgOutputTokens: 250,
    callsPerComplaint: 2,
    inputPricePer1M: 0.5,
    outputPricePer1M: 1.5,
  },
  archInputs: ['Database'] as string[],
  archLogic: ['LLM', 'API', 'Rules engine', 'Human approval'] as string[],
  archOutputs: ['Knowledge base'] as string[],
  prioritization: INITIAL_PRIORITIZATION,

  notes: [] as Phase3Note[],
  mcqAnswers: {} as Record<string, Phase3Attempt>,
  decisionAnswers: {} as Record<string, Phase3Attempt>,
  report: EMPTY_REPORT,
  reportSubmitted: false,
  reportRubric: null as FeasibilityRubricResult | null,
};

export const useNorthstarPhase3Store = create<NorthstarPhase3State>()(
  persist(
    (set, get) => ({
      ...INITIAL_PHASE3_DATA,

      unlockPhase3: () => set({ phase3Locked: false }),
      lockPhase3: () => set({ phase3Locked: true, phase3Active: false, activeDrawer: null }),
      enterPhase3: () => set({ phase3Active: true, phase3Locked: false }),
      exitToPhase2: () => set({ phase3Active: false, activeDrawer: null }),
      togglePhase3Pause: () => set((s) => ({ phase3Paused: !s.phase3Paused })),
      openDrawer: (drawer) => set({ activeDrawer: drawer }),
      closeDrawer: () => set({ activeDrawer: null }),

      toggleCharterCheck: (id) =>
        set((s) => ({
          charterReviewChecks: s.charterReviewChecks.includes(id)
            ? s.charterReviewChecks.filter((x) => x !== id)
            : [...s.charterReviewChecks, id],
        })),

      markConceptViewed: (id) =>
        set((s) => ({
          viewedConcepts: s.viewedConcepts.includes(id)
            ? s.viewedConcepts
            : [...s.viewedConcepts, id],
        })),

      updateOpportunityRow: (id, patch) =>
        set((s) => ({
          opportunityMatrix: {
            ...s.opportunityMatrix,
            [id]: { ...s.opportunityMatrix[id], ...patch },
          },
        })),

      setModelSelection: (taskId, modelId) =>
        set((s) => ({
          modelSelections: { ...s.modelSelections, [taskId]: modelId },
        })),

      setModelJustification: (taskId, text) =>
        set((s) => ({
          modelJustifications: { ...s.modelJustifications, [taskId]: text },
        })),

      updateCostCalc: (patch) =>
        set((s) => ({
          costCalc: { ...s.costCalc, ...patch },
        })),

      toggleArchComponent: (lane, comp) =>
        set((s) => ({
          [lane]: s[lane].includes(comp)
            ? s[lane].filter((x) => x !== comp)
            : [...s[lane], comp],
        })),

      updatePrioritization: (id, patch) =>
        set((s) => ({
          prioritization: {
            ...s.prioritization,
            [id]: { ...s.prioritization[id], ...patch },
          },
        })),

      addNote: (source, text) =>
        set((s) => {
          if (s.notes.some((n) => n.source === source && n.text === text)) return s;
          return {
            notes: [
              ...s.notes,
              { id: `p3n_${Date.now()}_${Math.random()}`, source, text, createdAt: new Date().toISOString() },
            ],
          };
        }),

      removeNote: (id) =>
        set((s) => ({
          notes: s.notes.filter((n) => n.id !== id),
        })),

      submitMcq: (mcqId, option) =>
        set((s) => {
          const q = PHASE3_MCQS.find((m) => m.id === mcqId);
          if (!q) return s;
          const prev = s.mcqAnswers[mcqId];
          const isCorrect = q.correct === option;
          const nextAnswers: Record<string, Phase3Attempt> = {
            ...s.mcqAnswers,
            [mcqId]: {
              firstAttempt: prev?.firstAttempt ?? option,
              latestAttempt: option,
              isCorrectFirstTry: prev ? prev.isCorrectFirstTry : isCorrect,
              isCorrectLatest: isCorrect,
            },
          };
          const unlocked = new Set<Phase3Scene>(s.unlockedScenes);
          if (nextAnswers.p3_mcq1?.isCorrectLatest) unlocked.add(2);
          if (nextAnswers.p3_mcq2?.isCorrectLatest) unlocked.add(3);
          if (nextAnswers.p3_mcq3?.isCorrectLatest) unlocked.add(5);
          if (nextAnswers.p3_mcq4?.isCorrectLatest && s.decisionAnswers.p3_dec1?.isCorrectLatest) unlocked.add(6);
          if (
            nextAnswers.p3_mcq5?.isCorrectLatest &&
            s.decisionAnswers.p3_dec2?.isCorrectLatest &&
            s.decisionAnswers.p3_dec3?.isCorrectLatest
          ) {
            unlocked.add(7);
          }
          return { mcqAnswers: nextAnswers, unlockedScenes: Array.from(unlocked) };
        }),

      submitDecision: (decId, option, justification) =>
        set((s) => {
          const d = PHASE3_DECISIONS.find((x) => x.id === decId);
          if (!d) return s;
          const prev = s.decisionAnswers[decId];
          const isCorrect = d.correct === option;
          const nextDec: Record<string, Phase3Attempt> = {
            ...s.decisionAnswers,
            [decId]: {
              firstAttempt: prev?.firstAttempt ?? option,
              latestAttempt: option,
              isCorrectFirstTry: prev ? prev.isCorrectFirstTry : isCorrect,
              isCorrectLatest: isCorrect,
              justification: justification ?? prev?.justification,
            },
          };
          const unlocked = new Set<Phase3Scene>(s.unlockedScenes);
          if (s.mcqAnswers.p3_mcq4?.isCorrectLatest && nextDec.p3_dec1?.isCorrectLatest) unlocked.add(6);
          if (
            s.mcqAnswers.p3_mcq5?.isCorrectLatest &&
            nextDec.p3_dec2?.isCorrectLatest &&
            nextDec.p3_dec3?.isCorrectLatest
          ) {
            unlocked.add(7);
          }
          return { decisionAnswers: nextDec, unlockedScenes: Array.from(unlocked) };
        }),

      updateReportField: (field, value) =>
        set((s) => ({
          report: { ...s.report, [field]: value },
        })),

      saveReportDraft: () =>
        set((s) => ({
          report: { ...s.report, approvalStatus: 'Draft' },
        })),

      submitReportForReview: () => {
        const s = get();
        const rubric = evaluateFeasibilityReport(s.report, s);
        const nextStatus: FeasibilityReportData['approvalStatus'] = rubric.approved
          ? 'Approved'
          : 'Revision Requested';
        set((prev) => ({
          reportSubmitted: true,
          reportRubric: rubric,
          report: { ...prev.report, approvalStatus: nextStatus },
          scene: rubric.approved ? 8 : 7,
          unlockedScenes: Array.from(
            new Set([...prev.unlockedScenes, 7, ...(rubric.approved ? [8] : [])])
          ) as Phase3Scene[],
        }));
        return rubric;
      },

      unlockScene: (scene) =>
        set((s) => ({
          scene,
          unlockedScenes: Array.from(new Set([...s.unlockedScenes, scene])) as Phase3Scene[],
        })),

      resetPhase3: () =>
        set((s) => ({
          ...INITIAL_PHASE3_DATA,
          phase3Locked: s.phase3Locked,
          phase3Active: s.phase3Active,
        })),
    }),
    {
      name: 'northstar-3d-phase3-v1',
      storage: simZustandStorage,
      version: 2,
      migrate: (persisted: unknown) => {
        const state = (persisted ?? {}) as Record<string, unknown>;
        return { ...state, phase3Locked: false, phase4Locked: false };
      },
    }
  )
);
