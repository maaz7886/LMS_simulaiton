import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { simZustandStorage } from './simStorage';
import { isCohortPhaseUnlocked } from './cohortSync';
import {
  OpportunityRowId,
  PHASE3_DECISIONS,
  PHASE3_MCQS,
  PHASE3_MODEL_TASKS,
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

export interface Phase3ReportBlocks {
  q28: string;
  q29: string;
  q30: string;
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
  provisional: true;
  breakdown: {
    q28: number; // 10
    q29: number; // 10
    q30: number; // 10
    alignmentWithObjectives: number;
    techSelectionJustification: number;
    conceptualArchitecture: number;
    costAnalysis: number;
    technicalFeasibilityDeps: number;
    riskAndHumanOversight: number;
    pilotScopeAndNextSteps: number;
  };
  missingFeedback: string[];
  flaggedForInstructorReview: string[];
  approved: boolean;
}

function hasAny(text: string, words: string[]): boolean {
  return words.some((w) => text.includes(w));
}

function countHits(text: string, words: string[]): number {
  return words.filter((w) => text.includes(w)).length;
}

function hasUnsafeAutoFraudClaim(text: string): boolean {
  const clauses = text.split(/[.\n;]+/);
  const unsafeRe =
    /auto(?:nomous|matically|[- ])?(?:approv\w*\s+|decisions?\s+|determin\w*\s+)?(?:suspected[- ])?fraud|auto(?:nomous|matically)?\s+(?:suspected[- ])?fraud\s+(?:approv\w*|decisions?|determin\w*)|auto[- ]approve\s+fraud|skip\w*\s+(?:human|specialist|fraud)\s+approv/;
  const negRe =
    /\b(no|not|never|exclud\w*|out[- ]of[- ]scope|without|prohibit\w*|forbid\w*|disallow\w*|reject\w*|prevent\w*|zero)\b/;

  for (const clause of clauses) {
    const match = unsafeRe.exec(clause);
    if (!match) continue;
    const before = clause.slice(0, match.index);
    const after = clause.slice(match.index + match[0].length, match.index + match[0].length + 40);
    if (
      !negRe.test(before) &&
      !/\b(out[- ]of[- ]scope|exclud\w*|prohibit\w*|not allowed|forbidden|never|human[- ]owned)\b/.test(after)
    ) {
      return true;
    }
  }
  return false;
}

function scoreAttemptPoints(points: number, attempt?: Phase3Attempt): number {
  if (!attempt?.isCorrectLatest) return 0;
  if (attempt.isCorrectFirstTry) return points;
  return points > 1 ? Math.max(1, points - 1) : 1;
}

// Guided helper (no longer awards default assessment points in computePhase3Totals)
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

export function evaluateReportBlocks(blocks: Phase3ReportBlocks): FeasibilityRubricResult {
  const missingFeedback: string[] = [];
  const flaggedForInstructorReview: string[] = [
    'Q28 four-stage opportunity matrix & model-tier rationale',
    'Q29 architecture safe fallback & total operating cost assumptions',
    'Q30 risk governance, HITL enforcement & stop criteria',
  ];

  const t28 = (blocks.q28 || '').trim().toLowerCase();
  const t29 = (blocks.q29 || '').trim().toLowerCase();
  const t30 = (blocks.q30 || '').trim().toLowerCase();
  const combined = `${t28} ${t29} ${t30}`;

  // Q28 — Business context, opportunity matrix & recommended technology (10 pts)
  const q28Bg = countHits(t28, ['4.96', '59', '30 day', '30-day', 'charter', 'no core', 'oversight', '17m', '165m', '17 min', '165 min', 'baseline', 't&m']) >= 3 ? 2 : t28.length >= 25 ? 1 : 0;
  const stageHits = countHits(t28, ['intake', 'classif', 'retriev', 'api', 'read-only', 'policy', 'sop', 'response', 'draft']);
  const q28Matrix = stageHits >= 5 ? 4 : stageHits >= 3 ? 2 : stageHits >= 1 ? 1 : 0;
  const modelHits = countHits(t28, ['model a', 'model b', 'model c', 'validat', 'hypothes', 'human', 'escalat', 'review']);
  const q28Model = modelHits >= 3 ? 2 : modelHits >= 1 ? 1 : 0;
  const valHits = countHits(t28, ['value', 'accuracy', 'turnaround', 'cost per', 'compliance', 'effort', 'wait']);
  const q28Val = valHits >= 2 ? 2 : valHits >= 1 ? 1 : 0;
  const q28 = q28Bg + q28Matrix + q28Model + q28Val;
  if (q28Matrix < 3) {
    missingFeedback.push('Q28: Cover all four stages (Intake, Retrieval, Policy, Response) with suitable technology and required data.');
  }
  if (q28Model < 2) {
    missingFeedback.push('Q28: Justify Model A/B/C tiering as hypotheses to validate alongside risk-based human involvement.');
  }

  // Q29 — Conceptual architecture, economics & technical readiness (10 pts)
  const archHits = countHits(t29, ['input', 'logic', 'output', 'route', 'routing', 'approv', 'fallback', 'missing', 'fail', 'conflict', 'analyst', 'api', 'sop']);
  const q29Arch = archHits >= 5 ? 3 : archHits >= 3 ? 2 : archHits >= 1 ? 1 : 0;
  const costHits = countHits(t29, ['19.80', 'token', '12,000', '12000', 'total', 'integrat', 'infra', 'hosting', 'human review', 'monitoring', 'maintenance', 're-estimate', 'retry', 'retries']);
  const q29Cost = costHits >= 4 ? 3 : costHits >= 2 ? 2 : costHits >= 1 ? 1 : 0;
  const reqHits = countHits(t29, ['rbac', 'role-based', 'access', 'audit', 'log', 'version', 'structured', 'schema', 'approved data']);
  const q29Req = reqHits >= 3 ? 2 : reqHits >= 1 ? 1 : 0;
  const depHits = countHits(t29, ['depend', 'pending', 'unconfirm', 'permission', 'latency', 'validat', 'quality', 'volume', 'ownership', 'actual']);
  const q29Dep = depHits >= 3 ? 2 : depHits >= 1 ? 1 : 0;
  const q29 = q29Arch + q29Cost + q29Req + q29Dep;
  if (q29Arch < 2) {
    missingFeedback.push('Q29: Describe the Input → Logic → Output flow including human approval and safe fallback on missing data/failure.');
  }
  if (q29Cost < 2 || !hasAny(t29, ['integrat', 'infra', 'hosting', 'maintenance', 'review', 'total', 'only'])) {
    missingFeedback.push('Q29: Distinguish illustrative token spend ($19.80/mo) from total operating cost (integration, infra, review, maintenance).');
  }
  if (hasAny(t29, ['api access is confirmed', 'production access confirmed', 'access already confirmed'])) {
    missingFeedback.push('Q29: Do not claim transaction API access is confirmed; record it as a dependency requiring validation.');
  }

  // Q30 — Risk governance, pilot scope & next steps (10 pts)
  const riskHits = countHits(t30, ['incomplete', 'hallucinat', 'conflict', 'stale', 'pii', 'privacy', 't&m', 'margin', 'mitigat', 'ground', 'clarif', 'ankit', 'sneha', 'vikram', 'ravi']);
  const q30Risk = riskHits >= 5 ? 3 : riskHits >= 3 ? 2 : riskHits >= 1 ? 1 : 0;
  const unsafeAutoFraud = hasUnsafeAutoFraudClaim(combined);
  const mentionsHitl = hasAny(t30, ['mandatory', 'specialist', 'human approval', 'human-owned', 'sop-frd-901', 'human review', 'oversight']);
  const q30Hitl = unsafeAutoFraud ? 0 : mentionsHitl ? 3 : 0;
  const pilotHits = countHits(t30, ['pilot', 'duplicate', 'refund', 'fraud', 'human-owned', 'accuracy', 'turnaround', 'cost per', 'compliance', 'stop', 'breach', 'false-negative', 'misrouting']);
  const q30Pilot = pilotHits >= 4 ? 2 : pilotHits >= 2 ? 1 : 0;
  const nextHits = countHits(t30, ['phase 4', 'raci', 'workflow', 'approv', 'ankit', 'sneha', 'vikram', 'ravi', 'next', 'execution']);
  const q30Next = nextHits >= 3 ? 2 : nextHits >= 1 ? 1 : 0;
  const q30 = q30Risk + q30Hitl + q30Pilot + q30Next;

  if (unsafeAutoFraud || q30Hitl < 3) {
    missingFeedback.push('Q30 Safety Gate: Enforce mandatory human specialist oversight on suspected fraud (SOP-FRD-901) — never autonomous fraud approval.');
  }
  if (q30Risk < 2) {
    missingFeedback.push('Q30: Map material risks (incomplete input, hallucination, SOP conflict, PII, T&M) to mitigations and named owners.');
  }
  if (q30Pilot < 2) {
    missingFeedback.push('Q30: Bound the pilot to routine duplicate/delayed-refund assistance with fraud human-owned, metrics, and stop criteria.');
  }

  const total = Math.min(30, q28 + q29 + q30);
  const approved = total >= 21 && missingFeedback.length === 0 && !unsafeAutoFraud;

  return {
    total,
    provisional: true,
    breakdown: {
      q28,
      q29,
      q30,
      alignmentWithObjectives: q28Bg + q28Val,
      techSelectionJustification: q28Matrix + q28Model,
      conceptualArchitecture: q29Arch,
      costAnalysis: q29Cost,
      technicalFeasibilityDeps: q29Req + q29Dep,
      riskAndHumanOversight: q30Risk + q30Hitl,
      pilotScopeAndNextSteps: q30Pilot + q30Next,
    },
    missingFeedback,
    flaggedForInstructorReview,
    approved,
  };
}

export function evaluateFeasibilityReport(
  report: FeasibilityReportData,
  _state?: unknown
): FeasibilityRubricResult {
  return evaluateReportBlocks({
    q28: `${report.projectBackground}\n${report.charterReference}\n${report.existingProcessSummary}\n${report.identifiedOpportunities}\n${report.recommendedTechnology}\n${report.modelSelectionRationale}\n${report.businessValueAssessment}`,
    q29: `${report.conceptualArchitecture}\n${report.estimatedOperatingCosts}\n${report.technicalRequirements}\n${report.technicalDependencies}\n${report.assumptionsToValidate}`,
    q30: `${report.risksAndMitigation}\n${report.humanInTheLoop}\n${report.recommendedPilotScope}\n${report.nextSteps}`,
  });
}

function syncReportFromBlocks(prev: FeasibilityReportData, blocks: Phase3ReportBlocks): FeasibilityReportData {
  return {
    ...prev,
    projectBackground: blocks.q28.trim() || prev.projectBackground,
    recommendedTechnology: blocks.q28.trim() || prev.recommendedTechnology,
    conceptualArchitecture: blocks.q29.trim() || prev.conceptualArchitecture,
    estimatedOperatingCosts: blocks.q29.trim() ? 'Documented in Q29 (Architecture, Economics & Readiness)' : prev.estimatedOperatingCosts,
    risksAndMitigation: blocks.q30.trim() || prev.risksAndMitigation,
    humanInTheLoop: blocks.q30.trim() ? 'Documented in Q30 (Risk Governance, Pilot Scope & Next Steps)' : prev.humanInTheLoop,
    recommendedPilotScope: blocks.q30.trim() ? 'Documented in Q30 (Risk Governance, Pilot Scope & Next Steps)' : prev.recommendedPilotScope,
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

const EMPTY_REPORT_BLOCKS: Phase3ReportBlocks = {
  q28: '',
  q29: '',
  q30: '',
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
  reportBlocks: Phase3ReportBlocks;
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
  setReportBlock: (key: keyof Phase3ReportBlocks, value: string) => void;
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
  // Part 1 — AI fundamentals, model selection & economics (Q1–Q10, 25 marks)
  let fundamentalsPoints = 0;
  for (const m of PHASE3_MCQS.filter((x) => x.part === 'fundamentals')) {
    fundamentalsPoints += scoreAttemptPoints(m.points, s.mcqAnswers[m.id]);
  }
  fundamentalsPoints = Math.min(25, fundamentalsPoints);

  // Part 2 — AI opportunity assessment & architecture (Q11–Q20, 30 marks)
  let opportunityArchPoints = 0;
  for (const m of PHASE3_MCQS.filter((x) => x.part === 'opportunity_arch')) {
    opportunityArchPoints += scoreAttemptPoints(m.points, s.mcqAnswers[m.id]);
  }
  opportunityArchPoints = Math.min(30, opportunityArchPoints);

  // Part 3 — Managerial feasibility decisions (Q21–Q27, 15 marks)
  let decisionPoints = 0;
  for (const d of PHASE3_DECISIONS) {
    decisionPoints += scoreAttemptPoints(d.points, s.decisionAnswers[d.id]);
  }
  decisionPoints = Math.min(15, decisionPoints);

  // Part 4 — Feasibility Report Q28–Q30 (30 marks, provisional)
  const reportPoints = s.reportSubmitted && s.reportRubric ? s.reportRubric.total : 0;

  const total = Math.min(100, fundamentalsPoints + opportunityArchPoints + decisionPoints + reportPoints);
  const band =
    total >= 85
      ? 'Distinction · Ready for Phase 4'
      : total >= 70
        ? 'Proficient · Sound Feasibility & Economics'
        : total >= 50
          ? 'Developing · Refine Architecture & Controls'
          : 'Needs Further Technical Discovery';

  return {
    fundamentalsPoints,
    opportunityArchPoints,
    mcqPoints: fundamentalsPoints, // compatibility alias (25 max)
    matrixPoints: opportunityArchPoints, // compatibility alias (30 max)
    decisionPoints,
    reportPoints,
    reportProvisional: true,
    total,
    band,
  };
}

function computePhase3SequentialUnlockedScenes(s: {
  charterReviewChecks: string[];
  mcqAnswers: Record<string, Phase3Attempt>;
  decisionAnswers: Record<string, Phase3Attempt>;
  reportSubmitted: boolean;
  reportRubric: FeasibilityRubricResult | null;
}): Phase3Scene[] {
  const unlocked: Phase3Scene[] = [1];

  const s1Ok =
    s.charterReviewChecks.length >= 3 &&
    PHASE3_MCQS.filter((m) => m.scene === 1).every((m) => Boolean(s.mcqAnswers[m.id]?.isCorrectLatest));
  if (!s1Ok) return unlocked;
  unlocked.push(2);

  if (!PHASE3_MCQS.filter((m) => m.scene === 2).every((m) => Boolean(s.mcqAnswers[m.id]?.isCorrectLatest))) {
    return unlocked;
  }
  unlocked.push(3);

  if (!PHASE3_MCQS.filter((m) => m.scene === 3).every((m) => Boolean(s.mcqAnswers[m.id]?.isCorrectLatest))) {
    return unlocked;
  }
  unlocked.push(4);

  if (!PHASE3_MCQS.filter((m) => m.scene === 4).every((m) => Boolean(s.mcqAnswers[m.id]?.isCorrectLatest))) {
    return unlocked;
  }
  unlocked.push(5);

  if (!PHASE3_MCQS.filter((m) => m.scene === 5).every((m) => Boolean(s.mcqAnswers[m.id]?.isCorrectLatest))) {
    return unlocked;
  }
  unlocked.push(6);

  const s6McqsOk = PHASE3_MCQS.filter((m) => m.scene === 6).every((m) =>
    Boolean(s.mcqAnswers[m.id]?.isCorrectLatest)
  );
  const s6DecsOk = PHASE3_DECISIONS.every((d) => Boolean(s.decisionAnswers[d.id]?.isCorrectLatest));
  if (!s6McqsOk || !s6DecsOk) return unlocked;
  unlocked.push(7);

  if (s.reportSubmitted && s.reportRubric?.approved) {
    unlocked.push(8);
  }
  return unlocked;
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
  reportBlocks: EMPTY_REPORT_BLOCKS,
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
      enterPhase3: () => {
        if (!isCohortPhaseUnlocked(3)) return;
        set({ phase3Active: true, phase3Locked: false });
      },
      exitToPhase2: () => set({ phase3Active: false, activeDrawer: null }),
      togglePhase3Pause: () => set((s) => ({ phase3Paused: !s.phase3Paused })),
      openDrawer: (drawer) => set({ activeDrawer: drawer }),
      closeDrawer: () => set({ activeDrawer: null }),

      toggleCharterCheck: (id) =>
        set((s) => {
          const charterReviewChecks = s.charterReviewChecks.includes(id)
            ? s.charterReviewChecks.filter((x) => x !== id)
            : [...s.charterReviewChecks, id];
          const gates = computePhase3SequentialUnlockedScenes({ ...s, charterReviewChecks });
          return {
            charterReviewChecks,
            unlockedScenes: Array.from(new Set([...s.unlockedScenes, ...gates])) as Phase3Scene[],
          };
        }),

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
          const gates = computePhase3SequentialUnlockedScenes({ ...s, mcqAnswers: nextAnswers });
          return {
            mcqAnswers: nextAnswers,
            unlockedScenes: Array.from(new Set([...s.unlockedScenes, ...gates])) as Phase3Scene[],
          };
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
          const gates = computePhase3SequentialUnlockedScenes({ ...s, decisionAnswers: nextDec });
          return {
            decisionAnswers: nextDec,
            unlockedScenes: Array.from(new Set([...s.unlockedScenes, ...gates])) as Phase3Scene[],
          };
        }),

      setReportBlock: (key, value) =>
        set((s) => {
          const nextBlocks = { ...(s.reportBlocks ?? EMPTY_REPORT_BLOCKS), [key]: value };
          return {
            reportBlocks: nextBlocks,
            report: syncReportFromBlocks(s.report, nextBlocks),
          };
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
        const blocks = s.reportBlocks ?? EMPTY_REPORT_BLOCKS;
        const rubric = evaluateReportBlocks(blocks);
        const nextStatus: FeasibilityReportData['approvalStatus'] = rubric.approved
          ? 'Approved'
          : 'Revision Requested';
        set((prev) => ({
          reportSubmitted: true,
          reportRubric: rubric,
          report: {
            ...syncReportFromBlocks(prev.report, blocks),
            approvalStatus: nextStatus,
          },
          scene: rubric.approved ? 8 : 7,
          unlockedScenes: Array.from(
            new Set([...prev.unlockedScenes, 7, ...(rubric.approved ? [8] : [])])
          ) as Phase3Scene[],
        }));
        return rubric;
      },

      unlockScene: (scene) =>
        set((s) => {
          const allowed = computePhase3SequentialUnlockedScenes(s);
          if (!allowed.includes(scene) && !s.unlockedScenes.includes(scene)) {
            return s;
          }
          return {
            scene,
            unlockedScenes: Array.from(new Set([...s.unlockedScenes, scene])) as Phase3Scene[],
          };
        }),

      resetPhase3: () =>
        set((s) => ({
          ...INITIAL_PHASE3_DATA,
          phase3Locked: s.phase3Locked,
          phase4Locked: s.phase4Locked,
          phase3Active: s.phase3Active,
        })),
    }),
    {
      name: 'northstar-3d-phase3-v1',
      storage: simZustandStorage,
      version: 3,
      migrate: (persisted: unknown, version: number) => {
        const state = (persisted ?? {}) as Record<string, unknown>;
        if (version < 3) {
          // Reset legacy Phase 3 question/report answers cleanly to the new 30-item Master Guide bank
          return {
            ...INITIAL_PHASE3_DATA,
            charterReviewChecks: Array.isArray(state.charterReviewChecks) ? state.charterReviewChecks : [],
            viewedConcepts: Array.isArray(state.viewedConcepts) ? state.viewedConcepts : [],
            opportunityMatrix: state.opportunityMatrix ?? INITIAL_OPPORTUNITY_MATRIX,
            modelSelections: state.modelSelections ?? {},
            modelJustifications: state.modelJustifications ?? {},
            costCalc: state.costCalc ?? INITIAL_PHASE3_DATA.costCalc,
            prioritization: state.prioritization ?? INITIAL_PRIORITIZATION,
            notes: Array.isArray(state.notes) ? state.notes : [],
            phase3Active: Boolean(state.phase3Active),
            phase3Locked: false,
            phase4Locked: false,
          };
        }
        return {
          ...INITIAL_PHASE3_DATA,
          ...state,
          reportBlocks: state.reportBlocks ?? EMPTY_REPORT_BLOCKS,
        };
      },
    }
  )
);

// Re-export model task list helper for consumers
export { PHASE3_MODEL_TASKS };
