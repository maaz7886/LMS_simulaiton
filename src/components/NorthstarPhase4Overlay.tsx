import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Award,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Download,
  GitBranch,
  Lock,
  NotebookPen,
  PauseCircle,
  Phone,
  Plus,
  RotateCcw,
  Save,
  Send,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import {
  PHASE4_ACCEPTANCE_AREAS,
  PHASE4_AUTONOMY_ACTIVITIES,
  PHASE4_AUTONOMY_LEVELS,
  PHASE4_CERTIFICATIONS,
  PHASE4_ENGINEERING_CONCEPTS,
  PHASE4_MCQS,
  PHASE4_RACI_DELIVERABLES,
  PHASE4_RACI_ROLES,
  PHASE4_SEEDED_RISKS,
  PHASE4_SOP_STEPS,
  PHASE4_WBS_CATEGORIES,
  PHASE4_WBS_POOL,
  PHASE4_WORKFLOW_TOOLBOX,
  Phase4Mcq,
  Phase4McqOptionKey,
} from '../data/northstarPhase4Data';
import { PHASE4_SCRIPT } from '../data/game/phase4';
import { PHASE1_PROCESS_MAP_ROWS } from '../data/northstarPhase1Data';
import { useNorthstarPhase1Store } from '../store/useNorthstarPhase1Store';
import { useNorthstarPhase2Store } from '../store/useNorthstarPhase2Store';
import { useNorthstarPhase3Store } from '../store/useNorthstarPhase3Store';
import {
  Phase4DrawerMode,
  computeAutonomyScore,
  computePhase4Totals,
  computeRaciScore,
  computeToBeScore,
  computeWbsScore,
  useNorthstarPhase4Store,
  validateWorkflowGraph,
} from '../store/useNorthstarPhase4Store';
import { useNorthstarPhase5Store } from '../store/useNorthstarPhase5Store';
import { isCohortPhaseUnlocked, subscribeCohortState } from '../store/cohortSync';
import { formatClock, useGameStore } from '../store/useGameStore';
import { useSimulationStore } from '../store/useSimulationStore';
import { downloadNorthstarPhase4Pdf } from '../utils/northstarPhase4Pdf';
import { Confetti } from './phase1/GameLayer';
import { CAST, CastId, Portrait, Reaction, ScoreRing, card, eyebrow, primaryBtn } from './phase1/ui';
import { actionBarClass } from './game/actionBar';

const field =
  'w-full min-w-0 rounded-xl border-2 border-[#E3EAE6] bg-white px-3 py-2 text-[13px] text-[#23352d] focus:border-[#0F766E] focus:outline-none';
const miniField =
  'min-w-0 rounded-lg border-2 border-[#E3EAE6] bg-white px-2 py-1 text-xs text-[#23352d] focus:border-[#0F766E] focus:outline-none';
const darkBtn = 'rounded-xl bg-[#0B1F19] font-bold text-white cursor-pointer hover:bg-[#12332a]';
const heading = 'text-sm font-extrabold text-[#0B1F19]';

/** Who answers back. A desk or a room cannot, so someone who sits there does. */
const REACTORS: Record<string, CastId> = {
  'Kavita Desai': 'kavita',
  'Imran Shaikh': 'imran',
  'Ravi Menon': 'ravi',
  'Ankit Rao': 'ankit',
  'Sneha Joshi': 'sneha',
  'Meera Iyer': 'meera',
  'Anjali Mehta': 'anjali',
  'Your PM Desk': 'ravi',
  'Planning Meeting Room': 'ravi',
};
const REACTOR_BY_QUESTION: Record<string, CastId> = { p4_q28: 'sneha', p4_q29: 'ankit' };

const OptionButton: React.FC<{
  letter: Phase4McqOptionKey;
  text: string;
  state: 'idle' | 'right' | 'wrong';
  onClick: () => void;
}> = ({ letter, text, state, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={state !== 'idle'}
    className={`group flex w-full items-center gap-3 rounded-xl border-2 p-3 text-left text-[13px] leading-snug transition-all cursor-pointer ${
      state === 'right'
        ? 'border-[#16a34a] bg-[#EAF9F0] font-semibold text-[#0B3B2E]'
        : state === 'wrong'
          ? 'border-[#f59e0b] bg-[#FFF7E8] font-semibold text-[#7c4a03]'
          : 'border-[#E3EAE6] bg-white text-[#23352d] hover:-translate-y-px hover:border-[#0F766E] hover:shadow-md'
    }`}
  >
    <span
      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
        state === 'right'
          ? 'bg-[#16a34a] text-white'
          : state === 'wrong'
            ? 'bg-[#f59e0b] text-white'
            : 'bg-[#F1F5F3] text-[#5b6b64] group-hover:bg-[#0F766E] group-hover:text-white'
      }`}
    >
      {state === 'right' ? <Check className="h-4 w-4" strokeWidth={3} /> : letter}
    </span>
    <span>{text}</span>
  </button>
);

const Phase4McqCard: React.FC<{ q: Phase4Mcq }> = ({ q }) => {
  const ans = useNorthstarPhase4Store((s) => s.mcqAnswers[q.id]);
  const submitMcq = useNorthstarPhase4Store((s) => s.submitMcq);
  const picked = ans?.latestAttempt ?? null;
  const ok = ans?.isCorrectLatest ?? false;
  const who = REACTOR_BY_QUESTION[q.id] ?? REACTORS[q.speaker];
  const reply = picked ? (ok ? q.correctFeedback : q.optionExplanations[picked]) : '';

  return (
    <div className={`${card} space-y-3 p-4`}>
      <span className={eyebrow}>{q.title}</span>
      <p className="text-[15px] font-bold leading-snug text-[#0B1F19]">
        {q.speaker}: “{q.prompt}”
      </p>
      <div className="space-y-2">
        {(['A', 'B', 'C', 'D'] as Phase4McqOptionKey[]).map((key) => (
          <OptionButton
            key={key}
            letter={key}
            text={q.options[key]}
            state={picked === key ? (ok ? 'right' : 'wrong') : 'idle'}
            onClick={() => submitMcq(q.id, key)}
          />
        ))}
      </div>
      {picked && who && <Reaction who={who} ok={ok} text={reply} />}
    </div>
  );
};

/** Someone speaking to the learner inside a mission. */
const Says: React.FC<{ who: CastId; by: string; children: React.ReactNode }> = ({ who, by, children }) => (
  <div className="flex items-start gap-3 rounded-2xl border-l-4 border-[#FFD43B] bg-white p-4 shadow-sm">
    <Portrait who={who} size={48} />
    <div className="min-w-0 flex-1">
      <p className={eyebrow}>{by}</p>
      <p className="mt-1 text-[13px] font-semibold leading-relaxed text-[#0B1F19]">{children}</p>
    </div>
  </div>
);

/** The way out of a mission. `need` says what still holds the door shut. */
const NextMission: React.FC<{ ready: boolean; need: string; label: string; onClick: () => void }> = ({
  ready,
  need,
  label,
  onClick,
}) => (
  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E3EAE6] pt-4">
    <span className="text-xs font-semibold text-[#6b7c74]">{ready ? 'Ready when you are.' : need}</span>
    <button type="button" disabled={!ready} onClick={onClick} className={primaryBtn(ready)}>
      {label}
      {ready ? <ArrowRight className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
    </button>
  </div>
);

/** The HUD clock again, kept in view while a mission drawer covers it. */
const DrawerClock: React.FC = () => {
  const remaining = useGameStore((s) => s.runs[PHASE4_SCRIPT.phase]?.remaining);
  if (remaining === undefined) return null;
  const late = remaining === 0;
  return (
    <div
      role="timer"
      aria-label={late ? `${PHASE4_SCRIPT.deadline} has started` : `${formatClock(remaining)} until the ${PHASE4_SCRIPT.deadline}`}
      className={`flex items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-white ${
        remaining <= 180 ? 'animate-pulse bg-[#7a1c10]' : 'bg-[#0B1F19]'
      }`}
    >
      <Phone className="hidden h-3.5 w-3.5 text-[#FFD43B] sm:block" />
      <span className="font-mono text-sm font-extrabold tabular-nums">{late ? 'LIVE' : formatClock(remaining)}</span>
    </div>
  );
};

/** Mission number, person on the left rail and what they say there. */
const DRAWERS: Record<Exclude<Phase4DrawerMode, null>, { mission: number; who: CastId; title: string; quote: string }> = {
  ravi_execution_handoff: {
    mission: 1,
    who: 'ravi',
    title: 'Scene 01 · From Feasibility to Execution Planning',
    quote: 'Recommending it was the easy half. Now show me how we deliver it.',
  },
  to_be_process_map: {
    mission: 2,
    who: 'meera',
    title: 'Scene 02 · Side-by-Side As-Is vs. To-Be Process Map',
    quote: 'Routine cases and risky ones don’t travel the same way. Draw both.',
  },
  autonomy_matrix: {
    mission: 3,
    who: 'sneha',
    title: 'Scene 03 · Human–AI Responsibility Matrix',
    quote: 'Tell me where the system stops and a person starts.',
  },
  workflow_builder: {
    mission: 4,
    who: 'ankit',
    title: 'Scene 04 · Visual Drag-and-Connect AI Workflow Builder',
    quote: 'If it isn’t connected on the canvas, it doesn’t happen.',
  },
  sop_instructions: {
    mission: 5,
    who: 'ankit',
    title: 'Scene 05 · From SOPs to AI Instructions & JSON Schema',
    quote: 'Give the model a clear role, real facts and hard limits.',
  },
  wbs_builder: {
    mission: 6,
    who: 'you',
    title: 'Scene 06 · Work Breakdown Structure (WBS) Builder',
    quote: 'Name every deliverable. Keep out what isn’t ours.',
  },
  raci_timeline: {
    mission: 7,
    who: 'ravi',
    title: 'Scene 07 · RACI Matrix, Timeline & Dependencies',
    quote: 'One accountable name per row, and dates that respect the gates.',
  },
  risk_plan_builder: {
    mission: 8,
    who: 'sneha',
    title: 'Scene 08 · Risk Register, Acceptance Criteria & Execution Plan',
    quote: 'Show me what can go wrong, who owns it, and how you’ll know it works.',
  },
  execution_approval: {
    mission: 9,
    who: 'ravi',
    title: 'Scene 09 · Execution Plan Review (Ravi, Ankit & Sneha)',
    quote: 'Ankit, Sneha and I have read it. Here is where we stand.',
  },
  phase4_complete: {
    mission: 9,
    who: 'you',
    title: 'Scene 09 · Phase 4 Complete & Execution Plan PDF',
    quote: 'The plan is on paper. Next it has to work.',
  },
  p4_notes_drawer: {
    mission: 0,
    who: 'you',
    title: 'Phase 4 Notes & Phases 1–3 Continuity Reference',
    quote: 'Good PMs keep receipts.',
  },
};

export const NorthstarPhase4Overlay: React.FC = () => {
  const activeProject = useSimulationStore((s) => s.activeProject);
  const learnerName =
    useSimulationStore((s) => s.playerCustomization.displayName) || 'PM Learner';
  const interactWithCharacter = useSimulationStore((s) => s.interactWithCharacter);
  const walkToPoint = useSimulationStore((s) => s.walkToPoint);
  const dialogueOpen = useSimulationStore((s) => Boolean(s.activeDialogueNodeId));
  const menuOpen = useGameStore((s) => s.menuOpen);
  const timeLeft = useGameStore((s) => s.runs[PHASE4_SCRIPT.phase]?.remaining);

  const p1 = useNorthstarPhase1Store();
  const p2 = useNorthstarPhase2Store();
  const p3 = useNorthstarPhase3Store();
  const p4 = useNorthstarPhase4Store();
  const p5Active = useNorthstarPhase5Store((s) => s.phase5Active);
  const totals = computePhase4Totals(p4);
  const wfValidation = validateWorkflowGraph(p4.workflowNodes, p4.workflowEdges);

  const [savedToast, setSavedToast] = useState<string | null>(null);
  const [newNote, setNewNote] = useState('');
  const [refTab, setRefTab] = useState<'p4_notes' | 'p1_p3_ref'>('p4_notes');

  // Workflow edge builder local state
  const [edgeFrom, setEdgeFrom] = useState('');
  const [edgeTo, setEdgeTo] = useState('');
  const [edgeLabel, setEdgeLabel] = useState('next');
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);

  // WBS local custom item
  const [customWbsLabel, setCustomWbsLabel] = useState('');
  const [customWbsCat, setCustomWbsCat] =
    useState<(typeof PHASE4_WBS_CATEGORIES)[number]>('2. Workflow Development');

  // Timeline local add form
  const [tlTitle, setTlTitle] = useState('');
  const [tlOwner, setTlOwner] = useState('Ankit Rao');
  const [tlStart, setTlStart] = useState(1);
  const [tlDur, setTlDur] = useState(5);
  const [tlDep, setTlDep] = useState('');
  const [tlMilestone, setTlMilestone] = useState(false);

  // Risk local add
  const [customRiskName, setCustomRiskName] = useState('');
  const [cohortTick, setCohortTick] = useState(0);
  const [pillTopOffset, setPillTopOffset] = useState(124);

  useEffect(() => subscribeCohortState(() => setCohortTick((n) => n + 1)), []);

  useEffect(() => {
    if (typeof window === 'undefined' || activeProject !== 'northstar' || !p4.phase4Active || p5Active) return;
    const measureHud = () => {
      const topBar = document.querySelector('[data-hud-top-bar]');
      const obj = document.querySelector('[data-testid="hud-current-objective"]');
      let maxBottom = 0;
      if (topBar) maxBottom = Math.max(maxBottom, topBar.getBoundingClientRect().bottom);
      if (obj) maxBottom = Math.max(maxBottom, obj.getBoundingClientRect().bottom);
      setPillTopOffset(maxBottom > 0 ? Math.ceil(maxBottom + 12) : 124);
    };
    measureHud();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measureHud) : null;
    const topBar = document.querySelector('[data-hud-top-bar]');
    const obj = document.querySelector('[data-testid="hud-current-objective"]');
    if (ro && topBar) ro.observe(topBar);
    if (ro && obj) ro.observe(obj);
    window.addEventListener('resize', measureHud);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measureHud);
    };
  }, [activeProject, p4.phase4Active, p5Active, p4.scene, menuOpen, dialogueOpen]);

  void cohortTick;
  const phase5CohortUnlocked = isCohortPhaseUnlocked(5);
  const p5StoreLocked = useNorthstarPhase5Store((s) => s.phase5Locked);
  const p5LockedByInstructor = p4.phase5Locked || p5StoreLocked || !phase5CohortUnlocked;
  const canEnterPhase5 = Boolean(p4.planRubric?.approved) && !p5LockedByInstructor;
  const phase5BlockReason = !p4.planRubric?.approved
    ? 'Complete and approve the Execution Plan (Scene 08–09) first.'
    : p5LockedByInstructor
      ? 'Phase 5 is locked by your instructor. Wait for your instructor to unlock it.'
      : 'Go to Phase 5';

  if (activeProject !== 'northstar' || !p4.phase4Active || p5Active) return null;

  const toast = (msg: string) => {
    setSavedToast(msg);
    setTimeout(() => setSavedToast(null), 2200);
  };

  const handleNextStep = () => {
    if (p4.scene === 1) {
      interactWithCharacter('ravi');
      p4.openDrawer('ravi_execution_handoff');
    } else if (p4.scene === 2) {
      interactWithCharacter('priya');
      p4.openDrawer('to_be_process_map');
    } else if (p4.scene === 3) {
      p4.openDrawer('autonomy_matrix');
    } else if (p4.scene === 4) {
      interactWithCharacter('karan');
      p4.openDrawer('workflow_builder');
    } else if (p4.scene === 5) {
      p4.openDrawer('sop_instructions');
    } else if (p4.scene === 6) {
      walkToPoint([-2.2, 0, 1.5], 'learner_desk');
      p4.openDrawer('wbs_builder');
    } else if (p4.scene === 7) {
      p4.openDrawer('raci_timeline');
    } else if (p4.scene === 8) {
      walkToPoint([-2.2, 0, 1.5], 'learner_desk');
      p4.openDrawer('risk_plan_builder');
    } else {
      p4.openDrawer('phase4_complete');
    }
  };

  const nextLabel =
    p4.scene === 1
      ? 'Meet Ravi Menon (Execution Handoff)'
      : p4.scene === 2
        ? 'Design To-Be Process Map'
        : p4.scene === 3
          ? 'Human–AI Responsibility Matrix'
          : p4.scene === 4
            ? 'Visual AI Workflow Builder'
            : p4.scene === 5
              ? 'From SOPs to AI Instructions'
              : p4.scene === 6
                ? 'Work Breakdown Structure (WBS)'
                : p4.scene === 7
                  ? 'RACI, Resources & Timeline'
                  : p4.scene === 8
                    ? 'Risks, Acceptance & Execution Plan'
                    : 'View Phase 4 Scorecard & PDF';

  const drawer = p4.activeDrawer;
  const meta = drawer ? DRAWERS[drawer] : null;

  return (
    <>
      {p4.phase4Paused && (
        <div className="fixed top-0 inset-x-0 z-50 bg-[#FFD43B] text-[#0B1F19] px-4 py-1.5 text-xs font-bold flex items-center justify-center gap-2 shadow">
          <PauseCircle className="w-4 h-4" />
          Phase 4 Paused by Instructor — Please wait for the facilitator to resume.
        </div>
      )}

      {/* Phase 4 action bar */}
      <div
        data-testid="phase4-action-pill"
        style={menuOpen ? { top: `${pillTopOffset}px` } : undefined}
        className={actionBarClass(menuOpen, dialogueOpen)}
      >
        <span className="hidden px-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#FFD43B] sm:inline">
          Phase 4 · Scene 0{p4.scene}
        </span>
        <button
          type="button"
          onClick={handleNextStep}
          className="flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-bold text-[#FFD43B] cursor-pointer hover:bg-white/20"
        >
          {nextLabel}
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => p4.openDrawer('p4_notes_drawer')}
          className="flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold cursor-pointer hover:bg-white/20"
        >
          <NotebookPen className="w-3.5 h-3.5 text-[#FFD43B]" />
          Notes &amp; P1–3 Ref ({p4.notes.length})
        </button>
        <button
          type="button"
          onClick={p4.exitToPhase3}
          className="rounded-xl border border-white/15 px-2.5 py-1.5 text-[11px] font-semibold text-white/70 cursor-pointer hover:text-white"
        >
          Phase 3
        </button>
        <button
          type="button"
          disabled={!canEnterPhase5}
          title={phase5BlockReason}
          onClick={() => {
            if (!canEnterPhase5) return;
            const res = useNorthstarPhase5Store.getState().enterPhase5(false);
            if (res.entered) p4.closeDrawer();
          }}
          className={`flex items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-bold ${
            canEnterPhase5 ? 'bg-[#FFD43B] text-[#0B1F19] cursor-pointer' : 'bg-white/10 text-white/40 cursor-not-allowed'
          }`}
        >
          Go to Phase 5
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>

      {/* Mission drawer */}
      {drawer && meta && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#04120E]/70 p-3 backdrop-blur-sm sm:p-6"
        >
          <motion.div
            key={drawer}
            role="dialog"
            aria-label={meta.title}
            initial={{ y: 24, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            transition={{ type: 'spring', damping: 24, stiffness: 260 }}
            className="flex h-[92vh] max-h-[880px] w-full max-w-[1200px] overflow-hidden rounded-3xl bg-[#F6F8F7] shadow-2xl"
          >
            {/* Left rail: who you are talking to */}
            <aside className="relative hidden w-[244px] shrink-0 flex-col overflow-y-auto overflow-x-hidden bg-[#0B1F19] p-5 text-white lg:flex">
              <div className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-[#0F766E]/40 blur-3xl" />
              <div className="relative">
                <Portrait who={meta.who} size={88} />
                <p className="mt-3 text-base font-bold">{meta.who === 'you' ? learnerName : CAST[meta.who].name}</p>
                <p className="text-xs text-white/55">{CAST[meta.who].role}</p>
                <p className="mt-4 rounded-2xl rounded-tl-md bg-white/10 p-3.5 text-[13px] leading-relaxed text-white/90">
                  “{meta.quote}”
                </p>
              </div>
              <div className="relative mt-auto space-y-3 pt-4">
                <p className="text-sm font-bold">Mission {p4.scene} of 9</p>
                <div className="flex gap-1" aria-hidden>
                  {PHASE4_SCRIPT.missions.map((m, i) => (
                    <span
                      key={m.title}
                      className={`h-1.5 flex-1 rounded-full ${
                        i + 1 < p4.scene || p4.scene === 9 ? 'bg-[#4ADE80]' : i + 1 === p4.scene ? 'bg-[#FFD43B]' : 'bg-white/15'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">
              {/* Header */}
              <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E3EAE6] bg-white px-4 py-3 sm:px-6 sm:py-4">
                <div className="min-w-0">
                  <p className={eyebrow}>Northstar Bank · Phase 4 — Workflow Design &amp; Execution Planning</p>
                  <h2 className="text-base font-extrabold tracking-tight text-[#0B1F19] sm:text-lg">{meta.title}</h2>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {p4.scene < 9 && <DrawerClock />}
                  {savedToast && (
                    <motion.span
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="rounded-full bg-[#FFD43B] px-3 py-1.5 text-[11px] font-bold text-[#0B1F19]"
                    >
                      {savedToast}
                    </motion.span>
                  )}
                  <button
                    type="button"
                    onClick={p4.closeDrawer}
                    aria-label="Close"
                    className="rounded-xl bg-[#F1F5F3] p-2.5 text-[#0B1F19] cursor-pointer hover:bg-[#E3EAE6]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </header>

              {/* Body */}
              <div className="flex-1 space-y-5 overflow-y-auto p-4 text-[#23352d] sm:p-6">
                {/* SCENE 01 */}
                {p4.activeDrawer === 'ravi_execution_handoff' && (() => {
                  const s1Mcqs = PHASE4_MCQS.filter((m) => m.scene === 1);
                  const checkpoints = [
                    'Approved project objectives & success metrics (Phase 2)',
                    'Approved project scope & boundaries (no core banking rebuild)',
                    'AI opportunity assessment across 4 complaint stages (Phase 3)',
                    'Recommended technologies (API + LLM + Rules + Human Approval)',
                    'Technical dependencies (unconfirmed Transaction API access)',
                    'Mandatory human oversight for suspected fraud & financials',
                    'Proposed routine complaint pilot scope',
                  ];
                  const ready =
                    s1Mcqs.every((m) => Boolean(p4.mcqAnswers[m.id]?.isCorrectLatest)) &&
                    p4.confirmedCheckpoints.length >= 4;
                  return (
                    <div className="space-y-5">
                      <Says who="ravi" by="Ravi Menon · Delivery Head Cabin">
                        “Your feasibility report has been approved. We now understand where AI can create value, where traditional automation is more reliable, and where human judgment remains essential. But recommending a solution and delivering a solution are two very different things. Translate your recommendation into a detailed workflow design and an execution plan that our technical and operations teams can follow.”
                      </Says>
                      <div className={`${card} space-y-2 p-4`}>
                        <p className={eyebrow}>
                          Review &amp; Confirm Continuity Checkpoints ({p4.confirmedCheckpoints.length}/7):
                        </p>
                        {checkpoints.map((cp) => {
                          const on = p4.confirmedCheckpoints.includes(cp);
                          return (
                            <button
                              key={cp}
                              type="button"
                              onClick={() => p4.toggleCheckpoint(cp)}
                              className={`flex w-full items-center gap-2.5 rounded-xl border-2 p-2.5 text-left text-[13px] cursor-pointer transition-colors ${
                                on ? 'border-[#16a34a] bg-[#EAF9F0] font-semibold text-[#0B3B2E]' : 'border-[#E3EAE6] bg-white hover:border-[#0F766E]'
                              }`}
                            >
                              <CheckCircle2 className={`w-4 h-4 shrink-0 ${on ? 'text-[#16a34a]' : 'text-[#cfdad4]'}`} />
                              <span>{cp}</span>
                            </button>
                          );
                        })}
                      </div>
                      {s1Mcqs.map((q) => <Phase4McqCard key={q.id} q={q} />)}
                      <NextMission
                        ready={ready}
                        need="Confirm at least 4 checkpoints and settle the call above."
                        label="Design To-Be Process Map (Scene 02)"
                        onClick={() => {
                          p4.unlockScene(2);
                          p4.openDrawer('to_be_process_map');
                        }}
                      />
                    </div>
                  );
                })()}

                {/* SCENE 02: AS-IS VS TO-BE PROCESS MAP */}
                {p4.activeDrawer === 'to_be_process_map' && (() => {
                  const s2Mcqs = PHASE4_MCQS.filter((m) => m.scene === 2);
                  const toBeScore = computeToBeScore(p4.toBeStages);
                  const ready =
                    p4.toBeStages.length >= 3 &&
                    toBeScore >= 4 &&
                    s2Mcqs.every((m) => Boolean(p4.mcqAnswers[m.id]?.isCorrectLatest));
                  return (
                    <div className="space-y-5">
                      <Says who="meera" by="Meera Iyer">
                        “You have seen how we currently handle complaints. Now redesign this process into a To-Be map—respecting Northstar Bank’s policies and distinguishing routine vs. high-risk paths.”
                      </Says>

                      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 text-xs">
                        {/* Read-only Phase 1 As-Is Reference */}
                        <div className="space-y-2 rounded-2xl bg-[#0B1F19] p-4 text-white">
                          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#FFD43B]">Phase 1 As-Is Map (Read-Only)</p>
                          {PHASE1_PROCESS_MAP_ROWS.map((r) => (
                            <div key={r.key} className="space-y-0.5 rounded-xl bg-white/[0.07] p-2.5 text-white/85">
                              <p className="font-bold text-white">{r.label}</p>
                              <p><strong>Task:</strong> {p1.processMap[r.key].exactTask || r.answerKey.exactTask}</p>
                              <p><strong>Owner:</strong> {p1.processMap[r.key].owner || r.answerKey.owner}</p>
                              <p><strong>Bottleneck:</strong> {p1.processMap[r.key].bottlenecks || r.answerKey.bottlenecks}</p>
                            </div>
                          ))}
                        </div>

                        {/* Interactive To-Be Process Map Workspace */}
                        <div className="xl:col-span-2 space-y-3">
                          <div className={`${card} flex flex-wrap items-center justify-between gap-2 p-3`}>
                            <span>
                              To-Be Stages: <strong>{p4.toBeStages.length}</strong> · Section Score: <strong>{toBeScore} / 8 pts</strong>
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                p4.addToBeStage({
                                  id: `tb_${Date.now()}_${Math.random()}`,
                                  actorType: 'AI',
                                  pathType: 'Both',
                                  input: '',
                                  activity: '',
                                  responsible: '',
                                  requiredInfo: '',
                                  output: '',
                                  exceptionHandling: '',
                                  humanApproval: '',
                                })
                              }
                              className={`${darkBtn} flex items-center gap-1 px-3 py-2`}
                            >
                              <Plus className="w-3.5 h-3.5 text-[#FFD43B]" />
                              Add To-Be Stage
                            </button>
                          </div>

                          {p4.toBeStages.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-[#cfdad4] p-8 text-center text-[13px] text-[#6b7c74]">
                              No To-Be stages created yet. Click <strong>Add To-Be Stage</strong> to redesign the workflow (recommended: 4–5 stages covering classification, txn API retrieval, SOP check, risk routing, and response delivery).
                            </div>
                          ) : (
                            <div className="space-y-3">
                              {p4.toBeStages.map((st, idx) => (
                                <div key={st.id} className={`${card} space-y-2 p-3`}>
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span className="rounded-lg bg-[#0B1F19] px-2 py-1 text-[11px] font-bold text-[#FFD43B]">Stage {idx + 1}</span>
                                      <select
                                        value={st.actorType}
                                        onChange={(e) => p4.updateToBeStage(st.id, { actorType: e.target.value as typeof st.actorType })}
                                        className={`${miniField} font-semibold cursor-pointer`}
                                      >
                                        <option value="AI">AI</option>
                                        <option value="Traditional Automation">Traditional Automation</option>
                                        <option value="Human">Human</option>
                                        <option value="Hybrid">Hybrid</option>
                                      </select>
                                      <select
                                        value={st.pathType}
                                        onChange={(e) => p4.updateToBeStage(st.id, { pathType: e.target.value as typeof st.pathType })}
                                        className={`${miniField} font-semibold cursor-pointer`}
                                      >
                                        <option value="Both">Both Paths</option>
                                        <option value="Routine">Routine Path</option>
                                        <option value="High-Risk / Exception">High-Risk / Exception Path</option>
                                      </select>
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <button type="button" onClick={() => p4.moveToBeStage(st.id, -1)} className="p-1.5 rounded-lg hover:bg-[#F1F5F3] cursor-pointer"><ArrowUp className="w-3.5 h-3.5" /></button>
                                      <button type="button" onClick={() => p4.moveToBeStage(st.id, 1)} className="p-1.5 rounded-lg hover:bg-[#F1F5F3] cursor-pointer"><ArrowDown className="w-3.5 h-3.5" /></button>
                                      <button type="button" onClick={() => p4.removeToBeStage(st.id)} className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                                    </div>
                                  </div>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    <input placeholder="1. Input (e.g., Customer complaint)" value={st.input} onChange={(e) => p4.updateToBeStage(st.id, { input: e.target.value })} className={field} />
                                    <input placeholder="2. Activity (e.g., AI-assisted classification)" value={st.activity} onChange={(e) => p4.updateToBeStage(st.id, { activity: e.target.value })} className={field} />
                                    <input placeholder="3. Responsible (Human or System)" value={st.responsible} onChange={(e) => p4.updateToBeStage(st.id, { responsible: e.target.value })} className={field} />
                                    <input placeholder="4. Required Information" value={st.requiredInfo} onChange={(e) => p4.updateToBeStage(st.id, { requiredInfo: e.target.value })} className={field} />
                                    <input placeholder="5. Output" value={st.output} onChange={(e) => p4.updateToBeStage(st.id, { output: e.target.value })} className={field} />
                                    <input placeholder="6. Exception Handling" value={st.exceptionHandling} onChange={(e) => p4.updateToBeStage(st.id, { exceptionHandling: e.target.value })} className={field} />
                                    <input placeholder="7. Human Approval Requirement" value={st.humanApproval} onChange={(e) => p4.updateToBeStage(st.id, { humanApproval: e.target.value })} className={`${field} sm:col-span-2`} />
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {s2Mcqs.map((q) => <Phase4McqCard key={q.id} q={q} />)}

                      <NextMission
                        ready={ready}
                        need="Needs 3 or more stages, a section score of 4 and the call above settled."
                        label="Human–AI Responsibility Matrix (Scene 03)"
                        onClick={() => {
                          p4.unlockScene(3);
                          p4.openDrawer('autonomy_matrix');
                        }}
                      />
                    </div>
                  );
                })()}

                {/* SCENE 03: AUTONOMY MATRIX */}
                {p4.activeDrawer === 'autonomy_matrix' && (() => {
                  const s3Mcqs = PHASE4_MCQS.filter((m) => m.scene === 3);
                  const autoScore = computeAutonomyScore(p4.autonomyChoices);
                  const allPicked = PHASE4_AUTONOMY_ACTIVITIES.every((a) => Boolean(p4.autonomyChoices[a.id]));
                  const ready =
                    allPicked && s3Mcqs.every((m) => Boolean(p4.mcqAnswers[m.id]?.isCorrectLatest));
                  return (
                    <div className="space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
                        {PHASE4_AUTONOMY_LEVELS.map((l) => (
                          <div key={l.level} className="rounded-2xl bg-[#0B1F19] p-3.5 text-white">
                            <p className="text-xs font-bold text-[#FFD43B]">{l.level}</p>
                            <p className="mt-1 text-[11px] text-white/70">{l.meaning}</p>
                          </div>
                        ))}
                      </div>

                      <div className={`${card} space-y-2 p-4`}>
                        <div className="flex flex-wrap justify-between gap-2">
                          <span className={heading}>Assign Autonomy Level by Task Risk &amp; Authorization:</span>
                          <span className="text-xs font-bold text-[#0F766E]">Matrix Score: {autoScore} / 8 pts</span>
                        </div>
                        {PHASE4_AUTONOMY_ACTIVITIES.map((act) => (
                          <div key={act.id} className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-center rounded-xl bg-[#F6F8F7] p-2.5">
                            <span className="text-[13px] font-semibold">{act.label}</span>
                            <select
                              value={p4.autonomyChoices[act.id] ?? ''}
                              onChange={(e) => p4.setAutonomyChoice(act.id, e.target.value)}
                              className={`${field} cursor-pointer`}
                            >
                              <option value="">Select Autonomy Level...</option>
                              {PHASE4_AUTONOMY_LEVELS.map((l) => (
                                <option key={l.level} value={l.level}>{l.level}</option>
                              ))}
                            </select>
                          </div>
                        ))}
                      </div>

                      {s3Mcqs.map((q) => <Phase4McqCard key={q.id} q={q} />)}

                      <NextMission
                        ready={ready}
                        need="Set all seven levels and settle the calls above."
                        label="Visual AI Workflow Builder (Scene 04)"
                        onClick={() => {
                          p4.unlockScene(4);
                          p4.openDrawer('workflow_builder');
                        }}
                      />
                    </div>
                  );
                })()}

                {/* SCENE 04: VISUAL AI WORKFLOW BUILDER */}
                {p4.activeDrawer === 'workflow_builder' && (() => {
                  const s4Mcqs = PHASE4_MCQS.filter((m) => m.scene === 4);
                  const ready =
                    wfValidation.valid &&
                    s4Mcqs.every((m) => Boolean(p4.mcqAnswers[m.id]?.isCorrectLatest));
                  return (
                    <div className="space-y-5">
                      <div className="grid grid-cols-1 xl:grid-cols-3 gap-3 text-xs">
                        {/* Toolbox */}
                        <div className={`${card} space-y-2 p-3`}>
                          <p className={eyebrow}>13-Node Toolbox (Click to place)</p>
                          <div className="grid grid-cols-1 gap-1.5 max-h-72 overflow-y-auto pr-1">
                            {PHASE4_WORKFLOW_TOOLBOX.map((item) => (
                              <button
                                key={item.type}
                                type="button"
                                onClick={() => p4.addWorkflowNode(item.type)}
                                className="flex items-center justify-between gap-2 rounded-xl border-2 border-[#E3EAE6] bg-white px-2.5 py-1.5 text-left cursor-pointer hover:border-[#0F766E]"
                              >
                                <div>
                                  <span className="font-bold text-[#0B1F19] block">{item.type}</span>
                                  <span className="text-[10px] text-[#6b7c74]">{item.purpose}</span>
                                </div>
                                <Plus className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Interactive Drag-and-Connect Canvas */}
                        <div className="xl:col-span-2 space-y-2.5">
                          <div
                            className="relative h-72 bg-[#0B1F19] rounded-2xl overflow-auto select-none"
                            onMouseMove={(e) => {
                              if (!draggingNodeId) return;
                              const rect = e.currentTarget.getBoundingClientRect();
                              p4.moveWorkflowNode(
                                draggingNodeId,
                                Math.max(8, Math.round(e.clientX - rect.left - 70)),
                                Math.max(8, Math.round(e.clientY - rect.top - 18))
                              );
                            }}
                            onMouseUp={() => setDraggingNodeId(null)}
                          >
                            {p4.workflowNodes.length === 0 ? (
                              <div className="h-full flex items-center justify-center p-6 text-center text-[13px] text-white/60">
                                Canvas starts empty. Place nodes from the toolbox (e.g., Complaint Trigger, Data Validation, LLM Classification, API Request, Knowledge Retrieval, Conditional Branch, Human Approval, Error Handler, Audit Log) and connect them below.
                              </div>
                            ) : (
                              <>
                                <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ minWidth: 660, minHeight: 340 }}>
                                  {p4.workflowEdges.map((edge) => {
                                    const from = p4.workflowNodes.find((n) => n.id === edge.fromId);
                                    const to = p4.workflowNodes.find((n) => n.id === edge.toId);
                                    if (!from || !to) return null;
                                    return (
                                      <line
                                        key={edge.id}
                                        x1={from.x + 80}
                                        y1={from.y + 20}
                                        x2={to.x + 80}
                                        y2={to.y + 20}
                                        stroke="#FFD43B"
                                        strokeWidth={2}
                                        strokeDasharray="4 2"
                                      />
                                    );
                                  })}
                                </svg>
                                {p4.workflowNodes.map((n) => (
                                  <div
                                    key={n.id}
                                    onMouseDown={() => setDraggingNodeId(n.id)}
                                    style={{ left: n.x, top: n.y }}
                                    className="absolute w-40 bg-white border-2 border-[#FFD43B]/70 rounded-xl px-2.5 py-1.5 shadow-lg cursor-grab active:cursor-grabbing flex items-center justify-between gap-1"
                                  >
                                    <span className="font-bold text-[11px] text-[#0B1F19] truncate">{n.type}</span>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        p4.removeWorkflowNode(n.id);
                                      }}
                                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                                    >
                                      <X className="w-3 h-3" />
                                    </button>
                                  </div>
                                ))}
                              </>
                            )}
                          </div>

                          {/* Connect Nodes Bar */}
                          <div className={`${card} flex flex-wrap items-center gap-2 p-2.5`}>
                            <select value={edgeFrom} onChange={(e) => setEdgeFrom(e.target.value)} className={`${miniField} max-w-[180px] cursor-pointer`}>
                              <option value="">From Node...</option>
                              {p4.workflowNodes.map((n, i) => (
                                <option key={n.id} value={n.id}>{i + 1}. {n.type}</option>
                              ))}
                            </select>
                            <ArrowRight className="w-3.5 h-3.5 text-[#8a9a92]" />
                            <select value={edgeTo} onChange={(e) => setEdgeTo(e.target.value)} className={`${miniField} max-w-[180px] cursor-pointer`}>
                              <option value="">To Node...</option>
                              {p4.workflowNodes.map((n, i) => (
                                <option key={n.id} value={n.id}>{i + 1}. {n.type}</option>
                              ))}
                            </select>
                            <input
                              type="text"
                              value={edgeLabel}
                              onChange={(e) => setEdgeLabel(e.target.value)}
                              placeholder="Condition (e.g. High Risk)"
                              className={`${miniField} w-36`}
                            />
                            <button
                              type="button"
                              onClick={() => {
                                p4.addWorkflowEdge(edgeFrom, edgeTo, edgeLabel);
                                setEdgeFrom('');
                                setEdgeTo('');
                              }}
                              className={`${darkBtn} flex items-center gap-1 px-3 py-1.5`}
                            >
                              <GitBranch className="w-3 h-3 text-[#FFD43B]" />
                              Connect
                            </button>
                          </div>

                          {/* Edge Chips */}
                          {p4.workflowEdges.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                              {p4.workflowEdges.map((ed) => {
                                const f = p4.workflowNodes.find((n) => n.id === ed.fromId)?.type ?? '?';
                                const t = p4.workflowNodes.find((n) => n.id === ed.toId)?.type ?? '?';
                                return (
                                  <span key={ed.id} className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-[#E3EAE6] px-2 py-1 text-[10px] font-semibold">
                                    {f} → {t} ({ed.conditionLabel || 'next'})
                                    <button type="button" onClick={() => p4.removeWorkflowEdge(ed.id)} className="text-rose-600 cursor-pointer">×</button>
                                  </span>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Live Workflow Validation Panel */}
                      <div className={`rounded-2xl p-4 text-xs space-y-1.5 ${wfValidation.valid ? 'bg-[#EAF9F0] text-[#0B3B2E]' : 'bg-[#FFF7E8] text-[#7c4a03]'}`}>
                        <p className="font-extrabold">
                          Workflow Validation: {wfValidation.valid ? 'VALIDATED' : 'Incomplete / Safeguards Missing'} ({wfValidation.score} / 14 pts)
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px]">
                          {wfValidation.passedRules.map((r) => (
                            <p key={r} className="text-emerald-800">✓ {r}</p>
                          ))}
                          {wfValidation.failedRules.map((r) => (
                            <p key={r} className="text-amber-900">✗ {r}</p>
                          ))}
                        </div>
                      </div>

                      {s4Mcqs.map((q) => <Phase4McqCard key={q.id} q={q} />)}

                      <NextMission
                        ready={ready}
                        need="The workflow must pass validation, and the calls above must be settled."
                        label="From SOPs to AI Instructions (Scene 05)"
                        onClick={() => {
                          p4.unlockScene(5);
                          p4.openDrawer('sop_instructions');
                        }}
                      />
                    </div>
                  );
                })()}

                {/* SCENE 05: SOPs TO AI INSTRUCTIONS */}
                {p4.activeDrawer === 'sop_instructions' && (() => {
                  const s5Mcqs = PHASE4_MCQS.filter((m) => m.scene === 5);
                  const ai = p4.aiInstruction;
                  const ready =
                    ai.role.trim().length >= 5 &&
                    ai.instructions.trim().length >= 10 &&
                    ai.missingInfoFallback.trim().length >= 8 &&
                    s5Mcqs.every((m) => Boolean(p4.mcqAnswers[m.id]?.isCorrectLatest));

                  return (
                    <div className="space-y-5">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        {PHASE4_ENGINEERING_CONCEPTS.map((c) => (
                          <div key={c.term} className="rounded-2xl bg-[#0B1F19] p-3.5 text-white">
                            <p className="text-xs font-bold text-[#FFD43B]">{c.term}</p>
                            <p className="mt-1 text-[11px] text-white/70">{c.meaning}</p>
                          </div>
                        ))}
                      </div>

                      <div className="rounded-2xl border-l-4 border-[#FFD43B] bg-[#FFFBEA] p-4">
                        <p className="mb-1.5 text-xs font-extrabold text-[#0B1F19]">Northstar Bank Duplicate-Transaction SOP:</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[12px]">
                          {PHASE4_SOP_STEPS.map((s) => <p key={s}>{s}</p>)}
                        </div>
                      </div>

                      <div className={`${card} grid grid-cols-1 sm:grid-cols-2 gap-3 p-4`}>
                        {(
                          [
                            ['role', 'Role'],
                            ['objective', 'Objective'],
                            ['task', 'Task'],
                            ['instructions', 'Instructions (SOP steps)'],
                            ['requiredContext', 'Required Context'],
                            ['availableTools', 'Available Tools (API / SOP KB)'],
                            ['businessRules', 'Business Rules'],
                            ['constraints', 'Constraints & Guardrails'],
                            ['expectedOutput', 'Expected Output'],
                            ['escalationConditions', 'Escalation Conditions'],
                            ['validationRequirements', 'Validation Requirements'],
                          ] as const
                        ).map(([key, label]) => (
                          <label key={key} className="block space-y-1">
                            <span className="block text-xs font-bold text-[#0B1F19]">{label}</span>
                            <input
                              type="text"
                              value={ai[key]}
                              onChange={(e) => p4.updateAiInstruction({ [key]: e.target.value })}
                              className={field}
                            />
                          </label>
                        ))}
                        <label className="block space-y-1">
                          <span className="block text-xs font-bold text-[#0B1F19]">Missing-Info / Low-Confidence Fallback</span>
                          <input
                            type="text"
                            placeholder="e.g., Route to manual verification queue; do not guess."
                            value={ai.missingInfoFallback}
                            onChange={(e) => p4.updateAiInstruction({ missingInfoFallback: e.target.value })}
                            className={field}
                          />
                        </label>
                      </div>

                      <div className="rounded-2xl bg-[#0B1F19] p-4 text-[11px] font-mono space-y-1 text-emerald-100">
                        <p className="text-[#FFD43B] font-bold">
                          Expected JSON Recommendation Record (Not Financial Execution Authority):
                        </p>
                        <pre className="overflow-x-auto">{JSON.stringify(ai.jsonSchemaSample, null, 2)}</pre>
                      </div>

                      {s5Mcqs.map((q) => <Phase4McqCard key={q.id} q={q} />)}

                      <NextMission
                        ready={ready}
                        need="Fill Role, Instructions and the Fallback, and settle the calls above."
                        label="Work Breakdown Structure (Scene 06)"
                        onClick={() => {
                          p4.unlockScene(6);
                          p4.openDrawer('wbs_builder');
                        }}
                      />
                    </div>
                  );
                })()}

                {/* SCENE 06: WBS BUILDER */}
                {p4.activeDrawer === 'wbs_builder' && (() => {
                  const s6Mcqs = PHASE4_MCQS.filter((m) => m.scene === 6);
                  const wbsScore = computeWbsScore(p4.wbsItems);
                  const ready =
                    p4.wbsItems.length >= 5 &&
                    wbsScore >= 5 &&
                    s6Mcqs.every((m) => Boolean(p4.mcqAnswers[m.id]?.isCorrectLatest));
                  return (
                    <div className="space-y-5">
                      <div className={`${card} flex flex-wrap items-center justify-between gap-2 p-4 text-[13px]`}>
                        <span>Build the WBS Hierarchy across the 5 project categories (avoid out-of-scope traps).</span>
                        <strong className="text-[#0F766E]">WBS Score: {wbsScore} / 10 pts</strong>
                      </div>

                      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3 text-xs">
                        <div className={`${card} space-y-2 p-3`}>
                          <p className={eyebrow}>Work Package Pool (Pick Category &amp; Add):</p>
                          <select
                            value={customWbsCat}
                            onChange={(e) => setCustomWbsCat(e.target.value as typeof customWbsCat)}
                            className={`${field} font-semibold cursor-pointer`}
                          >
                            {PHASE4_WBS_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                          </select>
                          <div className="max-h-60 overflow-y-auto space-y-1.5">
                            {PHASE4_WBS_POOL.map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => p4.addWbsItem(item.label, customWbsCat, item.id)}
                                className="flex w-full items-center justify-between gap-2 rounded-xl border-2 border-[#E3EAE6] bg-white px-2.5 py-1.5 text-left cursor-pointer hover:border-[#0F766E]"
                              >
                                <span>{item.label}</span>
                                <Plus className="w-3.5 h-3.5 shrink-0 text-[#0F766E]" />
                              </button>
                            ))}
                          </div>
                          <div className="flex gap-1.5 pt-1">
                            <input
                              type="text"
                              value={customWbsLabel}
                              onChange={(e) => setCustomWbsLabel(e.target.value)}
                              placeholder="Custom work package..."
                              className={`${field} flex-1`}
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (!customWbsLabel.trim()) return;
                                p4.addWbsItem(customWbsLabel.trim(), customWbsCat);
                                setCustomWbsLabel('');
                              }}
                              className={`${darkBtn} px-4 py-2`}
                            >
                              Add
                            </button>
                          </div>
                        </div>

                        <div className="space-y-2 max-h-96 overflow-y-auto rounded-2xl bg-[#0B1F19] p-3 text-white">
                          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#FFD43B]">
                            Northstar Bank AI Transformation WBS ({p4.wbsItems.length})
                          </p>
                          {PHASE4_WBS_CATEGORIES.map((cat) => {
                            const items = p4.wbsItems.filter((w) => w.category === cat);
                            return (
                              <div key={cat} className="rounded-xl bg-white/[0.07] p-2 space-y-1">
                                <p className="font-bold">{cat}</p>
                                {items.length === 0 ? (
                                  <p className="text-[11px] text-white/40">No items added yet</p>
                                ) : (
                                  items.map((w) => (
                                    <div key={w.id} className={`flex justify-between items-center gap-2 px-2 py-1 rounded-lg ${w.isTrap ? 'bg-rose-50 text-rose-800' : 'bg-white text-[#23352d]'}`}>
                                      <span>{w.label} {w.isTrap && '(Out of Scope Trap!)'}</span>
                                      <button type="button" onClick={() => p4.removeWbsItem(w.id)} className="text-rose-600 cursor-pointer">×</button>
                                    </div>
                                  ))
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {s6Mcqs.map((q) => <Phase4McqCard key={q.id} q={q} />)}

                      <NextMission
                        ready={ready}
                        need="Needs 5 or more work packages, a WBS score of 5 and the calls above settled."
                        label="RACI, Resources & Timeline (Scene 07)"
                        onClick={() => {
                          p4.unlockScene(7);
                          p4.openDrawer('raci_timeline');
                        }}
                      />
                    </div>
                  );
                })()}

                {/* SCENE 07: RACI, TIMELINE & DEPENDENCIES */}
                {p4.activeDrawer === 'raci_timeline' && (() => {
                  const s7Mcqs = PHASE4_MCQS.filter((m) => m.scene === 7);
                  const raciScore = computeRaciScore(p4.raciMatrix);
                  const everyHasA = PHASE4_RACI_DELIVERABLES.every((deliv) =>
                    Object.values(p4.raciMatrix[deliv] ?? {}).includes('A')
                  );
                  const ready =
                    everyHasA &&
                    p4.timelineTasks.length >= 2 &&
                    s7Mcqs.every((m) => Boolean(p4.mcqAnswers[m.id]?.isCorrectLatest));

                  return (
                    <div className="space-y-5">
                      <div className={`${card} space-y-2 p-4 text-xs`}>
                        <div className="flex flex-wrap justify-between gap-2">
                          <span className={heading}>RACI Matrix (Each deliverable requires 1 Accountable “A” owner):</span>
                          <span className="font-bold text-[#0F766E]">RACI Score: {raciScore} / 10 pts</span>
                        </div>
                        <div className="overflow-x-auto">
                          <table className="w-full text-left min-w-[600px]">
                            <thead className="bg-[#0B1F19] text-[10px] uppercase text-white">
                              <tr>
                                <th className="p-2">Deliverable</th>
                                {PHASE4_RACI_ROLES.map((r) => <th key={r} className="p-2">{r}</th>)}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E3EAE6]">
                              {PHASE4_RACI_DELIVERABLES.map((deliv) => (
                                <tr key={deliv}>
                                  <td className="p-2 font-semibold">{deliv}</td>
                                  {PHASE4_RACI_ROLES.map((role) => (
                                    <td key={role} className="p-1.5">
                                      <select
                                        value={p4.raciMatrix[deliv]?.[role] ?? ''}
                                        onChange={(e) =>
                                          p4.setRaciCell(deliv, role, e.target.value as 'R' | 'A' | 'C' | 'I' | '')
                                        }
                                        className={`${miniField} font-bold cursor-pointer`}
                                      >
                                        <option value="">-</option>
                                        <option value="R">R</option>
                                        <option value="A">A</option>
                                        <option value="C">C</option>
                                        <option value="I">I</option>
                                      </select>
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Interactive Gantt Timeline Builder */}
                      <div className={`${card} space-y-3 p-4 text-xs`}>
                        <div className="flex flex-wrap justify-between items-center gap-2">
                          <span className={`${heading} flex items-center gap-1.5`}>
                            <Calendar className="w-4 h-4 text-[#0F766E]" />
                            Gantt Timeline &amp; Dependencies (30-Day Contract Renewal Constraint)
                          </span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                          <input placeholder="Task / Work Package" value={tlTitle} onChange={(e) => setTlTitle(e.target.value)} className={`${field} sm:col-span-2`} />
                          <input placeholder="Owner" value={tlOwner} onChange={(e) => setTlOwner(e.target.value)} className={field} />
                          <input type="number" min={1} max={60} value={tlStart} onChange={(e) => setTlStart(Math.max(1, Number(e.target.value) || 1))} placeholder="Start Day" className={field} />
                          <input type="number" min={1} max={60} value={tlDur} onChange={(e) => setTlDur(Math.max(1, Number(e.target.value) || 1))} placeholder="Days" className={field} />
                          <button
                            type="button"
                            onClick={() => {
                              if (!tlTitle.trim()) return;
                              p4.addTimelineTask({
                                id: `tl_${Date.now()}`,
                                title: tlTitle.trim(),
                                owner: tlOwner,
                                startDay: tlStart,
                                durationDays: tlDur,
                                dependsOnId: tlDep,
                                isMilestone: tlMilestone,
                              });
                              setTlTitle('');
                            }}
                            className={`${darkBtn} py-2`}
                          >
                            + Add Task
                          </button>
                        </div>
                        <div className="flex flex-wrap items-center gap-4 text-[11px]">
                          <label className="inline-flex items-center gap-1 cursor-pointer">
                            <input type="checkbox" checked={tlMilestone} onChange={(e) => setTlMilestone(e.target.checked)} />
                            Mark as Milestone
                          </label>
                          {p4.timelineTasks.length > 0 && (
                            <select value={tlDep} onChange={(e) => setTlDep(e.target.value)} className={`${miniField} max-w-full cursor-pointer`}>
                              <option value="">No dependency</option>
                              {p4.timelineTasks.map((t) => <option key={t.id} value={t.id}>After: {t.title}</option>)}
                            </select>
                          )}
                        </div>

                        {p4.timelineTasks.map((t) => {
                          const exceeds30 = t.startDay + t.durationDays - 1 > 30;
                          return (
                            <div key={t.id} className="rounded-xl bg-[#F6F8F7] p-2.5 space-y-1.5">
                              <div className="flex justify-between gap-2">
                                <span className="font-bold">
                                  {t.title} ({t.owner}) · Day {t.startDay}–{t.startDay + t.durationDays - 1} {t.isMilestone && '★ Milestone'}
                                </span>
                                <button type="button" onClick={() => p4.removeTimelineTask(t.id)} className="text-rose-600 cursor-pointer">×</button>
                              </div>
                              <div className="h-2.5 bg-[#E3EAE6] rounded-full overflow-hidden relative">
                                <div
                                  className={`h-full rounded-full ${exceeds30 ? 'bg-amber-500' : 'bg-[#0F766E]'}`}
                                  style={{
                                    marginLeft: `${Math.min(90, (t.startDay - 1) * 2)}%`,
                                    width: `${Math.min(100, t.durationDays * 2.5)}%`,
                                  }}
                                />
                              </div>
                              {exceeds30 && (
                                <p className="text-[10px] text-amber-800">
                                  Extends beyond 30-day renewal window (suitable for post-renewal pilot rollout).
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {s7Mcqs.map((q) => <Phase4McqCard key={q.id} q={q} />)}

                      <NextMission
                        ready={ready}
                        need="Every deliverable needs an A, plus 2 or more tasks and the calls above settled."
                        label="Risks, Acceptance & Execution Plan (Scene 08)"
                        onClick={() => {
                          p4.unlockScene(8);
                          p4.openDrawer('risk_plan_builder');
                        }}
                      />
                    </div>
                  );
                })()}

                {/* SCENE 08: RISKS, ACCEPTANCE CRITERIA & 18-SECTION EXECUTION PLAN */}
                {p4.activeDrawer === 'risk_plan_builder' && (() => {
                  const ep = p4.executionPlan;
                  const importAll = () => {
                    p4.updateExecutionPlan({
                      projectBackground:
                        ep.projectBackground ||
                        'Sahyadri Tech operates Northstar Bank’s 59-person card-complaint contract ($4.96M, 6-month T&M) and is planning an AI-native pilot.',
                      charterReference: ep.charterReference || `${p2.charter.projectName}: ${p2.charter.objectives}`,
                      feasibilityReference:
                        ep.feasibilityReference || `${p3.report.recommendedTechnology || 'API + LLM + Rules + Human Approval'}`,
                      toBeProcessSummary:
                        ep.toBeProcessSummary ||
                        p4.toBeStages.map((s) => `[${s.actorType}] ${s.activity}`).join(' -> '),
                      autonomySummary:
                        ep.autonomySummary ||
                        Object.entries(p4.autonomyChoices).map(([k, v]) => `${k}: ${v}`).join('; '),
                      workflowArchitecture:
                        ep.workflowArchitecture ||
                        `${p4.workflowNodes.length} nodes connected with Human Approval & Audit Log.`,
                      aiInstructionsConstraints:
                        ep.aiInstructionsConstraints ||
                        `Role: ${p4.aiInstruction.role}; Fallback: ${p4.aiInstruction.missingInfoFallback}`,
                      wbsSummary:
                        ep.wbsSummary ||
                        `${p4.wbsItems.length} work packages across ${new Set(p4.wbsItems.map((w) => w.category)).size} categories.`,
                      raciSummary: ep.raciSummary || '6 deliverables assigned with single Accountable owners.',
                      projectTimeline:
                        ep.projectTimeline ||
                        p4.timelineTasks.map((t) => `${t.title} (D${t.startDay}–D${t.startDay + t.durationDays - 1})`).join('; '),
                      riskRegisterSummary:
                        ep.riskRegisterSummary ||
                        p4.riskRegister.map((r) => `${r.risk} [${r.probability}/${r.impact}]: ${r.mitigation}`).join('; '),
                      acceptanceCriteriaSummary:
                        ep.acceptanceCriteriaSummary ||
                        Object.entries(p4.acceptanceCriteria).map(([k, v]) => `${k}: ${v}`).join('; '),
                    });
                    toast('Imported Phase 1–4 artifacts');
                  };

                  return (
                    <div className="space-y-5 text-xs">
                      {/* Part A: Risk Register */}
                      <div className={`${card} space-y-2.5 p-4`}>
                        <p className={heading}>Part A — Interactive Risk Register</p>
                        <div className="flex flex-wrap gap-1.5">
                          {PHASE4_SEEDED_RISKS.map((rk) => (
                            <button
                              key={rk}
                              type="button"
                              onClick={() => {
                                if (p4.riskRegister.some((x) => x.risk === rk)) return;
                                p4.addRiskRow({ id: `rk_${Date.now()}_${rk}`, risk: rk, probability: 'Medium', impact: 'High', mitigation: '', owner: 'PM' });
                              }}
                              className="rounded-full border-2 border-[#E3EAE6] bg-white px-2.5 py-1 text-[11px] font-semibold cursor-pointer hover:border-[#0F766E]"
                            >
                              + {rk}
                            </button>
                          ))}
                        </div>
                        <div className="flex gap-2">
                          <input value={customRiskName} onChange={(e) => setCustomRiskName(e.target.value)} placeholder="Custom risk..." className={`${field} flex-1`} />
                          <button
                            type="button"
                            onClick={() => {
                              if (!customRiskName.trim()) return;
                              p4.addRiskRow({ id: `rk_${Date.now()}`, risk: customRiskName.trim(), probability: '', impact: '', mitigation: '', owner: '' });
                              setCustomRiskName('');
                            }}
                            className={`${darkBtn} px-4 py-2`}
                          >
                            Add Risk
                          </button>
                        </div>
                        {p4.riskRegister.map((r) => (
                          <div key={r.id} className="grid grid-cols-1 sm:grid-cols-5 gap-1.5 rounded-xl bg-[#F6F8F7] p-2 items-center">
                            <span className="font-bold">{r.risk}</span>
                            <select value={r.probability} onChange={(e) => p4.updateRiskRow(r.id, { probability: e.target.value as typeof r.probability })} className={`${miniField} cursor-pointer`}>
                              <option value="">Prob...</option><option value="Low">Low</option><option value="Medium">Medium</option><option value="High">High</option>
                            </select>
                            <select value={r.impact} onChange={(e) => p4.updateRiskRow(r.id, { impact: e.target.value as typeof r.impact })} className={`${miniField} cursor-pointer`}>
                              <option value="">Impact...</option><option value="Low">Low</option><option value="Medium">Medium</option><option value="High">High</option>
                            </select>
                            <input placeholder="Mitigation..." value={r.mitigation} onChange={(e) => p4.updateRiskRow(r.id, { mitigation: e.target.value })} className={miniField} />
                            <div className="flex gap-1">
                              <input placeholder="Owner" value={r.owner} onChange={(e) => p4.updateRiskRow(r.id, { owner: e.target.value })} className={`${miniField} w-full`} />
                              <button type="button" onClick={() => p4.removeRiskRow(r.id)} className="text-rose-600 cursor-pointer">×</button>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Part B: Acceptance Criteria */}
                      <div className={`${card} space-y-2.5 p-4`}>
                        <p className={heading}>Part B — Observable Acceptance Criteria</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {PHASE4_ACCEPTANCE_AREAS.map((a) => (
                            <label key={a.id} className="block space-y-1">
                              <span className="block font-bold text-[#0B1F19]">{a.label}</span>
                              <input
                                type="text"
                                placeholder={a.placeholder}
                                value={p4.acceptanceCriteria[a.id] ?? ''}
                                onChange={(e) => p4.setAcceptanceCriterion(a.id, e.target.value)}
                                className={field}
                              />
                            </label>
                          ))}
                        </div>
                      </div>

                      {/* Part C: 18-Section Execution Plan Builder */}
                      <div className={`${card} space-y-3 p-4`}>
                        <div className="flex flex-wrap justify-between items-center gap-2">
                          <span className={heading}>
                            Part C — Execution Plan Builder ({ep.approvalStatus})
                          </span>
                          <button type="button" onClick={importAll} className={`${darkBtn} px-3 py-2`}>
                            Import My Phase 1–4 Artifacts
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {(
                            [
                              ['projectBackground', '1. Project Background'],
                              ['charterReference', '2. Approved Project Charter Ref'],
                              ['feasibilityReference', '3. Approved Feasibility Ref'],
                              ['toBeProcessSummary', '4. To-Be Process Map Summary'],
                              ['autonomySummary', '5. Human–AI Responsibility Matrix'],
                              ['workflowArchitecture', '6. Workflow Architecture'],
                              ['aiInstructionsConstraints', '7. AI Instructions & Constraints'],
                              ['wbsSummary', '8. Work Breakdown Structure'],
                              ['raciSummary', '9. RACI Matrix'],
                              ['resourceAllocation', '10. Resource Allocation'],
                              ['projectTimeline', '11. Project Timeline'],
                              ['dependencies', '12. Dependencies'],
                              ['riskRegisterSummary', '13. Risk Register'],
                              ['acceptanceCriteriaSummary', '14. Acceptance Criteria'],
                              ['testingApproach', '15. Testing Approach'],
                              ['pilotScope', '16. Pilot Scope'],
                              ['communicationPlan', '17. Stakeholder Communication Plan'],
                            ] as const
                          ).map(([k, lbl]) => (
                            <label key={k} className="block space-y-1">
                              <span className="block font-bold text-[#0B1F19]">{lbl}</span>
                              <input
                                type="text"
                                value={ep[k]}
                                onChange={(e) => p4.updateExecutionPlan({ [k]: e.target.value })}
                                className={field}
                              />
                            </label>
                          ))}
                        </div>
                      </div>

                      {PHASE4_MCQS.filter((m) => m.scene === 8).map((q) => (
                        <Phase4McqCard key={q.id} q={q} />
                      ))}

                      <div className="flex flex-wrap justify-between items-center gap-3 border-t border-[#E3EAE6] pt-4">
                        <button
                          type="button"
                          onClick={() => {
                            p4.savePlanDraft();
                            toast('Execution Plan draft saved');
                          }}
                          className="flex items-center gap-1.5 rounded-xl border border-[#cfdad4] bg-white px-4 py-3 text-sm font-bold cursor-pointer hover:border-[#0F766E]"
                        >
                          <Save className="w-4 h-4" />
                          Save Draft
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            p4.submitExecutionPlan();
                            p4.openDrawer('execution_approval');
                          }}
                          className={primaryBtn(true)}
                        >
                          <Send className="w-4 h-4" />
                          Present Execution Plan (Scene 09)
                        </button>
                      </div>
                    </div>
                  );
                })()}

                {/* SCENE 09: APPROVAL OR REVISION */}
                {p4.activeDrawer === 'execution_approval' && (() => {
                  const rubric = p4.planRubric;
                  if (!rubric) return null;
                  return (
                    <div className="space-y-4">
                      <div className="flex gap-2">
                        {(['ravi', 'ankit', 'sneha'] as const).map((who) => (
                          <Portrait key={who} who={who} size={56} />
                        ))}
                      </div>
                      {!rubric.approved ? (
                        <div className="rounded-2xl border-l-4 border-[#e0452c] bg-white p-5 space-y-2 text-[13px] shadow-lg">
                          <p className="flex items-center gap-1.5 text-sm font-extrabold text-[#c2321b]">
                            <AlertTriangle className="w-4 h-4" />
                            Ravi, Ankit &amp; Sneha: Execution Plan Returned for Revision ({rubric.total}/20 pts)
                          </p>
                          <ul className="list-disc pl-5 space-y-1">
                            {rubric.missingFeedback.map((fb, idx) => <li key={idx}>{fb}</li>)}
                          </ul>
                          <button
                            type="button"
                            onClick={() => p4.openDrawer('risk_plan_builder')}
                            className={`${primaryBtn(true)} mt-2`}
                          >
                            Return to Execution Plan Builder
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div className="rounded-3xl bg-[#0B1F19] p-5 space-y-2 text-white">
                            <p className="flex items-center gap-2 text-sm font-extrabold text-[#FFD43B]">
                              <ClipboardCheck className="w-5 h-5" />
                              Execution Plan Approved ({rubric.total}/20 pts)
                            </p>
                            <p className="text-[13px] leading-relaxed text-white/90">
                              “Your execution plan has been approved. You have successfully translated a business problem into a technically feasible solution and a structured implementation plan. Now it is time to build the solution, test it against real business scenarios, evaluate its performance and demonstrate its value.”
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => p4.openDrawer('phase4_complete')}
                            className={primaryBtn(true)}
                          >
                            Open Phase 4 Completion &amp; Deliverables
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* SCENE 09: PHASE 4 COMPLETE */}
                {p4.activeDrawer === 'phase4_complete' && (
                  <div className="space-y-5">
                    <div className="relative flex flex-wrap items-center gap-6 overflow-hidden rounded-3xl bg-[#0B1F19] p-6 text-white">
                      <div className="pointer-events-none absolute -right-16 -top-20 h-60 w-60 rounded-full bg-[#FFD43B]/20 blur-3xl" />
                      <ScoreRing value={totals.total} size={112} stroke={11} />
                      <div className="relative min-w-[220px] flex-1">
                        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#FFD43B]">
                          <Award className="w-4 h-4" />
                          Phase 4 Complete · {learnerName}
                        </p>
                        <p className="mt-1 text-2xl font-extrabold">{totals.band}</p>
                        <p className="text-xs font-bold text-white/70">Phase 4 Score: {totals.total} / 100</p>
                        <p className="mt-1 text-sm text-white/65">
                          Approved AI Transformation Project Execution Plan ready for Phase 5 n8n implementation.
                          {timeLeft !== undefined &&
                            (timeLeft > 0
                              ? ` You beat the review with ${formatClock(timeLeft)} to spare.`
                              : ' The review had already started when you finished.')}
                        </p>
                      </div>
                    </div>

                    <Confetti />

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                      {[
                        { label: 'Plan & Eng (Q1–Q9)', v: totals.planningEngineeringPoints, max: 20 },
                        { label: 'To-Be/Resp (Q10–Q18)', v: totals.toBeRespMcqPoints, max: 20 },
                        { label: 'Decisions (Q19–Q24)', v: totals.decisionsMcqPoints, max: 10 },
                        { label: 'WBS/RACI (Q25–Q30)', v: totals.wbsRaciMcqPoints, max: 12 },
                        { label: 'Practicals Q31–Q33*', v: totals.practicalPoints, max: 38 },
                      ].map((m) => (
                        <div key={m.label} className={`${card} p-3`}>
                          <span className="text-[#6b7c74]">{m.label}</span>
                          <p className="text-base font-extrabold tabular-nums text-[#0B1F19]">{m.v} / {m.max}</p>
                          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#F1F5F3]">
                            <div className="h-full rounded-full bg-[#0F766E]" style={{ width: `${Math.min(100, (m.v / m.max) * 100)}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                    <p className="text-[11px] text-[#6b7c74]">
                      *Practical scores (Q31: {totals.q31Points}/10 · Q32: {totals.q32Points}/8 · Q33: {totals.q33Points}/20) are provisional pending instructor review.
                    </p>

                    {p4.planRubric && (
                      <div className="flex items-start gap-2 rounded-2xl border-l-4 border-[#FFD43B] bg-[#FFFBEA] p-3.5 text-xs">
                        <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                        <span>
                          <strong>Instructor Qualitative Review:</strong>{' '}
                          {p4.planRubric.flaggedForInstructorReview.join(' & ')} are flagged for manual facilitator review.
                        </span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {PHASE4_CERTIFICATIONS.map((c) => (
                        <div key={c.id} className={`${card} p-4`}>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[13px] font-bold text-[#0B1F19]">{c.name}</span>
                            <span className="rounded-full bg-[#DCF5E6] px-2.5 py-1 text-[10px] font-bold text-[#0B3B2E]">
                              Demonstrated
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs leading-snug text-[#52635b]">{c.competencies}</p>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E3EAE6] pt-4">
                      <button
                        type="button"
                        onClick={() => {
                          const res = useNorthstarPhase5Store.getState().enterPhase5(false);
                          if (res.entered) p4.closeDrawer();
                        }}
                        className={`${darkBtn} flex items-center gap-1.5 px-5 py-3 text-sm`}
                      >
                        <ArrowRight className="w-4 h-4 text-[#FFD43B]" />
                        Start Phase 5 — Build &amp; Testing (n8n)
                      </button>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => downloadNorthstarPhase4Pdf(p4, learnerName)}
                          className={primaryBtn(true)}
                        >
                          <Download className="w-4 h-4" />
                          Download Phase 4 Execution Plan PDF
                        </button>
                        <button
                          type="button"
                          onClick={p4.resetPhase4}
                          className="flex items-center gap-1.5 rounded-xl border border-[#cfdad4] px-4 py-2.5 text-xs font-semibold cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Reset Phase 4
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* NOTES & PHASES 1-3 REFERENCE */}
                {p4.activeDrawer === 'p4_notes_drawer' && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-2 border-b border-[#E3EAE6] pb-3">
                      <button type="button" onClick={() => setRefTab('p4_notes')} className={`rounded-xl px-3 py-2 text-xs font-bold cursor-pointer ${refTab === 'p4_notes' ? 'bg-[#0B1F19] text-white' : 'bg-white text-[#52635b]'}`}>
                        Phase 4 Notes ({p4.notes.length})
                      </button>
                      <button type="button" onClick={() => setRefTab('p1_p3_ref')} className={`rounded-xl px-3 py-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer ${refTab === 'p1_p3_ref' ? 'bg-[#0B1F19] text-white' : 'bg-white text-[#52635b]'}`}>
                        <BookOpen className="w-3.5 h-3.5" />
                        Phases 1–3 Deliverables Reference
                      </button>
                    </div>
                    {refTab === 'p4_notes' ? (
                      <div className="space-y-2">
                        <div className="flex gap-2">
                          <input value={newNote} onChange={(e) => setNewNote(e.target.value)} placeholder="Add Phase 4 planning note..." className={`${field} flex-1`} />
                          <button type="button" onClick={() => { if (!newNote.trim()) return; p4.addNote('PM Planning Note', newNote.trim()); setNewNote(''); }} className={primaryBtn(true)}>Add</button>
                        </div>
                        {p4.notes.map((n) => (
                          <div key={n.id} className="flex items-start justify-between gap-2 rounded-xl border-l-4 border-[#FFD43B] bg-white p-3.5 text-[13px] shadow-sm">
                            <div className="min-w-0 flex-1"><span className="text-[10px] font-mono font-bold text-[#0F766E]">{n.source}</span><p className="break-words">{n.text}</p></div>
                            <button type="button" onClick={() => p4.removeNote(n.id)} className="shrink-0 rounded-lg p-1.5 text-[#8a9a92] cursor-pointer hover:bg-rose-50 hover:text-rose-600"><Trash2 className="w-3.5 h-3.5" /></button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-3 text-[13px]">
                        <div className={`${card} p-4`}>
                          <p className={eyebrow}>Phase 1 As-Is Process Map</p>
                          {PHASE1_PROCESS_MAP_ROWS.map((r) => <p key={r.key}>• {r.label}: {p1.processMap[r.key].exactTask || '—'}</p>)}
                        </div>
                        <div className={`${card} p-4`}>
                          <p className={eyebrow}>Phase 2 Charter ({p2.charter.approvalStatus})</p>
                          <p>{p2.charter.problemStatement || '—'}</p>
                        </div>
                        <div className={`${card} p-4`}>
                          <p className={eyebrow}>Phase 3 Feasibility ({p3.report.approvalStatus})</p>
                          <p>{p3.report.recommendedTechnology || '—'}</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </>
  );
};
