import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { simZustandStorage } from './simStorage';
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

export interface CharterRubricResult {
  total: number; // out of 40
  breakdown: {
    problemAndJustification: number; // 8
    objectives: number; // 6
    scope: number; // 6
    metrics: number; // 6
    stakeholders: number; // 4
    risksAndConstraints: number; // 5
    reqsMilestonesAuth: number; // 5
  };
  missingFeedback: string[];
  approved: boolean;
}

export function evaluateProjectCharter(c: ProjectCharterData): CharterRubricResult {
  const missingFeedback: string[] = [];

  const justLen = c.businessJustification.trim().length;
  const probLen = c.problemStatement.trim().length;
  let problemAndJustification = 0;
  if (justLen >= 25) problemAndJustification += 4;
  else if (justLen > 0) problemAndJustification += 2;
  if (probLen >= 25) problemAndJustification += 4;
  else if (probLen > 0) problemAndJustification += 2;
  if (problemAndJustification < 6) {
    missingFeedback.push('Business justification & problem statement need clear detail (at least 25 characters each).');
  }

  const objLen = c.objectives.trim().length;
  const objectives = objLen >= 25 ? 6 : objLen > 0 ? 3 : 0;
  if (objectives < 4) {
    missingFeedback.push('Project objectives should clearly state measurable efficiency and quality outcomes.');
  }

  const inLen = c.inScope.trim().length;
  const outLen = c.outOfScope.trim().length;
  let scope = 0;
  if (inLen >= 20) scope += 3;
  else if (inLen > 0) scope += 1;
  if (outLen >= 20) scope += 3;
  else if (outLen > 0) scope += 1;
  if (scope < 4) {
    missingFeedback.push('Both In-Scope and Out-of-Scope boundaries must be explicitly defined.');
  }

  const metLen = c.successMetrics.trim().length;
  const metrics = metLen >= 20 ? 6 : metLen > 0 ? 3 : 0;
  if (metrics < 4) {
    missingFeedback.push('Success metrics must list measurable indicators (e.g., processing time, cost, accuracy, compliance).');
  }

  const stkLen = c.keyStakeholders.trim().length;
  const stakeholders = stkLen >= 20 ? 4 : stkLen > 0 ? 2 : 0;
  if (stakeholders < 3) {
    missingFeedback.push('Identify the key client and Sahyadri Tech stakeholders.');
  }

  const riskLen = c.highLevelRisks.trim().length;
  const consLen = c.assumptionsConstraints.trim().length;
  let risksAndConstraints = 0;
  if (riskLen >= 20) risksAndConstraints += 3;
  else if (riskLen > 0) risksAndConstraints += 1;
  if (consLen >= 15) risksAndConstraints += 2;
  else if (consLen > 0) risksAndConstraints += 1;
  if (risksAndConstraints < 3) {
    missingFeedback.push('Acknowledge high-level risks and key assumptions/constraints.');
  }

  const reqLen = c.highLevelRequirements.trim().length;
  const milLen = c.timelineMilestones.trim().length;
  const authLen = c.sponsorAndPm.trim().length;
  let reqsMilestonesAuth = 0;
  if (reqLen >= 20) reqsMilestonesAuth += 2;
  else if (reqLen > 0) reqsMilestonesAuth += 1;
  if (milLen >= 15) reqsMilestonesAuth += 2;
  else if (milLen > 0) reqsMilestonesAuth += 1;
  if (authLen >= 10) reqsMilestonesAuth += 1;
  if (reqsMilestonesAuth < 3) {
    missingFeedback.push('Include high-level requirements, timeline/milestones, and sponsor/PM names.');
  }

  const total =
    problemAndJustification +
    objectives +
    scope +
    metrics +
    stakeholders +
    risksAndConstraints +
    reqsMilestonesAuth;

  const approved = total >= 28 && missingFeedback.length === 0;

  return {
    total,
    breakdown: {
      problemAndJustification,
      objectives,
      scope,
      metrics,
      stakeholders,
      risksAndConstraints,
      reqsMilestonesAuth,
    },
    missingFeedback,
    approved,
  };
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

  selectedProblemOption: Phase2McqOptionKey | null;
  customProblemDraft: string;
  selectedGoalIds: string[];
  scopeClassifications: Record<string, 'in_scope' | 'out_of_scope'>;
  selectedMetricIds: string[];

  charter: ProjectCharterData;
  charterSubmitted: boolean;
  charterRubric: CharterRubricResult | null;

  enterPhase2: () => void;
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
  setProblemOption: (opt: Phase2McqOptionKey) => void;
  setCustomProblemDraft: (text: string) => void;
  toggleGoal: (id: string) => void;
  classifyScopeItem: (id: string, bucket: 'in_scope' | 'out_of_scope') => void;
  toggleMetric: (id: string) => void;
  updateCharterField: (field: keyof ProjectCharterData, value: string) => void;
  saveCharterDraft: () => void;
  submitCharterForReview: () => CharterRubricResult;
  unlockScene: (scene: Phase2Scene) => void;
  resetPhase2: () => void;
}

export function computePhase2Totals(s: NorthstarPhase2State) {
  let mcqPoints = 0;
  for (const m of PHASE2_MCQS) {
    const a = s.mcqAnswers[m.id];
    if (a?.isCorrectLatest) {
      mcqPoints += a.isCorrectFirstTry ? m.points : Math.max(3, m.points - 1);
    }
  }

  // Stakeholder investigation: 20 pts max
  // 18 pts across the 6 stakeholders (3 pts each if >=1 question asked, prorated by coverage) + 2 pts for >=2 saved notes
  let interviewedStakeholders = 0;
  let totalQAsked = 0;
  for (const st of PHASE2_STAKEHOLDERS) {
    const askedForSt = st.questions.filter((q) => s.interviewedQuestions[`${st.id}_${q.id}`]).length;
    if (askedForSt > 0) interviewedStakeholders += 1;
    totalQAsked += askedForSt;
  }
  const stakeholderBase = Math.round((interviewedStakeholders / PHASE2_STAKEHOLDERS.length) * 12);
  const depthBonus = Math.min(6, Math.round((totalQAsked / 12) * 6));
  const noteBonus = Math.min(2, s.notes.length);
  const investigationPoints = Math.min(20, stakeholderBase + depthBonus + noteBonus);

  // 3 Managerial Decisions: 15 pts max
  let decisionPoints = 0;
  for (const d of PHASE2_DECISIONS) {
    const a = s.decisionAnswers[d.id];
    if (a?.isCorrectLatest) {
      decisionPoints += d.points;
    }
  }

  // Project Charter: 40 pts max
  const charterPoints = s.charterSubmitted && s.charterRubric ? s.charterRubric.total : 0;

  const total = Math.min(100, mcqPoints + investigationPoints + decisionPoints + charterPoints);
  const band =
    total >= 85
      ? 'Distinction · Ready for Phase 3'
      : total >= 70
      ? 'Proficient · Strong Project Initiation'
      : total >= 50
      ? 'Developing · Refine Charter & Scope'
      : 'Needs Further Discovery';

  return {
    mcqPoints,
    investigationPoints,
    decisionPoints,
    charterPoints,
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
  sponsorAndPm: 'Sponsor: Northstar Bank & Ravi Menon · PM: Maaz Patel (Sahyadri Tech)',
  approvalStatus: 'Draft',
};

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

  selectedProblemOption: null as Phase2McqOptionKey | null,
  customProblemDraft: '',
  selectedGoalIds: [] as string[],
  scopeClassifications: {} as Record<string, 'in_scope' | 'out_of_scope'>,
  selectedMetricIds: [] as string[],

  charter: EMPTY_CHARTER,
  charterSubmitted: false,
  charterRubric: null as CharterRubricResult | null,
};

export const useNorthstarPhase2Store = create<NorthstarPhase2State>()(
  persist(
    (set, get) => ({
      ...INITIAL_PHASE2_DATA,

      enterPhase2: () => set({ phase2Active: true }),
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
        set((s) => ({
          interviewedQuestions: {
            ...s.interviewedQuestions,
            [`${stakeholderId}_${qId}`]: true,
          },
        })),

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
          const unlocked = new Set<Phase2Scene>(s.unlockedScenes);
          if (nextAnswers.p2_mcq1?.isCorrectLatest) unlocked.add(2);
          if (nextAnswers.p2_mcq2?.isCorrectLatest && s.decisionAnswers.p2_dec1?.isCorrectLatest) {
            unlocked.add(3);
          }
          if (nextAnswers.p2_mcq4?.isCorrectLatest && s.decisionAnswers.p2_dec2?.isCorrectLatest) {
            unlocked.add(5);
          }
          if (nextAnswers.p2_mcq5?.isCorrectLatest && s.decisionAnswers.p2_dec3?.isCorrectLatest) {
            unlocked.add(6);
          }
          return {
            mcqAnswers: nextAnswers,
            unlockedScenes: Array.from(unlocked),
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
          const unlocked = new Set<Phase2Scene>(s.unlockedScenes);
          if (s.mcqAnswers.p2_mcq2?.isCorrectLatest && nextDec.p2_dec1?.isCorrectLatest) unlocked.add(3);
          if (s.mcqAnswers.p2_mcq4?.isCorrectLatest && nextDec.p2_dec2?.isCorrectLatest) unlocked.add(5);
          if (s.mcqAnswers.p2_mcq5?.isCorrectLatest && nextDec.p2_dec3?.isCorrectLatest) unlocked.add(6);
          return {
            decisionAnswers: nextDec,
            unlockedScenes: Array.from(unlocked),
          };
        }),

      setProblemOption: (opt) => set({ selectedProblemOption: opt }),
      setCustomProblemDraft: (text) =>
        set((s) => ({
          customProblemDraft: text,
          charter: s.charter.problemStatement ? s.charter : { ...s.charter, problemStatement: text },
        })),

      toggleGoal: (id) =>
        set((s) => ({
          selectedGoalIds: s.selectedGoalIds.includes(id)
            ? s.selectedGoalIds.filter((x) => x !== id)
            : [...s.selectedGoalIds, id],
        })),

      classifyScopeItem: (id, bucket) =>
        set((s) => ({
          scopeClassifications: { ...s.scopeClassifications, [id]: bucket },
        })),

      toggleMetric: (id) =>
        set((s) => ({
          selectedMetricIds: s.selectedMetricIds.includes(id)
            ? s.selectedMetricIds.filter((x) => x !== id)
            : [...s.selectedMetricIds, id],
        })),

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
        const rubric = evaluateProjectCharter(s.charter);
        const nextStatus: ProjectCharterData['approvalStatus'] = rubric.approved
          ? 'Approved'
          : 'Revision Requested';
        set((prev) => ({
          charterSubmitted: true,
          charterRubric: rubric,
          charter: { ...prev.charter, approvalStatus: nextStatus },
          scene: rubric.approved ? 7 : 6,
          unlockedScenes: Array.from(
            new Set([...prev.unlockedScenes, 6, ...(rubric.approved ? [7] : [])])
          ) as Phase2Scene[],
        }));
        return rubric;
      },

      unlockScene: (scene) =>
        set((s) => ({
          scene,
          unlockedScenes: Array.from(new Set([...s.unlockedScenes, scene])) as Phase2Scene[],
        })),

      resetPhase2: () => set((s) => ({ ...INITIAL_PHASE2_DATA, phase2Active: s.phase2Active })),
    }),
    { name: 'northstar-3d-phase2-v1', storage: simZustandStorage }
  )
);
