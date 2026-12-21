import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Award,
  BarChart3,
  BookOpen,
  Briefcase,
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Copy,
  FileSearch,
  HelpCircle,
  Maximize2,
  RotateCcw,
  Settings,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  TrendingUp,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  QualityPreset,
  getDialogueNode,
  useSimulationStore,
} from '../store/useSimulationStore';
import {
  CertificationName,
  V1_PROTOTYPE_ACCOUNTS,
} from '../dialogue/wisprMissions';
import { NORTHSTAR_SAMPLE_COMPLAINTS } from '../dialogue/northstarMissions';
import { useNorthstarPhase1Store } from '../store/useNorthstarPhase1Store';
import { useNorthstarPhase2Store } from '../store/useNorthstarPhase2Store';
import { useNorthstarPhase3Store } from '../store/useNorthstarPhase3Store';
import { useNorthstarPhase4Store } from '../store/useNorthstarPhase4Store';
import { useNorthstarPhase5Store } from '../store/useNorthstarPhase5Store';
import { useNorthstarPhase6Store, computePhase6Totals } from '../store/useNorthstarPhase6Store';
import { useNorthstarPhase7Store, computePhase7Totals } from '../store/useNorthstarPhase7Store';
import { useNorthstarPhase8Store, computePhase8Totals } from '../store/useNorthstarPhase8Store';
import { PHASE6_MCQS, PHASE6_DECISIONS } from '../data/northstarPhase6Data';
import { PHASE7_MCQS } from '../data/northstarPhase7Data';
import { PHASE1_DECISIONS, PHASE1_MCQS } from '../data/northstarPhase1Data';
import { PHASE2_DECISIONS, PHASE2_MCQS, PHASE2_STAKEHOLDERS } from '../data/northstarPhase2Data';
import { PHASE3_DECISIONS, PHASE3_MCQS } from '../data/northstarPhase3Data';
import { PHASE4_DECISIONS, PHASE4_MCQS } from '../data/northstarPhase4Data';
import { PHASE5_DECISIONS, PHASE5_MCQS } from '../data/northstarPhase5Data';
import { CHARACTERS } from '../company-data/officeLayout';
import { NORTHSTAR_CHARACTERS } from '../company-data/northstarLayout';
import { officeAudio } from '../audio/officeAudio';
import { isSupabaseConfigured } from '../lib/supabaseClient';
import { getAuthSession, LmsAuthProfile, subscribeAuthSession } from '../store/authSession';
import {
  CohortSharedState,
  LiveMcqOptionKey,
  getCohortState,
  getOrCreateLearnerId,
  isCohortPhaseUnlocked,
  subscribeCohortState,
} from '../store/cohortSync';
import {
  getRemoteSyncStatus,
  RemoteSyncStatus,
  subscribeRemoteSyncStatus,
} from '../store/remotePersistence';
import { submitLiveMcqResponseRemote } from '../store/syncAdapter';

type DrawerTab = 'journal' | 'evidence' | 'team' | 'workspace' | 'settings' | null;

const ALL_CERTIFICATIONS: CertificationName[] = [
  'Generative AI Fundamentals',
  'AI Agents and Orchestration',
  'AI Native Project Management',
  'AI Product Management',
];

const NORTHSTAR_CERTIFICATIONS: CertificationName[] = [
  'AI Foundation',
  'AI Agents & Orchestration',
  'AI-Native Project Management',
  'AI-Native Product Management',
];

const CERTIFICATION_BRIEFS: Record<
  CertificationName,
  { focus: string; phases: string; tip: string }
> = {
  'AI Foundation': {
    focus: 'LLM model selection, tokens, rulebook prompting, and cost/speed trade-offs.',
    phases: 'Phase 3',
    tip: 'Right-sized models + Kavita’s fraud rulebook beat both cheapest ($2) and biggest ($9) models.',
  },
  'AI Agents & Orchestration': {
    focus: 'n8n workflow guardrails, human approval branches, context summarization, and injection defense.',
    phases: 'Phase 5',
    tip: 'AI only tags & drafts; Sneha approves money >$500 and Imran handles all fraud.',
  },
  'AI-Native Project Management': {
    focus: 'As-is shadowing, Triple Constraint (Scope/Time/Cost), outcome pricing, and resisting old-model reflexes.',
    phases: 'Phases 1 & 2',
    tip: 'Don’t cut hourly rates and add analysts—redesign delivery with AI + per-complaint pricing.',
  },
  'AI-Native Product Management': {
    focus: 'Human/agent task maps, 3 Stop Rules, analyst reskilling transition, and Boardroom defense.',
    phases: 'Phases 4 & 6',
    tip: 'Publish the Reskilling Plan early so Meera & the 59 analysts stay engaged.',
  },
  'Generative AI Fundamentals': {
    focus: 'Prompt engineering (CO-STAR), model tiering, latency (<5s), and token cost control.',
    phases: 'Phase 2',
    tip: 'Avoid raw context stuffing and add domain caching to stop token blowouts.',
  },
  'AI Agents and Orchestration': {
    focus: 'Multi-zone n8n workflows, RBAC schema isolation, and Human-in-the-Loop approval gates.',
    phases: 'Phase 4',
    tip: 'Never rely on keyword blocklists alone or auto-send to Fortune 500s without approval.',
  },
  'AI Native Project Management': {
    focus: 'Project charters, Human–Agent RACI, MoSCoW prioritization, and crisis scope control.',
    phases: 'Phase 3 (+ Scope Creeps)',
    tip: 'Protect sprint timelines by deferring unbudgeted requests to V4.',
  },
  'AI Product Management': {
    focus: 'User discovery, uncoached usability testing, adoption recovery, and Boardroom ROI.',
    phases: 'Phases 1, 5 & 6',
    tip: 'Verify real rep workflows first and keep prep time ≤ 10 min/account.',
  },
};

const PHASE_BRIEFS: Record<number, { goal: string; watchOut: string }> = {
  1: {
    goal: 'Interview Tanay & Priya to uncover why sales prep takes 40 min/account.',
    watchOut: 'Don’t jump straight into coding before observing Priya’s 3-tab workflow.',
  },
  2: {
    goal: 'Design the LLM pipeline with Karan & handle Rahul’s first scope request.',
    watchOut: 'Watch for uncached token blowouts and unbudgeted LinkedIn auto-DMs.',
  },
  3: {
    goal: 'Lock the Charter & RACI with Arjun, fix the 18-month stale crisis, and manage Tanay.',
    watchOut: 'Use >90-day freshness filters and MoSCoW trade-offs to protect the Friday pilot.',
  },
  4: {
    goal: 'Wire the 4-zone n8n agent with Karan & lock RBAC + Human Approval with Neha.',
    watchOut: 'Patch prompt-injection leaks at the schema level, not with keyword lists.',
  },
  5: {
    goal: 'Recover Priya from Shadow Excel and log her uncoached V3 FlowPulse usability trial.',
    watchOut: 'Pair with Riya & Arjun on schema validation so research time hits ≤ 10m.',
  },
  6: {
    goal: 'Present your 7-Day Pilot Scorecard and defend ROI & scaling in the Boardroom.',
    watchOut: 'You need Trust ≥ 45%, Budget > ₹0, Timeline > 0d, and 0 unresolved failures.',
  },
};

const WALKTHROUGH_STEPS = [
  {
    title: '1/3 · Phase & Certification Tracker',
    body: 'The top-left badge shows your active Phase (1–6) and Official Certification. Click the yellow certification pill anytime to read what that certification tests and what to do next.',
  },
  {
    title: '2/3 · Exploring the 3D Office',
    body: 'Click anywhere on the oak floor to walk, or click the yellow "Go to ..." button (or any teammate with a ! badge) to start a conversation. Use WASD to pan, O for overview, and R to reset camera.',
  },
  {
    title: '3/3 · Decisions, Scope Creeps & Guardrails',
    body: 'Your choices drive Budget, Timeline, Trust, Morale, and Research Time (40m → ≤10m). Defend against Scope Creeps and resolve Production/Security Failures to pass the Phase 6 Boardroom Gate!',
  },
];

export const GameHud: React.FC<{ workspaceOpenNonce?: number }> = ({
  workspaceOpenNonce = 0,
}) => {
  const {
    activeProject,
    day,
    currentPhase,
    phaseLabel,
    activeCertificationBadge,
    simulatedTime,
    currentMission,
    budget,
    daysRemaining,
    trust,
    morale,
    researchTime,
    targetResearchTime,
    costPerComplaint,
    deliveryMargin,
    runMode,
    progress,
    activeDialogueNodeId,
    availableMissionChar,
    lastConsequence,
    onboardingDismissed,
    journal,
    decisionLog,
    evidence,
    initialAccountChoice,
    usabilityLog,
    scopeCreepsAccepted,
    activeFailures,
    privacyBreaches,
    v1Unlocked,
    v2Unlocked,
    v3Unlocked,
    simulationCompleted,
    pilotHalted,
    qualityPreset,
    audioEnabled,
    playerCustomization,
    learnerTeam,
    interactWithCharacter,
    walkToPoint,
    selectDialogueChoice,
    completePhase5Usability,
    submitBoardroomDefense,
    savePostMortemAndReplay,
    replayFromLastGate,
    closeDialogue,
    clearConsequence,
    dismissOnboarding,
    dismissCompletionModal,
    backToProjects,
    resetSimulation,
    setQualityPreset,
    toggleAudio,
    triggerCameraOverview,
    triggerCameraReset,
  } = useSimulationStore();

  const [drawer, setDrawer] = useState<DrawerTab>(null);
  const [workspaceTab, setWorkspaceTab] = useState<'v1' | 'v2' | 'v3'>('v1');
  const [journalTab, setJournalTab] = useState<'timeline' | 'decisions'>('decisions');
  const [metricsExpanded, setMetricsExpanded] = useState(false);
  const [copiedLog, setCopiedLog] = useState(false);
  const [showCertBrief, setShowCertBrief] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [tourOpen, setTourOpen] = useState(false);
  const [cohortState, setCohortState] = useState<CohortSharedState>(() =>
    getCohortState()
  );
  const [auth, setAuth] = useState<LmsAuthProfile>(() => getAuthSession());
  const [syncStatus, setSyncStatus] = useState<RemoteSyncStatus>(() => getRemoteSyncStatus());
  const [selectedMcqOption, setSelectedMcqOption] =
    useState<LiveMcqOptionKey | null>(null);
  const [mcqRationale, setMcqRationale] = useState('');
  const [dismissedFeedback, setDismissedFeedback] = useState<string | null>(
    null
  );
  const [postMortemInput, setPostMortemInput] = useState('');
  const [renewalChoice, setRenewalChoice] = useState<
    'Renew as is' | 'Renew smaller' | 'Do not renew'
  >('Renew smaller');
  const [defenseText, setDefenseText] = useState('');

  // Phase 5 Usability Test form state
  const [usabilityTime, setUsabilityTime] = useState(7);
  const [usabilityOverride, setUsabilityOverride] = useState(
    'Overrode stale Account C; prioritized Account B'
  );
  const [usabilityConfusion, setUsabilityConfusion] = useState(
    'Source date badge needed higher contrast'
  );

  useEffect(() => {
    if (workspaceOpenNonce > 0) {
      setDrawer('workspace');
      setWorkspaceTab(v3Unlocked ? 'v3' : v2Unlocked ? 'v2' : 'v1');
    }
  }, [workspaceOpenNonce, v2Unlocked, v3Unlocked]);

  useEffect(() => {
    officeAudio.setEnabled(audioEnabled);
  }, [audioEnabled]);

  useEffect(() => {
    const unsubCohort = subscribeCohortState((next) => {
      setCohortState(next);
    });
    const unsubAuth = subscribeAuthSession(setAuth);
    const unsubSync = subscribeRemoteSyncStatus(setSyncStatus);
    return () => {
      unsubCohort();
      unsubAuth();
      unsubSync();
    };
  }, []);

  useEffect(() => {
    setSelectedMcqOption(null);
    setMcqRationale('');
  }, [cohortState.activeMcq?.id]);

  const isNorthstar = activeProject === 'northstar';
  const p1Full = useNorthstarPhase1Store();
  const p2Full = useNorthstarPhase2Store();
  const p3Full = useNorthstarPhase3Store();
  const p4Full = useNorthstarPhase4Store();
  const p5Full = useNorthstarPhase5Store();
  const p6Full = useNorthstarPhase6Store();
  const p7Full = useNorthstarPhase7Store();
  const p8Full = useNorthstarPhase8Store();
  const p1Scene = p1Full.scene;
  const p1AssignmentAccepted = p1Full.assignmentAccepted;
  const p1ActiveDrawer = p1Full.activeDrawer;
  const p2Active = p2Full.phase2Active;
  const p2Scene = p2Full.scene;
  const p2ActiveDrawer = p2Full.activeDrawer;
  const p3Active = p3Full.phase3Active;
  const p3Scene = p3Full.scene;
  const p3ActiveDrawer = p3Full.activeDrawer;
  const p4Active = p4Full.phase4Active;
  const p4Scene = p4Full.scene;
  const p4ActiveDrawer = p4Full.activeDrawer;
  const p5Active = p5Full.phase5Active;
  const p5Scene = p5Full.scene;
  const p5ActiveDrawer = p5Full.activeDrawer;
  const p6Active = p6Full.phase6Active;
  const p6Scene = p6Full.scene;
  const p7Active = p7Full.phase7Active;
  const p7Scene = p7Full.scene;
  const p8Active = p8Full.phase8Active;
  const p8Scene = p8Full.scene;

  const northstarDecisions = [
    ...PHASE1_MCQS.filter((m) => Boolean(p1Full.mcqAnswers[m.id]?.latestAttempt)).map((m) => {
      const a = p1Full.mcqAnswers[m.id];
      return {
        id: `p1_${m.id}`,
        phase: 'Phase 1',
        certification: m.competencyLabel.split(' · ')[0] || 'AI-Native Project Management',
        type: 'decision' as const,
        choiceLabel: `${m.title}: Option ${a.latestAttempt}`,
        impactSummary: a.isCorrectLatest
          ? `Aligned (+${a.isCorrectFirstTry ? m.points : Math.max(3, m.points - 1)} pts)`
          : 'Needs revision',
        timestamp: 'Phase 1',
      };
    }),
    ...(p1Full.processMapSubmitted
      ? [
          {
            id: 'p1_map',
            phase: 'Phase 1',
            certification: 'AI-Native Project Management',
            type: 'decision' as const,
            choiceLabel: '4×4 As-Is Process Map Submitted',
            impactSummary: `Score: ${p1Full.processMapScore}/40 pts${p1Full.skippedShadowingPenaltyApplied ? ' (-5d / -10% Trust skip penalty)' : ''}`,
            timestamp: 'Scene 05',
          },
        ]
      : []),
    ...PHASE1_DECISIONS.filter((d) => Boolean(p1Full.decisionAnswers[d.id]?.latestAttempt)).map((d) => {
      const a = p1Full.decisionAnswers[d.id];
      return {
        id: `p1_${d.id}`,
        phase: 'Phase 1',
        certification: 'AI-Native Product Management',
        type: 'decision' as const,
        choiceLabel: `${d.title}: Option ${a.latestAttempt}`,
        impactSummary: `${a.isCorrectLatest ? `Aligned (+${d.points} pts)` : 'Review rationale'}${a.justification ? ` · "${a.justification}"` : ''}`,
        timestamp: 'Scene 06',
      };
    }),
    ...PHASE2_MCQS.filter((m) => Boolean(p2Full.mcqAnswers[m.id]?.latestAttempt)).map((m) => {
      const a = p2Full.mcqAnswers[m.id];
      return {
        id: `p2_${m.id}`,
        phase: 'Phase 2',
        certification: m.competencyLabel.split(' · ')[0] || 'AI-Native Project Management',
        type: 'decision' as const,
        choiceLabel: `${m.title}: Option ${a.latestAttempt}`,
        impactSummary: a.isCorrectLatest
          ? `Aligned (+${a.isCorrectFirstTry ? m.points : Math.max(3, m.points - 1)} pts)`
          : 'Needs revision',
        timestamp: 'Phase 2',
      };
    }),
    ...PHASE2_DECISIONS.filter((d) => Boolean(p2Full.decisionAnswers[d.id]?.latestAttempt)).map((d) => {
      const a = p2Full.decisionAnswers[d.id];
      return {
        id: `p2_${d.id}`,
        phase: 'Phase 2',
        certification: 'AI-Native Project Management',
        type: 'decision' as const,
        choiceLabel: `${d.title}: Option ${a.latestAttempt}`,
        impactSummary: a.isCorrectLatest ? `Aligned (+${d.points} pts)` : 'Review rationale',
        timestamp: `Scene 0${d.scene}`,
      };
    }),
    ...(p2Full.charterSubmitted && p2Full.charterRubric
      ? [
          {
            id: 'p2_charter',
            phase: 'Phase 2',
            certification: 'AI-Native Project Management',
            type: 'decision' as const,
            choiceLabel: `Project Charter: ${p2Full.charter.approvalStatus}`,
            impactSummary: `Rubric Score: ${p2Full.charterRubric.total}/40 pts`,
            timestamp: 'Scene 07',
          },
        ]
      : []),
    ...PHASE3_MCQS.filter((m) => Boolean(p3Full.mcqAnswers[m.id]?.latestAttempt)).map((m) => {
      const a = p3Full.mcqAnswers[m.id];
      return {
        id: `p3_${m.id}`,
        phase: 'Phase 3',
        certification: m.competencyLabel.split(' · ')[0] || 'AI Fundamentals',
        type: 'decision' as const,
        choiceLabel: `${m.title}: Option ${a.latestAttempt}`,
        impactSummary: a.isCorrectLatest
          ? `Aligned (+${a.isCorrectFirstTry ? m.points : Math.max(3, m.points - 1)} pts)`
          : 'Needs revision',
        timestamp: `Scene 0${m.scene}`,
      };
    }),
    ...PHASE3_DECISIONS.filter((d) => Boolean(p3Full.decisionAnswers[d.id]?.latestAttempt)).map((d) => {
      const a = p3Full.decisionAnswers[d.id];
      return {
        id: `p3_${d.id}`,
        phase: 'Phase 3',
        certification: 'AI-Native Project Management',
        type: 'decision' as const,
        choiceLabel: `${d.title}: Option ${a.latestAttempt}`,
        impactSummary: a.isCorrectLatest ? `Aligned (+${d.points} pts)` : 'Review rationale',
        timestamp: `Scene 0${d.scene}`,
      };
    }),
    ...(p3Full.reportSubmitted && p3Full.reportRubric
      ? [
          {
            id: 'p3_report',
            phase: 'Phase 3',
            certification: 'AI-Native Product Management',
            type: 'decision' as const,
            choiceLabel: `Feasibility Report: ${p3Full.report.approvalStatus}`,
            impactSummary: `Rubric Score: ${p3Full.reportRubric.total}/30 pts`,
            timestamp: 'Scene 08',
          },
        ]
      : []),
    ...PHASE4_MCQS.filter((m) => Boolean(p4Full.mcqAnswers[m.id]?.latestAttempt)).map((m) => {
      const a = p4Full.mcqAnswers[m.id];
      return {
        id: `p4_${m.id}`,
        phase: 'Phase 4',
        certification: m.competencyLabel.split(' · ')[0] || 'AI-Native Project Management',
        type: 'decision' as const,
        choiceLabel: `${m.title}: Option ${a.latestAttempt}`,
        impactSummary: a.isCorrectLatest
          ? `Aligned (+${a.isCorrectFirstTry ? m.points : Math.max(3, m.points - 1)} pts)`
          : 'Needs revision',
        timestamp: `Scene 0${m.scene}`,
      };
    }),
    ...PHASE4_DECISIONS.filter((d) => Boolean(p4Full.decisionAnswers[d.id]?.latestAttempt)).map((d) => {
      const a = p4Full.decisionAnswers[d.id];
      return {
        id: `p4_${d.id}`,
        phase: 'Phase 4',
        certification: 'AI-Native Project Management',
        type: 'decision' as const,
        choiceLabel: `${d.title}: Option ${a.latestAttempt}`,
        impactSummary: a.isCorrectLatest ? `Aligned (+${d.points} pts)` : 'Review rationale',
        timestamp: `Scene 0${d.scene}`,
      };
    }),
    ...(p4Full.planSubmitted && p4Full.planRubric
      ? [
          {
            id: 'p4_plan',
            phase: 'Phase 4',
            certification: 'AI-Native Project Management',
            type: 'decision' as const,
            choiceLabel: `Execution Plan: ${p4Full.executionPlan.approvalStatus}`,
            impactSummary: `Rubric Score: ${p4Full.planRubric.total}/20 pts`,
            timestamp: 'Scene 09',
          },
        ]
      : []),
    ...PHASE5_MCQS.filter((m) => Boolean(p5Full.mcqAnswers[m.id]?.latestAttempt)).map((m) => {
      const a = p5Full.mcqAnswers[m.id];
      return {
        id: `p5_${m.id}`,
        phase: 'Phase 5',
        certification: m.competencyLabel.split(' · ')[0] || 'AI Agents & Orchestration',
        type: 'decision' as const,
        choiceLabel: `${m.title}: Option ${a.latestAttempt}`,
        impactSummary: a.isCorrectLatest ? `Aligned (+${a.isCorrectFirstTry ? m.points : Math.max(3, m.points - 1)} pts)` : 'Needs revision',
        timestamp: `Scene 0${m.scene}`,
      };
    }),
    ...PHASE5_DECISIONS.filter((d) => Boolean(p5Full.decisionAnswers[d.id]?.latestAttempt)).map((d) => {
      const a = p5Full.decisionAnswers[d.id];
      return {
        id: `p5_${d.id}`,
        phase: 'Phase 5',
        certification: 'AI-Native Project Management',
        type: 'decision' as const,
        choiceLabel: `${d.title}: Option ${a.latestAttempt}`,
        impactSummary: a.isCorrectLatest ? `Aligned (+${d.points} pts)` : 'Review rationale',
        timestamp: `Scene 0${d.scene}`,
      };
    }),
    ...(p5Full.uatSubmitted
      ? [
          {
            id: 'p5_uat',
            phase: 'Phase 5',
            certification: 'AI-Native Product Management',
            type: 'decision' as const,
            choiceLabel: `UAT & n8n Submission: ${p5Full.uatOutcome}`,
            impactSummary: `Static Graph: ${p5Full.n8nValidation?.score ?? 0}/10 pts`,
            timestamp: 'Scene 10',
          },
        ]
      : []),
    ...PHASE6_MCQS.filter((m) => Boolean(p6Full.mcqAnswers[m.id]?.selected)).map((m) => {
      const a = p6Full.mcqAnswers[m.id];
      return {
        id: `p6_${m.id}`,
        phase: 'Phase 6',
        certification: m.certification,
        type: 'decision' as const,
        choiceLabel: `Phase 6 MCQ (Scene 0${m.scene}): Option ${a.selected}`,
        impactSummary: a.isCorrectLatest ? 'Aligned' : 'Needs revision',
        timestamp: `Scene 0${m.scene}`,
      };
    }),
    ...PHASE6_DECISIONS.filter((d) => Boolean(p6Full.decisionAnswers[d.id]?.selected)).map((d) => {
      const a = p6Full.decisionAnswers[d.id];
      return {
        id: `p6_${d.id}`,
        phase: 'Phase 6',
        certification: 'AI-Native Project Management',
        type: 'decision' as const,
        choiceLabel: `Phase 6 Decision (Scene 0${d.scene}): Option ${a.selected}`,
        impactSummary: a.isCorrectLatest ? `+${d.points} pts` : 'Needs revision',
        timestamp: `Scene 0${d.scene}`,
      };
    }),
    ...(p6Full.scorecardSubmitted
      ? [{
          id: 'p6_scorecard',
          phase: 'Phase 6',
          certification: 'AI-Native Project Management',
          type: 'decision' as const,
          choiceLabel: `Pilot Authorization: ${p6Full.phase6Outcome}`,
          impactSummary: `Score: ${computePhase6Totals(p6Full).total}/100`,
          timestamp: 'Scene 08',
        }]
      : []),
    ...PHASE7_MCQS.filter((m) => Boolean(p7Full.mcqAnswers[m.id]?.selected)).map((m) => {
      const a = p7Full.mcqAnswers[m.id];
      return {
        id: `p7_${m.id}`,
        phase: 'Phase 7',
        certification: m.certification,
        type: 'decision' as const,
        choiceLabel: `Phase 7 MCQ (Scene 0${m.scene}): Option ${a.selected}`,
        impactSummary: a.isCorrectLatest ? 'Aligned' : 'Needs revision',
        timestamp: `Scene 0${m.scene}`,
      };
    }),
    ...(p7Full.reportSubmitted
      ? [{
          id: 'p7_report',
          phase: 'Phase 7',
          certification: 'AI-Native Product Management',
          type: 'decision' as const,
          choiceLabel: `Optimization Report: ${p7Full.approvedForPhase8 ? 'Approved' : 'Submitted'}`,
          impactSummary: `Score: ${computePhase7Totals(p7Full).total}/100`,
          timestamp: 'Scene 09',
        }]
      : []),
    ...(p8Full.closureSubmitted
      ? [{
          id: 'p8_closure',
          phase: 'Phase 8',
          certification: 'AI-Native Project Management',
          type: 'decision' as const,
          choiceLabel: `Project Closure: ${p8Full.completionOutcome}`,
          impactSummary: `Phase 8 Score: ${computePhase8Totals(p8Full).total}/100`,
          timestamp: 'Scene 09',
        }]
      : []),
  ];

  const northstarTimeline = [
    ...(p1Full.assignmentAccepted
      ? [{ id: 'tl_p1_acc', title: 'Phase 1 · Assignment Accepted', detail: 'Joined Sahyadri Tech (Pune) for Northstar Bank engagement.', timestamp: 'Scene 01' }]
      : []),
    ...(p1Full.reviewedDocs.length > 0
      ? [{ id: 'tl_p1_docs', title: `Phase 1 · Reviewed ${p1Full.reviewedDocs.length}/3 Briefs`, detail: p1Full.reviewedDocs.join(', '), timestamp: 'Scene 02' }]
      : []),
    ...(p1Full.reviewedFinance
      ? [{ id: 'tl_p1_fin', title: 'Phase 1 · Hourly Economics Tested', detail: `Calculator set to ${p1Full.calculatorHours} billable hrs ($28/$11/$17).`, timestamp: 'Scene 03' }]
      : []),
    ...p1Full.notes.map((n) => ({
      id: `tl_p1n_${n.id}`,
      title: `Phase 1 Note · ${n.source}`,
      detail: n.text,
      timestamp: new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    })),
    ...(p2Full.phase2Active
      ? [{ id: 'tl_p2_start', title: 'Phase 2 · Project Initiation Active', detail: `Interviewed ${PHASE2_STAKEHOLDERS.filter((st) => st.questions.some((q) => p2Full.interviewedQuestions[`${st.id}_${q.id}`])).length}/6 stakeholders.`, timestamp: `Scene 0${p2Full.scene}` }]
      : []),
    ...p2Full.notes.map((n) => ({
      id: `tl_p2n_${n.id}`,
      title: `Phase 2 Note · ${n.source}`,
      detail: n.text,
      timestamp: new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    })),
    ...(p3Full.phase3Active
      ? [{ id: 'tl_p3_start', title: 'Phase 3 · AI Feasibility Discovery Active', detail: `Scene 0${p3Full.scene} · Concepts reviewed: ${p3Full.viewedConcepts.length}/9.`, timestamp: `Scene 0${p3Full.scene}` }]
      : []),
    ...p3Full.notes.map((n) => ({
      id: `tl_p3n_${n.id}`,
      title: `Phase 3 Note · ${n.source}`,
      detail: n.text,
      timestamp: new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    })),
    ...(p4Full.phase4Active
      ? [{ id: 'tl_p4_start', title: 'Phase 4 · Workflow Design & Execution Planning', detail: `Scene 0${p4Full.scene} · To-Be Stages: ${p4Full.toBeStages.length} · Workflow Nodes: ${p4Full.workflowNodes.length}.`, timestamp: `Scene 0${p4Full.scene}` }]
      : []),
    ...p4Full.notes.map((n) => ({
      id: `tl_p4n_${n.id}`,
      title: `Phase 4 Note · ${n.source}`,
      detail: n.text,
      timestamp: new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    })),
    ...(p5Full.phase5Active
      ? [{ id: 'tl_p5_start', title: 'Phase 5 · AI Workflow Development & Testing', detail: `Scene ${String(p5Full.scene).padStart(2, '0')} · Defects: ${p5Full.defects.length} · UAT: ${p5Full.uatOutcome}.`, timestamp: `Scene ${String(p5Full.scene).padStart(2, '0')}` }]
      : []),
    ...p5Full.notes.map((n) => ({
      id: `tl_p5n_${n.id}`,
      title: `Phase 5 Note · ${n.source}`,
      detail: n.text,
      timestamp: new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    })),
    ...(p6Full.phase6Active
      ? [{ id: 'tl_p6_start', title: 'Phase 6 · Deployment & Change Management', detail: `Scene 0${p6Full.scene} · Outcome: ${p6Full.phase6Outcome}.`, timestamp: `Scene 0${p6Full.scene}` }]
      : []),
    ...p6Full.notes.map((n) => ({
      id: `tl_p6n_${n.id}`,
      title: `Phase 6 Note · ${n.source}`,
      detail: n.text,
      timestamp: new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    })),
    ...(p7Full.phase7Active
      ? [{ id: 'tl_p7_start', title: 'Phase 7 · Performance Monitoring & Optimization', detail: `Scene 0${p7Full.scene} · Evaluated: ${Object.keys(p7Full.evalAssessments).length}/30.`, timestamp: `Scene 0${p7Full.scene}` }]
      : []),
    ...p7Full.notes.map((n) => ({
      id: `tl_p7n_${n.id}`,
      title: `Phase 7 Note · ${n.source}`,
      detail: n.text,
      timestamp: new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    })),
    ...(p8Full.phase8Active
      ? [{ id: 'tl_p8_start', title: 'Phase 8 · Project Closure & Client Handover', detail: `Scene 0${p8Full.scene} · Outcome: ${p8Full.completionOutcome}.`, timestamp: `Scene 0${p8Full.scene}` }]
      : []),
    ...p8Full.notes.map((n) => ({
      id: `tl_p8n_${n.id}`,
      title: `Phase 8 Note · ${n.source}`,
      detail: n.text,
      timestamp: new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    })),
  ];

  const activeDecisions = isNorthstar ? northstarDecisions : decisionLog;
  const activeTimeline = isNorthstar ? northstarTimeline : journal;
  const projectChars = isNorthstar ? NORTHSTAR_CHARACTERS : CHARACTERS;

  const northstarObjective = p8Active
    ? `Phase 8: Project Closure & Client Handover (Scene 0${p8Scene}).`
    : p7Active
    ? `Phase 7: Performance Monitoring & Optimization (Scene 0${p7Scene}).`
    : p6Active
    ? `Phase 6: Deployment & Change Management (Scene 0${p6Scene}).`
    : p5Active
    ? `Phase 5: AI Workflow Development & Testing (Scene ${String(p5Scene).padStart(2, '0')}).`
    : p4Active
    ? `Phase 4: Workflow Design & Execution Planning (Scene 0${p4Scene}).`
    : p3Active
    ? `Phase 3: AI Feasibility & Solution Discovery (Scene 0${p3Scene}).`
    : p2Active
    ? p2Scene === 1
      ? 'Phase 2: Read Northstar Bank’s Ultimatum Email (Scene 01).'
      : p2Scene === 2
        ? 'Phase 2: Meet Ravi Menon for Project Initiation (Scene 02).'
        : p2Scene === 3
          ? 'Phase 2: Interview all 6 Stakeholders (Scene 03).'
          : p2Scene === 4
            ? 'Phase 2: Define the Problem Statement at Your PM Desk (Scene 04).'
            : p2Scene === 5
              ? 'Phase 2: Define Goals, Scope & Success Metrics (Scene 05).'
              : p2Scene === 6
                ? 'Phase 2: Build the Project Charter at Your PM Desk (Scene 06).'
                : 'Phase 2 Complete — Approved Project Charter & PDF (Scene 07).'
    : !p1AssignmentAccepted || p1Scene === 1
      ? 'Meet Ravi Menon in the Delivery Head Cabin (Scene 01).'
      : p1Scene === 2
        ? 'Review Ravi Menon’s Client & Contract Briefs (Scene 02).'
        : p1Scene === 3
          ? 'Meet Vikram Shah at the Finance Desk (Scene 03).'
          : p1Scene === 4
            ? 'Shadow Meera Iyer on the Complaint Delivery Floor (Scene 04).'
            : p1Scene === 5
              ? 'Complete the 4×4 As-Is Process Map at Your PM Desk (Scene 05).'
              : p1Scene === 6
                ? 'Meet Ravi Menon for the Phase 1 Debrief (Scene 06).'
                : 'Phase 1 Complete — Review Scorecard & PDF Deliverable (Scene 07).';

  const northstarCta = p8Active
    ? {
        label: `Open Phase 8 · Scene 0${p8Scene}`,
        onClick: () =>
          useNorthstarPhase8Store
            .getState()
            .openDrawer(p8Scene >= 9 ? 'final_completion' : 'final_review'),
      }
    : p7Active
    ? {
        label: `Open Phase 7 · Scene 0${p7Scene}`,
        onClick: () =>
          useNorthstarPhase7Store
            .getState()
            .openDrawer(p7Scene >= 9 ? 'optimization_scorecard' : 'perf_review'),
      }
    : p6Active
    ? {
        label: `Open Phase 6 · Scene 0${p6Scene}`,
        onClick: () =>
          useNorthstarPhase6Store
            .getState()
            .openDrawer(p6Scene >= 8 ? 'pilot_scorecard' : 'deploy_kickoff'),
      }
    : p5Active
    ? {
        label: `Open Phase 5 · Scene ${String(p5Scene).padStart(2, '0')}`,
        onClick: () =>
          useNorthstarPhase5Store
            .getState()
            .openDrawer(
              p5Scene === 1
                ? 'exec_kickoff'
                : p5Scene === 2
                  ? 'n8n_env'
                  : p5Scene === 3
                    ? 'intake_build'
                    : p5Scene === 4
                      ? 'llm_structured'
                      : p5Scene === 5
                        ? 'business_systems'
                        : p5Scene === 6
                          ? 'conditional_branching'
                          : p5Scene === 7
                            ? 'hitl_governance'
                            : p5Scene === 8
                              ? 'testing_lab'
                              : p5Scene === 9
                                ? 'mid_project_challenge'
                                : 'uat_demo'
            ),
      }
    : p4Active
    ? {
        label:
          p4Scene === 1
            ? 'Meet Ravi Menon (Execution Handoff)'
            : p4Scene === 2
              ? 'Design To-Be Process Map'
              : p4Scene === 3
                ? 'Human–AI Responsibility Matrix'
                : p4Scene === 4
                  ? 'Visual AI Workflow Builder'
                  : p4Scene === 5
                    ? 'From SOPs to AI Instructions'
                    : p4Scene === 6
                      ? 'Work Breakdown Structure (WBS)'
                      : p4Scene === 7
                        ? 'RACI, Resources & Timeline'
                        : p4Scene === 8
                          ? 'Risks, Acceptance & Execution Plan'
                          : 'View Phase 4 Scorecard',
        onClick: () =>
          useNorthstarPhase4Store
            .getState()
            .openDrawer(
              p4Scene === 1
                ? 'ravi_execution_handoff'
                : p4Scene === 2
                  ? 'to_be_process_map'
                  : p4Scene === 3
                    ? 'autonomy_matrix'
                    : p4Scene === 4
                      ? 'workflow_builder'
                      : p4Scene === 5
                        ? 'sop_instructions'
                        : p4Scene === 6
                          ? 'wbs_builder'
                          : p4Scene === 7
                            ? 'raci_timeline'
                            : p4Scene === 8
                              ? 'risk_plan_builder'
                              : 'phase4_complete'
            ),
      }
    : p3Active
    ? {
        label:
          p3Scene === 1
            ? 'Meet Ravi Menon (Discovery Handoff)'
            : p3Scene === 2
              ? 'Meet Ankit Rao (AI Lab)'
              : p3Scene === 3
                ? 'AI Opportunity Matrix'
                : p3Scene === 4
                  ? 'Model Selection & Cost Calculator'
                  : p3Scene === 5
                    ? 'AI Workflow vs. Agent'
                    : p3Scene === 6
                      ? 'Feasibility & Prioritization'
                      : p3Scene === 7
                        ? 'Build AI Feasibility Report'
                        : 'View Phase 3 Scorecard',
        onClick: () =>
          useNorthstarPhase3Store
            .getState()
            .openDrawer(
              p3Scene === 1
                ? 'ravi_charter_handoff'
                : p3Scene === 2
                  ? 'ankit_concepts'
                  : p3Scene === 3
                    ? 'opportunity_matrix'
                    : p3Scene === 4
                      ? 'model_economics'
                      : p3Scene === 5
                        ? 'architecture_choice'
                        : p3Scene === 6
                          ? 'feasibility_prioritization'
                          : p3Scene === 7
                            ? 'feasibility_report'
                            : 'phase3_complete'
            ),
      }
    : p2Active
    ? p2Scene === 1
      ? {
          label: 'Read Northstar Ultimatum Email',
          onClick: () => useNorthstarPhase2Store.getState().openDrawer('client_email'),
        }
      : p2Scene === 2
        ? {
            label: 'Go to Ravi Menon (Initiation)',
            onClick: () => interactWithCharacter('ravi'),
          }
        : p2Scene === 3
          ? {
              label: 'Open Stakeholder Discovery (6)',
              onClick: () => useNorthstarPhase2Store.getState().openDrawer('stakeholder_interview'),
            }
          : p2Scene === 4
            ? {
                label: 'Define Problem Statement (PM Desk)',
                onClick: () => {
                  walkToPoint([-2.2, 0, 1.5], 'learner_desk');
                  useNorthstarPhase2Store.getState().openDrawer('problem_statement');
                },
              }
            : p2Scene === 5
              ? {
                  label: 'Goals, Scope & Metrics (PM Desk)',
                  onClick: () => {
                    walkToPoint([-2.2, 0, 1.5], 'learner_desk');
                    useNorthstarPhase2Store.getState().openDrawer('goals_scope_metrics');
                  },
                }
              : p2Scene === 6
                ? {
                    label: 'Build Project Charter (PM Desk)',
                    onClick: () => {
                      walkToPoint([-2.2, 0, 1.5], 'learner_desk');
                      useNorthstarPhase2Store.getState().openDrawer('charter_builder');
                    },
                  }
                : {
                    label: 'View Phase 2 Scorecard',
                    onClick: () => useNorthstarPhase2Store.getState().openDrawer('phase2_complete'),
                  }
    : !p1AssignmentAccepted || p1Scene === 1
      ? {
          label: 'Go to Ravi Menon (Delivery Head Cabin)',
          onClick: () => interactWithCharacter('ravi'),
        }
      : p1Scene === 2
        ? {
            label: 'Go to Ravi Menon (Client & Contract Briefs)',
            onClick: () => interactWithCharacter('ravi'),
          }
        : p1Scene === 3
          ? {
              label: 'Go to Vikram Shah (Finance Desk)',
              onClick: () => interactWithCharacter('riya'),
            }
          : p1Scene === 4
            ? {
                label: 'Go to Meera Iyer (Complaint Delivery Floor)',
                onClick: () => interactWithCharacter('priya'),
              }
            : p1Scene === 5
              ? {
                  label: 'Go to Your PM Desk (4×4 Process Map)',
                  onClick: () => {
                    walkToPoint([-2.2, 0, 1.5], 'learner_desk');
                    useNorthstarPhase1Store.getState().openDrawer('pm_workstation');
                  },
                }
              : p1Scene === 6
                ? {
                    label: 'Go to Ravi Menon Debrief (Delivery Head Cabin)',
                    onClick: () => interactWithCharacter('ravi'),
                  }
                : {
                    label: 'Go to Phase 1 Complete (View Scorecard)',
                    onClick: () =>
                      useNorthstarPhase1Store.getState().openDrawer('phase1_complete'),
                  };

  const activeNode = getDialogueNode(activeProject, activeDialogueNodeId);

  const targetChar = availableMissionChar
    ? projectChars.find((c) => c.id === availableMissionChar)
    : null;

  const effectiveNorthstarPhase = isNorthstar
    ? p8Active
      ? 8
      : p7Active
        ? 7
        : p6Active
          ? 6
          : p5Active
            ? 5
            : p4Active
              ? 4
              : p3Active
                ? 3
                : p2Active
                  ? 2
                  : currentPhase
    : currentPhase;

  const formattedBudget = isNorthstar
    ? `$${budget.toLocaleString('en-US')}`
    : `₹${budget.toLocaleString('en-IN')}`;
  const learnerId = getOrCreateLearnerId();
  const activeMcq = cohortState.activeMcq;
  const myMcqResponse = activeMcq
    ? cohortState.responses.find((r) => r.learnerId === learnerId) ?? null
    : null;
  const showMentorFeedback =
    Boolean(cohortState.mentorFeedback) &&
    cohortState.mentorFeedback !== dismissedFeedback;

  const toggleDrawer = (tab: Exclude<DrawerTab, null>) => {
    officeAudio.playClick();
    setDrawer((prev) => (prev === tab ? null : tab));
  };

  const handleCopyDecisionLog = () => {
    const text = activeDecisions
      .map(
        (d, i) =>
          `${i + 1}. [${d.phase} | ${d.certification} | ${d.type.toUpperCase()}] ${d.choiceLabel} -> ${d.impactSummary} (${d.timestamp})`
      )
      .join('\n');
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(text || 'No decisions logged yet.');
    }
    setCopiedLog(true);
    setTimeout(() => setCopiedLog(false), 2000);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3.5 sm:p-4">
      {/* TOP BAR */}
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        {/* Top Left: Phase (1-6) + Clickable Certification Brief Pill */}
        <div className="pointer-events-auto relative">
          <div className="bg-white/92 backdrop-blur-md border border-[#064E3B]/15 rounded-xl px-3 py-2 shadow-sm flex items-center gap-2.5">
            <div className="w-2 h-2 rounded-full bg-[#0F766E] animate-pulse shrink-0" />
            <div className="text-xs leading-tight space-y-0.5">
              <div className="flex items-center gap-2">
                <p className="font-bold text-[#064E3B]">
                  {isNorthstar ? 'Sahyadri Tech · Northstar' : 'Wispr Flow'} · Day {day} · {simulatedTime}
                </p>
                {isNorthstar && (
                  <span
                    className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                      runMode === 'practice'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-[#064E3B]'
                    }`}
                  >
                    {runMode}
                  </span>
                )}
                {isSupabaseConfigured ? (
                  <span
                    className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold ${
                      syncStatus.phase === 'error'
                        ? 'bg-red-100 text-red-700'
                        : syncStatus.phase === 'saving' || syncStatus.phase === 'hydrating'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-50 text-[#0F766E]'
                    }`}
                    title={syncStatus.error || (auth.fullName ? `Synced for ${auth.fullName}` : 'Supabase Realtime')}
                  >
                    {syncStatus.phase === 'saving'
                      ? 'Saving...'
                      : syncStatus.phase === 'hydrating'
                        ? 'Loading...'
                        : syncStatus.phase === 'error'
                          ? 'Sync Warning'
                          : 'DB Synced'}
                  </span>
                ) : (
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-slate-100 text-slate-600">
                    Offline Local
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    officeAudio.playClick();
                    setShowCertBrief((v) => !v);
                  }}
                  title="Click for Certification & Phase Brief"
                  className="px-1.5 py-0.5 rounded bg-[#FFD43B]/45 hover:bg-[#FFD43B] text-[#17211C] text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                >
                  {activeCertificationBadge}
                  <HelpCircle className="w-3 h-3 opacity-70" />
                </button>
              </div>
              <p className="text-[11px] text-[#17211C]/75 font-medium">
                {isNorthstar && p8Active
                  ? `Phase 8 · Project Closure & Client Handover (Scene 0${p8Scene})`
                  : isNorthstar && p7Active
                  ? `Phase 7 · Performance Monitoring & Optimization (Scene 0${p7Scene})`
                  : isNorthstar && p6Active
                  ? `Phase 6 · Deployment & Change Management (Scene 0${p6Scene})`
                  : isNorthstar && p5Active
                  ? `Phase 5 · AI Workflow Development & Testing (Scene ${String(p5Scene).padStart(2, '0')})`
                  : isNorthstar && p4Active
                  ? `Phase 4 · Workflow Design & Execution Planning (Scene 0${p4Scene})`
                  : isNorthstar && p3Active
                    ? `Phase 3 · AI Feasibility & Discovery (Scene 0${p3Scene})`
                    : isNorthstar && p2Active
                      ? `Phase 2 · Project Initiation (Scene 0${p2Scene})`
                      : isNorthstar
                        ? `Phase 1 · Understanding the Existing Business (Scene 0${p1Scene})`
                        : `Phase ${phaseLabel}`}
              </p>
            </div>
          </div>

          <AnimatePresence>
            {showCertBrief && !activeNode && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="mt-2 w-80 sm:w-96 bg-white/98 backdrop-blur-md border border-[#064E3B]/20 rounded-2xl p-3.5 shadow-xl text-xs space-y-2.5 z-30"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono uppercase text-[#0F766E] font-bold block">
                      Active Certification Brief · {CERTIFICATION_BRIEFS[activeCertificationBadge].phases}
                    </span>
                    <h4 className="text-sm font-bold text-[#064E3B]">
                      {activeCertificationBadge}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowCertBrief(false)}
                    className="p-1 rounded hover:bg-[#F5F7F6] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-[#17211C]/80 leading-relaxed">
                  {CERTIFICATION_BRIEFS[activeCertificationBadge].focus}
                </p>
                <div className="p-2.5 rounded-xl bg-[#F5F7F6] border border-[#064E3B]/10 space-y-1">
                  <p className="font-bold text-[#064E3B]">Phase {currentPhase} Guide</p>
                  <p className="text-[#17211C]/80">
                    {isNorthstar
                      ? 'Shadow Ravi Menon, Vikram Shah & Meera Iyer to map the 4-step As-Is complaint workflow.'
                      : PHASE_BRIEFS[currentPhase]?.goal}
                  </p>
                  <p className="text-[11px] text-amber-800 font-medium">
                    Tip:{' '}
                    {isNorthstar
                      ? 'Inspect all 3 briefs, run the hourly economics calculator, and shadow Meera’s 3 tickets before submitting.'
                      : PHASE_BRIEFS[currentPhase]?.watchOut}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  {(isNorthstar ? NORTHSTAR_CERTIFICATIONS : ALL_CERTIFICATIONS).map((c) => (
                    <div
                      key={c}
                      className={`px-2 py-1 rounded-md text-[10px] font-semibold border ${
                        c === activeCertificationBadge
                          ? 'bg-[#064E3B] text-white border-[#064E3B]'
                          : 'bg-[#F5F7F6] text-[#17211C]/70 border-[#064E3B]/10'
                      }`}
                    >
                      {c}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Top Centre: Current Objective (hidden during dialogue to keep scene open) */}
        {!activeNode && (
          <div className="pointer-events-auto max-w-md bg-[#064E3B]/95 backdrop-blur-md text-white rounded-xl px-3.5 py-2 shadow-md text-center">
            <span className="text-[9px] font-mono uppercase tracking-wider text-[#FFD43B] block">
              Current Objective
            </span>
            <p className="text-xs font-medium leading-snug">
              {isNorthstar ? northstarObjective : currentMission}
            </p>
          </div>
        )}

        {/* Top Right: Primary Metric + Expandable Details */}
        {!activeNode && (
          <div className="pointer-events-auto flex flex-col items-end gap-1.5">
            <button
              type="button"
              onClick={() => {
                officeAudio.playClick();
                setMetricsExpanded((v) => !v);
              }}
              className="bg-white/92 backdrop-blur-md border border-[#064E3B]/15 rounded-xl px-3 py-2 shadow-sm flex items-center gap-2.5 text-xs cursor-pointer hover:border-[#0F766E]/40 transition-colors"
            >
              <BarChart3 className="w-3.5 h-3.5 text-[#0F766E]" />
              <span className="font-mono font-bold text-[#17211C]">
                {isNorthstar ? `${researchTime}h / case` : `${researchTime} min/acct`}
              </span>
              <span className="text-[11px] text-[#064E3B] font-semibold">
                {isNorthstar ? `Target ≤${targetResearchTime}h · $${costPerComplaint}` : `Target ≤${targetResearchTime}m`}
              </span>
              {metricsExpanded ? (
                <ChevronUp className="w-3.5 h-3.5 text-[#17211C]/60" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-[#17211C]/60" />
              )}
            </button>

            <AnimatePresence>
              {metricsExpanded && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className={`bg-white/95 backdrop-blur-md border border-[#064E3B]/15 rounded-xl px-3.5 py-2.5 shadow-lg grid gap-3 text-xs ${
                    isNorthstar ? 'grid-cols-7' : 'grid-cols-5'
                  }`}
                >
                  <div>
                    <span className="text-[10px] text-[#17211C]/60 block">Budget</span>
                    <span className="font-mono font-bold text-[#17211C]">{formattedBudget}</span>
                  </div>
                  {isNorthstar && (
                    <>
                      <div>
                        <span className="text-[10px] text-[#17211C]/60 block">Price/Case</span>
                        <span className="font-mono font-bold text-[#064E3B]">${costPerComplaint}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-[#17211C]/60 block">Margin</span>
                        <span className="font-mono font-bold text-[#0F766E]">{deliveryMargin}%</span>
                      </div>
                    </>
                  )}
                  <div>
                    <span className="text-[10px] text-[#17211C]/60 block">Time</span>
                    <span className="font-mono font-bold text-[#17211C]">{daysRemaining}d</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#17211C]/60 block">
                      {isNorthstar ? 'Client Trust' : 'Trust'}
                    </span>
                    <span className="font-mono font-bold text-[#064E3B]">{trust}%</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#17211C]/60 block">Morale</span>
                    <span className="font-mono font-bold text-[#0F766E]">{morale}%</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#17211C]/60 block">
                      {isNorthstar ? 'Wrong Fraud' : 'Progress'}
                    </span>
                    <span className="font-mono font-bold text-[#064E3B]">
                      {isNorthstar ? privacyBreaches : `${progress}%`}
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* CENTRE-BOTTOM OVERLAYS */}
      <div className="flex flex-col items-center gap-2.5 mt-auto mb-2">
        <AnimatePresence>
          {(!onboardingDismissed || tourOpen) && !activeNode && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="pointer-events-auto max-w-md w-full bg-white/96 backdrop-blur-md border border-[#064E3B]/20 rounded-2xl p-4 shadow-xl text-xs space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="px-2 py-0.5 rounded-md bg-[#0F766E]/15 text-[#064E3B] text-[10px] font-bold uppercase">
                  Guided Walkthrough
                </span>
                <button
                  type="button"
                  onClick={() => {
                    officeAudio.playClick();
                    setTourOpen(false);
                    dismissOnboarding();
                  }}
                  className="text-[11px] text-[#17211C]/60 hover:text-[#17211C] cursor-pointer"
                >
                  Skip Tour
                </button>
              </div>
              <div className="space-y-1">
                <p className="font-bold text-sm text-[#064E3B]">
                  {WALKTHROUGH_STEPS[tourStep].title}
                </p>
                <p className="text-[#17211C]/80 leading-relaxed">
                  {WALKTHROUGH_STEPS[tourStep].body}
                </p>
              </div>
              <div className="flex items-center justify-between pt-1">
                <div className="flex gap-1">
                  {WALKTHROUGH_STEPS.map((_, idx) => (
                    <span
                      key={idx}
                      className={`w-2 h-2 rounded-full ${
                        idx === tourStep ? 'bg-[#064E3B]' : 'bg-[#064E3B]/20'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex gap-2">
                  {tourStep > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        officeAudio.playClick();
                        setTourStep((s) => s - 1);
                      }}
                      className="px-3 py-1.5 rounded-lg border border-[#064E3B]/20 text-[#17211C] font-semibold cursor-pointer"
                    >
                      Back
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      officeAudio.playClick();
                      if (tourStep < WALKTHROUGH_STEPS.length - 1) {
                        setTourStep((s) => s + 1);
                      } else {
                        setTourOpen(false);
                        setTourStep(0);
                        dismissOnboarding();
                      }
                    }}
                    className="px-3.5 py-1.5 rounded-lg bg-[#FFD43B] hover:bg-[#fcc419] text-[#17211C] font-bold cursor-pointer"
                  >
                    {tourStep < WALKTHROUGH_STEPS.length - 1 ? 'Next' : 'Start Simulation'}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {lastConsequence && !activeNode && !drawer && (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="pointer-events-auto max-w-lg bg-[#064E3B]/95 backdrop-blur-md text-white rounded-xl px-4 py-2.5 shadow-lg flex items-start justify-between gap-3 text-xs"
            >
              <div className="flex items-start gap-2">
                <TrendingUp className="w-4 h-4 text-[#FFD43B] shrink-0 mt-0.5" />
                <span>{lastConsequence}</span>
              </div>
              <button
                type="button"
                onClick={clearConsequence}
                className="text-white/70 hover:text-white cursor-pointer"
                aria-label="Dismiss update"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* COMPACT BOTTOM-ANCHORED CONVERSATION BAR */}
        <AnimatePresence>
          {activeNode && (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              className="pointer-events-auto max-w-2xl w-full bg-[#17211C]/94 backdrop-blur-md text-white border border-[#0F766E]/45 rounded-2xl p-3.5 sm:p-4 shadow-2xl space-y-2.5"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-[#0F766E] text-white text-[10px] font-mono font-bold uppercase">
                    {activeNode.speakerRole}
                  </span>
                  <h2 className="text-sm font-bold text-[#FFD43B]">
                    {activeNode.speakerName}
                  </h2>
                  {activeNode.certification && (
                    <span className="px-2 py-0.5 rounded-md bg-white/10 text-white/85 text-[10px] font-medium">
                      {activeNode.certification}
                    </span>
                  )}
                  {activeNode.alertType && (
                    <span className="px-2 py-0.5 rounded-md bg-red-500/90 text-white text-[10px] font-bold uppercase">
                      {activeNode.alertType === 'scope_creep'
                        ? 'Scope Creep'
                        : activeNode.alertType === 'failure'
                          ? 'Failure Alert'
                          : 'Urgent Crisis'}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    officeAudio.playClick();
                    closeDialogue();
                  }}
                  className="p-1 rounded-lg hover:bg-white/10 text-white/70 hover:text-white cursor-pointer"
                  aria-label="Close dialogue"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs sm:text-sm text-white/95 leading-relaxed">
                “{activeNode.text}”
              </p>

              {/* Phase 5 Interactive Uncoached Usability Test Panel */}
              {activeNode.id === 'uncoached_usability_test' && (
                <div className="rounded-xl bg-white/10 border border-white/15 p-3 space-y-2.5 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="p-2 rounded-lg bg-black/25">
                      <span className="text-[10px] uppercase text-white/60 block">
                        Your Phase 1 Baseline Pick
                      </span>
                      <span className="font-bold text-[#FFD43B]">
                        {initialAccountChoice ?? 'Account B'}
                      </span>
                    </div>
                    <div className="p-2 rounded-lg bg-[#064E3B]/60">
                      <span className="text-[10px] uppercase text-white/70 block">
                        FlowPulse V3 Evidence Ranking
                      </span>
                      <span className="font-bold text-white">
                        Account B (120 emp · 4 AI Ops + CTO post)
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <label className="space-y-1">
                      <span className="text-[10px] text-white/70 block">Time Taken (min)</span>
                      <input
                        type="number"
                        min={1}
                        max={40}
                        value={usabilityTime}
                        onChange={(e) => setUsabilityTime(Number(e.target.value) || 7)}
                        className="w-full px-2 py-1 rounded bg-black/30 border border-white/20 text-white text-xs"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[10px] text-white/70 block">1 Human Override</span>
                      <input
                        type="text"
                        value={usabilityOverride}
                        onChange={(e) => setUsabilityOverride(e.target.value)}
                        className="w-full px-2 py-1 rounded bg-black/30 border border-white/20 text-white text-xs"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[10px] text-white/70 block">1 UI Confusion Fix</span>
                      <input
                        type="text"
                        value={usabilityConfusion}
                        onChange={(e) => setUsabilityConfusion(e.target.value)}
                        className="w-full px-2 py-1 rounded bg-black/30 border border-white/20 text-white text-xs"
                      />
                    </label>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      officeAudio.playSuccess();
                      completePhase5Usability({
                        timeTakenMin: usabilityTime,
                        overrideNote: usabilityOverride,
                        confusionPoint: usabilityConfusion,
                      });
                    }}
                    className="w-full py-2 rounded-xl bg-[#FFD43B] hover:bg-[#fcc419] text-[#17211C] font-bold text-xs cursor-pointer"
                  >
                    Log Usability Metrics & Ship Riya’s UX Fix (Unlock V3 & Phase 6)
                  </button>
                </div>
              )}

              {/* Phase 6 Live 7-Day Pilot Scorecard */}
              {(activeNode.id === 'boardroom_pitch' || activeNode.id === 'ns_boardroom_pitch') && (
                <div className="grid grid-cols-5 gap-2 rounded-xl bg-white/10 border border-white/15 p-2.5 text-center text-xs">
                  <div>
                    <span className="text-[10px] text-white/60 block">
                      {isNorthstar ? 'Resolution' : 'Prep Time'}
                    </span>
                    <span className="font-mono font-bold text-[#FFD43B]">
                      {isNorthstar ? `${researchTime}h ($${costPerComplaint})` : `${researchTime}m`}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-white/60 block">
                      {isNorthstar ? 'Margin' : 'Budget'}
                    </span>
                    <span className="font-mono font-bold text-white">
                      {isNorthstar ? `${deliveryMargin}%` : formattedBudget}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-white/60 block">
                      {isNorthstar ? 'Client Trust' : 'Trust'}
                    </span>
                    <span className="font-mono font-bold text-emerald-300">{trust}%</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-white/60 block">Morale</span>
                    <span className="font-mono font-bold text-teal-300">{morale}%</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-white/60 block">
                      {isNorthstar ? 'Wrong Fraud' : 'Privacy'}
                    </span>
                    <span
                      className={`font-mono font-bold ${
                        privacyBreaches === 0 ? 'text-emerald-300' : 'text-red-400'
                      }`}
                    >
                      {isNorthstar
                        ? privacyBreaches
                        : privacyBreaches === 0
                          ? '0 Breaches'
                          : `${privacyBreaches} Breaches`}
                    </span>
                  </div>
                </div>
              )}

              {/* Northstar Phase 6 Mentor-Graded Written Defense (>= 80 words) */}
              {activeNode.id === 'ns_boardroom_pitch' && (() => {
                const words = defenseText.trim().split(/\s+/).filter(Boolean).length;
                const canSubmit = words >= 80;
                return (
                  <div className="rounded-xl bg-white/10 border border-white/15 p-3 space-y-2.5 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: 'Renew as is' as const, sub: 'Old model, discounted 20%' },
                          { id: 'Renew smaller' as const, sub: 'Hybrid AI-native (~15 team, per complaint)' },
                          { id: 'Do not renew' as const, sub: 'Fully AI-run with very small team' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setRenewalChoice(opt.id)}
                          className={`p-2 rounded-lg border text-left cursor-pointer transition-colors ${
                            renewalChoice === opt.id
                              ? 'bg-[#FFD43B] text-[#17211C] border-[#FFD43B]'
                              : 'bg-black/25 text-white border-white/15 hover:bg-white/15'
                          }`}
                        >
                          <div className="font-bold">{opt.id}</div>
                          <div className="text-[10px] opacity-80">{opt.sub}</div>
                        </button>
                      ))}
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-white/75">
                        <span>Written Defense for Mentors (cite your KPIs, scope, pricing & guardrails)</span>
                        <span className={canSubmit ? 'text-emerald-300 font-bold' : 'text-[#FFD43B] font-bold'}>
                          {words} / 80 words min
                        </span>
                      </div>
                      <textarea
                        rows={3}
                        value={defenseText}
                        onChange={(e) => setDefenseText(e.target.value)}
                        placeholder="Defend your renewal proposal using Resolution Time, Price/Complaint, Delivery Margin, Client Trust, Morale, and 0 Wrong Fraud Decisions..."
                        className="w-full p-2 rounded-lg bg-black/30 border border-white/20 text-white text-xs focus:outline-none focus:border-[#FFD43B]"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={!canSubmit}
                      onClick={() => {
                        officeAudio.playSuccess();
                        submitBoardroomDefense(renewalChoice, defenseText);
                      }}
                      className={`w-full py-2 rounded-xl font-bold text-xs transition-colors ${
                        canSubmit
                          ? 'bg-[#FFD43B] hover:bg-[#fcc419] text-[#17211C] cursor-pointer'
                          : 'bg-white/15 text-white/50 cursor-not-allowed'
                      }`}
                    >
                      {canSubmit
                        ? `Submit ${renewalChoice} & Written Defense`
                        : `Write at least ${80 - words} more word(s) to submit`}
                    </button>
                  </div>
                );
              })()}

              {activeNode.choices.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {activeNode.choices.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        officeAudio.playSuccess();
                        selectDialogueChoice(c);
                      }}
                      className="text-left px-3 py-2 rounded-xl border border-white/15 bg-white/10 hover:bg-[#FFD43B] hover:text-[#17211C] hover:border-[#FFD43B] transition-colors flex items-center justify-between gap-2 text-xs font-semibold cursor-pointer"
                    >
                      <span className="leading-snug">{c.label}</span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono opacity-80 shrink-0">
                        <Clock className="w-3 h-3" />
                        {c.timeCostLabel}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* BOTTOM BAR */}
      {!activeNode && (
        <div className="flex flex-wrap items-end justify-between gap-2.5">
          {/* Bottom Left: Expandable Drawers + Camera & Settings */}
          <div className="pointer-events-auto flex items-center gap-1 bg-white/92 backdrop-blur-md border border-[#064E3B]/15 rounded-xl p-1 shadow-sm">
            <button
              type="button"
              onClick={() => toggleDrawer('journal')}
              className={`p-2 rounded-lg cursor-pointer transition-colors ${
                drawer === 'journal' ? 'bg-[#064E3B] text-white' : 'hover:bg-[#F5F7F6] text-[#064E3B]'
              }`}
              title="Mission Journal & Decision Log"
            >
              <BookOpen className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => toggleDrawer('evidence')}
              className={`p-2 rounded-lg cursor-pointer transition-colors ${
                drawer === 'evidence' ? 'bg-[#064E3B] text-white' : 'hover:bg-[#F5F7F6] text-[#064E3B]'
              }`}
              title="Evidence Collected"
            >
              <FileSearch className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => toggleDrawer('team')}
              className={`p-2 rounded-lg cursor-pointer transition-colors ${
                drawer === 'team' ? 'bg-[#064E3B] text-white' : 'hover:bg-[#F5F7F6] text-[#064E3B]'
              }`}
              title="Team Directory"
            >
              <Users className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (isNorthstar) {
                  officeAudio.playClick();
                  if (p8Active) {
                    useNorthstarPhase8Store.getState().openDrawer(p8Scene >= 9 ? 'final_completion' : 'exec_presentation');
                  } else if (p7Active) {
                    useNorthstarPhase7Store.getState().openDrawer(p7Scene >= 9 ? 'optimization_scorecard' : 'backlog_rice');
                  } else if (p6Active) {
                    useNorthstarPhase6Store.getState().openDrawer(p6Scene >= 8 ? 'pilot_scorecard' : 'deploy_strategy');
                  } else if (p5Active) {
                    useNorthstarPhase5Store.getState().openDrawer(p5Scene >= 10 ? 'uat_demo' : 'testing_lab');
                  } else if (p4Active) {
                    useNorthstarPhase4Store.getState().openDrawer('risk_plan_builder');
                  } else if (p3Active) {
                    useNorthstarPhase3Store.getState().openDrawer('feasibility_report');
                  } else if (p2Active) {
                    useNorthstarPhase2Store
                      .getState()
                      .openDrawer(
                        p2Scene === 4
                          ? 'problem_statement'
                          : p2Scene === 5
                            ? 'goals_scope_metrics'
                            : 'charter_builder'
                      );
                  } else {
                    useNorthstarPhase1Store.getState().openDrawer('pm_workstation');
                  }
                } else {
                  toggleDrawer('workspace');
                }
              }}
              className={`p-2 rounded-lg cursor-pointer transition-colors ${
                (isNorthstar
                  ? p5Active
                    ? p5ActiveDrawer === 'uat_demo' || p5ActiveDrawer === 'testing_lab'
                    : p4Active
                    ? p4ActiveDrawer === 'risk_plan_builder'
                    : p3Active
                      ? p3ActiveDrawer === 'feasibility_report'
                      : p2Active
                        ? p2ActiveDrawer === 'problem_statement' ||
                          p2ActiveDrawer === 'goals_scope_metrics' ||
                          p2ActiveDrawer === 'charter_builder'
                        : p1ActiveDrawer === 'pm_workstation'
                  : drawer === 'workspace')
                  ? 'bg-[#064E3B] text-white'
                  : 'hover:bg-[#F5F7F6] text-[#064E3B]'
              }`}
              title="PM Workstation"
            >
              <Briefcase className="w-4 h-4" />
            </button>
            <div className="w-px h-5 bg-[#064E3B]/15 mx-0.5" />
            <button
              type="button"
              onClick={() => {
                officeAudio.playClick();
                triggerCameraOverview();
              }}
              className="p-2 rounded-lg hover:bg-[#F5F7F6] text-[#064E3B] cursor-pointer"
              title="Full Office Overview (O)"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                officeAudio.playClick();
                triggerCameraReset();
              }}
              className="p-2 rounded-lg hover:bg-[#F5F7F6] text-[#064E3B] cursor-pointer"
              title="Reset Camera (R)"
            >
              <Camera className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => toggleDrawer('settings')}
              className={`p-2 rounded-lg cursor-pointer transition-colors ${
                drawer === 'settings' ? 'bg-[#064E3B] text-white' : 'hover:bg-[#F5F7F6] text-[#064E3B]'
              }`}
              title="Quality & Audio Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                officeAudio.playClick();
                setTourStep(0);
                setTourOpen((v) => !v);
              }}
              className={`p-2 rounded-lg cursor-pointer transition-colors ${
                tourOpen ? 'bg-[#064E3B] text-white' : 'hover:bg-[#F5F7F6] text-[#064E3B]'
              }`}
              title="Guided Walkthrough & Certification Briefs"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                officeAudio.playClick();
                resetSimulation();
              }}
              className="p-2 rounded-lg hover:bg-red-50 text-red-700 cursor-pointer"
              title="Reset Simulation"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Bottom Centre: Single Contextual Next Action (or Phase Lock notice) */}
          {isNorthstar && !isCohortPhaseUnlocked(effectiveNorthstarPhase) ? (
            <div className="pointer-events-auto inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-100 border border-amber-300 text-amber-950 text-xs font-bold shadow-md">
              Waiting for your instructor to unlock Phase {effectiveNorthstarPhase}...
            </div>
          ) : isNorthstar ? (
            <button
              type="button"
              onClick={() => {
                officeAudio.playClick();
                northstarCta.onClick();
              }}
              className="pointer-events-auto inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FFD43B] hover:bg-[#fcc419] text-[#17211C] text-xs font-bold shadow-md cursor-pointer transition-transform active:scale-95"
            >
              <Compass className="w-3.5 h-3.5" />
              {northstarCta.label}
            </button>
          ) : (
            targetChar && (
              <button
                type="button"
                onClick={() => {
                  officeAudio.playClick();
                  interactWithCharacter(targetChar.id);
                }}
                className="pointer-events-auto inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FFD43B] hover:bg-[#fcc419] text-[#17211C] text-xs font-bold shadow-md cursor-pointer transition-transform active:scale-95"
              >
                <Compass className="w-3.5 h-3.5" />
                Go to {targetChar.name} ({targetChar.role})
              </button>
            )
          )}

          {/* Bottom Right: Compact Controls Hint */}
          <div className="hidden md:block text-[11px] text-[#17211C]/70 bg-white/85 backdrop-blur-sm px-2.5 py-1.5 rounded-lg border border-[#064E3B]/10">
            Click floor to walk · WASD pan · R reset · O overview
          </div>
        </div>
      )}

      {/* ON-DEMAND DRAWER */}
      <AnimatePresence>
        {drawer && !activeNode && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="pointer-events-auto fixed left-4 bottom-16 w-88 max-w-[92vw] max-h-[62vh] bg-white border border-[#064E3B]/20 rounded-2xl shadow-2xl p-4 overflow-y-auto z-30"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-[#064E3B]">
                {drawer === 'journal'
                  ? 'Mission Journal & Decision Log'
                  : drawer === 'evidence'
                    ? 'Evidence Collected'
                    : drawer === 'team'
                      ? 'Team Directory'
                      : drawer === 'workspace'
                        ? 'PM Workstation'
                        : 'Simulation Settings'}
              </h3>
              <button
                type="button"
                onClick={() => setDrawer(null)}
                className="p-1 rounded hover:bg-[#F5F7F6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {drawer === 'journal' && (
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex gap-1 bg-[#F5F7F6] p-1 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setJournalTab('decisions')}
                      className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                        journalTab === 'decisions'
                          ? 'bg-[#064E3B] text-white'
                          : 'text-[#17211C]/70'
                      }`}
                    >
                      Decision Log ({activeDecisions.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setJournalTab('timeline')}
                      className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                        journalTab === 'timeline'
                          ? 'bg-[#064E3B] text-white'
                          : 'text-[#17211C]/70'
                      }`}
                    >
                      Timeline ({activeTimeline.length})
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyDecisionLog}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#F5F7F6] hover:bg-[#FFD43B]/40 text-[#064E3B] font-semibold cursor-pointer"
                  >
                    {copiedLog ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    {copiedLog ? 'Copied' : 'Export'}
                  </button>
                </div>

                {journalTab === 'decisions' ? (
                  activeDecisions.length === 0 ? (
                    <p className="text-[#17211C]/60">
                      {isNorthstar
                        ? 'No decisions logged yet. Speak with Ravi Menon (Delivery Head Cabin) to begin Phase 1.'
                        : 'No decisions logged yet. Speak with Tanay (CEO) to begin Phase 1.'}
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {activeDecisions.map((d) => (
                        <div
                          key={d.id}
                          className="p-2.5 rounded-lg bg-[#F5F7F6] border border-[#064E3B]/10 space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="px-1.5 py-0.5 rounded bg-[#0F766E]/15 text-[#064E3B] text-[10px] font-bold">
                                {d.certification}
                              </span>
                              <span
                                className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                                  d.type === 'scope_creep'
                                    ? 'bg-amber-100 text-amber-800'
                                    : d.type === 'failure_recovery'
                                      ? 'bg-red-100 text-red-800'
                                      : 'bg-slate-200 text-slate-700'
                                }`}
                              >
                                {d.type.replace('_', ' ')}
                              </span>
                            </div>
                            <span className="font-mono text-[10px] text-[#17211C]/60">
                              {d.timestamp}
                            </span>
                          </div>
                          <p className="font-semibold text-[#17211C]">{d.choiceLabel}</p>
                          <p className="text-[#17211C]/70 text-[11px]">{d.impactSummary}</p>
                        </div>
                      ))}
                    </div>
                  )
                ) : (
                  <div className="space-y-2">
                    {activeTimeline.map((j) => (
                      <div
                        key={j.id}
                        className="p-2.5 rounded-lg bg-[#F5F7F6] border border-[#064E3B]/10"
                      >
                        <div className="flex justify-between font-semibold text-[#064E3B]">
                          <span>{j.title}</span>
                          <span className="font-mono text-[10px]">{j.timestamp}</span>
                        </div>
                        <p className="text-[#17211C]/75 mt-1">{j.detail}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {drawer === 'evidence' && (
              <div className="space-y-2 text-xs">
                {evidence.length === 0 ? (
                  <p className="text-[#17211C]/60">
                    {isNorthstar
                      ? 'No evidence collected yet. Talk to Ravi Menon (Delivery Head Cabin) and Meera Iyer.'
                      : 'No evidence collected yet. Talk to Tanay (CEO) and Priya.'}
                  </p>
                ) : (
                  evidence.map((ev, i) => (
                    <div
                      key={i}
                      className="p-2.5 rounded-lg bg-[#F5F7F6] border border-[#064E3B]/10 flex items-start gap-2"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-[#0F766E] shrink-0 mt-0.5" />
                      <span>{ev}</span>
                    </div>
                  ))
                )}
              </div>
            )}

            {drawer === 'team' && (
              <div className="space-y-2 text-xs">
                {projectChars.filter((c) => c.id !== 'learner').map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setDrawer(null);
                      interactWithCharacter(c.id);
                    }}
                    className="w-full text-left p-2.5 rounded-lg bg-[#F5F7F6] hover:bg-[#FFD43B]/40 border border-[#064E3B]/10 cursor-pointer"
                  >
                    <p className="font-bold text-[#064E3B]">
                      {c.name} · {c.role}
                    </p>
                    <p className="text-[#17211C]/70">{c.personality}</p>
                  </button>
                ))}
              </div>
            )}

            {drawer === 'workspace' && (
              <div className="space-y-3 text-xs">
                <div className="p-2.5 rounded-lg bg-[#F5F7F6] border border-[#064E3B]/10 space-y-1">
                  <p className="font-bold text-[#064E3B]">Active Assignment</p>
                  <p className="text-[#17211C]/80">{currentMission}</p>
                </div>

                {/* V1 / V2 / V3 Build Desk Version Tabs */}
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      {
                        id: 'v1' as const,
                        label: isNorthstar ? 'V1 · ChatGPT' : 'V1 · Lovable',
                        status: v1Unlocked ? 'Unlocked' : 'Locked',
                        unlocked: v1Unlocked,
                      },
                      {
                        id: 'v2' as const,
                        label: 'V2 · n8n',
                        status: v2Unlocked ? 'Active' : 'Locked',
                        unlocked: v2Unlocked,
                      },
                      {
                        id: 'v3' as const,
                        label: 'V3 · Antigravity',
                        status: isNorthstar ? 'Post-Weekend' : v3Unlocked ? 'Shipped' : 'Locked',
                        unlocked: v3Unlocked,
                      },
                    ] as const
                  ).map((tab) => {
                    const active = workspaceTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          officeAudio.playClick();
                          setWorkspaceTab(tab.id);
                        }}
                        className={`p-2 rounded-lg border text-left cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#064E3B] text-white border-[#064E3B]'
                            : 'bg-[#F5F7F6] text-[#17211C] border-[#064E3B]/15 hover:bg-emerald-50'
                        }`}
                      >
                        <div className="font-bold text-[11px] leading-tight">
                          {tab.label}
                        </div>
                        <div
                          className={`text-[10px] font-mono mt-0.5 ${
                            active
                              ? 'text-emerald-200'
                              : tab.unlocked
                              ? 'text-[#0F766E]'
                              : 'text-[#17211C]/50'
                          }`}
                        >
                          {tab.status}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {workspaceTab === 'v1' && (
                  <div className="p-2.5 rounded-lg bg-[#F5F7F6] border border-[#064E3B]/15 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold text-[#064E3B]">
                        {isNorthstar
                          ? 'V1 · Maria Rulebook Prompt (ChatGPT)'
                          : 'PQL Tracker v1 · Lovable Prototype'}
                      </p>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                          v1Unlocked
                            ? 'bg-emerald-100 text-[#064E3B]'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {v1Unlocked ? 'Unlocked' : isNorthstar ? 'Phase 3 Spec' : 'Phase 2 Spec'}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#17211C]/75">
                      {isNorthstar
                        ? '5 live class test complaints routed using Maria Lopez’s rulebook & Jamal’s fraud trigger:'
                        : 'Rapid prototype scoring 3 buying signals while filtering out personal email domains before CRM sync.'}
                    </p>
                    <div className="space-y-1.5">
                      {(isNorthstar
                        ? NORTHSTAR_SAMPLE_COMPLAINTS.map((c) => ({
                            name: `${c.id}: ${c.text}`,
                            signal: 'Day 1 / Day 2 Class Test Complaint',
                            status: c.route,
                          }))
                        : V1_PROTOTYPE_ACCOUNTS
                      ).map((acc) => (
                        <div
                          key={acc.name}
                          className="p-2 rounded bg-white border border-[#064E3B]/10 space-y-0.5 text-[11px]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-[#17211C]">{acc.name}</span>
                            <span
                              className={
                                acc.status.includes('Excluded')
                                  ? 'text-red-600 font-semibold'
                                  : 'text-[#064E3B] font-semibold'
                              }
                            >
                              {acc.status}
                            </span>
                          </div>
                          <p className="text-[10px] text-[#17211C]/65">{acc.signal}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {workspaceTab === 'v2' && (
                  <div className="p-2.5 rounded-lg bg-[#F5F7F6] border border-[#064E3B]/15 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold text-[#064E3B]">
                        4-Zone n8n Architecture
                      </p>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                          v2Unlocked
                            ? 'bg-emerald-100 text-[#064E3B]'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {v2Unlocked ? 'Active' : 'Phase 4 Spec'}
                      </span>
                    </div>
                    <div className="space-y-1.5 text-[11px]">
                      <div className="p-2 rounded bg-red-50 border border-red-200">
                        <p className="font-bold text-red-800">
                          1. Red Privacy Guardrail
                        </p>
                        <p className="text-red-900/75 text-[10px]">
                          Strips PII, blocks personal domains, and enforces RBAC before LLM inference.
                        </p>
                      </div>
                      <div className="text-center text-[10px] font-bold text-[#064E3B]/50">
                        ↓
                      </div>
                      <div className="p-2 rounded bg-blue-50 border border-blue-200">
                        <p className="font-bold text-blue-800">
                          2. Blue Agent + 2 DB Tools
                        </p>
                        <p className="text-blue-900/75 text-[10px]">
                          CO-STAR Agent (90d intent filter) querying CRM History DB + Product Usage DB.
                        </p>
                      </div>
                      <div className="text-center text-[10px] font-bold text-[#064E3B]/50">
                        ↓
                      </div>
                      <div className="p-2 rounded bg-amber-50 border border-amber-200">
                        <p className="font-bold text-amber-800">
                          3. Amber Regex Switch
                        </p>
                        <p className="text-amber-900/75 text-[10px]">
                          Strict JSON schema & confidence router separating L3 review from L4 signals.
                        </p>
                      </div>
                      <div className="text-center text-[10px] font-bold text-[#064E3B]/50">
                        ↓
                      </div>
                      <div className="p-2 rounded bg-emerald-50 border border-emerald-200">
                        <p className="font-bold text-emerald-800">
                          4. Green L3/L4 + Audit
                        </p>
                        <p className="text-emerald-900/75 text-[10px]">
                          L3 outreach queued for Rep approval; L4 routine updates logged with full audit trail.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {workspaceTab === 'v3' && (
                  <div className="p-2.5 rounded-lg bg-[#F5F7F6] border border-[#064E3B]/15 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold text-[#064E3B]">
                        FlowPulse · Antigravity Build
                      </p>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                          v3Unlocked
                            ? 'bg-emerald-100 text-[#064E3B]'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {v3Unlocked ? 'Shipped' : 'Phase 5 Spec'}
                      </span>
                    </div>
                    <div className="p-2 rounded bg-white border border-[#064E3B]/10 space-y-1 text-[11px]">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#064E3B]">
                          Human-in-the-Loop Review
                        </span>
                        <span className="font-mono text-[10px] text-[#0F766E]">
                          {researchTime}m / ≤{targetResearchTime}m target
                        </span>
                      </div>
                      <p className="text-[10px] text-[#17211C]/75">
                        Evidence-backed account ranking with high-contrast source-date badges, one-click Rep override, and mandatory approval before external outreach.
                      </p>
                    </div>
                    {usabilityLog ? (
                      <div className="p-2 rounded bg-emerald-50 border border-emerald-200 space-y-1 text-[11px]">
                        <p className="font-bold text-[#064E3B]">Phase 5 Usability Log</p>
                        <p>Time: {usabilityLog.timeTakenMin}m/acct</p>
                        <p>Override: {usabilityLog.overrideNote}</p>
                        <p>UX Fix: {usabilityLog.confusionPoint}</p>
                      </div>
                    ) : (
                      <div className="p-2 rounded bg-white border border-dashed border-[#064E3B]/20 text-[10px] text-[#17211C]/65">
                        No Phase 5 usability trial logged yet. Run Priya&apos;s uncoached FlowPulse trial in Phase 5 to capture override &amp; timing metrics.
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {drawer === 'settings' && (
              <div className="space-y-4 text-xs">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 font-bold text-[#064E3B]">
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>Graphics Quality</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['performance', 'balanced', 'high'] as QualityPreset[]).map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => {
                          officeAudio.playClick();
                          setQualityPreset(q);
                        }}
                        className={`px-2 py-1.5 rounded-lg capitalize font-semibold cursor-pointer border ${
                          qualityPreset === q
                            ? 'bg-[#064E3B] text-white border-[#064E3B]'
                            : 'bg-[#F5F7F6] text-[#17211C] border-[#064E3B]/15'
                        }`}
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#F5F7F6] border border-[#064E3B]/10">
                  <div className="flex items-center gap-2 font-semibold text-[#17211C]">
                    {audioEnabled ? (
                      <Volume2 className="w-4 h-4 text-[#0F766E]" />
                    ) : (
                      <VolumeX className="w-4 h-4 text-[#17211C]/50" />
                    )}
                    <span>Office Sound & SFX</span>
                  </div>
                  <button
                    type="button"
                    onClick={toggleAudio}
                    className={`px-3 py-1 rounded-md font-bold cursor-pointer ${
                      audioEnabled ? 'bg-[#0F766E] text-white' : 'bg-white border border-[#064E3B]/20 text-[#17211C]'
                    }`}
                  >
                    {audioEnabled ? 'On' : 'Muted'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    officeAudio.playClick();
                    setDrawer(null);
                    backToProjects();
                  }}
                  className="w-full py-2 rounded-lg bg-[#064E3B] hover:bg-[#0F766E] text-white font-bold cursor-pointer transition-colors"
                >
                  Switch Project (Northstar Bank / Wispr Flow)
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* PILOT HALTED / POST-MORTEM MODAL */}
      <AnimatePresence>
        {pilotHalted && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-auto fixed inset-0 z-40 bg-[#17211C]/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="max-w-lg w-full bg-white rounded-2xl border border-red-300 shadow-2xl overflow-hidden"
            >
              <div className="bg-red-700 text-white p-5 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-wider text-red-200">
                    Boardroom Gate Failed · Post-Mortem
                  </p>
                  <h2 className="text-lg font-bold">
                    Pilot Halted — {isNorthstar ? 'Anjali & Sneha Rejected Launch' : 'Tanay & Neha Rejected Launch'}
                  </h2>
                </div>
              </div>

              <div className="p-5 space-y-3 text-xs">
                <p className="text-[#17211C]/80 leading-relaxed">
                  {isNorthstar
                    ? 'Your Northstar pilot did not pass the Boardroom Gate (requires Wrong Fraud = 0, Trust ≥ 45%, Morale ≥ 45%, Budget > $0, Timeline > 0d, and 0 unresolved chaos events).'
                    : 'Your FlowPulse pilot did not pass the Boardroom Readiness Gate (requires Trust ≥ 45%, Budget > ₹0, Timeline > 0d, and 0 unresolved failures).'}
                </p>

                <div className="rounded-xl bg-red-50 border border-red-200 p-3 space-y-1.5">
                  <p className="font-bold text-red-800 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Root Causes Identified
                  </p>
                  <ul className="list-disc pl-4 space-y-1 text-red-900">
                    {trust < 45 && <li>Stakeholder Trust fell to {trust}% (minimum 45% required).</li>}
                    {morale < 45 && <li>Team Morale fell to {morale}% (minimum 45% required).</li>}
                    {budget <= 0 && <li>Project Budget exhausted ({formattedBudget} remaining).</li>}
                    {daysRemaining <= 0 && <li>Sprint Timeline exhausted (0 days remaining).</li>}
                    {activeFailures.length > 0 && (
                      <li>Unresolved Production/Security Failures: {activeFailures.join(', ')}.</li>
                    )}
                    {scopeCreepsAccepted.length > 0 && (
                      <li>Accepted Scope Creeps: {scopeCreepsAccepted.join(', ')}.</li>
                    )}
                    {privacyBreaches > 0 && (
                      <li>
                        {isNorthstar
                          ? `Wrong Fraud / Breach Count: ${privacyBreaches} (must stay 0).`
                          : `Privacy Breaches Recorded: ${privacyBreaches}.`}
                      </li>
                    )}
                  </ul>
                </div>

                {isNorthstar && (
                  <label className="block space-y-1">
                    <span className="font-bold text-[#064E3B] block">
                      5-Line Post-Mortem (What broke, why, and what you would change)
                    </span>
                    <textarea
                      rows={3}
                      value={postMortemInput}
                      onChange={(e) => setPostMortemInput(e.target.value)}
                      placeholder="1. What broke... 2. Why... 3. What I will change..."
                      className="w-full p-2.5 rounded-xl border border-[#064E3B]/20 text-xs focus:outline-none focus:border-[#0F766E]"
                    />
                  </label>
                )}

                <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-[#064E3B]/10">
                  <button
                    type="button"
                    onClick={resetSimulation}
                    className="px-3.5 py-2 rounded-xl border border-[#064E3B]/20 text-[#17211C] font-semibold cursor-pointer"
                  >
                    Restart Simulation
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      isNorthstar
                        ? savePostMortemAndReplay(postMortemInput)
                        : replayFromLastGate()
                    }
                    className="px-4 py-2 rounded-xl bg-[#FFD43B] hover:bg-[#fcc419] text-[#17211C] font-bold cursor-pointer"
                  >
                    Replay from Last Gate
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SIMULATION COMPLETE / 4-CERTIFICATION SUMMARY MODAL */}
      <AnimatePresence>
        {simulationCompleted && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-auto fixed inset-0 z-40 bg-[#17211C]/70 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="max-w-xl w-full bg-white rounded-2xl border border-[#064E3B]/20 shadow-2xl overflow-hidden"
            >
              <div className="bg-[#064E3B] text-white p-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#FFD43B] text-[#17211C] flex items-center justify-center">
                    <Award className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-wider text-[#FFD43B]">
                      {isNorthstar ? 'Northstar Bank · Project 01 Complete' : 'Wispr Flow · Pilot Approved'}
                    </p>
                    <h2 className="text-lg font-bold">
                      4-Certification Simulation Complete
                    </h2>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={dismissCompletionModal}
                  className="p-1 rounded-lg hover:bg-white/10 text-white/80 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 space-y-4 text-xs">
                <div className="grid grid-cols-4 gap-2 text-center">
                  <div className="p-2.5 rounded-xl bg-[#F5F7F6]">
                    <span className="text-[10px] text-[#17211C]/60 block">
                      {isNorthstar ? 'Resolution' : 'Research Time'}
                    </span>
                    <span className="font-mono font-bold text-sm text-[#064E3B]">
                      {isNorthstar ? `${researchTime}h ($${costPerComplaint})` : `${researchTime}m/acct`}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#F5F7F6]">
                    <span className="text-[10px] text-[#17211C]/60 block">Trust</span>
                    <span className="font-mono font-bold text-sm text-[#064E3B]">{trust}%</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#F5F7F6]">
                    <span className="text-[10px] text-[#17211C]/60 block">Morale</span>
                    <span className="font-mono font-bold text-sm text-[#0F766E]">{morale}%</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#F5F7F6]">
                    <span className="text-[10px] text-[#17211C]/60 block">Progress</span>
                    <span className="font-mono font-bold text-sm text-[#064E3B]">{progress}%</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(isNorthstar ? NORTHSTAR_CERTIFICATIONS : ALL_CERTIFICATIONS).map((cert) => (
                    <div
                      key={cert}
                      className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2"
                    >
                      <ShieldCheck className="w-4 h-4 text-[#064E3B] shrink-0" />
                      <span className="font-bold text-[#064E3B]">{cert}</span>
                    </div>
                  ))}
                </div>

                {isNorthstar && (
                  <div className="p-3 rounded-xl bg-[#F5F7F6] border border-[#064E3B]/10 space-y-1">
                    <p className="font-bold text-[#064E3B]">Project 01 Portfolio Outputs</p>
                    <p className="text-[11px] text-[#17211C]/75">
                      1. As-is workflow · 2. Charter (scope + pricing) · 3. Model scorecard + rulebook prompt · 4. Task map + approval rules + team transition plan · 5. n8n workflow · 6. Pilot scorecard + renewal pitch.
                    </p>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#064E3B]/10">
                  <button
                    type="button"
                    onClick={handleCopyDecisionLog}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F5F7F6] hover:bg-[#FFD43B]/40 text-[#064E3B] font-bold cursor-pointer"
                  >
                    {copiedLog ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copiedLog ? 'Copied Decision Log' : `Export Decision Log (${decisionLog.length})`}
                  </button>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={dismissCompletionModal}
                      className="px-3.5 py-2 rounded-xl border border-[#064E3B]/20 text-[#17211C] font-semibold cursor-pointer"
                    >
                      Continue Exploring
                    </button>
                    <button
                      type="button"
                      onClick={resetSimulation}
                      className="px-4 py-2 rounded-xl bg-[#FFD43B] hover:bg-[#fcc419] text-[#17211C] font-bold cursor-pointer"
                    >
                      Play Again
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MENTOR FEEDBACK BANNER */}
      <AnimatePresence>
        {showMentorFeedback && cohortState.mentorFeedback && (
          <motion.div
            initial={{ y: -16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -16, opacity: 0 }}
            className="pointer-events-auto fixed top-20 left-1/2 -translate-x-1/2 z-40 max-w-md w-[92%] bg-[#064E3B] text-white border border-[#FFD43B]/60 shadow-xl rounded-xl px-4 py-3 flex items-start justify-between gap-3"
          >
            <div className="space-y-0.5 text-xs">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#FFD43B] font-bold">
                Mentor Feedback
              </p>
              <p className="text-white/95 leading-snug">
                {cohortState.mentorFeedback}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDismissedFeedback(cohortState.mentorFeedback)}
              className="p-1 rounded-lg hover:bg-white/15 text-white/80 hover:text-white cursor-pointer shrink-0"
              aria-label="Dismiss mentor feedback"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* LIVE MENTOR MCQ OVERLAY */}
      <AnimatePresence>
        {activeMcq && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-auto fixed inset-0 z-50 bg-[#17211C]/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="max-w-lg w-full bg-white rounded-2xl border border-[#064E3B]/20 shadow-2xl overflow-hidden"
            >
              <div className="bg-[#064E3B] text-white px-5 py-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-wider text-[#FFD43B] font-bold">
                    Live Mentor MCQ · {learnerTeam}
                  </p>
                  <h2 className="text-sm font-bold leading-snug mt-0.5">
                    Cohort Checkpoint Question
                  </h2>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-white/15 text-[10px] font-mono">
                  {cohortState.mcqRevealed
                    ? 'Debrief Open'
                    : myMcqResponse
                    ? 'Locked'
                    : 'Live'}
                </span>
              </div>

              <div className="p-5 space-y-3.5 text-xs">
                <p className="text-sm font-semibold text-[#17211C] leading-snug">
                  {activeMcq.question}
                </p>

                <div className="space-y-2">
                  {(['A', 'B', 'C', 'D'] as LiveMcqOptionKey[]).map((optKey) => {
                    const isOptimal =
                      cohortState.mcqRevealed && activeMcq.optimal === optKey;
                    const isChosen =
                      (myMcqResponse?.option ?? selectedMcqOption) === optKey;

                    let cardClass =
                      'bg-[#F5F7F6] border-[#064E3B]/15 text-[#17211C] hover:bg-emerald-50';
                    if (cohortState.mcqRevealed) {
                      if (isOptimal) {
                        cardClass =
                          'bg-emerald-50 border-emerald-600 text-[#064E3B] ring-1 ring-emerald-500';
                      } else if (isChosen) {
                        cardClass =
                          'bg-amber-50 border-amber-400 text-amber-950';
                      } else {
                        cardClass =
                          'bg-[#F5F7F6]/60 border-[#064E3B]/10 text-[#17211C]/70';
                      }
                    } else if (isChosen) {
                      cardClass =
                        'bg-[#064E3B] border-[#064E3B] text-white';
                    }

                    return (
                      <button
                        key={optKey}
                        type="button"
                        disabled={Boolean(myMcqResponse) || cohortState.mcqRevealed}
                        onClick={() => {
                          officeAudio.playClick();
                          setSelectedMcqOption(optKey);
                        }}
                        className={`w-full text-left p-2.5 rounded-xl border transition-colors flex items-start gap-2.5 ${
                          myMcqResponse || cohortState.mcqRevealed
                            ? 'cursor-default'
                            : 'cursor-pointer'
                        } ${cardClass}`}
                      >
                        <span
                          className={`w-5 h-5 rounded-md font-mono font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5 ${
                            cohortState.mcqRevealed && isOptimal
                              ? 'bg-emerald-600 text-white'
                              : isChosen && !cohortState.mcqRevealed
                              ? 'bg-white/20 text-white'
                              : 'bg-white border border-[#064E3B]/20 text-[#064E3B]'
                          }`}
                        >
                          {optKey}
                        </span>
                        <span className="leading-snug flex-1">
                          {activeMcq.options[optKey]}
                        </span>
                        {cohortState.mcqRevealed && isOptimal && (
                          <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {!myMcqResponse && !cohortState.mcqRevealed && (
                  <div className="space-y-2.5 pt-1">
                    <input
                      type="text"
                      value={mcqRationale}
                      onChange={(e) => setMcqRationale(e.target.value)}
                      placeholder="Optional 1-line rationale..."
                      maxLength={140}
                      className="w-full px-3 py-2 rounded-xl border border-[#064E3B]/20 bg-[#F5F7F6] text-xs text-[#17211C] focus:outline-none focus:border-[#064E3B]"
                    />
                    <button
                      type="button"
                      disabled={!selectedMcqOption}
                      onClick={() => {
                        if (!selectedMcqOption) return;
                        officeAudio.playClick();
                        void submitLiveMcqResponseRemote({
                          projectId: activeProject,
                          mcqId: activeMcq.id,
                          response: {
                            learnerId,
                            learnerName: auth.fullName || playerCustomization.displayName,
                            team: auth.cohort || learnerTeam,
                            option: selectedMcqOption,
                            rationale: mcqRationale.trim(),
                            timestamp: new Date().toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            }),
                          },
                        });
                      }}
                      className="w-full py-2.5 rounded-xl bg-[#FFD43B] hover:bg-[#fcc419] disabled:opacity-45 disabled:cursor-not-allowed text-[#17211C] font-bold cursor-pointer transition-colors"
                    >
                      Lock Answer
                    </button>
                  </div>
                )}

                {myMcqResponse && !cohortState.mcqRevealed && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-[#064E3B] font-semibold flex items-center gap-2">
                    <Clock className="w-4 h-4 shrink-0" />
                    <span>
                      Answer locked ({myMcqResponse.option}) — waiting for Mentor debrief...
                    </span>
                  </div>
                )}

                {cohortState.mcqRevealed && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1">
                    <p className="font-bold text-[#064E3B]">
                      Optimal Answer: {activeMcq.optimal}
                    </p>
                    <p className="text-[#17211C]/85 leading-relaxed">
                      {activeMcq.explanation}
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
