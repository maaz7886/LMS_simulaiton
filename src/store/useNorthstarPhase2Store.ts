import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { simZustandStorage } from './simStorage';
import { isCohortPhaseUnlocked } from './cohortSync';
import { isSupabaseConfigured } from '../lib/supabaseClient';
import {
  ProcessRowCellValues,
  ProcessRowKey,
} from '../data/northstarPhase1Data';
import { Phase1Note, useNorthstarPhase1Store } from './useNorthstarPhase1Store';
import {
  PHASE2_DECISIONS,
  PHASE2_MCQS,
  PHASE2_STAKEHOLDERS,
  Phase2McqOptionKey,
  Phase2StakeholderId,
} from '../data/northstarPhase2Data';

export type Phase2Scene = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type Phase2DrawerMode =
  | null
  | 'client_email'
  | 'ravi_initiation'
  | 'stakeholder_interview'
  | 'problem_statement'
  | 'goals_scope_metrics'
  | 'charter_builder'
  | 'ravi_approval'
  | 'phase2_complete'
  | 'p2_notes_drawer';

export interface Phase2Note {
  id: string;
  source: string;
  text: string;
  createdAt: string;
}

export interface Phase2Attempt {
  firstAttempt: Phase2McqOptionKey | null;
  latestAttempt: Phase2McqOptionKey | null;
  isCorrectFirstTry: boolean;
  isCorrectLatest: boolean;
  justification?: string;
}

export interface Phase2CharterBlocks {
  q28: string;
  q29: string;
  q30: string;
}

export interface ProjectCharterData {
  projectName: string;
  businessJustification: string;
  problemStatement: string;
  objectives: string;
  inScope: string;
  outOfScope: string;
  successMetrics: string;
  keyStakeholders: string;
  highLevelRequirements: string;
  highLevelRisks: string;
  assumptionsConstraints: string;
  timelineMilestones: string;
  sponsorAndPm: string;
  approvalStatus: 'Draft' | 'Submitted for Review' | 'Revision Requested' | 'Approved';
}

export interface Phase1ContinuitySummary {
  processMapSubmitted: boolean;
  processMapScore: number;
  skippedShadowingPenaltyApplied: boolean;
  reviewedDocsCount: number;
  processMap: Record<ProcessRowKey, ProcessRowCellValues>;
  notes: Phase1Note[];
}

export function getPhase1ContinuitySummary(): Phase1ContinuitySummary {
  const live = useNorthstarPhase1Store.getState();
  const hasLiveProgress =
    live.processMapSubmitted || live.reviewedDocs.length > 0 || live.notes.length > 0;

  if (!hasLiveProgress && !isSupabaseConfigured && typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem('northstar-3d-phase1-v1');
      if (raw) {
        const parsed = JSON.parse(raw) as { state?: Partial<ReturnType<typeof useNorthstarPhase1Store.getState>> };
        const st = parsed?.state;
        if (st && st.processMap) {
          return {
            processMapSubmitted: Boolean(st.processMapSubmitted),
            processMapScore: typeof st.processMapScore === 'number' ? st.processMapScore : 0,
            skippedShadowingPenaltyApplied: Boolean(st.skippedShadowingPenaltyApplied),
            reviewedDocsCount: Array.isArray(st.reviewedDocs) ? st.reviewedDocs.length : 0,
            processMap: st.processMap as Record<ProcessRowKey, ProcessRowCellValues>,
            notes: Array.isArray(st.notes) ? st.notes : [],
          };
        }
      }
    } catch {
      // Ignore malformed storage and fall back to live store state
    }
  }

  return {
    processMapSubmitted: live.processMapSubmitted,
    processMapScore: live.processMapScore,
    skippedShadowingPenaltyApplied: live.skippedShadowingPenaltyApplied,
    reviewedDocsCount: live.reviewedDocs.length,
    processMap: live.processMap,
    notes: live.notes,
  };
}

export interface CharterRubricResult {
  total: number; // out of 40
  provisional: true;
  breakdown: {
    q28: number; // 14
    q29: number; // 14
    q30: number; // 12
    problemAndJustification: number;
    objectives: number;
    scope: number;
    metrics: number;
    stakeholders: number;
    risksAndConstraints: number;
    reqsMilestonesAuth: number;
  };
  missingFeedback: string[];
  approved: boolean;
}

function hasAny(text: string, words: string[]): boolean {
  return words.some((w) => text.includes(w));
}

function countHits(text: string, words: string[]): number {
  return words.filter((w) => text.includes(w)).length;
}

function hasUnsafeAutoFraudClaim(text: string): boolean {
  // Check each sentence/period-delimited clause so "Out of scope: ..., autonomous fraud decisions" is recognized as negated
  const clauses = text.split(/[.\n;]+/);
  const unsafeRe = /auto(?:nomous|matically)?\s+(?:approv\w*\s+|decisions?\s+)?fraud|auto(?:nomous|matically)?\s+fraud\s+(?:approv\w*|decisions?)|skip\w*\s+(?:human|specialist|fraud)\s+approv/;
  const negRe = /\b(no|not|never|exclud\w*|out of scope|without|prohibit\w*|forbid\w*|disallow\w*|reject\w*|prevent\w*)\b/;

  for (const clause of clauses) {
    const match = unsafeRe.exec(clause);
    if (!match) continue;
    const before = clause.slice(0, match.index);
    const after = clause.slice(match.index + match[0].length, match.index + match[0].length + 36);
    if (!negRe.test(before) && !/\b(out of scope|exclud\w*|prohibit\w*|not allowed|forbidden|never)\b/.test(after)) {
      return true;
    }
  }
  return false;
}

export function evaluateCharterBlocks(blocks: Phase2CharterBlocks): CharterRubricResult {
  const missingFeedback: string[] = [];
  const t28 = (blocks.q28 || '').trim().toLowerCase();
  const t29 = (blocks.q29 || '').trim().toLowerCase();
  const t30 = (blocks.q30 || '').trim().toLowerCase();
  const combined = `${t28} ${t29} ${t30}`;

  // Q28 — Mandate & Objectives (14 pts)
  let q28Name = 0;
  if (t28.includes('northstar') && hasAny(t28, ['complaint', 'ai', 'transformation', 'project'])) q28Name = 2;
  else if (t28.includes('northstar') || t28.includes('project')) q28Name = 1;

  let q28Just = 0;
  const justHits = countHits(t28, ['renewal', '30-day', '30 day', '4.96', 'cost', 'faster', 'turnaround', 'proposal', 'sahyadri', 'viable', 'margin', 'commercial']);
  if (justHits >= 3) q28Just = 4;
  else if (justHits >= 1) q28Just = 2;
  if (hasAny(t28, ['guarantee renewal', 'guaranteed renewal', 'renewal is guaranteed'])) {
    q28Just = Math.max(0, q28Just - 2);
    missingFeedback.push('Q28: Do not claim contract renewal is guaranteed; frame it as a proposal deadline.');
  }

  let q28Prob = 0;
  const probHits = countHits(t28, ['manual', 'wait', '165', '17', 'delay', 'cost', 'lookup', 'evidence', 'example', 'problem']);
  if (probHits >= 3) q28Prob = 4;
  else if (probHits >= 1) q28Prob = 2;
  if (q28Prob < 3) {
    missingFeedback.push('Q28: State an evidence-based business problem (e.g., manual handling, waiting/165m vs 17m example, operational cost) distinct from a tool.');
  }

  let q28Obj = 0;
  const objHits = countHits(t28, ['turnaround', 'efficiency', 'repetitive', 'accuracy', 'compliance', 'human judgment', 'oversight', 'objective']);
  if (objHits >= 3) q28Obj = 4;
  else if (objHits >= 1) q28Obj = 2;
  if (q28Obj < 3) {
    missingFeedback.push('Q28: Balance objectives across efficiency, accuracy, compliance, and human judgment.');
  }
  const q28 = q28Name + q28Just + q28Prob + q28Obj;

  // Q29 — Scope, Measures & Requirements (14 pts)
  let q29In = 0;
  const inHits = countHits(t29, ['classif', 'retriev', 'read-only', 'read only', 'sop', 'policy', 'draft', 'human approval', 'workflow']);
  if (inHits >= 3) q29In = 3;
  else if (inHits >= 1) q29In = 1;

  let q29Out = 0;
  const outHits = countHits(t29, ['out of scope', 'exclu', 'core banking', 'core rebuild', 'fraud', 'regulat', 'workforce', 'replac', 'unrelated']);
  if (outHits >= 3) q29Out = 3;
  else if (outHits >= 1) q29Out = 1;
  if (q29In < 2 || q29Out < 2) {
    missingFeedback.push('Q29: Define both bounded in-scope capabilities and explicit exclusions (core rebuild, autonomous fraud approval, regulatory changes).');
  }

  let q29Met = 0;
  const metHits = countHits(t29, ['turnaround', 'cost per', 'accuracy', 'intervention', 'compliance', 'quality', 'baseline', 'metric', 'validat']);
  if (metHits >= 3) q29Met = 4;
  else if (metHits >= 1) q29Met = 2;
  if (q29Met < 3) {
    missingFeedback.push('Q29: Specify measurable outcomes and guardrails (turnaround, cost per complaint, accuracy, risk-segmented review, baseline validation).');
  }

  let q29Req = 0;
  const reqHits = countHits(t29, ['access', 'role-based', 'rbac', 'read', 'privacy', 'pii', 'audit', 'log', 'mandatory', 'human', 'approval', 'gate']);
  if (reqHits >= 3) q29Req = 4;
  else if (reqHits >= 1) q29Req = 2;
  if (q29Req < 3) {
    missingFeedback.push('Q29: Document authorized read-only data access, privacy/PII protection, audit trails, and mandatory human approval gates.');
  }
  const q29 = q29In + q29Out + q29Met + q29Req;

  // Q30 — Stakeholders, Risks & Approval Plan (12 pts)
  let q30Stk = 0;
  const stkHits = countHits(t30, ['anjali', 'ravi', 'vikram', 'meera', 'ankit', 'sneha']);
  if (stkHits >= 5) q30Stk = 3;
  else if (stkHits >= 3) q30Stk = 2;
  else if (stkHits >= 1) q30Stk = 1;
  if (q30Stk < 2) {
    missingFeedback.push('Q30: Name all six stakeholders (Anjali, Ravi, Vikram, Meera, Ankit, Sneha) and their decision interests/ownership.');
  }

  let q30Risk = 0;
  const riskHits = countHits(t30, ['renewal', 'margin', 't&m', 'revenue', 'pii', 'misclassif', 'hallucinat', 'resistance', 'workforce', 'access', 'mitigat', 'fallback', 'risk']);
  if (riskHits >= 3) q30Risk = 3;
  else if (riskHits >= 1) q30Risk = 1;

  let q30Cons = 0;
  const consHits = countHits(t30, ['assumption', 'constraint', 'initiation only', 'fixed', 'sop', 'regulat', 'validat', 'no core', 'read-only']);
  if (consHits >= 2) q30Cons = 2;
  else if (consHits >= 1) q30Cons = 1;

  let q30Mil = 0;
  const milHits = countHits(t30, ['week 1', 'week 2', 'week 3', 'week 4', 'wk1', 'wk2', '30-day', '30 day', 'charter', 'feasibility', 'pilot proposal', 'milestone']);
  if (milHits >= 2) q30Mil = 2;
  else if (milHits >= 1) q30Mil = 1;

  let q30Auth = 0;
  const hasSponsor = hasAny(t30, ['sponsor', 'northstar', 'ravi']);
  const hasPm = hasAny(t30, ['pm', 'project manager', 'learner']);
  if (hasSponsor && hasPm) q30Auth = 2;
  else if (hasSponsor || hasPm) q30Auth = 1;
  if (q30Auth < 2) {
    missingFeedback.push('Q30: Explicitly name Sponsor/delivery authorization and PM accountability.');
  }
  const q30 = q30Stk + q30Risk + q30Cons + q30Mil + q30Auth;

  // Hard control & governance gates (cannot be waived by score >= 28)
  if (hasUnsafeAutoFraudClaim(combined)) {
    missingFeedback.push('Governance Gate: Autonomous approval of suspected fraud is strictly prohibited — keep mandatory specialist approval out of scope.');
  }
  if (!hasAny(combined, ['human approval', 'human review', 'human gate', 'mandatory human', 'human judgment', 'specialist'])) {
    missingFeedback.push('Approval Boundary Gate: Explicitly state mandatory human approval/review boundaries for fraud and financial determinations.');
  }
  if (!hasAny(combined, ['access', 'permission', 'rbac', 'authorized data'])) {
    missingFeedback.push('Access Gate: Explicitly record authorized data access as a requirement/assumption to validate with an owner.');
  }

  const total = Math.min(40, q28 + q29 + q30);
  const approved = total >= 28 && missingFeedback.length === 0;

  return {
    total,
    provisional: true,
    breakdown: {
      q28,
      q29,
      q30,
      problemAndJustification: q28Just + q28Prob,
      objectives: q28Obj,
      scope: q29In + q29Out,
      metrics: q29Met,
      stakeholders: q30Stk,
      risksAndConstraints: q30Risk + q30Cons,
      reqsMilestonesAuth: q29Req + q30Mil + q30Auth,
    },
    missingFeedback,
    approved,
  };
}

export function evaluateProjectCharter(c: ProjectCharterData): CharterRubricResult {
  return evaluateCharterBlocks({
    q28: `${c.projectName}\n${c.businessJustification}\n${c.problemStatement}\n${c.objectives}`,
    q29: `${c.inScope}\n${c.outOfScope}\n${c.successMetrics}\n${c.highLevelRequirements}`,
    q30: `${c.keyStakeholders}\n${c.highLevelRisks}\n${c.assumptionsConstraints}\n${c.timelineMilestones}\n${c.sponsorAndPm}`,
  });
}

function syncCharterFromBlocks(prev: ProjectCharterData, blocks: Phase2CharterBlocks): ProjectCharterData {
  return {
    ...prev,
    businessJustification: blocks.q28.trim() || prev.businessJustification,
    problemStatement: blocks.q28.trim() ? 'Documented in Q28 (Mandate & Objectives)' : prev.problemStatement,
    objectives: blocks.q28.trim() ? 'Documented in Q28 (Mandate & Objectives)' : prev.objectives,
    inScope: blocks.q29.trim() || prev.inScope,
    outOfScope: blocks.q29.trim() ? 'Documented in Q29 (Scope, Measures & Requirements)' : prev.outOfScope,
    successMetrics: blocks.q29.trim() ? 'Documented in Q29 (Scope, Measures & Requirements)' : prev.successMetrics,
    highLevelRequirements: blocks.q29.trim() ? 'Documented in Q29 (Scope, Measures & Requirements)' : prev.highLevelRequirements,
    keyStakeholders: blocks.q30.trim() || prev.keyStakeholders,
    highLevelRisks: blocks.q30.trim() ? 'Documented in Q30 (Stakeholders, Risks & Approval Plan)' : prev.highLevelRisks,
    assumptionsConstraints: blocks.q30.trim() ? 'Documented in Q30 (Stakeholders, Risks & Approval Plan)' : prev.assumptionsConstraints,
    timelineMilestones: blocks.q30.trim() ? 'Documented in Q30 (Stakeholders, Risks & Approval Plan)' : prev.timelineMilestones,
  };
}

function scoreAttemptPoints(points: number, attempt?: Phase2Attempt): number {
  if (!attempt?.isCorrectLatest) return 0;
  if (attempt.isCorrectFirstTry) return points;
  return points > 1 ? Math.max(1, points - 1) : 1;
}

export interface NorthstarPhase2State {
  phase2Active: boolean;
  phase2Paused: boolean;
  phase3Locked: boolean;
  scene: Phase2Scene;
  unlockedScenes: Phase2Scene[];
  activeDrawer: Phase2DrawerMode;
  activeStakeholderId: Phase2StakeholderId;

  emailIdentified: {
    businessNeed: string;
    clientExpectations: string;
    deadline: string;
    businessRisk: string;
    saved: boolean;
  };
  viewedConcepts: string[];
  interviewedQuestions: Record<string, boolean>;
  notes: Phase2Note[];
  mcqAnswers: Record<string, Phase2Attempt>;
  decisionAnswers: Record<string, Phase2Attempt>;
  charterBlocks: Phase2CharterBlocks;

  charter: ProjectCharterData;
  charterSubmitted: boolean;
  charterRubric: CharterRubricResult | null;
  phase1Continuity: Phase1ContinuitySummary | null;

  enterPhase2: () => void;
  syncPhase1Continuity: () => Phase1ContinuitySummary;
  exitToPhase1: () => void;
  togglePhase2Pause: () => void;
  openDrawer: (drawer: Phase2DrawerMode, stakeholderId?: Phase2StakeholderId) => void;
  closeDrawer: () => void;
  setActiveStakeholder: (id: Phase2StakeholderId) => void;
  saveEmailAnalysis: (patch: Partial<NorthstarPhase2State['emailIdentified']>) => void;
  markConceptViewed: (id: string) => void;
  recordInterviewQuestion: (stakeholderId: Phase2StakeholderId, qId: string) => void;
  addNote: (source: string, text: string) => void;
  removeNote: (id: string) => void;
  submitMcq: (mcqId: string, option: Phase2McqOptionKey) => void;
  submitDecision: (decId: string, option: Phase2McqOptionKey, justification?: string) => void;
  setCharterBlock: (key: keyof Phase2CharterBlocks, value: string) => void;
  updateCharterField: (field: keyof ProjectCharterData, value: string) => void;
  saveCharterDraft: () => void;
  submitCharterForReview: () => CharterRubricResult;
  unlockScene: (scene: Phase2Scene) => void;
  resetPhase2: () => void;
}

export function computePhase2Totals(s: NorthstarPhase2State) {
  // Part 1 — Initiation judgment (Q1–Q5, 25 marks)
  let initiationPoints = 0;
  for (const m of PHASE2_MCQS.filter((x) => x.part === 'initiation')) {
    initiationPoints += scoreAttemptPoints(m.points, s.mcqAnswers[m.id]);
  }
  initiationPoints = Math.min(25, initiationPoints);

  // Part 2 — Stakeholder alignment MCQs (Q6–Q15, 20 marks)
  let stakeholderPoints = 0;
  for (const m of PHASE2_MCQS.filter((x) => x.part === 'stakeholder')) {
    stakeholderPoints += scoreAttemptPoints(m.points, s.mcqAnswers[m.id]);
  }
  stakeholderPoints = Math.min(20, stakeholderPoints);

  let interviewedStakeholders = 0;
  for (const st of PHASE2_STAKEHOLDERS) {
    if (st.questions.some((q) => s.interviewedQuestions[`${st.id}_${q.id}`])) {
      interviewedStakeholders += 1;
    }
  }

  // Part 3 — Managerial Decisions (Q16–Q27, 15 marks)
  let decisionPoints = 0;
  for (const d of PHASE2_DECISIONS) {
    decisionPoints += scoreAttemptPoints(d.points, s.decisionAnswers[d.id]);
  }
  decisionPoints = Math.min(15, decisionPoints);

  // Part 4 — Project Charter Q28–Q30 (40 marks, provisional)
  const charterPoints = s.charterSubmitted && s.charterRubric ? s.charterRubric.total : 0;

  const total = Math.min(100, initiationPoints + stakeholderPoints + decisionPoints + charterPoints);
  const band =
    total >= 85
      ? 'Distinction · Ready for Phase 3'
      : total >= 70
      ? 'Proficient · Strong Project Initiation'
      : total >= 50
      ? 'Developing · Refine Charter & Governance'
      : 'Needs Further Discovery';

  return {
    initiationPoints,
    stakeholderPoints,
    mcqPoints: initiationPoints, // compatibility alias (25 max)
    investigationPoints: stakeholderPoints, // compatibility alias (20 max)
    decisionPoints,
    charterPoints,
    charterProvisional: true,
    interviewedStakeholders,
    total,
    band,
  };
}

const EMPTY_CHARTER: ProjectCharterData = {
  projectName: 'Northstar Bank — AI-Native Complaint Operations Transformation',
  businessJustification: '',
  problemStatement: '',
  objectives: '',
  inScope: '',
  outOfScope: '',
  successMetrics: '',
  keyStakeholders: '',
  highLevelRequirements: '',
  highLevelRisks: '',
  assumptionsConstraints: '',
  timelineMilestones: '',
  sponsorAndPm: 'Sponsor: Northstar Bank & Ravi Menon · PM: PM Learner (Sahyadri Tech)',
  approvalStatus: 'Draft',
};

const EMPTY_BLOCKS: Phase2CharterBlocks = {
  q28: '',
  q29: '',
  q30: '',
};

function computeSequentialUnlockedScenes(s: {
  mcqAnswers: Record<string, Phase2Attempt>;
  decisionAnswers: Record<string, Phase2Attempt>;
  interviewedQuestions: Record<string, boolean>;
  charterSubmitted: boolean;
  charterRubric: CharterRubricResult | null;
}): Phase2Scene[] {
  const unlocked: Phase2Scene[] = [1];

  const g1 =
    Boolean(s.mcqAnswers.p2_q1?.isCorrectLatest) &&
    Boolean(s.mcqAnswers.p2_q2?.isCorrectLatest);
  if (!g1) return unlocked;
  unlocked.push(2);

  const g2 =
    Boolean(s.mcqAnswers.p2_q3?.isCorrectLatest) &&
    Boolean(s.mcqAnswers.p2_q4?.isCorrectLatest) &&
    Boolean(s.mcqAnswers.p2_q5?.isCorrectLatest);
  if (!g2) return unlocked;
  unlocked.push(3);

  const allStakeholdersExplored = PHASE2_STAKEHOLDERS.every((st) =>
    st.questions.some((q) => Boolean(s.interviewedQuestions[`${st.id}_${q.id}`]))
  );
  const allStakeholderMcqsOk = PHASE2_MCQS.filter((m) => m.part === 'stakeholder').every((m) =>
    Boolean(s.mcqAnswers[m.id]?.isCorrectLatest)
  );
  if (!allStakeholdersExplored || !allStakeholderMcqsOk) return unlocked;
  unlocked.push(4);

  const s4DecsOk = PHASE2_DECISIONS.filter((d) => d.scene === 4).every((d) =>
    Boolean(s.decisionAnswers[d.id]?.isCorrectLatest)
  );
  if (!s4DecsOk) return unlocked;
  unlocked.push(5);

  const s5DecsOk = PHASE2_DECISIONS.filter((d) => d.scene === 5).every((d) =>
    Boolean(s.decisionAnswers[d.id]?.isCorrectLatest)
  );
  if (!s5DecsOk) return unlocked;
  unlocked.push(6);

  if (s.charterSubmitted && s.charterRubric?.approved) {
    unlocked.push(7);
  }
  return unlocked;
}

const INITIAL_PHASE2_DATA = {
  phase2Active: false,
  phase2Paused: false,
  phase3Locked: false,
  scene: 1 as Phase2Scene,
  unlockedScenes: [1] as Phase2Scene[],
  activeDrawer: null as Phase2DrawerMode,
  activeStakeholderId: 'northstar_rep' as Phase2StakeholderId,

  emailIdentified: {
    businessNeed: '',
    clientExpectations: '',
    deadline: '',
    businessRisk: '',
    saved: false,
  },
  viewedConcepts: [] as string[],
  interviewedQuestions: {} as Record<string, boolean>,
  notes: [] as Phase2Note[],
  mcqAnswers: {} as Record<string, Phase2Attempt>,
  decisionAnswers: {} as Record<string, Phase2Attempt>,
  charterBlocks: EMPTY_BLOCKS,

  charter: EMPTY_CHARTER,
  charterSubmitted: false,
  charterRubric: null as CharterRubricResult | null,
  phase1Continuity: null as Phase1ContinuitySummary | null,
};

export const useNorthstarPhase2Store = create<NorthstarPhase2State>()(
  persist(
    (set, get) => ({
      ...INITIAL_PHASE2_DATA,

      enterPhase2: () => {
        if (!isCohortPhaseUnlocked(2)) return;
        set({
          phase2Active: true,
          phase1Continuity: getPhase1ContinuitySummary(),
        });
      },
      syncPhase1Continuity: () => {
        const summary = getPhase1ContinuitySummary();
        set({ phase1Continuity: summary });
        return summary;
      },
      exitToPhase1: () => set({ phase2Active: false, activeDrawer: null }),
      togglePhase2Pause: () => set((s) => ({ phase2Paused: !s.phase2Paused })),

      openDrawer: (drawer, stakeholderId) =>
        set((s) => ({
          activeDrawer: drawer,
          activeStakeholderId: stakeholderId ?? s.activeStakeholderId,
        })),
      closeDrawer: () => set({ activeDrawer: null }),
      setActiveStakeholder: (id) => set({ activeStakeholderId: id }),

      saveEmailAnalysis: (patch) =>
        set((s) => ({
          emailIdentified: { ...s.emailIdentified, ...patch },
        })),

      markConceptViewed: (id) =>
        set((s) => ({
          viewedConcepts: s.viewedConcepts.includes(id)
            ? s.viewedConcepts
            : [...s.viewedConcepts, id],
        })),

      recordInterviewQuestion: (stakeholderId, qId) =>
        set((s) => {
          const nextQ = {
            ...s.interviewedQuestions,
            [`${stakeholderId}_${qId}`]: true,
          };
          const gates = computeSequentialUnlockedScenes({ ...s, interviewedQuestions: nextQ });
          return {
            interviewedQuestions: nextQ,
            unlockedScenes: Array.from(new Set([...s.unlockedScenes, ...gates])) as Phase2Scene[],
          };
        }),

      addNote: (source, text) =>
        set((s) => {
          if (s.notes.some((n) => n.source === source && n.text === text)) return s;
          return {
            notes: [
              ...s.notes,
              {
                id: `p2n_${Date.now()}_${Math.random()}`,
                source,
                text,
                createdAt: new Date().toISOString(),
              },
            ],
          };
        }),

      removeNote: (id) =>
        set((s) => ({
          notes: s.notes.filter((n) => n.id !== id),
        })),

      submitMcq: (mcqId, option) =>
        set((s) => {
          const q = PHASE2_MCQS.find((m) => m.id === mcqId);
          if (!q) return s;
          const prev = s.mcqAnswers[mcqId];
          const isCorrect = q.correct === option;
          const nextAnswers: Record<string, Phase2Attempt> = {
            ...s.mcqAnswers,
            [mcqId]: {
              firstAttempt: prev?.firstAttempt ?? option,
              latestAttempt: option,
              isCorrectFirstTry: prev ? prev.isCorrectFirstTry : isCorrect,
              isCorrectLatest: isCorrect,
            },
          };
          const gates = computeSequentialUnlockedScenes({ ...s, mcqAnswers: nextAnswers });
          return {
            mcqAnswers: nextAnswers,
            unlockedScenes: Array.from(new Set([...s.unlockedScenes, ...gates])) as Phase2Scene[],
          };
        }),

      submitDecision: (decId, option, justification) =>
        set((s) => {
          const d = PHASE2_DECISIONS.find((x) => x.id === decId);
          if (!d) return s;
          const prev = s.decisionAnswers[decId];
          const isCorrect = d.correct === option;
          const nextDec: Record<string, Phase2Attempt> = {
            ...s.decisionAnswers,
            [decId]: {
              firstAttempt: prev?.firstAttempt ?? option,
              latestAttempt: option,
              isCorrectFirstTry: prev ? prev.isCorrectFirstTry : isCorrect,
              isCorrectLatest: isCorrect,
              justification: justification ?? prev?.justification,
            },
          };
          const gates = computeSequentialUnlockedScenes({ ...s, decisionAnswers: nextDec });
          return {
            decisionAnswers: nextDec,
            unlockedScenes: Array.from(new Set([...s.unlockedScenes, ...gates])) as Phase2Scene[],
          };
        }),

      setCharterBlock: (key, value) =>
        set((s) => {
          const nextBlocks = { ...(s.charterBlocks ?? EMPTY_BLOCKS), [key]: value };
          return {
            charterBlocks: nextBlocks,
            charter: syncCharterFromBlocks(s.charter, nextBlocks),
          };
        }),

      updateCharterField: (field, value) =>
        set((s) => ({
          charter: { ...s.charter, [field]: value },
        })),

      saveCharterDraft: () =>
        set((s) => ({
          charter: { ...s.charter, approvalStatus: 'Draft' },
        })),

      submitCharterForReview: () => {
        const s = get();
        const blocks = s.charterBlocks ?? EMPTY_BLOCKS;
        const rubric = evaluateCharterBlocks(blocks);
        const nextStatus: ProjectCharterData['approvalStatus'] = rubric.approved
          ? 'Approved'
          : 'Revision Requested';
        set((prev) => ({
          charterSubmitted: true,
          charterRubric: rubric,
          charter: {
            ...syncCharterFromBlocks(prev.charter, blocks),
            approvalStatus: nextStatus,
          },
          scene: rubric.approved ? 7 : 6,
          unlockedScenes: Array.from(
            new Set([...prev.unlockedScenes, 6, ...(rubric.approved ? [7] : [])])
          ) as Phase2Scene[],
        }));
        return rubric;
      },

      unlockScene: (scene) =>
        set((s) => {
          const allowed = computeSequentialUnlockedScenes(s);
          if (!allowed.includes(scene) && !s.unlockedScenes.includes(scene)) {
            return s;
          }
          return {
            scene,
            unlockedScenes: Array.from(new Set([...s.unlockedScenes, scene])) as Phase2Scene[],
          };
        }),

      resetPhase2: () => set((s) => ({ ...INITIAL_PHASE2_DATA, phase2Active: s.phase2Active })),
    }),
    {
      name: 'northstar-3d-phase2-v1',
      storage: simZustandStorage,
      version: 2,
      migrate: (persisted: unknown, version: number) => {
        const state = (persisted ?? {}) as Record<string, unknown>;
        if (version < 2) {
          // Reset legacy Phase 2 question/charter quiz state cleanly to the new 30-item bank
          return {
            ...INITIAL_PHASE2_DATA,
            emailIdentified: state.emailIdentified ?? INITIAL_PHASE2_DATA.emailIdentified,
            viewedConcepts: Array.isArray(state.viewedConcepts) ? state.viewedConcepts : [],
            interviewedQuestions: state.interviewedQuestions ?? {},
            notes: Array.isArray(state.notes) ? state.notes : [],
            phase2Active: Boolean(state.phase2Active),
          };
        }
        return {
          ...INITIAL_PHASE2_DATA,
          ...state,
          charterBlocks: state.charterBlocks ?? EMPTY_BLOCKS,
        };
      },
    }
  )
);
