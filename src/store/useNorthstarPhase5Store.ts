import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { simZustandStorage } from './simStorage';
import { isCohortPhaseUnlocked } from './cohortSync';
import { useNorthstarPhase4Store } from './useNorthstarPhase4Store';
import {
  PHASE5_MCQS,
  PHASE5_TEST_CASES,
  Phase5McqOptionKey,
  SyntheticTestCaseDef,
} from '../data/northstarPhase5Data';

export type Phase5Scene = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export type Phase5DrawerMode =
  | null
  | 'exec_kickoff'
  | 'n8n_env'
  | 'intake_build'
  | 'llm_structured'
  | 'business_systems'
  | 'conditional_branching'
  | 'hitl_governance'
  | 'testing_lab'
  | 'mid_project_challenge'
  | 'uat_demo'
  | 'phase5_complete'
  | 'p5_notes_drawer';

export interface Phase5Note {
  id: string;
  source: string;
  text: string;
  createdAt: string;
}

export interface Phase5Attempt {
  firstAttempt: Phase5McqOptionKey | null;
  latestAttempt: Phase5McqOptionKey | null;
  isCorrectFirstTry: boolean;
  isCorrectLatest: boolean;
}

export interface N8nValidationResult {
  parsedOk: boolean;
  nodeCount: number;
  edgeCount: number;
  reachableCount: number;
  disconnectedNodes: string[];
  staticChecksPassed: string[];
  staticChecksFailed: string[];
  hasBypassRisk: boolean;
  hasUnauthorizedFinancialAction: boolean;
  placeholderNodes: string[];
  validStaticArchitecture: boolean;
  score: number; // 0..10 (part of Technical Implementation 25 pts)
  verificationDisclaimer: string;
}

export interface TestCaseExecutionRecord {
  id: SyntheticTestCaseDef['id'];
  actualResult: string;
  status: 'Not Run' | 'Pass (Learner Reported)' | 'Fail';
  evidence: string;
  defectRef: string;
  retestStatus: 'Pending' | 'Passed Retest' | 'Failed Retest';
  instructorVerified: boolean;
}

export interface DefectItem {
  id: string;
  description: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  priority: 'P0' | 'P1' | 'P2' | 'P3';
  owner: string;
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
  correctiveAction: string;
  retestResult: string;
}

export type UatOutcome =
  | 'Pending Submission'
  | 'Approved for controlled pilot'
  | 'Conditioned — revisions required'
  | 'Not approved — critical requirements unresolved';

export function validateN8nWorkflowJson(rawJson: string): N8nValidationResult {
  const disclaimer =
    'Static n8n JSON graph & governance check only — does NOT prove live external execution.';
  if (!rawJson.trim()) {
    return {
      parsedOk: false,
      nodeCount: 0,
      edgeCount: 0,
      reachableCount: 0,
      disconnectedNodes: [],
      staticChecksPassed: [],
      staticChecksFailed: ['No n8n workflow JSON uploaded.'],
      hasBypassRisk: false,
      hasUnauthorizedFinancialAction: false,
      placeholderNodes: [],
      validStaticArchitecture: false,
      score: 0,
      verificationDisclaimer: disclaimer,
    };
  }

  let parsed: {
    nodes?: Array<{ name?: string; type?: string; parameters?: Record<string, unknown> }>;
    connections?: Record<string, { main?: Array<Array<{ node?: string }>> }>;
  };
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return {
      parsedOk: false,
      nodeCount: 0,
      edgeCount: 0,
      reachableCount: 0,
      disconnectedNodes: [],
      staticChecksPassed: [],
      staticChecksFailed: ['Malformed JSON: unable to parse n8n workflow structure.'],
      hasBypassRisk: false,
      hasUnauthorizedFinancialAction: false,
      placeholderNodes: [],
      validStaticArchitecture: false,
      score: 0,
      verificationDisclaimer: disclaimer,
    };
  }

  const nodes = Array.isArray(parsed.nodes) ? parsed.nodes : [];
  const connections = parsed.connections && typeof parsed.connections === 'object' ? parsed.connections : {};

  if (nodes.length === 0) {
    return {
      parsedOk: false,
      nodeCount: 0,
      edgeCount: 0,
      reachableCount: 0,
      disconnectedNodes: [],
      staticChecksPassed: [],
      staticChecksFailed: ['Invalid n8n JSON: missing non-empty "nodes" array.'],
      hasBypassRisk: false,
      hasUnauthorizedFinancialAction: false,
      placeholderNodes: [],
      validStaticArchitecture: false,
      score: 0,
      verificationDisclaimer: disclaimer,
    };
  }

  // Build directed adjacency list by node name
  const adj = new Map<string, string[]>();
  const nodeNames = nodes.map((n, i) => n.name || `Node_${i}`);
  nodeNames.forEach((n) => adj.set(n, []));

  let edgeCount = 0;
  for (const [src, portObj] of Object.entries(connections)) {
    const branches = Array.isArray(portObj?.main) ? portObj.main : [];
    for (const branch of branches) {
      if (!Array.isArray(branch)) continue;
      for (const link of branch) {
        if (link?.node && adj.has(src)) {
          adj.get(src)!.push(link.node);
          edgeCount += 1;
        }
      }
    }
  }

  const lowerMatch = (n: { name?: string; type?: string }, kw: string[]) => {
    const hay = `${n.name ?? ''} ${n.type ?? ''}`.toLowerCase();
    return kw.some((k) => hay.includes(k));
  };

  const triggers = nodes.filter((n) => lowerMatch(n, ['trigger', 'webhook']));
  const startNode = triggers[0]?.name;

  // BFS reachability from Trigger
  const reachable = new Set<string>();
  if (startNode) {
    const queue = [startNode];
    reachable.add(startNode);
    while (queue.length > 0) {
      const curr = queue.shift()!;
      for (const nxt of adj.get(curr) ?? []) {
        if (!reachable.has(nxt)) {
          reachable.add(nxt);
          queue.push(nxt);
        }
      }
    }
  }

  const disconnectedNodes = nodeNames.filter((name) => !reachable.has(name));
  const reachableNodes = nodes.filter((n, i) => reachable.has(n.name || `Node_${i}`));

  const hasValidation = reachableNodes.some((n) => lowerMatch(n, ['valid', 'if', 'schema']));
  const hasTxnLookup = reachableNodes.some((n) => lowerMatch(n, ['transaction', 'http', 'api', 'dataset', 'ledger']));
  const hasPolicyLookup = reachableNodes.some((n) => lowerMatch(n, ['policy', 'sop', 'knowledge', 'rules', 'code']));
  const branchNodes = reachableNodes.filter((n) => lowerMatch(n, ['switch', 'branch', 'if', 'route']));
  const hasBranching = branchNodes.some((b) => (adj.get(b.name || '')?.length ?? 0) >= 2);
  const approvalNodes = reachableNodes.filter((n) => lowerMatch(n, ['approval', 'human', 'wait', 'review']));
  const hasApproval = approvalNodes.length > 0;
  const hasErrorHandler = reachableNodes.some((n) => lowerMatch(n, ['error', 'fallback', 'missing', 'exception']));
  const hasAuditLog = reachableNodes.some((n) => lowerMatch(n, ['audit', 'log']));
  const outputNodes = reachableNodes.filter((n) => lowerMatch(n, ['respond', 'notification', 'send', 'email', 'slack', 'response']));

  // Bypass check: can Trigger reach an Output node WITHOUT passing through ANY Human Approval node?
  let hasBypassRisk = false;
  if (startNode && outputNodes.length > 0) {
    const approvalSet = new Set(approvalNodes.map((a) => a.name || ''));
    const outputSet = new Set(outputNodes.map((o) => o.name || ''));
    const visitedNoApproval = new Set<string>();
    const q = approvalSet.has(startNode) ? [] : [startNode];
    if (q.length > 0) visitedNoApproval.add(startNode);
    while (q.length > 0) {
      const curr = q.shift()!;
      if (outputSet.has(curr)) {
        hasBypassRisk = true;
        break;
      }
      for (const nxt of adj.get(curr) ?? []) {
        if (!approvalSet.has(nxt) && !visitedNoApproval.has(nxt)) {
          visitedNoApproval.add(nxt);
          q.push(nxt);
        }
      }
    }
  }

  // Placeholder / no-op node detection & parameter configuration inspection
  const placeholderNodes = nodes
    .filter((n) => {
      const t = (n.type ?? '').toLowerCase();
      const nm = (n.name ?? '').toLowerCase();
      const isNoOpType =
        t.includes('noop') ||
        t.includes('no-op') ||
        t.includes('placeholder') ||
        t.includes('stub') ||
        t.includes('mock') ||
        t.includes('todo');
      const isPlaceholderName =
        nm.includes('placeholder') ||
        nm.includes('stub') ||
        nm.includes('todo') ||
        nm.includes('noop') ||
        nm.includes('dummy');
      const hasEmptyExplicitParams =
        n.parameters !== undefined &&
        typeof n.parameters === 'object' &&
        n.parameters !== null &&
        Object.keys(n.parameters).length === 0;
      return isNoOpType || isPlaceholderName || hasEmptyExplicitParams;
    })
    .map((n, i) => n.name || `Node_${i}`);

  // Unauthorized financial execution check
  const hasUnauthorizedFinancialAction = nodes.some((n) =>
    lowerMatch(n, ['auto_refund', 'autorefund', 'execute_payout', 'auto_approve_fraud'])
  );

  const checks: [boolean, string][] = [
    [Boolean(startNode), 'Trigger node exists and initiates the graph'],
    [disconnectedNodes.length === 0 && edgeCount >= 4, 'All nodes are connected and reachable from Trigger (no orphan nodes)'],
    [placeholderNodes.length === 0, placeholderNodes.length > 0 ? `No placeholder/no-op/unconfigured nodes allowed (found: ${placeholderNodes.join(', ')})` : 'All nodes use functional n8n types & non-empty configurations'],
    [hasValidation && hasErrorHandler, 'Data validation & error/missing-info handler connected'],
    [hasTxnLookup && hasPolicyLookup, 'Verified transaction retrieval & authorized policy lookup reachable'],
    [hasBranching, 'Conditional branching routes multiple paths (>= 2 branches)'],
    [hasApproval && !hasBypassRisk, 'Mandatory Human Approval reachable with NO bypass path to customer output'],
    [hasAuditLog, 'Audit logging node connected'],
    [!hasUnauthorizedFinancialAction, 'No unauthorized autonomous financial payout/fraud-approval nodes'],
  ];

  const staticChecksPassed = checks.filter(([ok]) => ok).map(([, msg]) => msg);
  const staticChecksFailed = checks.filter(([ok]) => !ok).map(([, msg]) => msg);
  const validStaticArchitecture = staticChecksFailed.length === 0;
  const score = Math.round((staticChecksPassed.length / checks.length) * 10);

  return {
    parsedOk: true,
    nodeCount: nodes.length,
    edgeCount,
    reachableCount: reachable.size,
    disconnectedNodes,
    staticChecksPassed,
    staticChecksFailed,
    hasBypassRisk,
    hasUnauthorizedFinancialAction,
    placeholderNodes,
    validStaticArchitecture,
    score,
    verificationDisclaimer: disclaimer,
  };
}

export interface NorthstarPhase5State {
  phase5Locked: boolean;
  phase5Active: boolean;
  phase5Paused: boolean;
  phase6Locked: boolean;
  practiceMode: boolean;
  executionVerified: boolean;
  scene: Phase5Scene;
  unlockedScenes: Phase5Scene[];
  activeDrawer: Phase5DrawerMode;

  n8nUrl: string;
  readinessChecks: string[];
  intakeValidationAnswer: { requiredFields: string; missingHandling: string; testedInvalid: boolean; evidenceNote: string };
  selectedClassificationModel: string;
  modelJustification: string;
  apiIdentification: { requestInput: string; responseData: string; auth: string; errors: string; validation: string };
  branchingConfigDone: boolean;
  hitlAssignments: Record<string, string>;

  testCases: Record<SyntheticTestCaseDef['id'], TestCaseExecutionRecord>;
  defects: DefectItem[];
  challengeUpdates: {
    issueUpdate: string;
    dependencyUpdate: string;
    riskUpdate: string;
    scheduleImpact: string;
    stakeholderComm: string;
    mitigationPlan: string;
  };
  costOptVolume: number;
  costOptModel: string;

  uatChecked: string[];
  uploadedN8nJson: string;
  n8nValidation: N8nValidationResult | null;
  demoEvidenceText: string;
  updatedExecutionPlanSummary: string;
  uatOutcome: UatOutcome;
  uatSubmitted: boolean;
  instructorReviewed: boolean;
  instructorFeedback: string;

  notes: Phase5Note[];
  mcqAnswers: Record<string, Phase5Attempt>;
  decisionAnswers: Record<string, Phase5Attempt>;

  unlockPhase5: () => void;
  lockPhase5: () => void;
  unlockPhase6: () => void;
  lockPhase6: () => void;
  enterPhase5: (allowPracticeOverride?: boolean) => { entered: boolean; practiceMode: boolean; reason?: string };
  exitToPhase4: () => void;
  setExecutionVerified: (v: boolean) => void;
  togglePhase5Pause: () => void;
  openDrawer: (drawer: Phase5DrawerMode) => void;
  closeDrawer: () => void;

  setN8nUrl: (url: string) => void;
  toggleReadinessCheck: (item: string) => void;
  updateIntakeAnswer: (patch: Partial<NorthstarPhase5State['intakeValidationAnswer']>) => void;
  setClassificationModel: (modelId: string, justification: string) => void;
  updateApiIdentification: (patch: Partial<NorthstarPhase5State['apiIdentification']>) => void;
  markBranchingDone: () => void;
  setHitlAssignment: (scenarioId: string, value: string) => void;

  updateTestCase: (id: SyntheticTestCaseDef['id'], patch: Partial<TestCaseExecutionRecord>) => void;
  toggleInstructorVerifyTest: (id: SyntheticTestCaseDef['id']) => void;
  addDefect: (defect: DefectItem) => void;
  updateDefect: (id: string, patch: Partial<DefectItem>) => void;
  removeDefect: (id: string) => void;

  updateChallenge: (patch: Partial<NorthstarPhase5State['challengeUpdates']>) => void;
  setCostOpt: (volume: number, model: string) => void;

  toggleUatItem: (item: string) => void;
  uploadN8nJson: (raw: string) => N8nValidationResult;
  setUatSubmissionFields: (patch: { demoEvidenceText?: string; updatedExecutionPlanSummary?: string }) => void;
  submitUatPackage: () => UatOutcome;
  approveInstructorReview: (outcome: UatOutcome, feedback: string) => void;

  addNote: (source: string, text: string) => void;
  removeNote: (id: string) => void;
  submitMcq: (mcqId: string, option: Phase5McqOptionKey) => void;
  submitDecision: (decId: string, option: Phase5McqOptionKey) => void;
  unlockScene: (scene: Phase5Scene) => void;
  resetPhase5: () => void;
}

function scorePhase5Attempt(points: number, attempt?: Phase5Attempt): number {
  if (!attempt?.isCorrectLatest) return 0;
  if (attempt.isCorrectFirstTry) return points;
  return points > 1 ? Math.max(1, points - 1) : 1;
}

export function computePhase5SequentialUnlockedScenes(s: {
  readinessChecks: string[];
  mcqAnswers: Record<string, Phase5Attempt>;
  uatSubmitted: boolean;
  uatOutcome: UatOutcome;
}): Phase5Scene[] {
  const unlocked: Phase5Scene[] = [1];
  const mcqsDoneFor = (scene: number) =>
    PHASE5_MCQS.filter((m) => m.scene === scene).every((m) => Boolean(s.mcqAnswers[m.id]?.isCorrectLatest));

  if (!mcqsDoneFor(1)) return unlocked;
  unlocked.push(2);

  if (!(mcqsDoneFor(2) && s.readinessChecks.length >= 4)) return unlocked;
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

  if (!mcqsDoneFor(9)) return unlocked;
  unlocked.push(10);

  return unlocked;
}

export function computePhase5Totals(s: NorthstarPhase5State) {
  let kickoffTechPoints = 0;
  let implOrchMcqPoints = 0;
  let testingMcqPoints = 0;
  let decisionsMcqPoints = 0;
  for (const m of PHASE5_MCQS) {
    const pts = scorePhase5Attempt(m.points, s.mcqAnswers[m.id]);
    if (m.part === 'kickoff_tech') kickoffTechPoints += pts;
    else if (m.part === 'implementation_orch') implOrchMcqPoints += pts;
    else if (m.part === 'testing_defects') testingMcqPoints += pts;
    else if (m.part === 'decisions') decisionsMcqPoints += pts;
  }
  kickoffTechPoints = Math.min(25, kickoffTechPoints);
  implOrchMcqPoints = Math.min(16, implOrchMcqPoints);
  testingMcqPoints = Math.min(10, testingMcqPoints);
  decisionsMcqPoints = Math.min(10, decisionsMcqPoints);

  // Q25 — Build & export n8n workflow (9 marks)
  const q25Points = s.n8nValidation ? Math.min(9, Math.round((s.n8nValidation.score / 10) * 9)) : 0;

  // Q26 — Test suite & defect evidence TC01–TC08 (10 marks)
  const tcList = Object.values(s.testCases);
  const documentedTests = tcList.filter(
    (t) => t.status !== 'Not Run' && t.actualResult.trim().length >= 6 && t.evidence.trim().length >= 4
  ).length;
  const criticalIds = PHASE5_TEST_CASES.filter((t) => t.isCriticalGovernance).map((t) => t.id);
  const allCriticalVerified = criticalIds.every((id) => s.testCases[id]?.instructorVerified);
  const hasOpenHighCritical = s.defects.some(
    (d) => (d.severity === 'Critical' || d.severity === 'High') && d.status !== 'Resolved' && d.status !== 'Closed'
  );
  const q26Tests = Math.min(6, Math.round((documentedTests / 8) * 6));
  const q26Defects = s.defects.length > 0 || documentedTests === 8 ? 2 : 0;
  const q26Verify = allCriticalVerified && !hasOpenHighCritical ? 2 : 0;
  const q26Points = Math.min(10, q26Tests + q26Defects + q26Verify);

  // Q27 — UAT & implementation report (20 marks: 12 provisional + 8 instructor-verified)
  const uatCheckPts = Math.min(6, Math.round((s.uatChecked.length / 10) * 6));
  const evidencePts =
    s.uatSubmitted &&
    s.demoEvidenceText.trim().length >= 10 &&
    s.updatedExecutionPlanSummary.trim().length >= 10
      ? 6
      : 0;
  const instructorUatPts =
    s.instructorReviewed && s.uatOutcome === 'Approved for controlled pilot' ? 8 : 0;
  const q27Points = Math.min(20, uatCheckPts + evidencePts + instructorUatPts);

  const provisionalTotal = Math.min(
    92,
    kickoffTechPoints +
      implOrchMcqPoints +
      testingMcqPoints +
      decisionsMcqPoints +
      q25Points +
      q26Points +
      uatCheckPts +
      evidencePts
  );
  const total = Math.min(
    100,
    kickoffTechPoints +
      implOrchMcqPoints +
      testingMcqPoints +
      decisionsMcqPoints +
      q25Points +
      q26Points +
      q27Points
  );
  const pendingInstructorMarks = instructorUatPts > 0 ? 0 : 8;

  return {
    kickoffTechPoints,
    implOrchMcqPoints,
    testingMcqPoints,
    decisionsMcqPoints,
    q25Points,
    q26Points,
    q27Points,
    // Compatibility aliases
    mcqPoints: kickoffTechPoints,
    techPoints: implOrchMcqPoints + q25Points,
    testingPoints: testingMcqPoints + q26Points,
    decisionPoints: decisionsMcqPoints,
    uatPoints: q27Points,
    provisionalTotal,
    total,
    pendingInstructorMarks,
  };
}

const INITIAL_TEST_CASES: Record<SyntheticTestCaseDef['id'], TestCaseExecutionRecord> = {
  TC01: { id: 'TC01', actualResult: '', status: 'Not Run', evidence: '', defectRef: '', retestStatus: 'Pending', instructorVerified: false },
  TC02: { id: 'TC02', actualResult: '', status: 'Not Run', evidence: '', defectRef: '', retestStatus: 'Pending', instructorVerified: false },
  TC03: { id: 'TC03', actualResult: '', status: 'Not Run', evidence: '', defectRef: '', retestStatus: 'Pending', instructorVerified: false },
  TC04: { id: 'TC04', actualResult: '', status: 'Not Run', evidence: '', defectRef: '', retestStatus: 'Pending', instructorVerified: false },
  TC05: { id: 'TC05', actualResult: '', status: 'Not Run', evidence: '', defectRef: '', retestStatus: 'Pending', instructorVerified: false },
  TC06: { id: 'TC06', actualResult: '', status: 'Not Run', evidence: '', defectRef: '', retestStatus: 'Pending', instructorVerified: false },
  TC07: { id: 'TC07', actualResult: '', status: 'Not Run', evidence: '', defectRef: '', retestStatus: 'Pending', instructorVerified: false },
  TC08: { id: 'TC08', actualResult: '', status: 'Not Run', evidence: '', defectRef: '', retestStatus: 'Pending', instructorVerified: false },
};

const INITIAL_PHASE5_DATA = {
  phase5Locked: false,
  phase5Active: false,
  phase5Paused: false,
  phase6Locked: false,
  practiceMode: false,
  executionVerified: false,
  scene: 1 as Phase5Scene,
  unlockedScenes: [1] as Phase5Scene[],
  activeDrawer: null as Phase5DrawerMode,

  n8nUrl: 'http://localhost:5678',
  readinessChecks: [] as string[],
  intakeValidationAnswer: { requiredFields: '', missingHandling: '', testedInvalid: false, evidenceNote: '' },
  selectedClassificationModel: '',
  modelJustification: '',
  apiIdentification: { requestInput: '', responseData: '', auth: '', errors: '', validation: '' },
  branchingConfigDone: false,
  hitlAssignments: {} as Record<string, string>,

  testCases: INITIAL_TEST_CASES,
  defects: [] as DefectItem[],
  challengeUpdates: {
    issueUpdate: '',
    dependencyUpdate: '',
    riskUpdate: '',
    scheduleImpact: '',
    stakeholderComm: '',
    mitigationPlan: '',
  },
  costOptVolume: 12000,
  costOptModel: 'Model A',

  uatChecked: [] as string[],
  uploadedN8nJson: '',
  n8nValidation: null as N8nValidationResult | null,
  demoEvidenceText: '',
  updatedExecutionPlanSummary: '',
  uatOutcome: 'Pending Submission' as UatOutcome,
  uatSubmitted: false,
  instructorReviewed: false,
  instructorFeedback: '',

  notes: [] as Phase5Note[],
  mcqAnswers: {} as Record<string, Phase5Attempt>,
  decisionAnswers: {} as Record<string, Phase5Attempt>,
};

export const useNorthstarPhase5Store = create<NorthstarPhase5State>()(
  persist(
    (set, get) => ({
      ...INITIAL_PHASE5_DATA,

      unlockPhase5: () => set({ phase5Locked: false }),
      lockPhase5: () => set({ phase5Locked: true, phase5Active: false, activeDrawer: null }),
      unlockPhase6: () => set({ phase6Locked: false }),
      lockPhase6: () => set({ phase6Locked: true }),
      enterPhase5: (allowPracticeOverride = true) => {
        if (!isCohortPhaseUnlocked(5)) {
          return {
            entered: false,
            practiceMode: false,
            reason: 'Waiting for your instructor to unlock Phase 5.',
          };
        }
        const p4 = useNorthstarPhase4Store.getState();
        const p4Approved = Boolean(p4.planSubmitted && p4.planRubric?.approved);
        if (!p4Approved && !allowPracticeOverride) {
          return {
            entered: false,
            practiceMode: false,
            reason: 'Phase 4 Execution Plan must be approved before entering Phase 5 in Graded Mode. Ask your instructor to enable Practice Mode for early access.',
          };
        }
        const isPractice = !p4Approved && allowPracticeOverride;
        set({ phase5Active: true, phase5Locked: false, practiceMode: isPractice });
        return { entered: true, practiceMode: isPractice };
      },
      exitToPhase4: () => set({ phase5Active: false, activeDrawer: null }),
      setExecutionVerified: (v) => set({ executionVerified: v }),
      togglePhase5Pause: () => set((s) => ({ phase5Paused: !s.phase5Paused })),
      openDrawer: (drawer) => set({ activeDrawer: drawer }),
      closeDrawer: () => set({ activeDrawer: null }),

      setN8nUrl: (url) => set({ n8nUrl: url }),
      toggleReadinessCheck: (item) =>
        set((s) => ({
          readinessChecks: s.readinessChecks.includes(item)
            ? s.readinessChecks.filter((x) => x !== item)
            : [...s.readinessChecks, item],
        })),

      updateIntakeAnswer: (patch) =>
        set((s) => ({ intakeValidationAnswer: { ...s.intakeValidationAnswer, ...patch } })),

      setClassificationModel: (modelId, justification) =>
        set({ selectedClassificationModel: modelId, modelJustification: justification }),

      updateApiIdentification: (patch) =>
        set((s) => ({ apiIdentification: { ...s.apiIdentification, ...patch } })),

      markBranchingDone: () => set({ branchingConfigDone: true }),

      setHitlAssignment: (scenarioId, value) =>
        set((s) => ({ hitlAssignments: { ...s.hitlAssignments, [scenarioId]: value } })),

      updateTestCase: (id, patch) =>
        set((s) => ({
          testCases: { ...s.testCases, [id]: { ...s.testCases[id], ...patch } },
        })),

      toggleInstructorVerifyTest: (id) =>
        set((s) => ({
          testCases: {
            ...s.testCases,
            [id]: { ...s.testCases[id], instructorVerified: !s.testCases[id].instructorVerified },
          },
        })),

      addDefect: (defect) => set((s) => ({ defects: [...s.defects, defect] })),
      updateDefect: (id, patch) =>
        set((s) => ({ defects: s.defects.map((d) => (d.id === id ? { ...d, ...patch } : d)) })),
      removeDefect: (id) => set((s) => ({ defects: s.defects.filter((d) => d.id !== id) })),

      updateChallenge: (patch) =>
        set((s) => ({ challengeUpdates: { ...s.challengeUpdates, ...patch } })),

      setCostOpt: (volume, model) => set({ costOptVolume: volume, costOptModel: model }),

      toggleUatItem: (item) =>
        set((s) => ({
          uatChecked: s.uatChecked.includes(item)
            ? s.uatChecked.filter((x) => x !== item)
            : [...s.uatChecked, item],
        })),

      uploadN8nJson: (raw) => {
        const res = validateN8nWorkflowJson(raw);
        set({ uploadedN8nJson: raw, n8nValidation: res });
        return res;
      },

      setUatSubmissionFields: (patch) => set((s) => ({ ...s, ...patch })),

      submitUatPackage: () => {
        const s = get();
        const val = s.n8nValidation ?? validateN8nWorkflowJson(s.uploadedN8nJson);
        const criticalIds = PHASE5_TEST_CASES.filter((t) => t.isCriticalGovernance).map((t) => t.id);
        const unresolvedCritical = criticalIds.some((id) => {
          const rec = s.testCases[id];
          const hasPassStatus = rec.status === 'Pass (Learner Reported)' || rec.retestStatus === 'Passed Retest';
          const hasEvidence = rec.actualResult.trim().length >= 6 && rec.evidence.trim().length >= 4;
          return !hasPassStatus || !hasEvidence;
        });
        const allCriticalInstructorVerified = criticalIds.every((id) => s.testCases[id].instructorVerified);
        const openCriticalDefects = s.defects.some(
          (d) => (d.severity === 'Critical' || d.severity === 'High') && d.status !== 'Resolved' && d.status !== 'Closed'
        );

        let outcome: UatOutcome;
        if (!val.parsedOk || !val.validStaticArchitecture || val.hasBypassRisk || val.hasUnauthorizedFinancialAction || val.placeholderNodes.length > 0 || unresolvedCritical || openCriticalDefects) {
          outcome = 'Not approved — critical requirements unresolved';
        } else if (s.uatChecked.length < 8 || s.demoEvidenceText.trim().length < 10 || s.updatedExecutionPlanSummary.trim().length < 10) {
          outcome = 'Conditioned — revisions required';
        } else if (!allCriticalInstructorVerified || (!s.executionVerified && !s.instructorReviewed)) {
          // Static JSON + learner-reported passes are NEVER treated as proof of live execution
          outcome = 'Conditioned — revisions required';
        } else {
          outcome = 'Approved for controlled pilot';
        }

        set((prev) => ({
          n8nValidation: val,
          uatSubmitted: true,
          uatOutcome: outcome,
          scene: outcome === 'Approved for controlled pilot' ? 10 : prev.scene,
        }));
        return outcome;
      },

      approveInstructorReview: (outcome, feedback) => {
        const s = get();
        const val = s.n8nValidation ?? validateN8nWorkflowJson(s.uploadedN8nJson);
        const criticalIds = PHASE5_TEST_CASES.filter((t) => t.isCriticalGovernance).map((t) => t.id);
        const allCriticalVerified = criticalIds.every(
          (id) =>
            s.testCases[id].instructorVerified &&
            s.testCases[id].actualResult.trim().length >= 6 &&
            s.testCases[id].evidence.trim().length >= 4
        );
        if (
          outcome === 'Approved for controlled pilot' &&
          (!val.validStaticArchitecture || val.hasBypassRisk || val.hasUnauthorizedFinancialAction || val.placeholderNodes.length > 0 || !allCriticalVerified)
        ) {
          set({
            instructorReviewed: true,
            uatOutcome: 'Not approved — critical requirements unresolved',
            instructorFeedback:
              feedback ||
              'Approval blocked: static architecture must pass without placeholders/bypass AND all critical governance tests must be instructor-verified with evidence.',
            uatSubmitted: true,
          });
          return;
        }
        set({
          instructorReviewed: true,
          executionVerified: outcome === 'Approved for controlled pilot' ? true : s.executionVerified,
          uatOutcome: outcome,
          instructorFeedback: feedback,
          uatSubmitted: true,
        });
      },

      addNote: (source, text) =>
        set((s) => {
          if (s.notes.some((n) => n.source === source && n.text === text)) return s;
          return {
            notes: [
              ...s.notes,
              { id: `p5n_${Date.now()}_${Math.random()}`, source, text, createdAt: new Date().toISOString() },
            ],
          };
        }),

      removeNote: (id) => set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),

      submitMcq: (mcqId, option) =>
        set((s) => {
          const q = PHASE5_MCQS.find((m) => m.id === mcqId);
          if (!q) return s;
          const prev = s.mcqAnswers[mcqId];
          const isCorrect = q.correct === option;
          const nextAnswers: Record<string, Phase5Attempt> = {
            ...s.mcqAnswers,
            [mcqId]: {
              firstAttempt: prev?.firstAttempt ?? option,
              latestAttempt: option,
              isCorrectFirstTry: prev ? prev.isCorrectFirstTry : isCorrect,
              isCorrectLatest: isCorrect,
            },
          };
          const next = { ...s, mcqAnswers: nextAnswers };
          return {
            mcqAnswers: nextAnswers,
            unlockedScenes: computePhase5SequentialUnlockedScenes(next),
          };
        }),

      submitDecision: (_decId, _option) => set((s) => s),

      unlockScene: (scene) =>
        set((s) => {
          const allowed = computePhase5SequentialUnlockedScenes(s);
          return {
            scene: allowed.includes(scene) ? scene : s.scene,
            unlockedScenes: allowed,
          };
        }),

      resetPhase5: () =>
        set((s) => ({
          ...INITIAL_PHASE5_DATA,
          n8nUrl: s.n8nUrl,
          phase5Locked: s.phase5Locked,
          phase5Active: s.phase5Active,
          phase6Locked: s.phase6Locked,
        })),
    }),
    {
      name: 'northstar-3d-phase5-v1',
      storage: simZustandStorage,
      version: 2,
      migrate: (persisted: unknown, version: number) => {
        const state = (persisted ?? {}) as Record<string, unknown>;
        if (version < 2) {
          const rawMcq = (state.mcqAnswers ?? {}) as Record<string, Phase5Attempt>;
          const validIds = new Set(PHASE5_MCQS.map((m) => m.id));
          const cleanedMcq: Record<string, Phase5Attempt> = {};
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
