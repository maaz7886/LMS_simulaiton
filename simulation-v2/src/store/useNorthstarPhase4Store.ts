import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { simZustandStorage } from './simStorage';
import {
  PHASE4_AUTONOMY_ACTIVITIES,
  PHASE4_DECISIONS,
  PHASE4_MCQS,
  PHASE4_RACI_DELIVERABLES,
  PHASE4_WBS_CATEGORIES,
  PHASE4_WBS_POOL,
  Phase4McqOptionKey,
} from '../data/northstarPhase4Data';

export type Phase4Scene = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export type Phase4DrawerMode =
  | null
  | 'ravi_execution_handoff'
  | 'to_be_process_map'
  | 'autonomy_matrix'
  | 'workflow_builder'
  | 'sop_instructions'
  | 'wbs_builder'
  | 'raci_timeline'
  | 'risk_plan_builder'
  | 'execution_approval'
  | 'phase4_complete'
  | 'p4_notes_drawer';

export interface Phase4Note {
  id: string;
  source: string;
  text: string;
  createdAt: string;
}

export interface Phase4Attempt {
  firstAttempt: Phase4McqOptionKey | null;
  latestAttempt: Phase4McqOptionKey | null;
  isCorrectFirstTry: boolean;
  isCorrectLatest: boolean;
  justification?: string;
}

export interface ToBeStage {
  id: string;
  actorType: 'Human' | 'AI' | 'Traditional Automation' | 'Hybrid';
  pathType: 'Routine' | 'High-Risk / Exception' | 'Both';
  input: string;
  activity: string;
  responsible: string;
  requiredInfo: string;
  output: string;
  exceptionHandling: string;
  humanApproval: string;
}

export interface WorkflowNodeItem {
  id: string;
  type: string;
  x: number;
  y: number;
}

export interface WorkflowEdgeItem {
  id: string;
  fromId: string;
  toId: string;
  conditionLabel: string;
}

export interface WorkflowValidationResult {
  valid: boolean;
  score: number; // 0..14
  passedRules: string[];
  failedRules: string[];
  disconnectedNodes: string[];
  hasBypassRisk: boolean;
}

export interface WbsAssignedItem {
  id: string;
  label: string;
  category: (typeof PHASE4_WBS_CATEGORIES)[number];
  isTrap?: boolean;
}

export interface TimelineTaskItem {
  id: string;
  title: string;
  owner: string;
  startDay: number;
  durationDays: number;
  dependsOnId: string;
  isMilestone: boolean;
}

export interface RiskRegisterRow {
  id: string;
  risk: string;
  probability: 'Low' | 'Medium' | 'High' | '';
  impact: 'Low' | 'Medium' | 'High' | '';
  mitigation: string;
  owner: string;
}

export interface AiInstructionSpec {
  role: string;
  objective: string;
  task: string;
  instructions: string;
  requiredContext: string;
  availableTools: string;
  businessRules: string;
  constraints: string;
  expectedOutput: string;
  escalationConditions: string;
  validationRequirements: string;
  jsonSchemaSample: {
    complaint_category: string;
    transaction_reference: string;
    evidence_status: string;
    applicable_policy: string;
    risk_level: string;
    recommended_action: string;
    human_review_required: boolean;
    customer_response_draft: string;
  };
  missingInfoFallback: string;
}

export interface ExecutionPlanData {
  projectBackground: string;
  charterReference: string;
  feasibilityReference: string;
  toBeProcessSummary: string;
  autonomySummary: string;
  workflowArchitecture: string;
  aiInstructionsConstraints: string;
  wbsSummary: string;
  raciSummary: string;
  resourceAllocation: string;
  projectTimeline: string;
  dependencies: string;
  riskRegisterSummary: string;
  acceptanceCriteriaSummary: string;
  testingApproach: string;
  pilotScope: string;
  communicationPlan: string;
  approvalStatus: 'Draft' | 'Submitted for Review' | 'Revision Requested' | 'Approved';
}

export interface ExecutionPlanRubricResult {
  total: number; // 0..20
  missingFeedback: string[];
  flaggedForInstructorReview: string[];
  approved: boolean;
}

export function validateWorkflowGraph(
  nodes: WorkflowNodeItem[],
  edges: WorkflowEdgeItem[]
): WorkflowValidationResult {
  const types = new Set(nodes.map((n) => n.type));
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const adj = new Map<string, string[]>();
  nodes.forEach((n) => adj.set(n.id, []));
  edges.forEach((e) => {
    if (adj.has(e.fromId) && nodeMap.has(e.toId)) {
      adj.get(e.fromId)!.push(e.toId);
    }
  });

  const triggerNodes = nodes.filter((n) => n.type === 'Complaint Trigger');
  const startIds = triggerNodes.map((n) => n.id);
  const reachable = new Set<string>();
  const queue = [...startIds];
  startIds.forEach((id) => reachable.add(id));
  while (queue.length > 0) {
    const curr = queue.shift()!;
    for (const nxt of adj.get(curr) ?? []) {
      if (!reachable.has(nxt)) {
        reachable.add(nxt);
        queue.push(nxt);
      }
    }
  }

  const disconnectedNodes = nodes.filter((n) => !reachable.has(n.id)).map((n) => n.type);
  const reachableNodes = nodes.filter((n) => reachable.has(n.id));
  const reachableTypes = new Set(reachableNodes.map((n) => n.type));

  const hasTrigger = types.has('Complaint Trigger');
  const hasValidation = reachableTypes.has('Data Validation');
  const hasApi = reachableTypes.has('API Request');
  const hasKnowledge = reachableTypes.has('Knowledge Retrieval') || reachableTypes.has('Rules Engine');
  const hasBranch = reachableTypes.has('Conditional Branch');
  const hasHumanApproval = reachableTypes.has('Human Approval');
  const hasErrorHandler = reachableTypes.has('Error Handler');
  const hasAuditLog = reachableTypes.has('Audit Log');
  const hasConnectedCore =
    reachableNodes.length >= 6 && edges.length >= 5 && disconnectedNodes.length === 0;

  // Check if Human Approval is reachable from Conditional Branch
  const humanApprovalNodeIds = new Set(
    reachableNodes.filter((n) => n.type === 'Human Approval').map((n) => n.id)
  );
  const branchNodeIds = new Set(
    reachableNodes.filter((n) => n.type === 'Conditional Branch').map((n) => n.id)
  );
  const branchConnectsToHuman = edges.some(
    (e) => branchNodeIds.has(e.fromId) && humanApprovalNodeIds.has(e.toId)
  );

  // Governance bypass check: can Trigger reach Customer Notification without passing through Human Approval?
  const outputIds = new Set(
    reachableNodes.filter((n) => n.type === 'Customer Notification').map((n) => n.id)
  );
  let hasBypassRisk = false;
  if (startIds.length > 0 && outputIds.size > 0) {
    const visitedNoHuman = new Set<string>();
    const q = startIds.filter((id) => !humanApprovalNodeIds.has(id));
    q.forEach((id) => visitedNoHuman.add(id));
    while (q.length > 0) {
      const curr = q.shift()!;
      if (outputIds.has(curr)) {
        hasBypassRisk = true;
        break;
      }
      for (const nxt of adj.get(curr) ?? []) {
        if (!humanApprovalNodeIds.has(nxt) && !visitedNoHuman.has(nxt)) {
          visitedNoHuman.add(nxt);
          q.push(nxt);
        }
      }
    }
  }

  const checks: [boolean, string][] = [
    [hasTrigger, 'Complaint Trigger node exists'],
    [
      hasConnectedCore,
      disconnectedNodes.length > 0
        ? `All nodes must be connected from Trigger (disconnected: ${disconnectedNodes.join(', ')})`
        : 'All 6+ nodes are connected on a reachable execution path from Trigger',
    ],
    [hasValidation && hasErrorHandler, 'Data Validation and Error Handler handle missing info/failures'],
    [hasApi, 'API Request retrieves verified transaction details'],
    [hasKnowledge, 'Knowledge Retrieval / Rules Engine retrieves authorized bank policies'],
    [
      hasBranch && hasHumanApproval && branchConnectsToHuman && !hasBypassRisk,
      hasBypassRisk
        ? 'Governance bypass detected: Customer Notification reachable without Human Approval'
        : 'Conditional Branch routes to Human Approval with no governance bypass path',
    ],
    [hasAuditLog, 'Audit Log records actions and decisions'],
  ];

  const passedRules = checks.filter(([ok]) => ok).map(([, msg]) => msg);
  const failedRules = checks.filter(([ok]) => !ok).map(([, msg]) => msg);
  const score =
    disconnectedNodes.length > 0 || hasBypassRisk
      ? Math.min(8, Math.round((passedRules.length / checks.length) * 14))
      : Math.round((passedRules.length / checks.length) * 14);
  const valid = failedRules.length === 0 && disconnectedNodes.length === 0 && !hasBypassRisk;

  return { valid, score, passedRules, failedRules, disconnectedNodes, hasBypassRisk };
}

export function evaluateExecutionPlan(
  plan: ExecutionPlanData,
  state: NorthstarPhase4State
): ExecutionPlanRubricResult {
  const missingFeedback: string[] = [];
  const flaggedForInstructorReview = [
    'To-Be Process redesign & exception handling quality',
    'AI Instruction safeguards & Stakeholder communication plan',
  ];

  const wf = validateWorkflowGraph(state.workflowNodes, state.workflowEdges);
  const wbsScore = computeWbsScore(state.wbsItems);
  const raciScore = computeRaciScore(state.raciMatrix);

  let pts = 0;

  // 1. SOP / AI Instructions & Safeguards (4 pts)
  const instrValid =
    state.aiInstruction.role.trim().length >= 5 &&
    state.aiInstruction.instructions.trim().length >= 15 &&
    state.aiInstruction.constraints.trim().length >= 10 &&
    state.aiInstruction.missingInfoFallback.trim().length >= 10;
  if (instrValid) pts += 4;
  else missingFeedback.push('Complete Scene 05 AI Instruction Builder (Role, Instructions, Constraints & Missing-Info Fallback).');

  // 2. Risk Register & Acceptance Criteria (4 pts)
  const riskValid =
    state.riskRegister.length >= 4 &&
    state.riskRegister.every((r) => r.probability && r.impact && r.mitigation.trim().length >= 8);
  const acValid = Object.values(state.acceptanceCriteria).filter((v) => v.trim().length >= 10).length >= 4;
  if (riskValid) pts += 2;
  else missingFeedback.push('Populate at least 4 Risks with Probability, Impact, and Mitigation in Scene 08.');
  if (acValid) pts += 2;
  else missingFeedback.push('Define observable Acceptance Criteria for at least 4 workflow areas in Scene 08.');

  // 3. Cross-phase alignment & governance controls in Execution Plan (6 pts)
  const hasContinuity =
    plan.charterReference.trim().length >= 12 && plan.feasibilityReference.trim().length >= 12;
  const hasCorePlan =
    plan.toBeProcessSummary.trim().length >= 12 &&
    plan.workflowArchitecture.trim().length >= 12 &&
    plan.wbsSummary.trim().length >= 10 &&
    plan.raciSummary.trim().length >= 10;
  const hasGovernanceInPlan =
    plan.riskRegisterSummary.trim().length >= 12 &&
    plan.acceptanceCriteriaSummary.trim().length >= 12 &&
    plan.testingApproach.trim().length >= 12 &&
    plan.pilotScope.trim().length >= 12;

  if (hasContinuity) pts += 2;
  else missingFeedback.push('Reference both the Phase 2 Project Charter and Phase 3 Feasibility Report.');
  if (hasCorePlan) pts += 2;
  else missingFeedback.push('Include To-Be Process, Workflow Architecture, WBS, and RACI summaries in the Execution Plan.');
  if (hasGovernanceInPlan) pts += 2;
  else missingFeedback.push('Include Risk Register, Acceptance Criteria, Testing Approach, and Pilot Scope.');

  // 4. Consistency with Scene 04 Workflow, Scene 06 WBS, Scene 07 RACI & Timeline (6 pts)
  if (wf.valid) pts += 2;
  else missingFeedback.push('Scene 04 Visual AI Workflow must pass all mandatory governance & exception-routing validations.');
  if (wbsScore >= 6 && raciScore >= 6) pts += 2;
  else missingFeedback.push('Complete Scene 06 WBS and Scene 07 RACI (every deliverable needs an Accountable owner).');
  if (state.timelineTasks.length >= 3 && plan.projectTimeline.trim().length >= 10 && plan.communicationPlan.trim().length >= 10) {
    pts += 2;
  } else {
    missingFeedback.push('Add at least 3 tasks in Scene 07 Timeline Builder and complete Timeline & Stakeholder Communication fields.');
  }

  const total = Math.min(20, pts);
  const approved = total >= 16 && missingFeedback.length === 0 && wf.valid;

  return { total, missingFeedback, flaggedForInstructorReview, approved };
}

export function computeToBeScore(stages: ToBeStage[]): number {
  if (stages.length === 0) return 0;
  const completeStages = stages.filter(
    (s) =>
      s.input.trim().length >= 3 &&
      s.activity.trim().length >= 5 &&
      s.responsible.trim().length >= 3 &&
      s.output.trim().length >= 3 &&
      s.exceptionHandling.trim().length >= 5 &&
      s.humanApproval.trim().length >= 3
  );
  if (completeStages.length === 0) return 0;
  const hasRoutine = completeStages.some((s) => s.pathType === 'Routine' || s.pathType === 'Both');
  const hasRisk = completeStages.some((s) => s.pathType === 'High-Risk / Exception' || s.pathType === 'Both');
  const base = Math.min(6, Math.round((completeStages.length / 5) * 6));
  const pathBonus = (hasRoutine ? 1 : 0) + (hasRisk ? 1 : 0);
  return Math.min(8, base + pathBonus);
}

export function computeAutonomyScore(choices: Record<string, string>): number {
  const answered = Object.values(choices).filter(Boolean).length;
  if (answered === 0) return 0;
  let pts = Math.round((answered / PHASE4_AUTONOMY_ACTIVITIES.length) * 5);
  // Reward human-led on suspected fraud & financial approval
  if (choices.act_fraud === 'Level 1 — Human-led') pts += 1.5;
  if (choices.act_fin === 'Level 1 — Human-led') pts += 1.5;
  return Math.min(8, Math.round(pts));
}

export function computeWbsScore(items: WbsAssignedItem[]): number {
  if (items.length === 0) return 0;
  const validItems = items.filter((i) => !i.isTrap);
  const trapCount = items.filter((i) => i.isTrap).length;
  const categoriesCovered = new Set(validItems.map((i) => i.category)).size;
  const hasTestingAndGov = validItems.some((i) => i.category === '3. Testing & Validation');
  const itemPts = Math.min(6, Math.round((validItems.length / 10) * 6));
  const catPts = Math.min(3, Math.round((categoriesCovered / 5) * 3));
  const govPts = hasTestingAndGov ? 1 : 0;
  return Math.max(0, Math.min(10, itemPts + catPts + govPts - trapCount * 2));
}

export function computeRaciScore(
  raci: Record<string, Record<string, 'R' | 'A' | 'C' | 'I' | ''>>
): number {
  let score = 0;
  for (const deliv of PHASE4_RACI_DELIVERABLES) {
    const row = raci[deliv] ?? {};
    const vals = Object.values(row).filter(Boolean);
    const aCount = vals.filter((v) => v === 'A').length;
    const rCount = vals.filter((v) => v === 'R').length;
    if (aCount === 1 && rCount >= 1) score += 1.67;
    else if (aCount === 1) score += 1;
    else if (vals.length >= 2) score += 0.5;
  }
  return Math.min(10, Math.round(score));
}

export interface NorthstarPhase4State {
  phase4Locked: boolean;
  phase4Active: boolean;
  phase4Paused: boolean;
  phase5Locked: boolean;
  scene: Phase4Scene;
  unlockedScenes: Phase4Scene[];
  activeDrawer: Phase4DrawerMode;

  confirmedCheckpoints: string[];
  toBeStages: ToBeStage[];
  autonomyChoices: Record<string, string>;
  workflowNodes: WorkflowNodeItem[];
  workflowEdges: WorkflowEdgeItem[];
  aiInstruction: AiInstructionSpec;
  wbsItems: WbsAssignedItem[];
  raciMatrix: Record<string, Record<string, 'R' | 'A' | 'C' | 'I' | ''>>;
  timelineTasks: TimelineTaskItem[];
  riskRegister: RiskRegisterRow[];
  acceptanceCriteria: Record<string, string>;
  executionPlan: ExecutionPlanData;
  planSubmitted: boolean;
  planRubric: ExecutionPlanRubricResult | null;

  notes: Phase4Note[];
  mcqAnswers: Record<string, Phase4Attempt>;
  decisionAnswers: Record<string, Phase4Attempt>;

  unlockPhase4: () => void;
  lockPhase4: () => void;
  unlockPhase5: () => void;
  lockPhase5: () => void;
  enterPhase4: () => void;
  exitToPhase3: () => void;
  togglePhase4Pause: () => void;
  openDrawer: (drawer: Phase4DrawerMode) => void;
  closeDrawer: () => void;

  toggleCheckpoint: (id: string) => void;
  addToBeStage: (stage: ToBeStage) => void;
  updateToBeStage: (id: string, patch: Partial<ToBeStage>) => void;
  moveToBeStage: (id: string, dir: -1 | 1) => void;
  removeToBeStage: (id: string) => void;
  setAutonomyChoice: (activityId: string, level: string) => void;

  addWorkflowNode: (type: string) => void;
  moveWorkflowNode: (id: string, x: number, y: number) => void;
  removeWorkflowNode: (id: string) => void;
  addWorkflowEdge: (fromId: string, toId: string, conditionLabel: string) => void;
  removeWorkflowEdge: (edgeId: string) => void;

  updateAiInstruction: (patch: Partial<AiInstructionSpec>) => void;
  updateJsonSample: (patch: Partial<AiInstructionSpec['jsonSchemaSample']>) => void;

  addWbsItem: (label: string, category: (typeof PHASE4_WBS_CATEGORIES)[number], poolId?: string) => void;
  removeWbsItem: (id: string) => void;
  setRaciCell: (deliverable: string, role: string, value: 'R' | 'A' | 'C' | 'I' | '') => void;
  addTimelineTask: (task: TimelineTaskItem) => void;
  removeTimelineTask: (id: string) => void;

  addRiskRow: (row: RiskRegisterRow) => void;
  updateRiskRow: (id: string, patch: Partial<RiskRegisterRow>) => void;
  removeRiskRow: (id: string) => void;
  setAcceptanceCriterion: (areaId: string, text: string) => void;
  updateExecutionPlan: (patch: Partial<ExecutionPlanData>) => void;
  savePlanDraft: () => void;
  submitExecutionPlan: () => ExecutionPlanRubricResult;

  addNote: (source: string, text: string) => void;
  removeNote: (id: string) => void;
  submitMcq: (mcqId: string, option: Phase4McqOptionKey) => void;
  submitDecision: (decId: string, option: Phase4McqOptionKey, justification?: string) => void;
  unlockScene: (scene: Phase4Scene) => void;
  resetPhase4: () => void;
}

export function computePhase4Totals(s: NorthstarPhase4State) {
  let mcqPoints = 0;
  for (const m of PHASE4_MCQS) {
    const a = s.mcqAnswers[m.id];
    if (a?.isCorrectLatest) {
      mcqPoints += a.isCorrectFirstTry ? m.points : Math.max(3, m.points - 1);
    }
  }

  const toBePts = computeToBeScore(s.toBeStages);
  const autoPts = computeAutonomyScore(s.autonomyChoices);
  const wfPts = validateWorkflowGraph(s.workflowNodes, s.workflowEdges).score;
  const workflowAndRespPoints = Math.min(30, toBePts + autoPts + wfPts);

  let decisionPoints = 0;
  for (const d of PHASE4_DECISIONS) {
    const a = s.decisionAnswers[d.id];
    if (a?.isCorrectLatest) decisionPoints += d.points;
  }

  const wbsPoints = computeWbsScore(s.wbsItems);
  const raciPoints = computeRaciScore(s.raciMatrix);
  const wbsAndRaciPoints = Math.min(20, wbsPoints + raciPoints);

  const executionPlanPoints = s.planSubmitted && s.planRubric ? s.planRubric.total : 0;

  const total = Math.min(
    100,
    mcqPoints + workflowAndRespPoints + decisionPoints + wbsAndRaciPoints + executionPlanPoints
  );

  const band =
    total >= 85
      ? 'Distinction · Ready for Phase 5 Build'
      : total >= 70
        ? 'Proficient · Solid Execution Plan'
        : total >= 50
          ? 'Developing · Refine Safeguards & Schedule'
          : 'In Progress';

  return {
    mcqPoints,
    workflowAndRespPoints,
    decisionPoints,
    wbsAndRaciPoints,
    executionPlanPoints,
    total,
    band,
  };
}

const EMPTY_AI_INSTRUCTION: AiInstructionSpec = {
  role: '',
  objective: '',
  task: '',
  instructions: '',
  requiredContext: '',
  availableTools: '',
  businessRules: '',
  constraints: '',
  expectedOutput: '',
  escalationConditions: '',
  validationRequirements: '',
  jsonSchemaSample: {
    complaint_category: '',
    transaction_reference: '',
    evidence_status: '',
    applicable_policy: '',
    risk_level: '',
    recommended_action: '',
    human_review_required: true,
    customer_response_draft: '',
  },
  missingInfoFallback: '',
};

const EMPTY_EXECUTION_PLAN: ExecutionPlanData = {
  projectBackground: '',
  charterReference: '',
  feasibilityReference: '',
  toBeProcessSummary: '',
  autonomySummary: '',
  workflowArchitecture: '',
  aiInstructionsConstraints: '',
  wbsSummary: '',
  raciSummary: '',
  resourceAllocation: '',
  projectTimeline: '',
  dependencies: '',
  riskRegisterSummary: '',
  acceptanceCriteriaSummary: '',
  testingApproach: '',
  pilotScope: '',
  communicationPlan: '',
  approvalStatus: 'Draft',
};

const INITIAL_PHASE4_DATA = {
  phase4Locked: false,
  phase4Active: false,
  phase4Paused: false,
  phase5Locked: false,
  scene: 1 as Phase4Scene,
  unlockedScenes: [1] as Phase4Scene[],
  activeDrawer: null as Phase4DrawerMode,

  confirmedCheckpoints: [] as string[],
  toBeStages: [] as ToBeStage[],
  autonomyChoices: {} as Record<string, string>,
  workflowNodes: [] as WorkflowNodeItem[],
  workflowEdges: [] as WorkflowEdgeItem[],
  aiInstruction: EMPTY_AI_INSTRUCTION,
  wbsItems: [] as WbsAssignedItem[],
  raciMatrix: {} as Record<string, Record<string, 'R' | 'A' | 'C' | 'I' | ''>>,
  timelineTasks: [] as TimelineTaskItem[],
  riskRegister: [] as RiskRegisterRow[],
  acceptanceCriteria: {} as Record<string, string>,
  executionPlan: EMPTY_EXECUTION_PLAN,
  planSubmitted: false,
  planRubric: null as ExecutionPlanRubricResult | null,

  notes: [] as Phase4Note[],
  mcqAnswers: {} as Record<string, Phase4Attempt>,
  decisionAnswers: {} as Record<string, Phase4Attempt>,
};

export const useNorthstarPhase4Store = create<NorthstarPhase4State>()(
  persist(
    (set, get) => ({
      ...INITIAL_PHASE4_DATA,

      unlockPhase4: () => set({ phase4Locked: false }),
      lockPhase4: () => set({ phase4Locked: true, phase4Active: false, activeDrawer: null }),
      unlockPhase5: () => set({ phase5Locked: false }),
      lockPhase5: () => set({ phase5Locked: true }),
      enterPhase4: () => set({ phase4Active: true, phase4Locked: false }),
      exitToPhase3: () => set({ phase4Active: false, activeDrawer: null }),
      togglePhase4Pause: () => set((s) => ({ phase4Paused: !s.phase4Paused })),
      openDrawer: (drawer) => set({ activeDrawer: drawer }),
      closeDrawer: () => set({ activeDrawer: null }),

      toggleCheckpoint: (id) =>
        set((s) => ({
          confirmedCheckpoints: s.confirmedCheckpoints.includes(id)
            ? s.confirmedCheckpoints.filter((x) => x !== id)
            : [...s.confirmedCheckpoints, id],
        })),

      addToBeStage: (stage) =>
        set((s) => ({ toBeStages: [...s.toBeStages, stage] })),

      updateToBeStage: (id, patch) =>
        set((s) => ({
          toBeStages: s.toBeStages.map((st) => (st.id === id ? { ...st, ...patch } : st)),
        })),

      moveToBeStage: (id, dir) =>
        set((s) => {
          const idx = s.toBeStages.findIndex((st) => st.id === id);
          if (idx < 0) return s;
          const nextIdx = idx + dir;
          if (nextIdx < 0 || nextIdx >= s.toBeStages.length) return s;
          const copy = [...s.toBeStages];
          const [item] = copy.splice(idx, 1);
          copy.splice(nextIdx, 0, item);
          return { toBeStages: copy };
        }),

      removeToBeStage: (id) =>
        set((s) => ({ toBeStages: s.toBeStages.filter((st) => st.id !== id) })),

      setAutonomyChoice: (activityId, level) =>
        set((s) => ({
          autonomyChoices: { ...s.autonomyChoices, [activityId]: level },
        })),

      addWorkflowNode: (type) =>
        set((s) => {
          const idx = s.workflowNodes.length;
          const col = idx % 3;
          const row = Math.floor(idx / 3);
          return {
            workflowNodes: [
              ...s.workflowNodes,
              {
                id: `wf_${Date.now()}_${idx}`,
                type,
                x: 24 + col * 210,
                y: 24 + row * 82,
              },
            ],
          };
        }),

      moveWorkflowNode: (id, x, y) =>
        set((s) => ({
          workflowNodes: s.workflowNodes.map((n) => (n.id === id ? { ...n, x, y } : n)),
        })),

      removeWorkflowNode: (id) =>
        set((s) => ({
          workflowNodes: s.workflowNodes.filter((n) => n.id !== id),
          workflowEdges: s.workflowEdges.filter((e) => e.fromId !== id && e.toId !== id),
        })),

      addWorkflowEdge: (fromId, toId, conditionLabel) =>
        set((s) => {
          if (!fromId || !toId || fromId === toId) return s;
          if (s.workflowEdges.some((e) => e.fromId === fromId && e.toId === toId)) return s;
          return {
            workflowEdges: [
              ...s.workflowEdges,
              { id: `ed_${Date.now()}_${Math.random()}`, fromId, toId, conditionLabel },
            ],
          };
        }),

      removeWorkflowEdge: (edgeId) =>
        set((s) => ({
          workflowEdges: s.workflowEdges.filter((e) => e.id !== edgeId),
        })),

      updateAiInstruction: (patch) =>
        set((s) => ({
          aiInstruction: { ...s.aiInstruction, ...patch },
        })),

      updateJsonSample: (patch) =>
        set((s) => ({
          aiInstruction: {
            ...s.aiInstruction,
            jsonSchemaSample: { ...s.aiInstruction.jsonSchemaSample, ...patch },
          },
        })),

      addWbsItem: (label, category, poolId) =>
        set((s) => {
          const poolDef = poolId ? PHASE4_WBS_POOL.find((p) => p.id === poolId) : undefined;
          const isTrap = poolDef ? poolDef.recommendedCategory === 'TRAP' : false;
          if (s.wbsItems.some((w) => w.label.toLowerCase() === label.toLowerCase())) return s;
          return {
            wbsItems: [
              ...s.wbsItems,
              { id: `wbs_${Date.now()}_${Math.random()}`, label, category, isTrap },
            ],
          };
        }),

      removeWbsItem: (id) =>
        set((s) => ({ wbsItems: s.wbsItems.filter((w) => w.id !== id) })),

      setRaciCell: (deliverable, role, value) =>
        set((s) => ({
          raciMatrix: {
            ...s.raciMatrix,
            [deliverable]: { ...(s.raciMatrix[deliverable] ?? {}), [role]: value },
          },
        })),

      addTimelineTask: (task) =>
        set((s) => ({ timelineTasks: [...s.timelineTasks, task] })),

      removeTimelineTask: (id) =>
        set((s) => ({ timelineTasks: s.timelineTasks.filter((t) => t.id !== id) })),

      addRiskRow: (row) =>
        set((s) => ({ riskRegister: [...s.riskRegister, row] })),

      updateRiskRow: (id, patch) =>
        set((s) => ({
          riskRegister: s.riskRegister.map((r) => (r.id === id ? { ...r, ...patch } : r)),
        })),

      removeRiskRow: (id) =>
        set((s) => ({ riskRegister: s.riskRegister.filter((r) => r.id !== id) })),

      setAcceptanceCriterion: (areaId, text) =>
        set((s) => ({
          acceptanceCriteria: { ...s.acceptanceCriteria, [areaId]: text },
        })),

      updateExecutionPlan: (patch) =>
        set((s) => ({
          executionPlan: { ...s.executionPlan, ...patch },
        })),

      savePlanDraft: () =>
        set((s) => ({
          executionPlan: { ...s.executionPlan, approvalStatus: 'Draft' },
        })),

      submitExecutionPlan: () => {
        const s = get();
        const rubric = evaluateExecutionPlan(s.executionPlan, s);
        const nextStatus: ExecutionPlanData['approvalStatus'] = rubric.approved
          ? 'Approved'
          : 'Revision Requested';
        set((prev) => ({
          planSubmitted: true,
          planRubric: rubric,
          executionPlan: { ...prev.executionPlan, approvalStatus: nextStatus },
          scene: rubric.approved ? 9 : 8,
          unlockedScenes: Array.from(
            new Set([...prev.unlockedScenes, 8, ...(rubric.approved ? [9] : [])])
          ) as Phase4Scene[],
        }));
        return rubric;
      },

      addNote: (source, text) =>
        set((s) => {
          if (s.notes.some((n) => n.source === source && n.text === text)) return s;
          return {
            notes: [
              ...s.notes,
              { id: `p4n_${Date.now()}_${Math.random()}`, source, text, createdAt: new Date().toISOString() },
            ],
          };
        }),

      removeNote: (id) =>
        set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),

      submitMcq: (mcqId, option) =>
        set((s) => {
          const q = PHASE4_MCQS.find((m) => m.id === mcqId);
          if (!q) return s;
          const prev = s.mcqAnswers[mcqId];
          const isCorrect = q.correct === option;
          const nextAnswers: Record<string, Phase4Attempt> = {
            ...s.mcqAnswers,
            [mcqId]: {
              firstAttempt: prev?.firstAttempt ?? option,
              latestAttempt: option,
              isCorrectFirstTry: prev ? prev.isCorrectFirstTry : isCorrect,
              isCorrectLatest: isCorrect,
            },
          };
          const unlocked = new Set<Phase4Scene>(s.unlockedScenes);
          if (nextAnswers.p4_mcq1?.isCorrectLatest) unlocked.add(2);
          if (nextAnswers.p4_mcq2?.isCorrectLatest) unlocked.add(5);
          if (nextAnswers.p4_mcq3?.isCorrectLatest) unlocked.add(6);
          if (nextAnswers.p4_mcq4?.isCorrectLatest && s.decisionAnswers.p4_dec2?.isCorrectLatest) unlocked.add(8);
          return { mcqAnswers: nextAnswers, unlockedScenes: Array.from(unlocked) };
        }),

      submitDecision: (decId, option, justification) =>
        set((s) => {
          const d = PHASE4_DECISIONS.find((x) => x.id === decId);
          if (!d) return s;
          const prev = s.decisionAnswers[decId];
          const isCorrect = d.correct === option;
          const nextDec: Record<string, Phase4Attempt> = {
            ...s.decisionAnswers,
            [decId]: {
              firstAttempt: prev?.firstAttempt ?? option,
              latestAttempt: option,
              isCorrectFirstTry: prev ? prev.isCorrectFirstTry : isCorrect,
              isCorrectLatest: isCorrect,
              justification: justification ?? prev?.justification,
            },
          };
          const unlocked = new Set<Phase4Scene>(s.unlockedScenes);
          if (nextDec.p4_dec1?.isCorrectLatest) unlocked.add(4);
          if (s.mcqAnswers.p4_mcq4?.isCorrectLatest && nextDec.p4_dec2?.isCorrectLatest) unlocked.add(8);
          return { decisionAnswers: nextDec, unlockedScenes: Array.from(unlocked) };
        }),

      unlockScene: (scene) =>
        set((s) => ({
          scene,
          unlockedScenes: Array.from(new Set([...s.unlockedScenes, scene])) as Phase4Scene[],
        })),

      resetPhase4: () =>
        set((s) => ({
          ...INITIAL_PHASE4_DATA,
          phase4Locked: s.phase4Locked,
          phase4Active: s.phase4Active,
          phase5Locked: s.phase5Locked,
        })),
    }),
    {
      name: 'northstar-3d-phase4-v1',
      storage: simZustandStorage,
      version: 2,
      migrate: (persisted: unknown) => {
        const state = (persisted ?? {}) as Record<string, unknown>;
        return { ...state, phase4Locked: false, phase5Locked: false };
      },
    }
  )
);
