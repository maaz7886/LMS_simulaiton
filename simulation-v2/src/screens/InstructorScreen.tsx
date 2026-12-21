import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Compass,
  Download,
  Eye,
  FileText,
  KeyRound,
  Lock,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Unlock,
  Users,
  X,
} from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabaseClient';
import { getAuthSession, LmsAuthProfile, subscribeAuthSession } from '../store/authSession';
import {
  CohortSharedState,
  LiveMcqOptionKey,
  SEEDED_MCQS,
  addCustomMcq,
  closeLiveMcq,
  getCohortState,
  pushLiveMcq,
  revealLiveMcq,
  sendMentorFeedback,
  setCohortPhaseLock,
  subscribeCohortState,
} from '../store/cohortSync';
import {
  closeRemoteLiveMcq,
  exportCsvDownload,
  fetchAvailableCohorts,
  fetchInstructorCohortSnapshot,
  InstructorCohortSnapshot,
  InstructorLearnerRunRow,
  pushRemoteLiveMcq,
  revealRemoteLiveMcq,
  sendRemoteMentorFeedback,
  setRemoteCohortPhaseLock,
  subscribeInstructorCohort,
} from '../store/syncAdapter';
import { useSimulationStore } from '../store/useSimulationStore';
import {
  Phase1DrawerMode,
  Phase1Scene,
  computePhase1Totals,
  useNorthstarPhase1Store,
} from '../store/useNorthstarPhase1Store';
import {
  PHASE1_DECISIONS,
  PHASE1_MCQS,
  PHASE1_PROCESS_MAP_ROWS,
} from '../data/northstarPhase1Data';
import {
  Phase2DrawerMode,
  Phase2Scene,
  computePhase2Totals,
  useNorthstarPhase2Store,
} from '../store/useNorthstarPhase2Store';
import {
  PHASE2_DECISIONS,
  PHASE2_MCQS,
  PHASE2_STAKEHOLDERS,
  SAMPLE_APPROVED_CHARTER,
} from '../data/northstarPhase2Data';
import {
  Phase3DrawerMode,
  Phase3Scene,
  computePhase3Totals,
  useNorthstarPhase3Store,
} from '../store/useNorthstarPhase3Store';
import {
  PHASE3_DECISIONS,
  PHASE3_MCQS,
  SAMPLE_FEASIBILITY_REPORT,
} from '../data/northstarPhase3Data';
import {
  Phase4DrawerMode,
  Phase4Scene,
  computePhase4Totals,
  useNorthstarPhase4Store,
} from '../store/useNorthstarPhase4Store';
import {
  EXAMPLE_PHASE4_RACI,
  PHASE4_DECISIONS,
  PHASE4_MCQS,
  PHASE4_RACI_DELIVERABLES,
  PHASE4_RACI_ROLES,
} from '../data/northstarPhase4Data';
import {
  Phase5DrawerMode,
  Phase5Scene,
  UatOutcome,
  computePhase5Totals,
  useNorthstarPhase5Store,
} from '../store/useNorthstarPhase5Store';
import {
  PHASE5_DECISIONS,
  PHASE5_MCQS,
  PHASE5_TEST_CASES,
  SAMPLE_VALID_N8N_WORKFLOW,
} from '../data/northstarPhase5Data';
import {
  Phase6Outcome,
  computePhase6Totals,
  computeReadinessSummary,
  useNorthstarPhase6Store,
} from '../store/useNorthstarPhase6Store';
import {
  computePhase7Totals,
  useNorthstarPhase7Store,
} from '../store/useNorthstarPhase7Store';
import {
  ProjectCompletionOutcome,
  computeNorthstarFinalAssessment,
  computePhase8Totals,
  useNorthstarPhase8Store,
} from '../store/useNorthstarPhase8Store';

const INSTRUCTOR_PASSCODE = 'AIVALYTICS2026';

const PHASE1_SCENES: {
  scene: Phase1Scene;
  code: string;
  title: string;
  subtitle: string;
  drawer: Phase1DrawerMode;
}[] = [
  { scene: 1, code: 'Scene 01', title: 'Assignment Brief', subtitle: 'Kickoff & Role', drawer: null },
  { scene: 2, code: 'Scene 02', title: 'Ravi Menon’s Cabin', subtitle: 'Docs & MCQs 1–2', drawer: 'ravi_docs' },
  { scene: 3, code: 'Scene 03', title: 'Vikram Shah · Finance', subtitle: 'Economics & MCQs 3–4', drawer: 'vikram_finance' },
  { scene: 4, code: 'Scene 04', title: 'Meera Iyer · Ops Floor', subtitle: 'Tickets & MCQ 5', drawer: 'meera_floor' },
  { scene: 5, code: 'Scene 05', title: 'PM Workstation', subtitle: '4×4 Process Map', drawer: 'pm_workstation' },
  { scene: 6, code: 'Scene 06', title: 'Ravi Menon Debrief', subtitle: '3 Executive Decisions', drawer: 'ravi_debrief' },
  { scene: 7, code: 'Scene 07', title: 'Phase 1 Complete', subtitle: 'Scorecard & PDF', drawer: 'phase1_complete' },
];

const PHASE2_SCENES: {
  scene: Phase2Scene;
  code: string;
  title: string;
  subtitle: string;
  drawer: Phase2DrawerMode;
}[] = [
  { scene: 1, code: 'Scene 01', title: 'Northstar Ultimatum', subtitle: 'Email & MCQ 1', drawer: 'client_email' },
  { scene: 2, code: 'Scene 02', title: 'Ravi Initiation', subtitle: 'Concepts, MCQ 2 & Dec 1', drawer: 'ravi_initiation' },
  { scene: 3, code: 'Scene 03', title: 'Stakeholder Discovery', subtitle: '6 Interviews & MCQ 3', drawer: 'stakeholder_interview' },
  { scene: 4, code: 'Scene 04', title: 'Problem Statement', subtitle: 'Options, Draft, MCQ 4 & Dec 2', drawer: 'problem_statement' },
  { scene: 5, code: 'Scene 05', title: 'Goals, Scope & Metrics', subtitle: 'Exercises, MCQ 5 & Dec 3', drawer: 'goals_scope_metrics' },
  { scene: 6, code: 'Scene 06', title: 'Project Charter Builder', subtitle: '14-Field Charter (40 pts)', drawer: 'charter_builder' },
  { scene: 7, code: 'Scene 07', title: 'Charter Approval', subtitle: 'Scorecard & PDF', drawer: 'phase2_complete' },
];

const PHASE3_SCENES: {
  scene: Phase3Scene;
  code: string;
  title: string;
  subtitle: string;
  drawer: Phase3DrawerMode;
}[] = [
  { scene: 1, code: 'Scene 01', title: 'Charter Handoff', subtitle: 'Objectives & MCQ 1', drawer: 'ravi_charter_handoff' },
  { scene: 2, code: 'Scene 02', title: 'Ankit Rao · AI Lab', subtitle: '9 Concepts & MCQ 2', drawer: 'ankit_concepts' },
  { scene: 3, code: 'Scene 03', title: 'Opportunity Matrix', subtitle: '4×5 Assessment (30 pts)', drawer: 'opportunity_matrix' },
  { scene: 4, code: 'Scene 04', title: 'Models & Cost Calc', subtitle: 'Model A/B/C & MCQ 3', drawer: 'model_economics' },
  { scene: 5, code: 'Scene 05', title: 'Workflow vs Agent', subtitle: 'Arch, MCQ 4 & Dec 1', drawer: 'architecture_choice' },
  { scene: 6, code: 'Scene 06', title: 'Risk & Prioritization', subtitle: 'Matrix, MCQ 5 & Dec 2-3', drawer: 'feasibility_prioritization' },
  { scene: 7, code: 'Scene 07', title: 'Feasibility Report', subtitle: '16-Field Report (30 pts)', drawer: 'feasibility_report' },
  { scene: 8, code: 'Scene 08', title: 'Solution Approval', subtitle: 'Scorecard & PDF', drawer: 'phase3_complete' },
];

const PHASE4_SCENES: {
  scene: Phase4Scene;
  code: string;
  title: string;
  subtitle: string;
  drawer: Phase4DrawerMode;
}[] = [
  { scene: 1, code: 'Scene 01', title: 'Execution Handoff', subtitle: 'Continuity & MCQ 1', drawer: 'ravi_execution_handoff' },
  { scene: 2, code: 'Scene 02', title: 'To-Be Process Map', subtitle: 'As-Is vs To-Be (8 pts)', drawer: 'to_be_process_map' },
  { scene: 3, code: 'Scene 03', title: 'Autonomy Matrix', subtitle: '4 Levels & Dec 1', drawer: 'autonomy_matrix' },
  { scene: 4, code: 'Scene 04', title: 'Workflow Builder', subtitle: 'Drag/Connect & MCQ 2', drawer: 'workflow_builder' },
  { scene: 5, code: 'Scene 05', title: 'SOP to AI Prompts', subtitle: 'Harness & MCQ 3', drawer: 'sop_instructions' },
  { scene: 6, code: 'Scene 06', title: 'WBS Builder', subtitle: '5 Categories (10 pts)', drawer: 'wbs_builder' },
  { scene: 7, code: 'Scene 07', title: 'RACI & Timeline', subtitle: 'Gantt, Dec 2 & MCQ 4', drawer: 'raci_timeline' },
  { scene: 8, code: 'Scene 08', title: 'Risks & Exec Plan', subtitle: 'Register & 18-Field Plan', drawer: 'risk_plan_builder' },
  { scene: 9, code: 'Scene 09', title: 'Plan Approval', subtitle: 'Scorecard & PDF', drawer: 'phase4_complete' },
];

const PHASE5_SCENES: {
  scene: Phase5Scene;
  code: string;
  title: string;
  subtitle: string;
  drawer: Phase5DrawerMode;
}[] = [
  { scene: 1, code: 'Scene 01', title: 'Exec Kickoff', subtitle: 'Artifacts & MCQ 1', drawer: 'exec_kickoff' },
  { scene: 2, code: 'Scene 02', title: 'n8n Environment', subtitle: 'Setup & MCQ 2', drawer: 'n8n_env' },
  { scene: 3, code: 'Scene 03', title: 'Intake Build', subtitle: 'Payload & Sim', drawer: 'intake_build' },
  { scene: 4, code: 'Scene 04', title: 'LLM Structured', subtitle: 'JSON & MCQ 3', drawer: 'llm_structured' },
  { scene: 5, code: 'Scene 05', title: 'Business Systems', subtitle: 'Datasets & MCQ 4', drawer: 'business_systems' },
  { scene: 6, code: 'Scene 06', title: 'Branching Logic', subtitle: '4 Paths & MCQ 5', drawer: 'conditional_branching' },
  { scene: 7, code: 'Scene 07', title: 'HITL Governance', subtitle: 'Controls & Dec 1', drawer: 'hitl_governance' },
  { scene: 8, code: 'Scene 08', title: 'Testing Lab', subtitle: 'TC01–08 & Defects', drawer: 'testing_lab' },
  { scene: 9, code: 'Scene 09', title: 'API Challenge', subtitle: 'Mock & Dec 2', drawer: 'mid_project_challenge' },
  { scene: 10, code: 'Scene 10', title: 'UAT & Demo', subtitle: 'n8n JSON & PDF', drawer: 'uat_demo' },
];

export const InstructorScreen: React.FC<{ onExit: () => void }> = ({ onExit }) => {
  const [auth, setAuth] = useState<LmsAuthProfile>(() => getAuthSession());
  const [unlocked, setUnlocked] = useState(() =>
    isSupabaseConfigured ? auth.role === 'ADMIN' : false
  );
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'northstar_p1' | 'northstar_p2' | 'northstar_p3' | 'northstar_p4' | 'northstar_p5' | 'northstar_p6' | 'northstar_p7' | 'northstar_p8' | 'cohort'>(() =>
    isSupabaseConfigured
      ? 'cohort'
      : useSimulationStore.getState().activeProject === 'northstar'
        ? useNorthstarPhase8Store.getState().phase8Active
          ? 'northstar_p8'
          : useNorthstarPhase7Store.getState().phase7Active
            ? 'northstar_p7'
            : useNorthstarPhase6Store.getState().phase6Active
              ? 'northstar_p6'
              : useNorthstarPhase5Store.getState().phase5Active
                ? 'northstar_p5'
                : useNorthstarPhase4Store.getState().phase4Active
                  ? 'northstar_p4'
                  : useNorthstarPhase3Store.getState().phase3Active
                    ? 'northstar_p3'
                    : useNorthstarPhase2Store.getState().phase2Active
                      ? 'northstar_p2'
                      : 'northstar_p1'
        : 'cohort'
  );
  const [cohort, setCohort] = useState<CohortSharedState>(() => getCohortState());
  const [feedbackText, setFeedbackText] = useState('');

  // Supabase Realtime cohort state
  const [availableCohorts, setAvailableCohorts] = useState<string[]>([]);
  const [selectedCohort, setSelectedCohort] = useState<string>('');
  const [selectedProject, setSelectedProject] = useState<'northstar' | 'wispr'>('northstar');
  const [remoteSnapshot, setRemoteSnapshot] = useState<InstructorCohortSnapshot | null>(null);
  const [remoteLoading, setRemoteLoading] = useState(false);
  const [remoteError, setRemoteError] = useState<string | null>(null);
  const [inspectedRun, setInspectedRun] = useState<InstructorLearnerRunRow | null>(null);

  const p1 = useNorthstarPhase1Store();
  const p2 = useNorthstarPhase2Store();
  const p3 = useNorthstarPhase3Store();
  const p4 = useNorthstarPhase4Store();
  const p5 = useNorthstarPhase5Store();
  const p6 = useNorthstarPhase6Store();
  const p7 = useNorthstarPhase7Store();
  const p8 = useNorthstarPhase8Store();
  const p2Totals = computePhase2Totals(p2);
  const p3Totals = computePhase3Totals(p3);
  const p4Totals = computePhase4Totals(p4);
  const p5Totals = computePhase5Totals(p5);
  const p6Totals = computePhase6Totals(p6);
  const p7Totals = computePhase7Totals(p7);
  const p8Totals = computePhase8Totals(p8);
  const finalAss = computeNorthstarFinalAssessment();
  const [p5ReviewFeedback, setP5ReviewFeedback] = useState('');
  const [p5ReviewOutcome, setP5ReviewOutcome] = useState<UatOutcome>('Approved for controlled pilot');
  const [p6ReviewFeedback, setP6ReviewFeedback] = useState('');
  const [p6ReviewOutcome, setP6ReviewOutcome] = useState<Phase6Outcome>('Approved for controlled pilot');
  const [p7ReviewFeedback, setP7ReviewFeedback] = useState('');
  const [p8ReviewFeedback, setP8ReviewFeedback] = useState('');
  const [p8ReviewOutcome, setP8ReviewOutcome] = useState<ProjectCompletionOutcome>('Project successfully completed');
  const [demoStakeholderIdx, setDemoStakeholderIdx] = useState(0);

  // Custom MCQ form
  const [qText, setQText] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [optimal, setOptimal] = useState<LiveMcqOptionKey>('B');
  const [explanation, setExplanation] = useState('');

  useEffect(() => subscribeCohortState(setCohort), []);

  useEffect(() => {
    return subscribeAuthSession((next) => {
      setAuth(next);
      if (isSupabaseConfigured) {
        setUnlocked(next.status === 'authenticated' && next.role === 'ADMIN');
      }
    });
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !unlocked) return;
    let cancelled = false;
    void fetchAvailableCohorts().then((list) => {
      if (cancelled) return;
      setAvailableCohorts(list);
      if (!selectedCohort) {
        const preferred =
          (list.includes('Fall 2026') && 'Fall 2026') ||
          (auth.cohort && list.includes(auth.cohort) && auth.cohort) ||
          list[0] ||
          'Fall 2026';
        setSelectedCohort(preferred);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [unlocked, auth.cohort, selectedCohort]);

  const reloadRemoteSnapshot = async (cohortName = selectedCohort, project = selectedProject) => {
    if (!isSupabaseConfigured || !cohortName) return;
    setRemoteLoading(true);
    const res = await fetchInstructorCohortSnapshot(cohortName, project);
    setRemoteLoading(false);
    if (!res.ok || !res.data) {
      setRemoteError(res.error || 'Failed to load cohort snapshot.');
      return;
    }
    setRemoteError(null);
    setRemoteSnapshot(res.data);
  };

  useEffect(() => {
    if (!isSupabaseConfigured || !unlocked || !selectedCohort) return;
    void reloadRemoteSnapshot(selectedCohort, selectedProject);
    return subscribeInstructorCohort(selectedCohort, () => {
      void reloadRemoteSnapshot(selectedCohort, selectedProject);
    });
  }, [unlocked, selectedCohort, selectedProject]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSupabaseConfigured) {
      setError('Supabase mode is active: passcodes are disabled. Sign in with an LMS ADMIN account.');
      return;
    }
    if (passcode.trim().toUpperCase() === INSTRUCTOR_PASSCODE) {
      setUnlocked(true);
      setError('');
    } else {
      setError('Invalid instructor passcode (use AIVALYTICS2026).');
    }
  };

  if (isSupabaseConfigured && (!unlocked || auth.role !== 'ADMIN')) {
    return (
      <div className="w-full h-full bg-[#F5F7F6] text-[#17211C] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-red-200 shadow-xl p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-red-900">Instructor Access Restricted</h1>
              <p className="text-xs text-[#17211C]/70">
                Instructor Control Room requires an authenticated LMS ADMIN account.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onExit}
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#064E3B] text-white text-xs font-bold cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Simulation
          </button>
        </div>
      </div>
    );
  }

  if (!unlocked) {
    return (
      <div className="w-full h-full bg-[#F5F7F6] text-[#17211C] flex items-center justify-center p-6">
        <form
          onSubmit={handleUnlock}
          className="max-w-md w-full bg-white rounded-2xl border border-[#064E3B]/15 shadow-xl p-6 space-y-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#064E3B] text-[#FFD43B] flex items-center justify-center">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-[#064E3B]">Instructor Control Room</h1>
              <p className="text-xs text-[#17211C]/70">
                Instructor / Admin role required (Passcode: AIVALYTICS2026)
              </p>
            </div>
          </div>

          <input
            type="password"
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            placeholder="Enter instructor passcode"
            className="w-full px-3 py-2 rounded-xl border border-[#064E3B]/20 text-sm focus:outline-none focus:border-[#0F766E]"
          />
          {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

          <div className="flex items-center justify-between gap-2 pt-2">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#064E3B]/20 text-xs font-semibold cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Simulation
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#FFD43B] hover:bg-[#fcc419] text-[#17211C] text-xs font-bold cursor-pointer"
            >
              Unlock Instructor Mode
            </button>
          </div>
        </form>
      </div>
    );
  }

  const learners = Object.values(cohort.learners).sort((a, b) => b.updatedAt - a.updatedAt);
  const splitEntries = Object.entries(cohort.decisionSplits);
  const p1Totals = computePhase1Totals(p1);

  const handleJumpToScene = (sc: Phase1Scene, drawer: Phase1DrawerMode) => {
    p1.unlockScene(sc);
    p1.openDrawer(drawer);
    onExit();
  };

  const handleExportPhase1Json = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      project: 'northstar-phase-1',
      totals: p1Totals,
      state: {
        scene: p1.scene,
        unlockedScenes: p1.unlockedScenes,
        assignmentAccepted: p1.assignmentAccepted,
        senderProfileViewed: p1.senderProfileViewed,
        reviewedDocs: p1.reviewedDocs,
        reviewedFinance: p1.reviewedFinance,
        calculatorHours: p1.calculatorHours,
        investigatedTickets: p1.investigatedTickets,
        askedQuestions: p1.askedQuestions,
        notes: p1.notes,
        mcqAnswers: p1.mcqAnswers,
        decisionAnswers: p1.decisionAnswers,
        processMap: p1.processMap,
        processMapSubmitted: p1.processMapSubmitted,
        processMapScore: p1.processMapScore,
        processMapFlaggedAmbiguous: p1.processMapFlaggedAmbiguous,
        recommendations: p1.recommendations,
        skippedShadowingPenaltyApplied: p1.skippedShadowingPenaltyApplied,
        phase2Locked: p1.phase2Locked,
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `northstar-phase1-submission-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full h-full bg-[#F5F7F6] text-[#17211C] overflow-y-auto p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-[#064E3B] text-white rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-md">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#FFD43B]">
              AIValytics Live Class Controls · Project 01 (Sahyadri Tech · Northstar)
            </p>
            <h1 className="text-xl font-bold">Instructor Control Room</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-white/10 p-1">
              <button
                type="button"
                onClick={() => setActiveTab('northstar_p1')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  activeTab === 'northstar_p1'
                    ? 'bg-[#FFD43B] text-[#17211C]'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                Northstar Phase 1
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('northstar_p2')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  activeTab === 'northstar_p2'
                    ? 'bg-[#FFD43B] text-[#17211C]'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                Northstar Phase 2
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('northstar_p3')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  activeTab === 'northstar_p3'
                    ? 'bg-[#FFD43B] text-[#17211C]'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                Northstar Phase 3
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('northstar_p4')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  activeTab === 'northstar_p4'
                    ? 'bg-[#FFD43B] text-[#17211C]'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                Northstar Phase 4
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('northstar_p5')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  activeTab === 'northstar_p5'
                    ? 'bg-[#FFD43B] text-[#17211C]'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                Northstar Phase 5
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('northstar_p6')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  activeTab === 'northstar_p6'
                    ? 'bg-[#FFD43B] text-[#17211C]'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                Phase 6
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('northstar_p7')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  activeTab === 'northstar_p7'
                    ? 'bg-[#FFD43B] text-[#17211C]'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                Phase 7
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('northstar_p8')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  activeTab === 'northstar_p8'
                    ? 'bg-[#FFD43B] text-[#17211C]'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                Phase 8 · 800-Pt
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('cohort')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  activeTab === 'cohort'
                    ? 'bg-[#FFD43B] text-[#17211C]'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                Cohort Sync
              </button>
            </div>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Return to Simulation
            </button>
          </div>
        </div>

        {activeTab === 'northstar_p6' ? (
          <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-[#064E3B]">Phase 6 — Deployment &amp; Change Management Controls</h2>
                <p className="text-slate-500">Score: {p6Totals.total}/100 · Readiness: {computeReadinessSummary(p6.readinessStates).label} · Outcome: {p6.phase6Outcome}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    useSimulationStore.getState().selectProject('northstar');
                    useSimulationStore.getState().enterOffice();
                    p6.unlockPhase6();
                    p6.enterPhase6(true);
                    onExit();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#064E3B] text-white font-bold cursor-pointer"
                >
                  {p6.phase6Active ? 'Phase 6 Active (Open 3D)' : 'Launch Phase 6 (Practice if P5 unapproved)'}
                </button>
                <button type="button" onClick={p6.togglePhase6Pause} className="px-3 py-1.5 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 font-bold cursor-pointer">
                  {p6.phase6Paused ? 'Resume Phase 6' : 'Pause Phase 6'}
                </button>
                <button type="button" onClick={() => (p6.phase7Locked ? p6.unlockPhase7() : p6.lockPhase7())} className="px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 font-bold cursor-pointer">
                  {p6.phase7Locked ? 'Phase 7 Locked (Unlock)' : 'Phase 7 Unlocked (Lock)'}
                </button>
                <button type="button" onClick={p6.resetPhase6} className="px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-800 font-bold cursor-pointer">
                  Reset Phase 6
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-slate-50 border border-slate-200 rounded-xl p-3">
              <select value={p6ReviewOutcome} onChange={(e) => setP6ReviewOutcome(e.target.value as Phase6Outcome)} className="rounded border border-slate-200 bg-white p-1.5">
                <option value="Approved for controlled pilot">Approved for controlled pilot</option>
                <option value="Conditional approval">Conditional approval</option>
                <option value="Rejected — revisions required">Rejected — revisions required</option>
              </select>
              <input value={p6ReviewFeedback} onChange={(e) => setP6ReviewFeedback(e.target.value)} placeholder="Instructor feedback..." className="rounded border border-slate-200 bg-white px-2 py-1.5" />
              <button type="button" onClick={() => p6.approveInstructorReview(p6ReviewOutcome, p6ReviewFeedback)} className="rounded-lg bg-[#064E3B] text-white font-bold px-3 py-1.5 cursor-pointer">
                Record Phase 6 Decision
              </button>
            </div>
          </div>
        ) : activeTab === 'northstar_p7' ? (
          <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-[#064E3B]">Phase 7 — Performance Monitoring &amp; Optimization Controls</h2>
                <p className="text-slate-500">Score: {p7Totals.total}/100 · Evaluated Cases: {Object.keys(p7.evalAssessments).length}/30 · Phase 8 Approved: {p7.approvedForPhase8 ? 'Yes' : 'No'}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    useSimulationStore.getState().selectProject('northstar');
                    useSimulationStore.getState().enterOffice();
                    p7.unlockPhase7();
                    p7.enterPhase7(true);
                    onExit();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#064E3B] text-white font-bold cursor-pointer"
                >
                  {p7.phase7Active ? 'Phase 7 Active (Open 3D)' : 'Launch Phase 7 (Practice if P6 unapproved)'}
                </button>
                <button type="button" onClick={p7.togglePhase7Pause} className="px-3 py-1.5 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 font-bold cursor-pointer">
                  {p7.phase7Paused ? 'Resume Phase 7' : 'Pause Phase 7'}
                </button>
                <button type="button" onClick={() => (p7.phase8Locked ? p7.unlockPhase8() : p7.lockPhase8())} className="px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 font-bold cursor-pointer">
                  {p7.phase8Locked ? 'Phase 8 Locked (Unlock)' : 'Phase 8 Unlocked (Lock)'}
                </button>
                <button type="button" onClick={p7.resetPhase7} className="px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-800 font-bold cursor-pointer">
                  Reset Phase 7
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-slate-50 border border-slate-200 rounded-xl p-3">
              <input value={p7ReviewFeedback} onChange={(e) => setP7ReviewFeedback(e.target.value)} placeholder="Instructor optimization review feedback..." className="sm:col-span-2 rounded border border-slate-200 bg-white px-2 py-1.5" />
              <div className="flex gap-2">
                <button type="button" onClick={() => p7.approveInstructorReview(true, p7ReviewFeedback)} className="flex-1 rounded-lg bg-[#064E3B] text-white font-bold px-3 py-1.5 cursor-pointer">
                  Approve Phase 7
                </button>
                <button type="button" onClick={() => p7.approveInstructorReview(false, p7ReviewFeedback)} className="rounded-lg border border-rose-300 bg-rose-50 text-rose-800 font-bold px-3 py-1.5 cursor-pointer">
                  Reject
                </button>
              </div>
            </div>
          </div>
        ) : activeTab === 'northstar_p8' ? (
          <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-[#064E3B]">Phase 8 — Project Closure &amp; 800-Mark Final Assessment</h2>
                <p className="text-slate-500">Phase 8: {p8Totals.total}/100 · Overall: {finalAss.totalEarned}/800 ({finalAss.overallPct}% · {finalAss.band}) · Verified: {finalAss.verified_marks}/800</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    useSimulationStore.getState().selectProject('northstar');
                    useSimulationStore.getState().enterOffice();
                    p8.unlockPhase8();
                    p8.enterPhase8(true);
                    onExit();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#064E3B] text-white font-bold cursor-pointer"
                >
                  {p8.phase8Active ? 'Phase 8 Active (Open 3D)' : 'Launch Phase 8 (Practice if P7 unapproved)'}
                </button>
                <button type="button" onClick={p8.togglePhase8Pause} className="px-3 py-1.5 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 font-bold cursor-pointer">
                  {p8.phase8Paused ? 'Resume Phase 8' : 'Pause Phase 8'}
                </button>
                <button type="button" onClick={p8.resetPhase8} className="px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-800 font-bold cursor-pointer">
                  Reset Phase 8
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-slate-50 border border-slate-200 rounded-xl p-3">
              <select value={p8ReviewOutcome} onChange={(e) => setP8ReviewOutcome(e.target.value as ProjectCompletionOutcome)} className="rounded border border-slate-200 bg-white p-1.5">
                <option value="Project successfully completed">Project successfully completed</option>
                <option value="Completed with documented conditions">Completed with documented conditions</option>
                <option value="Revisions required">Revisions required</option>
              </select>
              <input value={p8ReviewFeedback} onChange={(e) => setP8ReviewFeedback(e.target.value)} placeholder="Final closure feedback..." className="rounded border border-slate-200 bg-white px-2 py-1.5" />
              <button type="button" onClick={() => p8.approveInstructorClosure(p8ReviewOutcome, p8ReviewFeedback)} className="rounded-lg bg-[#064E3B] text-white font-bold px-3 py-1.5 cursor-pointer">
                Record Final Closure
              </button>
            </div>
            <div className="bg-slate-900 text-emerald-200 rounded-xl p-3 font-mono text-[11px] overflow-x-auto">
              <pre>{JSON.stringify(finalAss.lmsPayload, null, 2)}</pre>
            </div>
          </div>
        ) : activeTab === 'northstar_p5' ? (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-[#064E3B] flex items-center gap-2">
                    <Compass className="w-4 h-4 text-[#0F766E]" />
                    Phase 5 — AI Workflow Development &amp; Testing (n8n) Controls
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Configure n8n URL, verify learner tests/UAT, or reset Phase 5 independently.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      useSimulationStore.getState().selectProject('northstar');
                      useSimulationStore.getState().enterOffice();
                      p5.unlockPhase5();
                      p5.enterPhase5(true);
                      onExit();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#064E3B] text-white text-xs font-bold cursor-pointer"
                  >
                    {p5.phase5Active ? 'Phase 5 Active (Open 3D)' : 'Unlock & Launch Phase 5'}
                  </button>
                  <button
                    type="button"
                    onClick={() => (p5.phase5Locked ? p5.unlockPhase5() : p5.lockPhase5())}
                    className="px-3 py-1.5 rounded-lg bg-[#FFD43B] text-[#17211C] text-xs font-bold cursor-pointer"
                  >
                    {p5.phase5Locked ? 'Unlock Phase 5' : 'Lock Phase 5'}
                  </button>
                  <button
                    type="button"
                    onClick={p5.togglePhase5Pause}
                    className="px-3 py-1.5 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 text-xs font-bold cursor-pointer"
                  >
                    {p5.phase5Paused ? 'Resume Phase 5' : 'Pause Phase 5'}
                  </button>
                  <button
                    type="button"
                    onClick={() => (p5.phase6Locked ? p5.unlockPhase6() : p5.lockPhase6())}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    {p5.phase6Locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                    {p5.phase6Locked ? 'Phase 6 Locked (Unlock)' : 'Phase 6 Unlocked (Lock)'}
                  </button>
                  <button
                    type="button"
                    onClick={p5.resetPhase5}
                    className="px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-800 text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Phase 5
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs bg-slate-50 border border-slate-200 rounded-xl p-3">
                <span className="font-bold">Instructor-Provided n8n URL:</span>
                <input
                  type="text"
                  value={p5.n8nUrl}
                  onChange={(e) => p5.setN8nUrl(e.target.value)}
                  className="flex-1 min-w-[220px] rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {PHASE5_SCENES.map((sc) => (
                  <button
                    key={sc.scene}
                    type="button"
                    onClick={() => {
                      useSimulationStore.getState().selectProject('northstar');
                      useSimulationStore.getState().enterOffice();
                      p5.unlockPhase5();
                      p5.enterPhase5(true);
                      p5.unlockScene(sc.scene);
                      p5.openDrawer(sc.drawer);
                      onExit();
                    }}
                    className={`text-left p-2.5 rounded-xl border text-xs cursor-pointer ${
                      p5.scene === sc.scene
                        ? 'bg-[#064E3B] border-[#064E3B] text-white'
                        : 'bg-slate-50 border-slate-200 hover:border-[#0F766E]'
                    }`}
                  >
                    <p className="font-mono text-[10px] font-bold opacity-80">{sc.code}</p>
                    <p className="font-bold mt-0.5 leading-tight">{sc.title}</p>
                    <p className="text-[10px] opacity-75 mt-0.5">{sc.subtitle}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Phase 5 Scorecard & Instructor Verification */}
            <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-4 text-xs">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <h2 className="text-sm font-bold text-[#064E3B]">
                  Phase 5 Scorecard: {p5Totals.total}/100 (Provisional: {p5Totals.provisionalTotal}/100 · Pending Instructor: {p5Totals.pendingInstructorMarks})
                </h2>
                <span className="font-semibold">UAT Outcome: {p5.uatOutcome}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200"><span>MCQs</span><p className="text-lg font-bold">{p5Totals.mcqPoints} / 25</p></div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200"><span>Tech Build</span><p className="text-lg font-bold">{p5Totals.techPoints} / 25</p></div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200"><span>Testing</span><p className="text-lg font-bold">{p5Totals.testingPoints} / 20</p></div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200"><span>Decisions</span><p className="text-lg font-bold">{p5Totals.decisionPoints} / 10</p></div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200"><span>UAT</span><p className="text-lg font-bold">{p5Totals.uatPoints} / 20</p></div>
              </div>

              <div className="space-y-1.5">
                <p className="font-bold text-slate-900">Instructor Test Case Verification (TC01–TC08):</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {PHASE5_TEST_CASES.map((tc) => {
                    const rec = p5.testCases[tc.id];
                    return (
                      <label key={tc.id} className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer">
                        <span><strong>{tc.id}</strong> ({rec.status})</span>
                        <input
                          type="checkbox"
                          checked={rec.instructorVerified}
                          onChange={() => p5.toggleInstructorVerifyTest(tc.id)}
                        />
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
                <p className="font-bold text-[#064E3B]">Instructor Final UAT Review (+8 instructor marks when Approved):</p>
                <div className="flex flex-wrap gap-2">
                  <select value={p5ReviewOutcome} onChange={(e) => setP5ReviewOutcome(e.target.value as UatOutcome)} className="rounded-lg border border-slate-200 bg-white p-1.5">
                    <option value="Approved for controlled pilot">Approved for controlled pilot</option>
                    <option value="Conditioned — revisions required">Conditioned — revisions required</option>
                    <option value="Not approved — critical requirements unresolved">Not approved — critical requirements unresolved</option>
                  </select>
                  <input value={p5ReviewFeedback} onChange={(e) => setP5ReviewFeedback(e.target.value)} placeholder="Instructor review feedback..." className="flex-1 min-w-[200px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5" />
                  <button
                    type="button"
                    onClick={() => p5.approveInstructorReview(p5ReviewOutcome, p5ReviewFeedback)}
                    className="px-4 py-1.5 rounded-lg bg-[#064E3B] text-white font-bold cursor-pointer"
                  >
                    Record Instructor Review
                  </button>
                </div>
              </div>
            </div>

            {/* Keys & Example Valid n8n JSON */}
            <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-3 text-xs">
              <h2 className="text-sm font-bold text-[#064E3B]">Phase 5 Answer Keys &amp; Example Valid n8n Workflow JSON</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {PHASE5_MCQS.map((m) => (
                  <div key={m.id} className="border border-slate-200 rounded-xl p-3">
                    <p className="font-bold text-[#064E3B]">{m.title} · Correct: {m.correct}</p>
                    <p className="text-slate-600">{m.correctFeedback}</p>
                  </div>
                ))}
                {PHASE5_DECISIONS.map((d) => (
                  <div key={d.id} className="border border-slate-200 rounded-xl p-3 bg-amber-50/40">
                    <p className="font-bold text-[#0F766E]">{d.title} · Correct: {d.correct}</p>
                    <p className="text-slate-600">{d.feedback}</p>
                  </div>
                ))}
              </div>
              <pre className="bg-slate-900 text-emerald-100 rounded-xl p-3 text-[10px] overflow-x-auto max-h-44">
                {JSON.stringify(SAMPLE_VALID_N8N_WORKFLOW, null, 2)}
              </pre>
            </div>
          </div>
        ) : activeTab === 'northstar_p4' ? (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-[#064E3B] flex items-center gap-2">
                    <Compass className="w-4 h-4 text-[#0F766E]" />
                    Phase 4 — Workflow Design &amp; Execution Planning Controls
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Instructor demonstrations do not modify graded learner records.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      useSimulationStore.getState().selectProject('northstar');
                      useSimulationStore.getState().enterOffice();
                      p4.unlockPhase4();
                      p4.enterPhase4();
                      onExit();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#064E3B] text-white text-xs font-bold cursor-pointer"
                  >
                    {p4.phase4Active ? 'Phase 4 Active (Open 3D)' : 'Unlock & Launch Phase 4'}
                  </button>
                  <button
                    type="button"
                    onClick={() => (p4.phase4Locked ? p4.unlockPhase4() : p4.lockPhase4())}
                    className="px-3 py-1.5 rounded-lg bg-[#FFD43B] text-[#17211C] text-xs font-bold cursor-pointer"
                  >
                    {p4.phase4Locked ? 'Unlock Phase 4' : 'Lock Phase 4'}
                  </button>
                  <button
                    type="button"
                    onClick={() => (p4.phase5Locked ? p4.unlockPhase5() : p4.lockPhase5())}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer flex items-center gap-1"
                  >
                    {p4.phase5Locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                    {p4.phase5Locked ? 'Phase 5 Locked (Unlock)' : 'Phase 5 Unlocked (Lock)'}
                  </button>
                  <button
                    type="button"
                    onClick={p4.resetPhase4}
                    className="px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-800 text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Phase 4
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                {PHASE4_SCENES.map((sc) => (
                  <button
                    key={sc.scene}
                    type="button"
                    onClick={() => {
                      useSimulationStore.getState().selectProject('northstar');
                      useSimulationStore.getState().enterOffice();
                      p4.unlockPhase4();
                      p4.enterPhase4();
                      p4.unlockScene(sc.scene);
                      p4.openDrawer(sc.drawer);
                      onExit();
                    }}
                    className={`text-left p-2.5 rounded-xl border text-xs cursor-pointer ${
                      p4.scene === sc.scene
                        ? 'bg-[#064E3B] border-[#064E3B] text-white'
                        : 'bg-slate-50 border-slate-200 hover:border-[#0F766E]'
                    }`}
                  >
                    <p className="font-mono text-[10px] font-bold opacity-80">{sc.code}</p>
                    <p className="font-bold mt-0.5 leading-tight">{sc.title}</p>
                    <p className="text-[10px] opacity-75 mt-0.5">{sc.subtitle}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-3">
              <h2 className="text-sm font-bold text-[#064E3B]">
                Phase 4 Learner Scorecard ({p4Totals.total} / 100 · {p4Totals.band})
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200"><span>MCQs</span><p className="text-lg font-bold">{p4Totals.mcqPoints} / 20</p></div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200"><span>Workflow &amp; AI</span><p className="text-lg font-bold">{p4Totals.workflowAndRespPoints} / 30</p></div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200"><span>Decisions</span><p className="text-lg font-bold">{p4Totals.decisionPoints} / 10</p></div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200"><span>WBS &amp; RACI</span><p className="text-lg font-bold">{p4Totals.wbsAndRaciPoints} / 20</p></div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200"><span>Exec Plan</span><p className="text-lg font-bold">{p4Totals.executionPlanPoints} / 20</p></div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-3 text-xs">
              <h2 className="text-sm font-bold text-[#064E3B]">
                Example RACI Matrix &amp; MCQ/Decision Answer Keys
              </h2>
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-[10px] uppercase text-slate-500">
                    <tr>
                      <th className="p-2">Deliverable</th>
                      {PHASE4_RACI_ROLES.map((r) => <th key={r} className="p-2">{r}</th>)}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {PHASE4_RACI_DELIVERABLES.map((d) => (
                      <tr key={d}>
                        <td className="p-2 font-semibold">{d}</td>
                        {PHASE4_RACI_ROLES.map((r) => (
                          <td key={r} className="p-2 font-mono font-bold text-[#064E3B]">{EXAMPLE_PHASE4_RACI[d]?.[r] ?? '-'}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {PHASE4_MCQS.map((m) => (
                  <div key={m.id} className="border border-slate-200 rounded-xl p-3 space-y-1">
                    <p className="font-bold text-[#064E3B]">{m.title} · Correct: {m.correct} ({m.points} pts)</p>
                    <p className="text-slate-700">{m.options[m.correct]}</p>
                    <p className="text-slate-500">{m.correctFeedback}</p>
                  </div>
                ))}
                {PHASE4_DECISIONS.map((d) => (
                  <div key={d.id} className="border border-slate-200 rounded-xl p-3 space-y-1 bg-amber-50/40">
                    <p className="font-bold text-[#0F766E]">{d.title} · Correct: {d.correct} ({d.points} pts)</p>
                    <p className="text-slate-700">{d.options[d.correct]}</p>
                    <p className="text-slate-500">{d.feedback}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : activeTab === 'northstar_p3' ? (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-[#064E3B] flex items-center gap-2">
                    <Compass className="w-4 h-4 text-[#0F766E]" />
                    Phase 3 — AI Feasibility &amp; Solution Discovery Controls
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Unlock Phase 3 independently, preview Scenes 01–08, or reset Phase 3 without affecting Phases 1–2.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      useSimulationStore.getState().selectProject('northstar');
                      useSimulationStore.getState().enterOffice();
                      p3.unlockPhase3();
                      p3.enterPhase3();
                      onExit();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#064E3B] text-white text-xs font-bold cursor-pointer"
                  >
                    {p3.phase3Active ? 'Phase 3 Active (Open 3D)' : 'Unlock & Launch Phase 3'}
                  </button>
                  <button
                    type="button"
                    onClick={() => (p3.phase3Locked ? p3.unlockPhase3() : p3.lockPhase3())}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer border ${
                      p3.phase3Locked
                        ? 'bg-[#FFD43B] border-[#FFD43B] text-[#17211C]'
                        : 'bg-emerald-50 border-emerald-300 text-[#064E3B]'
                    }`}
                  >
                    {p3.phase3Locked ? 'Unlock Phase 3 for Learners' : 'Phase 3 Unlocked (Click to Lock)'}
                  </button>
                  <button
                    type="button"
                    onClick={p3.togglePhase3Pause}
                    className="px-3 py-1.5 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 text-xs font-bold cursor-pointer"
                  >
                    {p3.phase3Paused ? 'Resume Phase 3' : 'Pause Phase 3'}
                  </button>
                  <button
                    type="button"
                    onClick={p3.resetPhase3}
                    className="px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-800 text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Phase 3
                  </button>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-xs font-semibold">
                    <Lock className="w-3.5 h-3.5" />
                    Phase 4 Locked
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {PHASE3_SCENES.map((sc) => (
                  <button
                    key={sc.scene}
                    type="button"
                    onClick={() => {
                      useSimulationStore.getState().selectProject('northstar');
                      useSimulationStore.getState().enterOffice();
                      p3.unlockPhase3();
                      p3.enterPhase3();
                      p3.unlockScene(sc.scene);
                      p3.openDrawer(sc.drawer);
                      onExit();
                    }}
                    className={`text-left p-2.5 rounded-xl border text-xs cursor-pointer ${
                      p3.scene === sc.scene
                        ? 'bg-[#064E3B] border-[#064E3B] text-white'
                        : 'bg-slate-50 border-slate-200 hover:border-[#0F766E]'
                    }`}
                  >
                    <p className="font-mono text-[10px] font-bold opacity-80">{sc.code}</p>
                    <p className="font-bold mt-0.5 leading-tight">{sc.title}</p>
                    <p className="text-[10px] opacity-75 mt-0.5">{sc.subtitle}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-[#064E3B]">
                  Phase 3 Learner Scorecard ({p3Totals.total} / 100 · {p3Totals.band})
                </h2>
                <span className="text-xs text-slate-500">
                  Report Status: <strong>{p3.report.approvalStatus}</strong>
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span>MCQs</span>
                  <p className="text-lg font-bold">{p3Totals.mcqPoints} / 25</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span>Opportunity Matrix</span>
                  <p className="text-lg font-bold">{p3Totals.matrixPoints} / 30</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span>Decisions</span>
                  <p className="text-lg font-bold">{p3Totals.decisionPoints} / 15</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span>Feasibility Report</span>
                  <p className="text-lg font-bold">{p3Totals.reportPoints} / 30</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-3">
              <h2 className="text-sm font-bold text-[#064E3B]">
                Phase 3 MCQ &amp; Managerial Decision Answer Keys
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {PHASE3_MCQS.map((m) => (
                  <div key={m.id} className="border border-slate-200 rounded-xl p-3 space-y-1">
                    <p className="font-bold text-[#064E3B]">
                      {m.title} · Correct: {m.correct} ({m.points} pts)
                    </p>
                    <p className="text-slate-700">{m.options[m.correct]}</p>
                    <p className="text-slate-500">{m.correctFeedback}</p>
                  </div>
                ))}
                {PHASE3_DECISIONS.map((d) => (
                  <div key={d.id} className="border border-slate-200 rounded-xl p-3 space-y-1 bg-amber-50/40">
                    <p className="font-bold text-[#0F766E]">
                      {d.title} · Correct: {d.correct} ({d.points} pts)
                    </p>
                    <p className="text-slate-700">{d.options[d.correct]}</p>
                    <p className="text-slate-500">{d.feedback}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-2 text-xs">
              <h2 className="text-sm font-bold text-[#064E3B]">
                Example Solution: AI Feasibility &amp; Recommendation Report
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 bg-slate-50 border border-slate-200 rounded-xl p-4">
                <p><strong>Recommended Technology:</strong> {SAMPLE_FEASIBILITY_REPORT.recommendedTechnology}</p>
                <p><strong>Architecture:</strong> {SAMPLE_FEASIBILITY_REPORT.conceptualArchitecture}</p>
                <p><strong>Model Rationale:</strong> {SAMPLE_FEASIBILITY_REPORT.modelSelectionRationale}</p>
                <p><strong>Human-in-the-Loop:</strong> {SAMPLE_FEASIBILITY_REPORT.humanInTheLoop}</p>
                <p><strong>Risks &amp; Mitigation:</strong> {SAMPLE_FEASIBILITY_REPORT.risksAndMitigation}</p>
                <p><strong>Pilot Scope:</strong> {SAMPLE_FEASIBILITY_REPORT.recommendedPilotScope}</p>
              </div>
            </div>
          </div>
        ) : activeTab === 'northstar_p2' ? (
          <div className="space-y-6">
            {/* Phase 2 Controls & Scene Walkthrough */}
            <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-[#064E3B] flex items-center gap-2">
                    <Compass className="w-4 h-4 text-[#0F766E]" />
                    Phase 2 — Project Initiation Walkthrough &amp; Controls
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Instructor previews do not alter graded learner answers.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      useSimulationStore.getState().selectProject('northstar');
                      useSimulationStore.getState().enterOffice();
                      p1.unlockPhase2();
                      p2.enterPhase2();
                      onExit();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#064E3B] text-white text-xs font-bold cursor-pointer"
                  >
                    {p2.phase2Active ? 'Phase 2 Active (Open 3D)' : 'Unlock & Launch Phase 2'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (p1.phase2Locked) {
                        p1.unlockPhase2();
                      } else {
                        p1.lockPhase2();
                        p2.exitToPhase1();
                      }
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer border ${
                      p1.phase2Locked
                        ? 'bg-[#FFD43B] border-[#FFD43B] text-[#17211C]'
                        : 'bg-emerald-50 border-emerald-300 text-[#064E3B]'
                    }`}
                  >
                    {p1.phase2Locked ? 'Unlock Phase 2 for Learners' : 'Phase 2 Unlocked (Click to Lock)'}
                  </button>
                  <button
                    type="button"
                    onClick={p2.togglePhase2Pause}
                    className="px-3 py-1.5 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 text-xs font-bold cursor-pointer"
                  >
                    {p2.phase2Paused ? 'Resume Phase 2' : 'Pause Phase 2'}
                  </button>
                  <button
                    type="button"
                    onClick={p2.resetPhase2}
                    className="px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-800 text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Phase 2
                  </button>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-xs font-semibold">
                    <Lock className="w-3.5 h-3.5" />
                    Phase 3 Locked
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                {PHASE2_SCENES.map((sc) => (
                  <button
                    key={sc.scene}
                    type="button"
                    onClick={() => {
                      useSimulationStore.getState().selectProject('northstar');
                      useSimulationStore.getState().enterOffice();
                      p2.enterPhase2();
                      p2.unlockScene(sc.scene);
                      p2.openDrawer(sc.drawer);
                      onExit();
                    }}
                    className={`text-left p-2.5 rounded-xl border text-xs cursor-pointer ${
                      p2.scene === sc.scene
                        ? 'bg-[#064E3B] border-[#064E3B] text-white'
                        : 'bg-slate-50 border-slate-200 hover:border-[#0F766E]'
                    }`}
                  >
                    <p className="font-mono text-[10px] font-bold opacity-80">{sc.code}</p>
                    <p className="font-bold mt-0.5 leading-tight">{sc.title}</p>
                    <p className="text-[10px] opacity-75 mt-0.5">{sc.subtitle}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Live Learner Score Breakdown */}
            <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-[#064E3B]">
                  Phase 2 Learner Scorecard ({p2Totals.total} / 100 · {p2Totals.band})
                </h2>
                <span className="text-xs text-slate-500">
                  Charter Status: <strong>{p2.charter.approvalStatus}</strong> · Stakeholders: {p2Totals.interviewedStakeholders}/6
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span>MCQs</span>
                  <p className="text-lg font-bold">{p2Totals.mcqPoints} / 25</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span>Stakeholders</span>
                  <p className="text-lg font-bold">{p2Totals.investigationPoints} / 20</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span>Decisions</span>
                  <p className="text-lg font-bold">{p2Totals.decisionPoints} / 15</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span>Project Charter</span>
                  <p className="text-lg font-bold">{p2Totals.charterPoints} / 40</p>
                </div>
              </div>
            </div>

            {/* Stakeholder Interview Demo */}
            <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-3">
              <h2 className="text-sm font-bold text-[#064E3B]">
                Stakeholder Interview Demo (6 Perspectives)
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {PHASE2_STAKEHOLDERS.map((st, idx) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setDemoStakeholderIdx(idx)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      demoStakeholderIdx === idx
                        ? 'bg-[#064E3B] text-white'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {st.name}
                  </button>
                ))}
              </div>
              {(() => {
                const st = PHASE2_STAKEHOLDERS[demoStakeholderIdx] ?? PHASE2_STAKEHOLDERS[0];
                return (
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs space-y-2">
                    <p className="font-bold text-[#064E3B]">
                      {st.name} ({st.role}) — {st.perspective}
                    </p>
                    {st.questions.map((q) => (
                      <div key={q.id} className="bg-white rounded-lg p-2.5 border border-slate-200">
                        <p className="font-semibold text-slate-900">Q: {q.question}</p>
                        <p className="text-slate-600 mt-0.5">A: {q.answer}</p>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>

            {/* MCQs & Decisions Answer Keys */}
            <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-3">
              <h2 className="text-sm font-bold text-[#064E3B]">
                Phase 2 MCQ &amp; Managerial Decision Answer Keys
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {PHASE2_MCQS.map((m) => (
                  <div key={m.id} className="border border-slate-200 rounded-xl p-3 space-y-1">
                    <p className="font-bold text-[#064E3B]">
                      {m.title} · Correct: {m.correct} ({m.points} pts)
                    </p>
                    <p className="text-slate-700">{m.options[m.correct]}</p>
                    <p className="text-slate-500">{m.correctFeedback}</p>
                  </div>
                ))}
                {PHASE2_DECISIONS.map((d) => (
                  <div key={d.id} className="border border-slate-200 rounded-xl p-3 space-y-1 bg-amber-50/40">
                    <p className="font-bold text-[#0F766E]">
                      {d.title} · Correct: {d.correct} ({d.points} pts)
                    </p>
                    <p className="text-slate-700">{d.options[d.correct]}</p>
                    <p className="text-slate-500">{d.feedback}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Sample Approved Project Charter */}
            <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-2 text-xs">
              <h2 className="text-sm font-bold text-[#064E3B]">
                Sample Approved Project Charter (Facilitator Reference)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 bg-slate-50 border border-slate-200 rounded-xl p-4">
                <p className="md:col-span-2"><strong>Project Name:</strong> {SAMPLE_APPROVED_CHARTER.projectName}</p>
                <p><strong>Justification:</strong> {SAMPLE_APPROVED_CHARTER.businessJustification}</p>
                <p><strong>Problem Statement:</strong> {SAMPLE_APPROVED_CHARTER.problemStatement}</p>
                <p><strong>Objectives:</strong> {SAMPLE_APPROVED_CHARTER.objectives}</p>
                <p><strong>Success Metrics:</strong> {SAMPLE_APPROVED_CHARTER.successMetrics}</p>
                <p><strong>In-Scope:</strong> {SAMPLE_APPROVED_CHARTER.inScope}</p>
                <p><strong>Out-of-Scope:</strong> {SAMPLE_APPROVED_CHARTER.outOfScope}</p>
                <p><strong>Requirements:</strong> {SAMPLE_APPROVED_CHARTER.highLevelRequirements}</p>
                <p><strong>Risks:</strong> {SAMPLE_APPROVED_CHARTER.highLevelRisks}</p>
                <p><strong>Assumptions &amp; Constraints:</strong> {SAMPLE_APPROVED_CHARTER.assumptionsConstraints}</p>
                <p><strong>Milestones:</strong> {SAMPLE_APPROVED_CHARTER.timelineMilestones}</p>
              </div>
            </div>
          </div>
        ) : activeTab === 'northstar_p1' ? (
          <div className="space-y-6">
            {/* 1. Scene 01-07 Preview & Jump */}
            <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-[#064E3B] flex items-center gap-2">
                  <Compass className="w-4 h-4 text-[#0F766E]" />
                  Scene 01–07 Preview &amp; Jump
                </h2>
                <span className="text-[11px] font-mono text-[#17211C]/65">
                  Current Scene: 0{p1.scene} · Unlocked: {p1.unlockedScenes.join(', ')}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {PHASE1_SCENES.map((item) => {
                  const isCurrent = p1.scene === item.scene;
                  const isUnlocked = p1.unlockedScenes.includes(item.scene);
                  return (
                    <button
                      key={item.scene}
                      type="button"
                      onClick={() => handleJumpToScene(item.scene, item.drawer)}
                      className={`text-left p-3 rounded-xl border transition-colors cursor-pointer flex items-start justify-between gap-2 ${
                        isCurrent
                          ? 'bg-emerald-50 border-[#064E3B] text-[#064E3B]'
                          : 'bg-[#F5F7F6] hover:bg-emerald-50/60 border-[#064E3B]/15 text-[#17211C]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-[#064E3B] text-[#FFD43B]">
                            {item.code}
                          </span>
                          {isUnlocked && (
                            <span className="text-[10px] font-semibold text-emerald-700">Unlocked</span>
                          )}
                        </div>
                        <p className="text-xs font-bold mt-1.5 truncate">{item.title}</p>
                        <p className="text-[11px] text-[#17211C]/65 truncate">{item.subtitle}</p>
                      </div>
                      <Play className="w-3.5 h-3.5 text-[#064E3B] shrink-0 mt-1" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Live Learner Submission Inspector */}
            <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-bold text-[#064E3B] flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-[#0F766E]" />
                    Live Learner Submission Inspector
                  </h2>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      p1.phase2Locked
                        ? 'bg-amber-100 text-amber-900 border border-amber-300'
                        : 'bg-emerald-100 text-[#064E3B] border border-emerald-300'
                    }`}
                  >
                    {p1.phase2Locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                    {p1.phase2Locked ? 'Phase 2 Locked' : 'Phase 2 Unlocked'}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      p1.skippedShadowingPenaltyApplied
                        ? 'bg-red-100 text-red-800 border border-red-300'
                        : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    }`}
                  >
                    {p1.skippedShadowingPenaltyApplied
                      ? 'Skip-Shadowing Penalty Applied'
                      : 'No Skip-Shadowing Penalty'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExportPhase1Json}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#064E3B] hover:bg-[#053d2e] text-white text-xs font-bold cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export JSON
                  </button>
                  <button
                    type="button"
                    onClick={() => p1.resetPhase1()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Phase 1
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
                <div className="p-3 rounded-xl bg-[#F5F7F6] border border-[#064E3B]/10">
                  <p className="text-[11px] text-[#17211C]/65">MCQs</p>
                  <p className="text-base font-mono font-bold text-[#064E3B]">{p1Totals.mcqPoints} / 25</p>
                </div>
                <div className="p-3 rounded-xl bg-[#F5F7F6] border border-[#064E3B]/10">
                  <p className="text-[11px] text-[#17211C]/65">Investigation</p>
                  <p className="text-base font-mono font-bold text-[#064E3B]">{p1Totals.invPoints} / 15</p>
                </div>
                <div className="p-3 rounded-xl bg-[#F5F7F6] border border-[#064E3B]/10">
                  <p className="text-[11px] text-[#17211C]/65">Process Map</p>
                  <p className="text-base font-mono font-bold text-[#064E3B]">{p1Totals.processPoints} / 40</p>
                </div>
                <div className="p-3 rounded-xl bg-[#F5F7F6] border border-[#064E3B]/10">
                  <p className="text-[11px] text-[#17211C]/65">Decisions</p>
                  <p className="text-base font-mono font-bold text-[#064E3B]">{p1Totals.decisionPoints} / 20</p>
                </div>
                <div className="p-3 rounded-xl bg-[#064E3B] text-white">
                  <p className="text-[11px] text-[#FFD43B]">Total Score</p>
                  <p className="text-base font-mono font-bold">{p1Totals.total} / 100</p>
                </div>
                <div className="p-3 rounded-xl bg-[#F5F7F6] border border-[#064E3B]/10">
                  <p className="text-[11px] text-[#17211C]/65">Docs / Notes</p>
                  <p className="text-base font-mono font-bold text-[#064E3B]">
                    {p1.reviewedDocs.length}/3 · {p1.notes.length}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-emerald-50/70 border border-[#064E3B]/15 text-xs">
                <span className="font-semibold text-[#064E3B]">Performance Band: {p1Totals.band}</span>
                <span className="font-mono text-[11px] text-[#17211C]/70">
                  Reviewed Docs: {p1.reviewedDocs.length} · Notes Captured: {p1.notes.length} · Process Map Submitted:{' '}
                  {p1.processMapSubmitted ? 'Yes' : 'No'}
                </span>
              </div>
            </div>

            {/* 2. Hidden Answer Keys & Explanations */}
            <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-5">
              <h2 className="text-sm font-bold text-[#064E3B] flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#0F766E]" />
                Hidden Answer Keys &amp; Explanations
              </h2>

              {/* 5 MCQs */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                  Phase 1 MCQs ({PHASE1_MCQS.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {PHASE1_MCQS.map((q) => (
                    <div
                      key={q.id}
                      className="p-3.5 rounded-xl bg-[#F5F7F6] border border-[#064E3B]/10 space-y-1.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#064E3B]">{q.title}</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-100 text-[#064E3B] font-bold">
                          Key: {q.correct} ({q.points} pts)
                        </span>
                      </div>
                      <p className="text-[#17211C] font-medium">{q.prompt}</p>
                      <p className="text-emerald-800 font-semibold flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>
                          {q.correct}. {q.options[q.correct]}
                        </span>
                      </p>
                      <p className="text-[11px] text-[#17211C]/75">{q.correctFeedback}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* 4 Process Map Rows */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                  4×4 Process Map Answer Key ({PHASE1_PROCESS_MAP_ROWS.length} Rows)
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#064E3B]/15 text-[#17211C]/65">
                        <th className="py-2 pr-3">Stage</th>
                        <th className="py-2 pr-3">Exact Task</th>
                        <th className="py-2 pr-3">Required Info</th>
                        <th className="py-2 pr-3">Owner</th>
                        <th className="py-2">Bottleneck</th>
                      </tr>
                    </thead>
                    <tbody>
                      {PHASE1_PROCESS_MAP_ROWS.map((row) => (
                        <tr key={row.key} className="border-b border-[#064E3B]/10 align-top">
                          <td className="py-2 pr-3 font-bold text-[#064E3B] whitespace-nowrap">{row.label}</td>
                          <td className="py-2 pr-3">{row.answerKey.exactTask}</td>
                          <td className="py-2 pr-3">{row.answerKey.requiredInfo}</td>
                          <td className="py-2 pr-3 whitespace-nowrap">{row.answerKey.owner}</td>
                          <td className="py-2">{row.answerKey.bottlenecks}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 3 Decisions */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                  Executive Decisions ({PHASE1_DECISIONS.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {PHASE1_DECISIONS.map((dec) => (
                    <div
                      key={dec.id}
                      className="p-3.5 rounded-xl bg-[#F5F7F6] border border-[#064E3B]/10 space-y-1.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#064E3B]">{dec.title}</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-100 text-[#064E3B] font-bold">
                          Key: {dec.correct} ({dec.points} pts)
                        </span>
                      </div>
                      <p className="text-[#17211C] font-medium">{dec.prompt}</p>
                      <p className="text-emerald-800 font-semibold flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>
                          {dec.correct}. {dec.options[dec.correct]}
                        </span>
                      </p>
                      <p className="text-[11px] text-[#17211C]/75">{dec.feedback}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
        {/* Cohort & Live Sync Toolbar */}
        <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="font-bold text-[#064E3B]">
              {isSupabaseConfigured ? 'Supabase Realtime Cohort' : 'Local Cohort Fallback'}
            </span>
            {isSupabaseConfigured && (
              <>
                <select
                  aria-label="Select Cohort"
                  value={selectedCohort}
                  onChange={(e) => setSelectedCohort(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg border border-[#064E3B]/20 bg-[#F5F7F6] font-semibold text-[#17211C]"
                >
                  {(availableCohorts.length > 0 ? availableCohorts : ['Fall 2026']).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <div className="inline-flex rounded-lg bg-[#F5F7F6] p-0.5 border border-[#064E3B]/15">
                  <button
                    type="button"
                    onClick={() => setSelectedProject('northstar')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                      selectedProject === 'northstar' ? 'bg-[#064E3B] text-white' : 'text-[#17211C]/70'
                    }`}
                  >
                    Northstar (P1)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedProject('wispr')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                      selectedProject === 'wispr' ? 'bg-[#064E3B] text-white' : 'text-[#17211C]/70'
                    }`}
                  >
                    Wispr (P2)
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => void reloadRemoteSnapshot()}
                  disabled={remoteLoading}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#064E3B]/20 font-semibold text-[#064E3B] hover:bg-[#F5F7F6] cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${remoteLoading ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
              </>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => {
                if (isSupabaseConfigured && remoteSnapshot) {
                  exportCsvDownload(
                    `learners-${selectedCohort}-${selectedProject}.csv`,
                    [
                      'Learner',
                      'Email',
                      'Cohort',
                      'Run Mode',
                      'Status',
                      'Phase',
                      'Resolution Time (h)',
                      'Price/Complaint ($)',
                      'Margin (%)',
                      'Budget ($)',
                      'Days Left',
                      'Client Trust (%)',
                      'Team Morale (%)',
                      'Wrong Fraud',
                      'Updated At',
                    ],
                    remoteSnapshot.runs.map((r) => [
                      r.learnerName,
                      r.learnerEmail,
                      r.cohort,
                      r.runMode,
                      r.status,
                      r.currentPhase,
                      r.resolutionTime,
                      r.pricePerComplaint,
                      r.deliveryMargin,
                      r.budget,
                      r.daysRemaining,
                      r.clientTrust,
                      r.teamMorale,
                      r.wrongFraudDecisions,
                      r.updatedAt,
                    ])
                  );
                } else {
                  exportCsvDownload(
                    'learners-local-cohort.csv',
                    ['Learner', 'Team', 'Run Mode', 'Phase', 'Trust', 'Morale', 'Budget', 'Decisions'],
                    learners.map((l) => [
                      l.name,
                      l.team,
                      l.runMode ?? 'graded',
                      l.phaseLabel,
                      l.trust,
                      l.morale,
                      l.budget,
                      l.decisionCount,
                    ])
                  );
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#064E3B] text-white font-bold hover:bg-[#0F766E] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export Learners CSV
            </button>
            <button
              type="button"
              onClick={() => {
                if (isSupabaseConfigured && remoteSnapshot) {
                  exportCsvDownload(
                    `decisions-${selectedCohort}-${selectedProject}.csv`,
                    [
                      'Learner',
                      'Email',
                      'Run Mode',
                      'Phase',
                      'Decision Key',
                      'Option Key',
                      'Option Label',
                      'Certification',
                      'Type',
                      'Timestamp',
                    ],
                    remoteSnapshot.decisions.map((d) => [
                      d.learnerName,
                      d.learnerEmail,
                      d.runMode,
                      d.phase,
                      d.decisionKey,
                      d.optionKey,
                      d.optionLabel,
                      d.certification,
                      d.decisionType,
                      d.createdAt,
                    ])
                  );
                } else {
                  const flatRows = learners.flatMap((l) =>
                    l.decisions.map((d) => [l.name, l.team, d.phase, d.certification, d.type, d.choiceLabel, d.timestamp])
                  );
                  exportCsvDownload(
                    'decisions-local-cohort.csv',
                    ['Learner', 'Team', 'Phase', 'Certification', 'Type', 'Choice', 'Timestamp'],
                    flatRows
                  );
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#064E3B]/25 text-[#064E3B] font-bold hover:bg-[#F5F7F6] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export Decisions CSV
            </button>
          </div>
        </div>
        {remoteError && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 font-medium">
            {remoteError}
          </div>
        )}

        {/* (a) Phase Lock Controls */}
        {(() => {
          const lockEnabled = isSupabaseConfigured
            ? (remoteSnapshot?.phaseLockEnabled ?? true)
            : cohort.phaseLockEnabled;
          const unlockedPhaseNum = isSupabaseConfigured
            ? (remoteSnapshot?.unlockedPhase ?? 0)
            : cohort.unlockedPhase;

          const applyPhaseLock = async (enabled: boolean, phase: number) => {
            if (isSupabaseConfigured && selectedCohort) {
              const res = await setRemoteCohortPhaseLock(selectedCohort, selectedProject, enabled, phase);
              if (!res.ok) setRemoteError(res.error || 'Failed to update cohort lock.');
              else await reloadRemoteSnapshot();
            } else {
              setCohortPhaseLock(enabled, phase);
            }
          };

          return (
            <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {lockEnabled ? (
                    <Lock className="w-4 h-4 text-amber-600" />
                  ) : (
                    <Unlock className="w-4 h-4 text-[#064E3B]" />
                  )}
                  <h2 className="text-sm font-bold text-[#064E3B]">
                    Cohort Phase Lock (
                    {lockEnabled
                      ? unlockedPhaseNum === 0
                        ? 'All Phases Locked'
                        : `Unlocked up to Phase ${unlockedPhaseNum}`
                      : 'All Phases Open'}
                    )
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void applyPhaseLock(true, 0)}
                    className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-800 border border-red-200 text-xs font-bold cursor-pointer"
                  >
                    Lock All
                  </button>
                  <button
                    type="button"
                    onClick={() => void applyPhaseLock(!lockEnabled, unlockedPhaseNum)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                      lockEnabled
                        ? 'bg-amber-100 text-amber-900 border border-amber-300'
                        : 'bg-[#064E3B] text-white'
                    }`}
                  >
                    {lockEnabled ? 'Disable Phase Lock' : 'Enable Phase Lock'}
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((p) => {
                  const isOpen = !lockEnabled || p <= unlockedPhaseNum;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => void applyPhaseLock(true, p)}
                      className={`py-2 px-2.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                        isOpen
                          ? 'bg-emerald-50 border-[#064E3B] text-[#064E3B]'
                          : 'bg-[#F5F7F6] border-[#064E3B]/15 text-[#17211C]/60'
                      }`}
                    >
                      Unlock Phase {p}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* (b) Live Learner Dashboard */}
        <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#064E3B] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#0F766E]" />
              Live Learner Dashboard (
              {isSupabaseConfigured ? (remoteSnapshot?.runs.length ?? 0) : learners.length} runs)
            </h2>
            <span className="text-[11px] text-red-700 font-semibold">
              Red highlight = Danger (Trust &lt; 50%, Morale &lt; 50%, or Wrong Fraud &gt; 0)
            </span>
          </div>

          {isSupabaseConfigured ? (
            !remoteSnapshot || remoteSnapshot.runs.length === 0 ? (
              <p className="text-xs text-[#17211C]/60">
                No learner runs recorded yet for cohort {selectedCohort} ({selectedProject}).
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#064E3B]/15 text-[#17211C]/60">
                      <th className="py-2 pr-3">Learner</th>
                      <th className="py-2 pr-3">Run / Status</th>
                      <th className="py-2 pr-3">Phase</th>
                      <th className="py-2 pr-3">Res. Time</th>
                      <th className="py-2 pr-3">Price</th>
                      <th className="py-2 pr-3">Margin</th>
                      <th className="py-2 pr-3">Budget</th>
                      <th className="py-2 pr-3">Days</th>
                      <th className="py-2 pr-3">Trust</th>
                      <th className="py-2 pr-3">Morale</th>
                      <th className="py-2 pr-3">Fraud Err</th>
                      <th className="py-2">Outputs</th>
                    </tr>
                  </thead>
                  <tbody>
                    {remoteSnapshot.runs.map((r) => {
                      const inDanger =
                        r.clientTrust < 50 || r.teamMorale < 50 || r.wrongFraudDecisions > 0;
                      const outCount = remoteSnapshot.outputsByRun[r.runId]?.length ?? 0;
                      return (
                        <tr
                          key={r.runId}
                          className={`border-b border-[#064E3B]/10 ${
                            inDanger ? 'bg-red-50 text-red-900' : ''
                          }`}
                        >
                          <td className="py-2 pr-3 font-bold">
                            <div className="flex items-center gap-1.5">
                              {inDanger && <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0" />}
                              <div>
                                <p>{r.learnerName}</p>
                                {r.learnerEmail && (
                                  <p className="text-[10px] font-normal opacity-70">{r.learnerEmail}</p>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="py-2 pr-3">
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                                r.runMode === 'practice'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-emerald-100 text-[#064E3B]'
                              }`}
                            >
                              {r.runMode} · {r.status}
                            </span>
                          </td>
                          <td className="py-2 pr-3">{r.phaseLabel}</td>
                          <td className="py-2 pr-3 font-mono">{r.resolutionTime}h</td>
                          <td className="py-2 pr-3 font-mono">${r.pricePerComplaint}</td>
                          <td className="py-2 pr-3 font-mono">{r.deliveryMargin}%</td>
                          <td className="py-2 pr-3 font-mono">${r.budget.toLocaleString('en-US')}</td>
                          <td className="py-2 pr-3 font-mono">{r.daysRemaining}d</td>
                          <td className="py-2 pr-3 font-mono font-bold">{r.clientTrust}%</td>
                          <td className="py-2 pr-3 font-mono font-bold">{r.teamMorale}%</td>
                          <td className="py-2 pr-3 font-mono font-bold">{r.wrongFraudDecisions}</td>
                          <td className="py-2">
                            <button
                              type="button"
                              onClick={() => setInspectedRun(r)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#064E3B]/10 hover:bg-[#064E3B]/20 text-[#064E3B] font-bold text-[11px] cursor-pointer"
                            >
                              <Eye className="w-3 h-3" />
                              Inspect ({outCount})
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )
          ) : learners.length === 0 ? (
            <p className="text-xs text-[#17211C]/60">
              No learners active yet. Open the simulation in another tab to see live updates.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#064E3B]/15 text-[#17211C]/60">
                    <th className="py-2 pr-3">Learner</th>
                    <th className="py-2 pr-3">Run</th>
                    <th className="py-2 pr-3">Phase</th>
                    <th className="py-2 pr-3">Res. Time</th>
                    <th className="py-2 pr-3">Price</th>
                    <th className="py-2 pr-3">Margin</th>
                    <th className="py-2 pr-3">Budget</th>
                    <th className="py-2 pr-3">Days</th>
                    <th className="py-2 pr-3">Trust</th>
                    <th className="py-2 pr-3">Morale</th>
                    <th className="py-2">Fraud Err</th>
                  </tr>
                </thead>
                <tbody>
                  {learners.map((l) => {
                    const inDanger =
                      l.trust < 50 || l.morale < 50 || (l.wrongFraudDecisions ?? 0) > 0;
                    return (
                      <tr
                        key={l.id}
                        className={`border-b border-[#064E3B]/10 ${
                          inDanger ? 'bg-red-50 text-red-900' : ''
                        }`}
                      >
                        <td className="py-2 pr-3 font-bold">
                          <div className="flex items-center gap-1.5">
                            {inDanger && <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0" />}
                            <span>{l.name} ({l.team})</span>
                          </div>
                        </td>
                        <td className="py-2 pr-3">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                              l.runMode === 'practice'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-[#064E3B]'
                            }`}
                          >
                            {l.runMode ?? 'graded'}
                          </span>
                        </td>
                        <td className="py-2 pr-3">{l.phaseLabel}</td>
                        <td className="py-2 pr-3 font-mono">{l.researchTime}h</td>
                        <td className="py-2 pr-3 font-mono">${l.costPerComplaint ?? 12}</td>
                        <td className="py-2 pr-3 font-mono">{l.deliveryMargin ?? 22}%</td>
                        <td className="py-2 pr-3 font-mono">${l.budget.toLocaleString('en-US')}</td>
                        <td className="py-2 pr-3 font-mono">{l.daysRemaining ?? 30}d</td>
                        <td className="py-2 pr-3 font-mono font-bold">{l.trust}%</td>
                        <td className="py-2 pr-3 font-mono font-bold">{l.morale}%</td>
                        <td className="py-2 font-mono font-bold">{l.wrongFraudDecisions ?? 0}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Inspected Learner Outputs & Decisions Modal */}
        {inspectedRun && remoteSnapshot && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl border border-[#064E3B]/20">
              <div className="bg-[#064E3B] text-white px-5 py-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-mono text-[#FFD43B] uppercase">
                    Learner Deliverable Inspector · {inspectedRun.runMode} ({inspectedRun.status})
                  </p>
                  <h3 className="text-base font-bold">
                    {inspectedRun.learnerName} · Phase {inspectedRun.currentPhase}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectedRun(null)}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-5 overflow-y-auto space-y-4 text-xs">
                <div className="space-y-2">
                  <h4 className="font-bold text-[#064E3B] uppercase tracking-wider text-[11px]">
                    Saved Outputs ({(remoteSnapshot.outputsByRun[inspectedRun.runId] ?? []).length})
                  </h4>
                  {(remoteSnapshot.outputsByRun[inspectedRun.runId] ?? []).length === 0 ? (
                    <p className="text-[#17211C]/60">No phase outputs saved yet.</p>
                  ) : (
                    (remoteSnapshot.outputsByRun[inspectedRun.runId] ?? []).map((out) => (
                      <div key={out.id} className="p-3 rounded-xl bg-[#F5F7F6] border border-[#064E3B]/10 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#064E3B]">
                            Phase {out.phase} · {out.outputKey}
                          </span>
                          <span className="text-[10px] font-mono text-[#17211C]/60">
                            {new Date(out.updatedAt).toLocaleString()}
                          </span>
                        </div>
                        <pre className="text-[11px] font-mono bg-white p-2.5 rounded-lg border border-[#064E3B]/10 overflow-x-auto max-h-56">
                          {JSON.stringify(out.content, null, 2)}
                        </pre>
                      </div>
                    ))
                  )}
                </div>
                <div className="space-y-2">
                  <h4 className="font-bold text-[#064E3B] uppercase tracking-wider text-[11px]">
                    Decision History
                  </h4>
                  {remoteSnapshot.decisions
                    .filter((d) => d.runId === inspectedRun.runId)
                    .map((d) => (
                      <div key={d.id} className="p-2.5 rounded-lg bg-[#F5F7F6] flex items-center justify-between gap-2">
                        <span>
                          <strong>P{d.phase} · {d.decisionKey}:</strong> {d.optionLabel}
                        </span>
                        <span className="text-[10px] font-mono text-[#17211C]/60 shrink-0">
                          {new Date(d.createdAt).toLocaleTimeString()}
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* (c) Class Split View */}
        <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-3">
          <h2 className="text-sm font-bold text-[#064E3B] flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#0F766E]" />
            Live Class Split View (% of Cohort per Decision)
          </h2>
          {isSupabaseConfigured ? (
            !remoteSnapshot || remoteSnapshot.splits.length === 0 ? (
              <p className="text-xs text-[#17211C]/60">
                Decision splits appear here in real time as learners submit choices in this cohort.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {Object.entries(
                  remoteSnapshot.splits.reduce<Record<string, typeof remoteSnapshot.splits>>((acc, row) => {
                    const groupKey = `Phase ${row.phase} · ${row.decisionKey}`;
                    if (!acc[groupKey]) acc[groupKey] = [];
                    acc[groupKey].push(row);
                    return acc;
                  }, {})
                ).map(([groupKey, items]) => (
                  <div key={groupKey} className="p-3 rounded-xl bg-[#F5F7F6] border border-[#064E3B]/10 space-y-2 text-xs">
                    <p className="font-mono font-bold text-[#064E3B]">{groupKey}</p>
                    {items.map((row) => (
                      <div key={`${groupKey}-${row.optionKey}`} className="space-y-1">
                        <div className="flex justify-between gap-2 text-[11px]">
                          <span className="truncate">{row.optionLabel}</span>
                          <span className="font-mono font-bold shrink-0">
                            {row.pct}% ({row.voteCount}/{row.totalVotes})
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-white overflow-hidden">
                          <div className="h-full bg-[#0F766E]" style={{ width: `${row.pct}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )
          ) : splitEntries.length === 0 ? (
            <p className="text-xs text-[#17211C]/60">
              Decision splits appear here in real time as learners answer in the simulation.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {splitEntries.map(([nodeId, choices]) => {
                const list = Object.entries(choices);
                const total = list.reduce((acc, [, v]) => acc + v.count, 0) || 1;
                return (
                  <div key={nodeId} className="p-3 rounded-xl bg-[#F5F7F6] border border-[#064E3B]/10 space-y-2 text-xs">
                    <p className="font-mono font-bold text-[#064E3B]">{nodeId}</p>
                    {list.map(([cid, info]) => {
                      const pct = Math.round((info.count / total) * 100);
                      return (
                        <div key={cid} className="space-y-1">
                          <div className="flex justify-between gap-2 text-[11px]">
                            <span className="truncate">{info.label}</span>
                            <span className="font-mono font-bold shrink-0">{pct}% ({info.count})</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-white overflow-hidden">
                            <div className="h-full bg-[#0F766E]" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Live Feedback & MCQs */}
        {(() => {
          const liveCustomMcqs = isSupabaseConfigured
            ? (remoteSnapshot?.customMcqs ?? [])
            : cohort.customMcqs;
          const liveActiveMcq = isSupabaseConfigured
            ? (remoteSnapshot?.activeMcq ?? null)
            : cohort.activeMcq;
          const liveResponses = isSupabaseConfigured
            ? (remoteSnapshot?.mcqResponses ?? [])
            : cohort.responses;
          const liveAllMcqs = [...SEEDED_MCQS, ...liveCustomMcqs];

          return (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-3 text-xs">
                <h2 className="text-sm font-bold text-[#064E3B]">Broadcast Mentor Feedback</h2>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    placeholder="Send live Zoom feedback to all learners..."
                    className="flex-1 px-3 py-2 rounded-xl border border-[#064E3B]/20"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (isSupabaseConfigured && selectedCohort) {
                        void sendRemoteMentorFeedback(selectedCohort, selectedProject, feedbackText).then(() =>
                          reloadRemoteSnapshot()
                        );
                      } else {
                        sendMentorFeedback(feedbackText);
                      }
                      setFeedbackText('');
                    }}
                    className="px-3.5 py-2 rounded-xl bg-[#064E3B] text-white font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Send
                  </button>
                </div>
                <div className="space-y-2 pt-2 border-t border-[#064E3B]/10">
                  <p className="font-bold text-[#064E3B]">Push Live MCQ</p>
                  {liveAllMcqs.map((m) => (
                    <div key={m.id} className="flex items-center justify-between gap-2 p-2 rounded-lg bg-[#F5F7F6]">
                      <span className="truncate font-medium">{m.question}</span>
                      <button
                        type="button"
                        onClick={() => {
                          if (isSupabaseConfigured && selectedCohort) {
                            void pushRemoteLiveMcq(selectedCohort, selectedProject, m, false).then(() =>
                              reloadRemoteSnapshot()
                            );
                          } else {
                            pushLiveMcq(m);
                          }
                        }}
                        className="px-2.5 py-1 rounded bg-[#FFD43B] text-[#17211C] font-bold shrink-0 cursor-pointer"
                      >
                        Push
                      </button>
                    </div>
                  ))}
                  {liveActiveMcq && (
                    <div className="space-y-2 pt-1">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (isSupabaseConfigured && selectedCohort) {
                              void revealRemoteLiveMcq(selectedCohort, selectedProject).then(() =>
                                reloadRemoteSnapshot()
                              );
                            } else {
                              revealLiveMcq();
                            }
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#0F766E] text-white font-bold cursor-pointer"
                        >
                          Reveal Answer ({liveResponses.length} replies)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (isSupabaseConfigured && selectedCohort) {
                              void closeRemoteLiveMcq(selectedCohort, selectedProject).then(() =>
                                reloadRemoteSnapshot()
                              );
                            } else {
                              closeLiveMcq();
                            }
                          }}
                          className="px-3 py-1.5 rounded-lg border border-[#064E3B]/20 font-semibold cursor-pointer"
                        >
                          Close MCQ
                        </button>
                      </div>
                      {liveResponses.length > 0 && (
                        <div className="p-2.5 rounded-lg bg-[#F5F7F6] space-y-1 text-[11px]">
                          {liveResponses.map((r) => (
                            <div key={r.learnerId} className="flex items-center justify-between gap-2">
                              <span className="font-semibold">
                                {r.learnerName}: Option {r.option}
                              </span>
                              {r.rationale && (
                                <span className="truncate text-[#17211C]/70">{r.rationale}</span>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-2.5 text-xs">
                <h2 className="text-sm font-bold text-[#064E3B] flex items-center gap-1.5">
                  <Plus className="w-4 h-4" />
                  Create Custom Live MCQ
                </h2>
                <input
                  type="text"
                  value={qText}
                  onChange={(e) => setQText(e.target.value)}
                  placeholder="Question..."
                  className="w-full px-3 py-1.5 rounded-lg border border-[#064E3B]/20"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input value={optA} onChange={(e) => setOptA(e.target.value)} placeholder="Option A" className="px-2.5 py-1.5 rounded-lg border border-[#064E3B]/20" />
                  <input value={optB} onChange={(e) => setOptB(e.target.value)} placeholder="Option B" className="px-2.5 py-1.5 rounded-lg border border-[#064E3B]/20" />
                  <input value={optC} onChange={(e) => setOptC(e.target.value)} placeholder="Option C" className="px-2.5 py-1.5 rounded-lg border border-[#064E3B]/20" />
                  <input value={optD} onChange={(e) => setOptD(e.target.value)} placeholder="Option D" className="px-2.5 py-1.5 rounded-lg border border-[#064E3B]/20" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">Optimal:</span>
                  {(['A', 'B', 'C', 'D'] as LiveMcqOptionKey[]).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setOptimal(k)}
                      className={`px-2 py-1 rounded font-bold cursor-pointer ${
                        optimal === k ? 'bg-[#064E3B] text-white' : 'bg-[#F5F7F6]'
                      }`}
                    >
                      {k}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  placeholder="Debrief explanation..."
                  className="w-full px-3 py-1.5 rounded-lg border border-[#064E3B]/20"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!qText.trim() || !optA.trim() || !optB.trim()) return;
                    const mcq = {
                      id: `custom-${Date.now()}`,
                      question: qText.trim(),
                      options: { A: optA, B: optB, C: optC || 'N/A', D: optD || 'N/A' },
                      optimal,
                      explanation: explanation || 'Mentor debrief.',
                    };
                    if (isSupabaseConfigured && selectedCohort) {
                      void pushRemoteLiveMcq(selectedCohort, selectedProject, mcq, true).then(() =>
                        reloadRemoteSnapshot()
                      );
                    } else {
                      addCustomMcq(mcq);
                      pushLiveMcq(mcq);
                    }
                    setQText('');
                    setOptA('');
                    setOptB('');
                    setOptC('');
                    setOptD('');
                    setExplanation('');
                  }}
                  className="w-full py-2 rounded-xl bg-[#FFD43B] hover:bg-[#fcc419] text-[#17211C] font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Save & Push Custom MCQ Live
                </button>
              </div>
            </div>
          );
        })()}
          </>
        )}
      </div>
    </div>
  );
};
