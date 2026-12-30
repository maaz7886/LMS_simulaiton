import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { simZustandStorage } from './simStorage';
import { isCohortPhaseUnlocked } from './cohortSync';
import { useNorthstarPhase1Store, computePhase1Totals } from './useNorthstarPhase1Store';
import { useNorthstarPhase2Store, computePhase2Totals } from './useNorthstarPhase2Store';
import { useNorthstarPhase3Store, computePhase3Totals } from './useNorthstarPhase3Store';
import { useNorthstarPhase4Store, computePhase4Totals } from './useNorthstarPhase4Store';
import { useNorthstarPhase5Store, computePhase5Totals } from './useNorthstarPhase5Store';
import { useNorthstarPhase6Store, computePhase6Totals } from './useNorthstarPhase6Store';
import { useNorthstarPhase7Store, computePhase7Totals } from './useNorthstarPhase7Store';
import {
  PHASE8_ACCEPTANCE_ITEMS,
  PHASE8_BENEFITS_OBJECTIVES,
  PHASE8_DEFENSE_QUESTIONS,
  PHASE8_EXEC_SLIDES,
  PHASE8_HANDOVER_ITEMS,
  PHASE8_MCQS,
  Phase8McqOptionKey,
} from '../data/northstarPhase8Data';

export interface Phase8Attempt {
  selected: Phase8McqOptionKey;
  isCorrectFirstTry: boolean;
  isCorrectLatest: boolean;
  attempts: number;
}

export type Phase8Scene = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export type Phase8DrawerMode =
  | null
  | 'final_review'
  | 'benefits_realization'
  | 'project_acceptance'
  | 'op_handover'
  | 'retrospective'
  | 'commercial_review'
  | 'exec_presentation'
  | 'competency_dashboard'
  | 'final_completion'
  | 'p8_notes_drawer';

export type BenefitStatus = '' | 'Achieved' | 'Partially achieved' | 'Not achieved' | 'Deferred for future evaluation';
export type AcceptanceStatus = '' | 'Accepted' | 'Conditional Acceptance' | 'Rejected';
export type ProjectCompletionOutcome =
  | 'Pending Closure'
  | 'Project successfully completed'
  | 'Completed with documented conditions'
  | 'Revisions required';

export interface Phase8Note {
  id: string;
  source: string;
  text: string;
  createdAt: string;
}

export interface NorthstarPhase8State {
  phase8Locked: boolean;
  phase8Active: boolean;
  phase8Paused: boolean;
  practiceMode: boolean;
  scene: Phase8Scene;
  unlockedScenes: Phase8Scene[];
  activeDrawer: Phase8DrawerMode;

  // Scene 02: Benefits realization
  benefitRatings: Record<string, { status: BenefitStatus; explanation: string }>;

  // Scene 03: Final Project Acceptance
  acceptanceMatrix: Record<string, { status: AcceptanceStatus; owner: string; dueDate: string; note: string }>;

  // Scene 04: Operational Handover
  handoverOwners: Record<string, { owner: string; detail: string }>;

  // Scene 05: Retrospective
  retrospective: {
    wentWell: string;
    wentWrong: string;
    couldImprove: string;
    inaccurateAssumptions: string;
    materializedRisks: string;
    doDifferently: string;
    reuseNextTime: string;
  };

  // Scene 06: Commercial & Contract Review
  recommendedCommercialModel: string;
  commercialJustification: string;

  // Scene 07: Executive Presentation & Defense
  execSlides: Record<string, string>;
  defenseAnswers: Record<string, string>;

  // Scene 09: Closure & Instructor Verification
  closureSubmitted: boolean;
  completionOutcome: ProjectCompletionOutcome;
  instructorReviewed: boolean;
  instructorFeedback: string;

  notes: Phase8Note[];
  mcqAnswers: Record<string, Phase8Attempt>;

  // Actions
  unlockPhase8: () => void;
  lockPhase8: () => void;
  enterPhase8: (allowPracticeOverride?: boolean) => { entered: boolean; practiceMode: boolean; reason?: string };
  exitToPhase7: () => void;
  togglePhase8Pause: () => void;
  openDrawer: (drawer: Phase8DrawerMode) => void;
  closeDrawer: () => void;
  unlockScene: (scene: Phase8Scene) => void;

  setBenefitRating: (id: string, status: BenefitStatus, explanation?: string) => void;
  setAcceptanceItem: (id: string, patch: Partial<{ status: AcceptanceStatus; owner: string; dueDate: string; note: string }>) => void;
  setHandoverItem: (id: string, owner: string, detail: string) => void;
  updateRetrospective: (patch: Partial<NorthstarPhase8State['retrospective']>) => void;
  setCommercialRecommendation: (modelId: string, justification: string) => void;
  setExecSlide: (slide: string, content: string) => void;
  setDefenseAnswer: (id: string, text: string) => void;

  submitProjectClosure: () => ProjectCompletionOutcome;
  approveInstructorClosure: (outcome: ProjectCompletionOutcome, feedback: string) => void;

  addNote: (source: string, text: string) => void;
  removeNote: (id: string) => void;
  submitMcq: (mcqId: string, option: Phase8McqOptionKey) => void;
  resetPhase8: () => void;
}

function scorePhase8Attempt(points: number, attempt?: Phase8Attempt): number {
  if (!attempt?.isCorrectLatest) return 0;
  if (attempt.isCorrectFirstTry) return points;
  return points > 1 ? Math.max(1, points - 1) : 1;
}

export function computePhase8SequentialUnlockedScenes(s: {
  mcqAnswers: Record<string, Phase8Attempt>;
}): Phase8Scene[] {
  const unlocked: Phase8Scene[] = [1, 2];
  const mcqsDoneFor = (scene: number) =>
    PHASE8_MCQS.filter((m) => m.scene === scene).every((m) => Boolean(s.mcqAnswers[m.id]?.isCorrectLatest));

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

export function computePhase8Totals(s: NorthstarPhase8State) {
  let benefitsAccMcqPoints = 0;
  let handoverMcqPoints = 0;
  let retroMcqPoints = 0;
  let commercialMcqPoints = 0;
  let execDefenseMcqPoints = 0;
  let docVerifyMcqPoints = 0;
  for (const m of PHASE8_MCQS) {
    const pts = scorePhase8Attempt(m.points, s.mcqAnswers?.[m.id]);
    if (m.part === 'benefits_acceptance') benefitsAccMcqPoints += pts;
    else if (m.part === 'handover_sla') handoverMcqPoints += pts;
    else if (m.part === 'retrospective') retroMcqPoints += pts;
    else if (m.part === 'commercial') commercialMcqPoints += pts;
    else if (m.part === 'exec_defense') execDefenseMcqPoints += pts;
    else if (m.part === 'documentation_verification') docVerifyMcqPoints += pts;
  }
  benefitsAccMcqPoints = Math.min(8, benefitsAccMcqPoints);
  handoverMcqPoints = Math.min(8, handoverMcqPoints);
  retroMcqPoints = Math.min(8, retroMcqPoints);
  commercialMcqPoints = Math.min(8, commercialMcqPoints);
  execDefenseMcqPoints = Math.min(8, execDefenseMcqPoints);
  docVerifyMcqPoints = Math.min(4, docVerifyMcqPoints);

  // Q25 — Benefits realization (6) + Acceptance matrix (6) + 12-area Handover (12) = 24 marks
  const benRated = PHASE8_BENEFITS_OBJECTIVES.filter((b) => Boolean(s.benefitRatings[b.id]?.status)).length;
  const benExplained = PHASE8_BENEFITS_OBJECTIVES.filter((b) => {
    const r = s.benefitRatings[b.id];
    if (!r?.status) return false;
    if (r.status === 'Achieved') return true;
    return r.explanation.trim().length >= 8;
  }).length;
  const q25Benefits = Math.min(
    6,
    Math.round(((benRated + benExplained) / (PHASE8_BENEFITS_OBJECTIVES.length * 2)) * 6)
  );
  const accCount = PHASE8_ACCEPTANCE_ITEMS.filter(
    (a) =>
      s.acceptanceMatrix[a.id]?.status === 'Accepted' ||
      (s.acceptanceMatrix[a.id]?.status === 'Conditional Acceptance' &&
        s.acceptanceMatrix[a.id]?.owner.trim().length >= 3 &&
        s.acceptanceMatrix[a.id]?.dueDate.trim().length >= 4)
  ).length;
  const q25Acceptance = Math.min(6, Math.round((accCount / PHASE8_ACCEPTANCE_ITEMS.length) * 6));
  const hoFilled = PHASE8_HANDOVER_ITEMS.filter(
    (h) =>
      (s.handoverOwners[h.id]?.owner.trim().length ?? 0) >= 3 &&
      (s.handoverOwners[h.id]?.detail.trim().length ?? 0) >= 6
  ).length;
  const q25Handover = Math.min(12, Math.round((hoFilled / PHASE8_HANDOVER_ITEMS.length) * 12));
  const q25Points = Math.min(24, q25Benefits + q25Acceptance + q25Handover);

  // Q26 — Retrospective (7) + Commercial recommendation (7) = 14 marks
  const retroFilled = Object.values(s.retrospective).filter((v) => v.trim().length >= 10).length;
  const q26Retro = Math.min(7, Math.round((retroFilled / 7) * 7));
  const q26Comm = Math.min(
    7,
    (s.recommendedCommercialModel ? 3 : 0) + (s.commercialJustification.trim().length >= 15 ? 4 : 0)
  );
  const q26Points = Math.min(14, q26Retro + q26Comm);

  // Q27 — Executive presentation (6) + Defense (6) + Portfolio submitted (6) = 18 marks
  const slidesFilled = PHASE8_EXEC_SLIDES.filter((sl) => (s.execSlides[sl]?.trim().length ?? 0) >= 8).length;
  const defFilled = PHASE8_DEFENSE_QUESTIONS.filter((q) => (s.defenseAnswers[q.id]?.trim().length ?? 0) >= 10).length;
  const q27Slides = Math.min(6, Math.round((slidesFilled / PHASE8_EXEC_SLIDES.length) * 6));
  const q27Defense = Math.min(6, Math.round((defFilled / PHASE8_DEFENSE_QUESTIONS.length) * 6));
  const q27Portfolio = s.closureSubmitted ? 6 : 0;
  const q27Points = Math.min(18, q27Slides + q27Defense + q27Portfolio);

  const mcqTotal =
    benefitsAccMcqPoints +
    handoverMcqPoints +
    retroMcqPoints +
    commercialMcqPoints +
    execDefenseMcqPoints +
    docVerifyMcqPoints;

  const total = Math.min(100, mcqTotal + q25Points + q26Points + q27Points);

  return {
    benefitsAccMcqPoints,
    handoverMcqPoints,
    retroMcqPoints,
    commercialMcqPoints,
    execDefenseMcqPoints,
    docVerifyMcqPoints,
    mcqTotal,
    q25Points,
    q26Points,
    q27Points,
    // Compatibility aliases
    benefitsAndAcceptancePoints: benefitsAccMcqPoints + q25Benefits + q25Acceptance,
    handoverPoints: handoverMcqPoints + q25Handover,
    retrospectivePoints: retroMcqPoints + q26Retro,
    commercialPoints: commercialMcqPoints + q26Comm,
    presentationPoints: execDefenseMcqPoints + q27Slides + q27Defense,
    docPoints: docVerifyMcqPoints + q27Portfolio,
    total,
  };
}

export function computeNorthstarFinalAssessment(learnerId = '') {
  const p1 = useNorthstarPhase1Store.getState();
  const p2 = useNorthstarPhase2Store.getState();
  const p3 = useNorthstarPhase3Store.getState();
  const p4 = useNorthstarPhase4Store.getState();
  const p5 = useNorthstarPhase5Store.getState();
  const p6 = useNorthstarPhase6Store.getState();
  const p7 = useNorthstarPhase7Store.getState();
  const p8 = useNorthstarPhase8Store.getState();

  const t1 = computePhase1Totals(p1).total;
  const t2 = computePhase2Totals(p2).total;
  const t3 = computePhase3Totals(p3).total;
  const t4 = computePhase4Totals(p4).total;
  const t5Totals = computePhase5Totals(p5);
  const t6 = computePhase6Totals(p6).total;
  const t7 = computePhase7Totals(p7).total;
  const t8 = computePhase8Totals(p8).total;

  const phase_scores = {
    phase1: t1,
    phase2: t2,
    phase3: t3,
    phase4: t4,
    phase5: t5Totals.total,
    phase6: t6,
    phase7: t7,
    phase8: t8,
  };

  const provisional_marks =
    t1 + t2 + t3 + t4 + t5Totals.provisionalTotal + t6 + t7 + t8;

  const anyPracticeMode = p5.practiceMode || p6.practiceMode || p7.practiceMode || p8.practiceMode;

  // Verified marks NEVER include practice runs, and only count approved / instructor-verified gates
  const verified_marks = anyPracticeMode
    ? 0
    : (p1.processMapSubmitted ? t1 : 0) +
      (p2.charterRubric?.approved ? t2 : 0) +
      (p3.reportRubric?.approved ? t3 : 0) +
      (p4.planRubric?.approved ? t4 : 0) +
      (p5.instructorReviewed && p5.uatOutcome === 'Approved for controlled pilot' ? t5Totals.total : 0) +
      (p6.instructorReviewed && p6.phase6Outcome === 'Approved for controlled pilot' ? t6 : 0) +
      (p7.instructorReviewed && p7.approvedForPhase8 ? t7 : 0) +
      (p8.instructorReviewed && p8.completionOutcome !== 'Revisions required' ? t8 : 0);

  const totalEarned = t1 + t2 + t3 + t4 + t5Totals.total + t6 + t7 + t8;
  const overallPct = Math.round((totalEarned / 800) * 100);
  const band =
    overallPct >= 90
      ? 'Distinction'
      : overallPct >= 80
      ? 'Advanced'
      : overallPct >= 70
      ? 'Proficient'
      : 'Improvement Required';

  // Evidence-backed competency breakdown (never awarded simply for visiting or answering incorrectly)
  const aiFoundation = Math.round(
    ((Object.values(p3.mcqAnswers).some((a) => Boolean(a?.isCorrectLatest)) ? 25 : 0) +
      (p5.selectedClassificationModel ? 25 : 0) +
      (p7.econInputs.capacityVsCashNote.trim().length >= 15 ? 25 : 0) +
      (p5.instructorReviewed ? 25 : 0))
  );
  const aiAgents = Math.round(
    ((p4.workflowNodes.length >= 6 ? 25 : 0) +
      (p5.n8nValidation?.validStaticArchitecture ? 25 : 0) +
      (p5.instructorReviewed && p5.uatOutcome === 'Approved for controlled pilot' ? 25 : 0) +
      (p7.investigatedLogIds.length >= 2 ? 25 : 0))
  );
  const aiProjectMgmt = Math.round(
    ((p2.charterRubric?.approved ? 25 : 0) +
      (p4.planRubric?.approved ? 25 : 0) +
      (p6.phase6Outcome === 'Approved for controlled pilot' ? 25 : 0) +
      (p8.closureSubmitted ? 25 : 0))
  );
  const aiProductMgmt = Math.round(
    ((p1.processMapSubmitted ? 25 : 0) +
      (p3.reportRubric?.approved ? 25 : 0) +
      (Object.keys(p7.evalAssessments).length >= 15 ? 25 : 0) +
      (p8.recommendedCommercialModel ? 25 : 0))
  );

  const certification_competencies = {
    'AI Foundation': aiFoundation,
    'AI Agents & Orchestration': aiAgents,
    'AI-Native Project Management': aiProjectMgmt,
    'AI-Native Product Management': aiProductMgmt,
  };

  const criticalControlsMet =
    Boolean(p4.planRubric?.approved) &&
    p5.uatOutcome === 'Approved for controlled pilot' &&
    p5.instructorReviewed &&
    p6.phase6Outcome === 'Approved for controlled pilot' &&
    p7.approvedForPhase8;

  const pendingAssessments: string[] = [];
  if (!p2.charterRubric?.approved) pendingAssessments.push('Phase 2 Charter Approval');
  if (!p3.reportRubric?.approved) pendingAssessments.push('Phase 3 Feasibility Approval');
  if (!p4.planRubric?.approved) pendingAssessments.push('Phase 4 Execution Plan Approval');
  if (!p5.instructorReviewed || p5.uatOutcome !== 'Approved for controlled pilot')
    pendingAssessments.push('Phase 5 Instructor UAT & Execution Verification');
  if (!p6.instructorReviewed || p6.phase6Outcome !== 'Approved for controlled pilot')
    pendingAssessments.push('Phase 6 Instructor Pilot Authorization');
  if (!p7.instructorReviewed || !p7.approvedForPhase8)
    pendingAssessments.push('Phase 7 Instructor Optimization Review');
  if (!p8.instructorReviewed) pendingAssessments.push('Phase 8 Final Closure Sign-Off');

  const lmsPayload = {
    learner_id: learnerId,
    project_id: 'northstar-bank',
    run_mode: anyPracticeMode ? 'practice' : 'graded',
    phase_scores,
    certification_competencies,
    verified_marks,
    provisional_marks,
    maximum_marks: 800,
    instructor_review_status: p8.instructorReviewed ? 'Verified' : 'Pending Instructor Review',
    project_completion_status: anyPracticeMode
      ? 'Practice Mode (Not Eligible for Graded Completion)'
      : p8.completionOutcome,
  };

  return {
    phase_scores,
    totalEarned,
    maximumMarks: 800,
    overallPct,
    band,
    provisional_marks,
    verified_marks,
    certification_competencies,
    criticalControlsMet,
    anyPracticeMode,
    pendingAssessments,
    lmsPayload,
  };
}

const INITIAL_PHASE8_DATA = {
  phase8Locked: false,
  phase8Active: false,
  phase8Paused: false,
  practiceMode: false,
  scene: 1 as Phase8Scene,
  unlockedScenes: [1] as Phase8Scene[],
  activeDrawer: null as Phase8DrawerMode,

  benefitRatings: {} as Record<string, { status: BenefitStatus; explanation: string }>,
  acceptanceMatrix: {} as Record<string, { status: AcceptanceStatus; owner: string; dueDate: string; note: string }>,
  handoverOwners: {} as Record<string, { owner: string; detail: string }>,

  retrospective: {
    wentWell: '',
    wentWrong: '',
    couldImprove: '',
    inaccurateAssumptions: '',
    materializedRisks: '',
    doDifferently: '',
    reuseNextTime: '',
  },

  recommendedCommercialModel: '',
  commercialJustification: '',
  execSlides: {} as Record<string, string>,
  defenseAnswers: {} as Record<string, string>,

  closureSubmitted: false,
  completionOutcome: 'Pending Closure' as ProjectCompletionOutcome,
  instructorReviewed: false,
  instructorFeedback: '',
  notes: [] as Phase8Note[],
  mcqAnswers: {} as Record<string, Phase8Attempt>,
};

export const useNorthstarPhase8Store = create<NorthstarPhase8State>()(
  persist(
    (set, get) => ({
      ...INITIAL_PHASE8_DATA,

      unlockPhase8: () => set({ phase8Locked: false }),
      lockPhase8: () => set({ phase8Locked: true, phase8Active: false, activeDrawer: null }),
      enterPhase8: (allowPracticeOverride = true) => {
        if (!isCohortPhaseUnlocked(8)) {
          return {
            entered: false,
            practiceMode: false,
            reason: 'Waiting for your instructor to unlock Phase 8.',
          };
        }
        const p7 = useNorthstarPhase7Store.getState();
        const p7Approved = p7.approvedForPhase8 && p7.instructorReviewed && !p7.practiceMode;
        if (!p7Approved && !allowPracticeOverride) {
          return {
            entered: false,
            practiceMode: false,
            reason:
              'Phase 7 Optimization Report must be instructor-approved in Graded Mode before entering Phase 8.',
          };
        }
        const isPractice = !p7Approved && allowPracticeOverride;
        set({ phase8Active: true, phase8Locked: false, practiceMode: isPractice });
        return { entered: true, practiceMode: isPractice };
      },
      exitToPhase7: () => set({ phase8Active: false, activeDrawer: null }),
      togglePhase8Pause: () => set((s) => ({ phase8Paused: !s.phase8Paused })),
      openDrawer: (drawer) => set({ activeDrawer: drawer }),
      closeDrawer: () => set({ activeDrawer: null }),
      unlockScene: (scene) =>
        set((s) => {
          const allowed = computePhase8SequentialUnlockedScenes(s);
          return {
            scene: allowed.includes(scene) ? scene : s.scene,
            unlockedScenes: allowed,
          };
        }),

      setBenefitRating: (id, status, explanation) =>
        set((s) => ({
          benefitRatings: {
            ...s.benefitRatings,
            [id]: { status, explanation: explanation !== undefined ? explanation : s.benefitRatings[id]?.explanation ?? '' },
          },
        })),
      setAcceptanceItem: (id, patch) =>
        set((s) => ({
          acceptanceMatrix: {
            ...s.acceptanceMatrix,
            [id]: {
              status: s.acceptanceMatrix[id]?.status ?? '',
              owner: s.acceptanceMatrix[id]?.owner ?? '',
              dueDate: s.acceptanceMatrix[id]?.dueDate ?? '',
              note: s.acceptanceMatrix[id]?.note ?? '',
              ...patch,
            },
          },
        })),
      setHandoverItem: (id, owner, detail) =>
        set((s) => ({ handoverOwners: { ...s.handoverOwners, [id]: { owner, detail } } })),
      updateRetrospective: (patch) =>
        set((s) => ({ retrospective: { ...s.retrospective, ...patch } })),
      setCommercialRecommendation: (modelId, justification) =>
        set({ recommendedCommercialModel: modelId, commercialJustification: justification }),
      setExecSlide: (slide, content) =>
        set((s) => ({ execSlides: { ...s.execSlides, [slide]: content } })),
      setDefenseAnswer: (id, text) =>
        set((s) => ({ defenseAnswers: { ...s.defenseAnswers, [id]: text } })),

      submitProjectClosure: () => {
        const s = get();
        const totals = computePhase8Totals({ ...s, closureSubmitted: true });
        const finalInfo = computeNorthstarFinalAssessment();
        const anyRejected = PHASE8_ACCEPTANCE_ITEMS.some(
          (a) => s.acceptanceMatrix[a.id]?.status === 'Rejected' || !s.acceptanceMatrix[a.id]?.status
        );
        const anyConditional = PHASE8_ACCEPTANCE_ITEMS.some(
          (a) => s.acceptanceMatrix[a.id]?.status === 'Conditional Acceptance'
        );

        let outcome: ProjectCompletionOutcome;
        if (anyRejected || totals.total < 65 || !finalInfo.criticalControlsMet) {
          outcome = 'Revisions required';
        } else if (anyConditional) {
          outcome = 'Completed with documented conditions';
        } else {
          outcome = 'Project successfully completed';
        }

        set({ closureSubmitted: true, completionOutcome: outcome });
        return outcome;
      },

      approveInstructorClosure: (outcome, feedback) => {
        const finalInfo = computeNorthstarFinalAssessment();
        if (outcome === 'Project successfully completed' && !finalInfo.criticalControlsMet) {
          set({
            instructorReviewed: true,
            completionOutcome: 'Revisions required',
            instructorFeedback:
              feedback || 'Full completion blocked: prior critical governance gates (Phases 4–7) are not all approved.',
            closureSubmitted: true,
          });
          return;
        }
        set({
          instructorReviewed: true,
          completionOutcome: outcome,
          instructorFeedback: feedback,
          closureSubmitted: true,
        });
      },

      addNote: (source, text) =>
        set((s) => {
          if (s.notes.some((n) => n.source === source && n.text === text)) return s;
          return {
            notes: [
              ...s.notes,
              { id: `p8n_${Date.now()}_${Math.random()}`, source, text, createdAt: new Date().toISOString() },
            ],
          };
        }),
      removeNote: (id) => set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),

      submitMcq: (mcqId, option) =>
        set((s) => {
          const q = PHASE8_MCQS.find((m) => m.id === mcqId);
          if (!q) return s;
          const prev = s.mcqAnswers?.[mcqId];
          const isCorrect = q.correct === option;
          const nextAnswers: Record<string, Phase8Attempt> = {
            ...(s.mcqAnswers ?? {}),
            [mcqId]: {
              selected: option,
              isCorrectFirstTry: prev ? prev.isCorrectFirstTry : isCorrect,
              isCorrectLatest: isCorrect,
              attempts: (prev?.attempts ?? 0) + 1,
            },
          };
          return {
            mcqAnswers: nextAnswers,
            unlockedScenes: computePhase8SequentialUnlockedScenes({ mcqAnswers: nextAnswers }),
          };
        }),

      resetPhase8: () =>
        set((s) => ({
          ...INITIAL_PHASE8_DATA,
          phase8Locked: s.phase8Locked,
          phase8Active: s.phase8Active,
        })),
    }),
    {
      name: 'northstar-3d-phase8-v1',
      storage: simZustandStorage,
      version: 2,
      migrate: (persisted: unknown, version: number) => {
        const state = (persisted ?? {}) as Record<string, unknown>;
        if (version < 2) {
          return {
            ...state,
            mcqAnswers: (state.mcqAnswers ?? {}) as Record<string, Phase8Attempt>,
          };
        }
        return state;
      },
    }
  )
);
