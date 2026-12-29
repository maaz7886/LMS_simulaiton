import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BookOpen,
  BookmarkPlus,
  Check,
  CheckCircle2,
  Download,
  Eye,
  Lock,
  Mail,
  MessageSquare,
  NotebookPen,
  PauseCircle,
  Phone,
  RotateCcw,
  Save,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import {
  PHASE2_CERTIFICATIONS,
  PHASE2_CHARTER_BLOCKS,
  PHASE2_CLIENT_EMAIL,
  PHASE2_CONCEPT_CARDS,
  PHASE2_CONTINUITY_FACTS,
  PHASE2_DECISIONS,
  PHASE2_MCQS,
  PHASE2_STAKEHOLDERS,
  Phase2Decision,
  Phase2Mcq,
  Phase2McqOptionKey,
  Phase2StakeholderId,
} from '../data/northstarPhase2Data';
import { PHASE1_PROCESS_MAP_ROWS } from '../data/northstarPhase1Data';
import { PHASE2_SCRIPT } from '../data/game/phase2';
import {
  computePhase2Totals,
  getPhase1ContinuitySummary,
  Phase2DrawerMode,
  useNorthstarPhase2Store,
} from '../store/useNorthstarPhase2Store';
import { isCohortPhaseUnlocked, subscribeCohortState } from '../store/cohortSync';
import { useNorthstarPhase3Store } from '../store/useNorthstarPhase3Store';
import { useNorthstarPhase4Store } from '../store/useNorthstarPhase4Store';
import { useNorthstarPhase5Store } from '../store/useNorthstarPhase5Store';
import { useSimulationStore } from '../store/useSimulationStore';
import { formatClock, useGameStore } from '../store/useGameStore';
import { downloadNorthstarPhase2Pdf } from '../utils/northstarPhase2Pdf';
import { Confetti } from './phase1/GameLayer';
import { CAST, CastId, Portrait, Reaction, ScoreRing, card, eyebrow, primaryBtn } from './phase1/ui';
import { actionBarClass } from './game/actionBar';

type OpenDrawer = NonNullable<Phase2DrawerMode>;

const STAKEHOLDER_CAST: Record<Phase2StakeholderId, CastId> = {
  northstar_rep: 'anjali',
  ravi: 'ravi',
  vikram: 'vikram',
  meera: 'meera',
  tech_lead: 'ankit',
  compliance: 'sneha',
};

/** What each stakeholder says from the side rail while you interview them. */
const STAKEHOLDER_LINES: Record<Phase2StakeholderId, string> = {
  northstar_rep: 'My board wants outcomes, not a technology tour.',
  ravi: 'Protect the renewal, but only with what we can deliver.',
  vikram: 'Ask me what this does to revenue before you celebrate.',
  meera: 'Ask where the waiting is. I’ll show you.',
  tech_lead: 'Ask me what we don’t know yet.',
  compliance: 'Ask me what must never happen without a person.',
};

/** The managerial decisions carry no speaker in the data, so the person with most at stake answers. */
const DECISION_ASKER: Record<string, CastId> = {
  p2_q16: 'ravi',
  p2_q17: 'ravi',
  p2_q18: 'ravi',
  p2_q19: 'ankit',
  p2_q20: 'sneha',
  p2_q21: 'anjali',
  p2_q22: 'vikram',
  p2_q23: 'meera',
  p2_q24: 'anjali',
  p2_q25: 'ankit',
  p2_q26: 'ravi',
  p2_q27: 'ravi',
};

const speakerCast = (speaker: string): CastId => {
  if (speaker.startsWith('Anjali') || speaker.startsWith('Northstar')) return 'anjali';
  if (speaker.startsWith('Vikram')) return 'vikram';
  if (speaker.startsWith('Meera')) return 'meera';
  if (speaker.startsWith('Ankit')) return 'ankit';
  if (speaker.startsWith('Sneha')) return 'sneha';
  return 'ravi';
};

const DRAWER_TITLES: Record<OpenDrawer, string> = {
  client_email: 'Scene 01 · Northstar Ultimatum & Initiation Judgment (Q1–Q2)',
  ravi_initiation: 'Scene 02 · Ravi Menon & Concept Cards (Q3–Q5)',
  stakeholder_interview: 'Scene 03 · Guided Stakeholder Evidence & Alignment (Q6–Q15)',
  problem_statement: 'Scene 04 · Problem, Objectives & Scope Decisions (Q16–Q21)',
  goals_scope_metrics: 'Scene 05 · Metrics, Risk, Milestones & Approval Gate (Q22–Q27)',
  charter_builder: 'Scene 06 · Project Charter Builder (Q28–Q30)',
  ravi_approval: 'Scene 07 · Project Charter Review with Ravi Menon',
  phase2_complete: 'Scene 07 · Phase 2 Complete & Deliverables',
  p2_notes_drawer: 'Phase 2 Notes & Phase 1 Continuity Reference',
};

const inputClass =
  'w-full rounded-xl border-2 border-[#E3EAE6] bg-white p-2.5 text-[13px] focus:border-[#0F766E] focus:outline-none';

const darkBtn =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1F19] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#12332a] cursor-pointer';

const lightBtn =
  'inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#E3EAE6] bg-white px-3.5 py-2 text-xs font-bold text-[#23352d] hover:border-[#0F766E] cursor-pointer';

/** Same clock as the HUD, kept in sight while a drawer covers it. */
const CountdownChip: React.FC = () => {
  const remaining = useGameStore((s) => s.runs[PHASE2_SCRIPT.phase]?.remaining);
  if (remaining === undefined) return null;
  const late = remaining === 0;
  const hot = remaining <= 180;
  return (
    <div
      role="timer"
      aria-label={late ? `${PHASE2_SCRIPT.deadline} has started` : `${formatClock(remaining)} until the ${PHASE2_SCRIPT.deadline}`}
      className={`flex items-center gap-2 whitespace-nowrap rounded-2xl px-3 py-2 text-white ${
        hot ? 'animate-pulse bg-[#7a1c10]' : 'bg-[#0B1F19]'
      }`}
    >
      <Phone className={`hidden h-4 w-4 sm:block ${hot ? 'text-white' : 'text-[#FFD43B]'}`} />
      <span className="hidden text-[11px] font-bold uppercase tracking-[0.12em] text-white/70 lg:inline">
        {PHASE2_SCRIPT.deadline} {late ? 'is on' : 'in'}
      </span>
      <span className="font-mono text-sm font-extrabold tabular-nums sm:text-base">{late ? 'LIVE' : formatClock(remaining)}</span>
    </div>
  );
};

const OptionButton: React.FC<{
  letter: Phase2McqOptionKey;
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

const Phase2McqCard: React.FC<{ q: Phase2Mcq }> = ({ q }) => {
  const ans = useNorthstarPhase2Store((s) => s.mcqAnswers[q.id]);
  const submitMcq = useNorthstarPhase2Store((s) => s.submitMcq);
  const picked = ans?.latestAttempt ?? null;
  const ok = ans?.isCorrectLatest ?? false;

  return (
    <div className={`${card} space-y-3 p-4`}>
      <span className={eyebrow}>{q.title}</span>
      <p className="text-[15px] font-bold leading-snug text-[#0B1F19]">
        {q.speaker}: “{q.prompt}”
      </p>
      <div className="space-y-2">
        {(['A', 'B', 'C', 'D'] as Phase2McqOptionKey[]).map((key) => (
          <OptionButton
            key={key}
            letter={key}
            text={q.options[key]}
            state={picked === key ? (ok ? 'right' : 'wrong') : 'idle'}
            onClick={() => submitMcq(q.id, key)}
          />
        ))}
      </div>
      {picked && <Reaction who={speakerCast(q.speaker)} ok={ok} text={ok ? q.correctFeedback : q.optionExplanations[picked]} />}
    </div>
  );
};

const Phase2DecisionCard: React.FC<{ dec: Phase2Decision }> = ({ dec }) => {
  const ans = useNorthstarPhase2Store((s) => s.decisionAnswers[dec.id]);
  const submitDecision = useNorthstarPhase2Store((s) => s.submitDecision);
  const picked = ans?.latestAttempt ?? null;
  const ok = ans?.isCorrectLatest ?? false;

  return (
    <div className={`${card} space-y-3 p-4`}>
      <span className={eyebrow}>{dec.title}</span>
      <p className="text-[15px] font-bold leading-snug text-[#0B1F19]">{dec.prompt}</p>
      <div className="space-y-2">
        {(['A', 'B', 'C', 'D'] as Phase2McqOptionKey[]).map((key) => (
          <OptionButton
            key={key}
            letter={key}
            text={dec.options[key]}
            state={picked === key ? (ok ? 'right' : 'wrong') : 'idle'}
            onClick={() => submitDecision(dec.id, key)}
          />
        ))}
      </div>
      {picked && (
        <Reaction who={DECISION_ASKER[dec.id] ?? 'ravi'} ok={ok} text={ok ? dec.feedback : dec.optionExplanations[picked]} />
      )}
    </div>
  );
};

export const NorthstarPhase2Overlay: React.FC = () => {
  const activeProject = useSimulationStore((s) => s.activeProject);
  const learnerName =
    useSimulationStore((s) => s.playerCustomization.displayName) || 'PM Learner';
  const interactWithCharacter = useSimulationStore((s) => s.interactWithCharacter);
  const walkToPoint = useSimulationStore((s) => s.walkToPoint);

  const p2 = useNorthstarPhase2Store();
  const p3Active = useNorthstarPhase3Store((s) => s.phase3Active);
  const p3StoreLocked = useNorthstarPhase3Store((s) => s.phase3Locked);
  const p4Active = useNorthstarPhase4Store((s) => s.phase4Active);
  const p5Active = useNorthstarPhase5Store((s) => s.phase5Active);
  const menuOpen = useGameStore((s) => s.menuOpen);
  const dialogueOpen = useSimulationStore((s) => Boolean(s.activeDialogueNodeId));
  const secondsLeft = useGameStore((s) => s.runs[PHASE2_SCRIPT.phase]?.remaining);
  const totals = computePhase2Totals(p2);

  const [savedToast, setSavedToast] = useState<string | null>(null);
  const [newNote, setNewNote] = useState('');
  const [notesTab, setNotesTab] = useState<'p2_notes' | 'p1_ref'>('p2_notes');
  const [previewCharter, setPreviewCharter] = useState(false);
  const [, setCohortTick] = useState(0);
  const [pillTopOffset, setPillTopOffset] = useState<number>(96);

  useEffect(() => subscribeCohortState(() => setCohortTick((v) => v + 1)), []);

  useEffect(() => {
    if (activeProject !== 'northstar' || !p2.phase2Active || p3Active || p4Active || p5Active) return;
    const measureHud = () => {
      const topBar = document.querySelector('[data-hud-top-bar]');
      const objBanner = document.querySelector('[data-testid="hud-current-objective"]');
      const barBottom = topBar ? topBar.getBoundingClientRect().bottom : 0;
      const objBottom = objBanner ? objBanner.getBoundingClientRect().bottom : 0;
      const maxBottom = Math.max(barBottom, objBottom);
      setPillTopOffset(maxBottom > 0 ? Math.ceil(maxBottom + 12) : 96);
    };
    measureHud();
    window.addEventListener('resize', measureHud);
    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measureHud) : null;
    const topBarEl = document.querySelector('[data-hud-top-bar]');
    if (observer && topBarEl) observer.observe(topBarEl);
    return () => {
      window.removeEventListener('resize', measureHud);
      observer?.disconnect();
    };
  }, [activeProject, p2.phase2Active, p2.scene, p3Active, p4Active, p5Active, menuOpen]);

  if (activeProject !== 'northstar' || !p2.phase2Active || p3Active || p4Active || p5Active) return null;

  const p1Continuity = p2.phase1Continuity ?? getPhase1ContinuitySummary();
  const phase3CohortUnlocked = isCohortPhaseUnlocked(3);
  const p3LockedByInstructor = p2.phase3Locked || p3StoreLocked || !phase3CohortUnlocked;
  const canEnterPhase3 =
    p2.unlockedScenes.includes(7) &&
    Boolean(p2.charterRubric?.approved) &&
    !p3LockedByInstructor;
  const phase3BlockReason = !p2.unlockedScenes.includes(7) || !p2.charterRubric?.approved
    ? 'Complete and approve your Project Charter (Scene 07) to unlock Phase 3'
    : 'Waiting for your instructor to unlock Phase 3';

  const toast = (msg: string) => {
    setSavedToast(msg);
    setTimeout(() => setSavedToast(null), 2200);
  };

  const handleNextStep = () => {
    if (p2.scene === 1) {
      p2.openDrawer('client_email');
    } else if (p2.scene === 2) {
      interactWithCharacter('ravi');
    } else if (p2.scene === 3) {
      p2.openDrawer('stakeholder_interview');
    } else if (p2.scene === 4) {
      walkToPoint([-2.2, 0, 1.5], 'learner_desk');
      p2.openDrawer('problem_statement');
    } else if (p2.scene === 5) {
      walkToPoint([-2.2, 0, 1.5], 'learner_desk');
      p2.openDrawer('goals_scope_metrics');
    } else if (p2.scene === 6) {
      walkToPoint([-2.2, 0, 1.5], 'learner_desk');
      p2.openDrawer('charter_builder');
    } else {
      p2.openDrawer('phase2_complete');
    }
  };

  const nextLabel =
    p2.scene === 1
      ? 'Ultimatum Email & Q1–Q2'
      : p2.scene === 2
      ? 'Ravi Initiation & Q3–Q5'
      : p2.scene === 3
      ? `Stakeholders (${totals.interviewedStakeholders}/6) & Q6–Q15`
      : p2.scene === 4
      ? 'Problem & Scope Decisions (Q16–Q21)'
      : p2.scene === 5
      ? 'Metrics, Risk & Gates (Q22–Q27)'
      : p2.scene === 6
      ? 'Project Charter (Q28–Q30)'
      : 'View Phase 2 Scorecard';

  const drawer = p2.activeDrawer;

  // Who sits in the side rail, and what they say.
  const rail: { who: CastId; quote: string } = (() => {
    switch (drawer) {
      case 'client_email':
        return { who: 'ravi', quote: 'Read it twice. Then tell me what we can honestly commit to.' };
      case 'ravi_initiation':
        return { who: 'ravi', quote: 'A charter first. Then we talk about technology.' };
      case 'stakeholder_interview':
        return { who: STAKEHOLDER_CAST[p2.activeStakeholderId], quote: STAKEHOLDER_LINES[p2.activeStakeholderId] };
      case 'problem_statement':
        return { who: 'sneha', quote: 'What you leave out matters as much as what you put in.' };
      case 'goals_scope_metrics':
        return { who: 'vikram', quote: 'If we can’t measure it, I can’t price it.' };
      case 'charter_builder':
        return { who: 'you', quote: 'Write it so someone could say no to it.' };
      case 'ravi_approval':
        return {
          who: 'ravi',
          quote: p2.charterRubric?.approved ? 'This I can sign.' : 'Close the gaps and bring it back.',
        };
      case 'phase2_complete':
        return { who: 'you', quote: 'Now find out what is actually feasible.' };
      default:
        return { who: 'you', quote: 'Good PMs keep receipts.' };
    }
  })();

  return (
    <>
      {p2.phase2Paused && (
        <div className="fixed top-14 inset-x-0 z-40 bg-amber-400 text-slate-950 px-4 py-1.5 text-xs font-bold flex items-center justify-center gap-2 shadow">
          <PauseCircle className="w-4 h-4" />
          Phase 2 Paused by Instructor — Please wait for the facilitator to resume.
        </div>
      )}

      {/* Phase 2 pill: under the top bar when the menu is open, otherwise docked below the mission card. */}
      <div
        data-testid="phase2-action-pill"
        style={menuOpen ? { top: `${pillTopOffset}px` } : undefined}
        className={actionBarClass(menuOpen, dialogueOpen)}
      >
        <span className="shrink-0 px-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#FFD43B]">
          Phase 2 · Scene 0{p2.scene}
        </span>
        <button
          type="button"
          onClick={handleNextStep}
          className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#FFD43B] px-3 py-1.5 text-xs font-bold text-[#0B1F19] hover:bg-[#ffdc5c]"
        >
          {nextLabel}
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => p2.openDrawer('p2_notes_drawer')}
          className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold hover:bg-white/20"
        >
          <NotebookPen className="w-3.5 h-3.5 text-[#FFD43B]" />
          Notes &amp; Phase 1 Ref ({p2.notes.length})
        </button>
        <button
          type="button"
          onClick={p2.exitToPhase1}
          className="shrink-0 cursor-pointer rounded-xl bg-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-white/80 hover:bg-white/20"
          title="Return to Phase 1 view (preserves all progress)"
        >
          Phase 1
        </button>
        <button
          type="button"
          disabled={!canEnterPhase3}
          title={canEnterPhase3 ? 'Go to Phase 3' : phase3BlockReason}
          onClick={() => {
            if (!canEnterPhase3) return;
            p2.closeDrawer();
            useNorthstarPhase3Store.getState().enterPhase3();
          }}
          className={`flex shrink-0 items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-bold ${
            canEnterPhase3
              ? 'cursor-pointer bg-[#4ADE80] text-[#0B1F19]'
              : 'cursor-not-allowed bg-white/5 text-white/35'
          }`}
        >
          Go to Phase 3
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>

      {/* Interactive Phase 2 Modal */}
      {drawer && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#04120E]/70 p-3 backdrop-blur-sm sm:p-6"
        >
          <motion.div
            key={drawer}
            role="dialog"
            aria-label={DRAWER_TITLES[drawer]}
            initial={{ y: 24, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            transition={{ type: 'spring', damping: 24, stiffness: 260 }}
            className="flex h-[92vh] max-h-[860px] w-full max-w-[1120px] overflow-hidden rounded-3xl bg-[#F6F8F7] shadow-2xl"
          >
            {/* Left rail: who you are talking to */}
            <aside className="relative hidden w-[240px] shrink-0 flex-col overflow-hidden bg-[#0B1F19] p-5 text-white md:flex">
              <div className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-[#0F766E]/40 blur-3xl" />
              <div className="relative">
                <Portrait who={rail.who} size={88} />
                <p className="mt-3 text-base font-bold">{rail.who === 'you' ? learnerName : CAST[rail.who].name}</p>
                <p className="text-xs text-white/55">{CAST[rail.who].role}</p>
                <p className="mt-4 rounded-2xl rounded-tl-md bg-white/10 p-3.5 text-[13px] leading-relaxed text-white/90">“{rail.quote}”</p>
              </div>
              <div className="relative mt-auto space-y-3">
                <p className="text-sm font-bold">Mission {p2.scene} of 7</p>
                <div className="flex gap-1" aria-hidden>
                  {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                    <span key={n} className={`h-1.5 flex-1 rounded-full ${n < p2.scene || p2.scene === 7 ? 'bg-[#4ADE80]' : n === p2.scene ? 'bg-[#FFD43B]' : 'bg-white/15'}`} />
                  ))}
                </div>
              </div>
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">
              <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E3EAE6] bg-white px-4 py-3 sm:px-6 sm:py-4">
                <div className="min-w-0">
                  <p className={eyebrow}>Northstar Bank · Phase 2 — Project Initiation</p>
                  <h2 className="text-sm font-extrabold tracking-tight text-[#0B1F19] sm:text-lg">{DRAWER_TITLES[drawer]}</h2>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {p2.scene < 7 && <CountdownChip />}
                  {savedToast && (
                    <motion.span
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="rounded-full bg-[#FFD43B] px-3 py-1.5 text-xs font-bold text-[#0B1F19]"
                    >
                      ✓ {savedToast}
                    </motion.span>
                  )}
                  <button
                    type="button"
                    onClick={p2.closeDrawer}
                    aria-label="Close"
                    className="rounded-xl bg-[#F1F5F3] p-2.5 text-[#0B1F19] hover:bg-[#E3EAE6] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </header>

              {/* Body */}
              <div className="flex-1 space-y-5 overflow-y-auto overflow-x-hidden p-4 text-[#23352d] sm:p-6">
                {/* SCENE 01: CLIENT EMAIL + Q1–Q2 */}
                {drawer === 'client_email' && (() => {
                  const s1Mcqs = PHASE2_MCQS.filter((m) => m.scene === 1);
                  const ready = s1Mcqs.every((m) => Boolean(p2.mcqAnswers[m.id]?.isCorrectLatest));
                  return (
                    <div className="space-y-5">
                      <motion.div
                        initial={{ x: 80, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: 0.3, type: 'spring', damping: 20 }}
                        className="flex gap-3 rounded-2xl border-l-4 border-[#e0452c] bg-white p-4 shadow-lg"
                      >
                        <Portrait who="ravi" size={52} />
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#c2321b]">
                            Ravi Menon (Urgent Notification · 30 Days Before Renewal):
                          </p>
                          <p className="mt-1 text-sm font-semibold leading-snug text-[#0B1F19]">
                            “We have received an important communication from Northstar Bank. Their expectations for the next contract have changed significantly. Please review this email and meet me in my cabin.”
                          </p>
                        </div>
                      </motion.div>

                      <div className={`${card} overflow-hidden`}>
                        <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0B1F19] px-4 py-3 text-white">
                          <div className="flex items-center gap-2 text-[13px] font-bold">
                            <Mail className="w-4 h-4 text-[#FFD43B]" />
                            Subject: {PHASE2_CLIENT_EMAIL.subject}
                          </div>
                          <span className="rounded-full bg-[#FFD43B] px-2.5 py-1 text-[10px] font-bold text-[#0B1F19]">
                            {PHASE2_CLIENT_EMAIL.deadlineLabel}
                          </span>
                        </div>
                        <div className="space-y-2 p-4 text-[13px] leading-relaxed text-[#52635b]">
                          {PHASE2_CLIENT_EMAIL.body.map((line, idx) => (
                            <p key={idx}>{line}</p>
                          ))}
                        </div>
                      </div>

                      <div className={`${card} space-y-3 p-4`}>
                        <p className="text-[13px] font-bold text-[#0B1F19]">
                          Extract Key Signals from Northstar’s Email (Guided Notes — not separately scored):
                        </p>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <label className="block">
                            <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#8a9a92]">Business Need</span>
                            <input
                              type="text"
                              placeholder="e.g., AI-powered complaint operations..."
                              value={p2.emailIdentified.businessNeed}
                              onChange={(e) => p2.saveEmailAnalysis({ businessNeed: e.target.value })}
                              className={inputClass}
                            />
                          </label>
                          <label className="block">
                            <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#8a9a92]">Client Expectations</span>
                            <input
                              type="text"
                              placeholder="e.g., Lower costs, faster times, accuracy & compliance..."
                              value={p2.emailIdentified.clientExpectations}
                              onChange={(e) => p2.saveEmailAnalysis({ clientExpectations: e.target.value })}
                              className={inputClass}
                            />
                          </label>
                          <label className="block">
                            <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#8a9a92]">Deadline</span>
                            <input
                              type="text"
                              placeholder="e.g., Before upcoming contract renewal (30 days)"
                              value={p2.emailIdentified.deadline}
                              onChange={(e) => p2.saveEmailAnalysis({ deadline: e.target.value })}
                              className={inputClass}
                            />
                          </label>
                          <label className="block">
                            <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#8a9a92]">Business Risk</span>
                            <input
                              type="text"
                              placeholder="e.g., Losing $4.96M renewal if proposal isn't credible"
                              value={p2.emailIdentified.businessRisk}
                              onChange={(e) => p2.saveEmailAnalysis({ businessRisk: e.target.value })}
                              className={inputClass}
                            />
                          </label>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            p2.saveEmailAnalysis({ saved: true });
                            p2.addNote(
                              'Scene 01 Email',
                              `Need: ${p2.emailIdentified.businessNeed || 'AI-powered complaint handling'} | Deadline: ${p2.emailIdentified.deadline || '30 days before renewal'}`
                            );
                            toast('Email signals saved to notes');
                          }}
                          className={darkBtn}
                        >
                          <BookmarkPlus className="w-3.5 h-3.5 text-[#FFD43B]" />
                          Save Signals to Investigation Notes
                        </button>
                      </div>

                      {s1Mcqs.map((m) => (
                        <Phase2McqCard key={m.id} q={m} />
                      ))}

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs font-semibold text-[#6b7c74]">Align Q1–Q2 to visit Ravi Menon’s cabin.</span>
                        <button
                          type="button"
                          disabled={!ready}
                          onClick={() => {
                            p2.unlockScene(2);
                            p2.closeDrawer();
                            interactWithCharacter('ravi');
                          }}
                          className={primaryBtn(ready)}
                        >
                          {ready ? <ArrowRight className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                          Visit Ravi Menon’s Cabin (Scene 02)
                        </button>
                      </div>
                    </div>
                  );
                })()}

                {/* SCENE 02: MEETING RAVI + 7 CONCEPTS + Q3–Q5 */}
                {drawer === 'ravi_initiation' && (() => {
                  const s2Mcqs = PHASE2_MCQS.filter((m) => m.scene === 2);
                  const ready = s2Mcqs.every((m) => Boolean(p2.mcqAnswers[m.id]?.isCorrectLatest));

                  return (
                    <div className="space-y-5">
                      <div className="flex gap-3">
                        <Portrait who="ravi" size={48} />
                        <div className="flex-1 space-y-2 rounded-2xl rounded-tl-md bg-[#FFF6D6] p-4 text-[13px] leading-relaxed text-[#0B1F19]">
                          <p className="text-[11px] font-bold uppercase tracking-[0.14em]">Ravi Menon · Delivery Head:</p>
                          <p>
                            “Northstar is asking us to rethink how we deliver complaint-handling services. Our existing model depends on human billable hours. Simply introducing AI is not enough. We need to understand what the client wants, what is technically feasible and how this transformation will affect our business.”
                          </p>
                          <p className="font-bold">
                            “I am assigning you responsibility for initiating this project. Your first deliverable is a project charter.”
                          </p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <p className={eyebrow}>
                          Project Initiation Concepts (Guided Reference — click to mark reviewed: {p2.viewedConcepts.length}/7)
                        </p>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                          {PHASE2_CONCEPT_CARDS.map((concept) => {
                            const viewed = p2.viewedConcepts.includes(concept.id);
                            return (
                              <button
                                key={concept.id}
                                type="button"
                                onClick={() => p2.markConceptViewed(concept.id)}
                                className={`rounded-2xl border-2 p-3 text-left transition-all cursor-pointer ${
                                  viewed
                                    ? 'border-[#86d5a5] bg-[#F4FBF7]'
                                    : 'border-[#E3EAE6] bg-white hover:border-[#0F766E]'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[13px] font-bold text-[#0B1F19]">{concept.term}</span>
                                  {viewed ? (
                                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#16a34a]" />
                                  ) : (
                                    <span className="shrink-0 rounded-full bg-[#FFD43B] px-2 py-0.5 text-[10px] font-bold text-[#0B1F19]">Open</span>
                                  )}
                                </div>
                                <p className="mt-1 text-xs leading-snug text-[#52635b]">{concept.definition}</p>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {s2Mcqs.map((m) => (
                        <Phase2McqCard key={m.id} q={m} />
                      ))}

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs font-semibold text-[#6b7c74]">Align Q3–Q5 to begin stakeholder discovery.</span>
                        <button
                          type="button"
                          disabled={!ready}
                          onClick={() => {
                            p2.unlockScene(3);
                            p2.openDrawer('stakeholder_interview', 'northstar_rep');
                          }}
                          className={primaryBtn(ready)}
                        >
                          {ready ? <ArrowRight className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                          Begin Stakeholder Discovery (Scene 03)
                        </button>
                      </div>
                    </div>
                  );
                })()}

                {/* SCENE 03: GUIDED STAKEHOLDER EVIDENCE + Q6–Q15 */}
                {drawer === 'stakeholder_interview' && (() => {
                  const activeSt =
                    PHASE2_STAKEHOLDERS.find((s) => s.id === p2.activeStakeholderId) ??
                    PHASE2_STAKEHOLDERS[0];
                  const g1Mcqs = PHASE2_MCQS.filter((m) => m.stakeholderGroup === 'sponsor_delivery_finance');
                  const g2Mcqs = PHASE2_MCQS.filter((m) => m.stakeholderGroup === 'ops_tech_compliance');
                  const s3Mcqs = [...g1Mcqs, ...g2Mcqs];
                  const solvedCount = s3Mcqs.filter((m) => Boolean(p2.mcqAnswers[m.id]?.isCorrectLatest)).length;
                  const allInterviewed = totals.interviewedStakeholders === PHASE2_STAKEHOLDERS.length;
                  const ready = allInterviewed && solvedCount === s3Mcqs.length;

                  return (
                    <div className="space-y-5">
                      <p className="rounded-xl border-l-4 border-[#FFD43B] bg-[#FFFBEA] px-3.5 py-2.5 text-[13px]">
                        Guided stakeholder evidence cards (not extra scored questions). Explore all 6 stakeholders, then answer Q6–Q15 (2 marks each = 20 marks).
                      </p>

                      <div className={`${card} overflow-x-auto`}>
                        <table className="w-full min-w-[680px] text-left text-xs">
                          <thead className="bg-[#0B1F19] text-[10px] uppercase tracking-wider text-white/70">
                            <tr>
                              <th className="p-2.5">Stakeholder</th>
                              <th className="p-2.5">Role &amp; Location</th>
                              <th className="p-2.5">Primary Expectations</th>
                              <th className="p-2.5">Status</th>
                              <th className="p-2.5">Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E3EAE6]">
                            {PHASE2_STAKEHOLDERS.map((st) => {
                              const askedCount = st.questions.filter(
                                (q) => p2.interviewedQuestions[`${st.id}_${q.id}`]
                              ).length;
                              const isSel = st.id === activeSt.id;
                              return (
                                <tr key={st.id} className={isSel ? 'bg-[#FFF6D6]' : 'bg-white'}>
                                  <td className="p-2.5 font-bold text-[#0B1F19]">
                                    <span className="flex items-center gap-2">
                                      <Portrait who={STAKEHOLDER_CAST[st.id]} size={32} />
                                      {st.name}
                                    </span>
                                  </td>
                                  <td className="p-2.5 text-[#52635b]">
                                    {st.role}
                                    <span className="block text-[10px] text-[#0F766E]">{st.locationLabel}</span>
                                  </td>
                                  <td className="p-2.5">{st.primaryExpectations}</td>
                                  <td className="p-2.5">
                                    <span
                                      className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                        askedCount > 0
                                          ? 'bg-[#DCF5E6] text-[#0B3B2E]'
                                          : 'bg-[#F1F5F3] text-[#8a9a92]'
                                      }`}
                                    >
                                      {askedCount}/{st.questions.length} Qs
                                    </span>
                                  </td>
                                  <td className="p-2.5">
                                    <button
                                      type="button"
                                      onClick={() => p2.setActiveStakeholder(st.id)}
                                      className="rounded-lg bg-[#0B1F19] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#12332a] cursor-pointer"
                                    >
                                      Interview
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      <div className={`${card} space-y-3 p-4`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-3">
                            <Portrait who={STAKEHOLDER_CAST[activeSt.id]} size={44} />
                            <div className="min-w-0">
                              <span className={eyebrow}>
                                {activeSt.perspective} · {activeSt.locationLabel}
                              </span>
                              <h3 className="text-sm font-extrabold text-[#0B1F19]">
                                {activeSt.name} ({activeSt.role})
                              </h3>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              p2.closeDrawer();
                              interactWithCharacter(activeSt.charId);
                            }}
                            className={lightBtn}
                          >
                            Walk to {activeSt.name.split(' ')[0]} in 3D
                          </button>
                        </div>

                        <div className="space-y-2">
                          {activeSt.questions.map((q) => {
                            const asked = Boolean(p2.interviewedQuestions[`${activeSt.id}_${q.id}`]);
                            return (
                              <div key={q.id} className="space-y-2 rounded-xl border-2 border-[#E3EAE6] bg-white p-3 text-[13px]">
                                <div className="flex items-center justify-between gap-2">
                                  <button
                                    type="button"
                                    onClick={() => p2.recordInterviewQuestion(activeSt.id, q.id)}
                                    className="flex items-center gap-2 text-left font-bold text-[#0B1F19] hover:text-[#0F766E] cursor-pointer"
                                  >
                                    <MessageSquare className="h-4 w-4 shrink-0 text-[#0F766E]" />
                                    {q.question}
                                  </button>
                                  {asked && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        p2.addNote(activeSt.name, q.evidenceNote);
                                        toast('Saved response to notes');
                                      }}
                                      className="flex shrink-0 items-center gap-1 rounded-lg bg-[#F1F5F3] px-2.5 py-1.5 text-xs font-bold text-[#0F766E] hover:bg-[#0F766E] hover:text-white cursor-pointer"
                                    >
                                      <BookmarkPlus className="w-3 h-3" />
                                      Save Note
                                    </button>
                                  )}
                                </div>
                                {asked && (
                                  <motion.p
                                    initial={{ opacity: 0, x: -8 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="rounded-2xl rounded-tl-md bg-[#FFF6D6] p-3 leading-relaxed"
                                  >
                                    “{q.answer}”
                                  </motion.p>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-3">
                        <h3 className={eyebrow}>Client Sponsor, Delivery &amp; Finance (Q6–Q10)</h3>
                        {g1Mcqs.map((m) => (
                          <Phase2McqCard key={m.id} q={m} />
                        ))}
                      </div>

                      <div className="space-y-3">
                        <h3 className={eyebrow}>Complaint Operations, Technology &amp; Compliance (Q11–Q15)</h3>
                        {g2Mcqs.map((m) => (
                          <Phase2McqCard key={m.id} q={m} />
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs font-semibold text-[#6b7c74]">
                          Interviewed: {totals.interviewedStakeholders}/6 · Alignment MCQs: {solvedCount}/{s3Mcqs.length}
                        </span>
                        <button
                          type="button"
                          disabled={!ready}
                          onClick={() => {
                            p2.unlockScene(4);
                            walkToPoint([-2.2, 0, 1.5], 'learner_desk');
                            p2.openDrawer('problem_statement');
                          }}
                          className={primaryBtn(ready)}
                        >
                          {ready ? <ArrowRight className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                          Managerial Decisions Part A (Scene 04)
                        </button>
                      </div>
                    </div>
                  );
                })()}

                {/* SCENE 04: MANAGERIAL DECISIONS Q16–Q21 */}
                {drawer === 'problem_statement' && (() => {
                  const s4Decs = PHASE2_DECISIONS.filter((d) => d.scene === 4);
                  const solved = s4Decs.filter((d) => Boolean(p2.decisionAnswers[d.id]?.isCorrectLatest)).length;
                  const ready = solved === s4Decs.length;

                  return (
                    <div className="space-y-5">
                      <div className="rounded-2xl bg-[#0B1F19] p-4 text-white">
                        <p className="text-[13px] font-bold text-[#FFD43B]">
                          Part 3A — Problem Statement, Objectives, Scope &amp; Approval Boundaries (Q16–Q21)
                        </p>
                        <p className="mt-1 text-[13px] leading-snug text-white/80">
                          Apply your Phase 1 evidence and six stakeholder interviews to frame boundaries without locking unvalidated solutions or bypassing required human approvals.
                        </p>
                      </div>

                      {s4Decs.map((dec) => (
                        <Phase2DecisionCard key={dec.id} dec={dec} />
                      ))}

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs font-semibold text-[#6b7c74]">
                          Aligned: {solved}/{s4Decs.length} decisions
                        </span>
                        <button
                          type="button"
                          disabled={!ready}
                          onClick={() => {
                            p2.unlockScene(5);
                            p2.openDrawer('goals_scope_metrics');
                          }}
                          className={primaryBtn(ready)}
                        >
                          {ready ? <ArrowRight className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                          Metrics, Risk &amp; Gates (Scene 05)
                        </button>
                      </div>
                    </div>
                  );
                })()}

                {/* SCENE 05: MANAGERIAL DECISIONS Q22–Q27 */}
                {drawer === 'goals_scope_metrics' && (() => {
                  const s5Decs = PHASE2_DECISIONS.filter((d) => d.scene === 5);
                  const solved = s5Decs.filter((d) => Boolean(p2.decisionAnswers[d.id]?.isCorrectLatest)).length;
                  const ready = solved === s5Decs.length;

                  return (
                    <div className="space-y-5">
                      <div className="rounded-2xl bg-[#0B1F19] p-4 text-white">
                        <p className="text-[13px] font-bold text-[#FFD43B]">
                          Part 3B — Unit Economics, Metrics, Risks, Milestones &amp; Charter Gate (Q22–Q27)
                        </p>
                        <p className="mt-1 text-[13px] leading-snug text-white/80">
                          Select outcomes, risk treatments, and a defensible 30-day renewal proposal sequence before drafting your Project Charter.
                        </p>
                      </div>

                      {s5Decs.map((dec) => (
                        <Phase2DecisionCard key={dec.id} dec={dec} />
                      ))}

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs font-semibold text-[#6b7c74]">
                          Aligned: {solved}/{s5Decs.length} decisions
                        </span>
                        <button
                          type="button"
                          disabled={!ready}
                          onClick={() => {
                            p2.unlockScene(6);
                            p2.openDrawer('charter_builder');
                          }}
                          className={primaryBtn(ready)}
                        >
                          {ready ? <ArrowRight className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                          Draft Project Charter (Scene 06 · Q28–Q30)
                        </button>
                      </div>
                    </div>
                  );
                })()}

                {/* SCENE 06: PROJECT CHARTER BUILDER — Q28–Q30 */}
                {drawer === 'charter_builder' && (() => {
                  const blocks = p2.charterBlocks ?? { q28: '', q29: '', q30: '' };
                  const canSubmit = PHASE2_CHARTER_BLOCKS.every((b) => blocks[b.key].trim().length > 0);

                  return (
                    <div className="space-y-4">
                      <div className={`${card} flex flex-wrap items-center justify-between gap-2 p-4 text-xs`}>
                        <span>
                          Status: <strong className="text-[#0B1F19]">{p2.charter.approvalStatus}</strong> · Gate: <strong>≥28/40 + zero material control/access/ownership gaps</strong> (provisional pending trainer review)
                        </span>
                        <button type="button" onClick={() => setPreviewCharter((v) => !v)} className={lightBtn}>
                          <Eye className="w-3.5 h-3.5" />
                          {previewCharter ? 'Edit Charter Blocks' : 'Preview Charter'}
                        </button>
                      </div>

                      {previewCharter ? (
                        <div className={`${card} space-y-3 p-5 text-[13px]`}>
                          <h3 className="text-base font-extrabold text-[#0B1F19]">{p2.charter.projectName}</h3>
                          <p><strong>Approval Status:</strong> {p2.charter.approvalStatus}</p>
                          {PHASE2_CHARTER_BLOCKS.map((b) => (
                            <div key={b.id} className="rounded-xl border-2 border-[#E3EAE6] p-3">
                              <p className="mb-1 font-bold text-[#0F766E]">{b.title} ({b.maxPoints} marks)</p>
                              <p className="whitespace-pre-wrap">{blocks[b.key] || '—'}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {PHASE2_CHARTER_BLOCKS.map((b) => (
                            <div key={b.id} className={`${card} space-y-2 p-4`}>
                              <span className={eyebrow}>
                                {b.title} · {b.maxPoints} marks
                              </span>
                              <p className="text-[13px] font-bold leading-snug text-[#0B1F19]">{b.prompt}</p>
                              <ul className="list-disc space-y-0.5 pl-5 text-xs text-[#52635b]">
                                {b.bulletPrompts.map((bp) => (
                                  <li key={bp}>{bp}</li>
                                ))}
                              </ul>
                              <textarea
                                rows={5}
                                aria-label={b.title}
                                value={blocks[b.key]}
                                onChange={(e) => p2.setCharterBlock(b.key, e.target.value)}
                                placeholder="Write concise, evidence-based bullets covering each prompt above..."
                                className={inputClass}
                              />
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            p2.saveCharterDraft();
                            toast('Charter draft saved');
                          }}
                          className={lightBtn}
                        >
                          <Save className="w-3.5 h-3.5" />
                          Save Draft
                        </button>

                        <button
                          type="button"
                          disabled={!canSubmit}
                          onClick={() => {
                            p2.submitCharterForReview();
                            p2.openDrawer('ravi_approval');
                          }}
                          className={primaryBtn(canSubmit)}
                        >
                          <Send className="w-4 h-4" />
                          Present Charter to Ravi Menon
                        </button>
                      </div>
                    </div>
                  );
                })()}

                {/* SCENE 07: RAVI APPROVAL OR REVISION */}
                {drawer === 'ravi_approval' && (() => {
                  const rubric = p2.charterRubric;
                  if (!rubric) return null;
                  return !rubric.approved ? (
                    <div className="space-y-4">
                      <Reaction who="ravi" ok={false} retry={false} text="Not yet. Fix this and bring it back to me." />
                      <div className={`${card} space-y-2 border-l-4 !border-l-[#f59e0b] p-4 text-[13px]`}>
                        <p className="text-sm font-extrabold text-[#0B1F19]">
                          Ravi Menon: Charter Returned for Targeted Revision ({rubric.total}/40 pts provisional)
                        </p>
                        {/* With no named gap to act on, the block marks are the only pointer. */}
                        {rubric.missingFeedback.length === 0 && (
                          <p>
                            Q28: {rubric.breakdown.q28}/14 · Q29: {rubric.breakdown.q29}/14 · Q30: {rubric.breakdown.q30}/12
                          </p>
                        )}
                        <p>Resolve the following substantive gaps before approval:</p>
                        <ul className="list-disc space-y-1 pl-5">
                          {rubric.missingFeedback.map((fb, idx) => (
                            <li key={idx}>{fb}</li>
                          ))}
                        </ul>
                        <button type="button" onClick={() => p2.openDrawer('charter_builder')} className={`${primaryBtn(true)} mt-2`}>
                          Return to Project Charter Builder
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="rounded-2xl bg-[#0B1F19] p-5 text-white">
                        <p className="flex items-center gap-2 text-sm font-extrabold text-[#FFD43B]">
                          <Award className="h-5 w-5 shrink-0" />
                          Ravi Menon — Project Charter Provisionally Approved ({rubric.total}/40 pts)
                        </p>
                        <p className="mt-1 text-xs text-white/65">Final verification by instructor.</p>
                      </div>
                      <Reaction
                        who="ravi"
                        ok
                        text="“Your project charter meets our substantive initiation gate. You have established boundaries, authorized access assumptions, and human approval gates. Your next responsibility is technical feasibility and solution discovery in Phase 3.”"
                      />
                      <button type="button" onClick={() => p2.openDrawer('phase2_complete')} className={primaryBtn(true)}>
                        Open Phase 2 Completion &amp; Deliverables
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })()}

                {/* SCENE 07: PHASE 2 COMPLETE */}
                {drawer === 'phase2_complete' && (
                  <div className="space-y-5">
                    <div className="relative flex flex-wrap items-center gap-6 overflow-hidden rounded-3xl bg-[#0B1F19] p-6 text-white">
                      <div className="pointer-events-none absolute -right-16 -top-20 h-60 w-60 rounded-full bg-[#FFD43B]/20 blur-3xl" />
                      <ScoreRing value={totals.total} size={128} stroke={12} />
                      <div className="relative min-w-[220px] flex-1">
                        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#FFD43B]">
                          <Award className="w-4 h-4" />
                          Phase 2 Complete · {learnerName}
                        </p>
                        <p className="mt-1 text-2xl font-extrabold">{totals.band}</p>
                        <p className="text-sm font-bold text-white/80">Phase 2 Score: {totals.total} / 100</p>
                        <p className="mt-1 text-sm text-white/65">
                          Your 30-item initiation assessment and Project Charter have been recorded. Charter scoring is provisional pending instructor review.
                        </p>
                        {p2.charterRubric?.approved && secondsLeft !== undefined && (
                          <p className="mt-1 text-sm font-semibold text-[#FFD43B]">
                            {secondsLeft > 0
                              ? `You beat the charter review with ${formatClock(secondsLeft)} to spare.`
                              : 'The charter review had already started when you finished.'}
                          </p>
                        )}
                      </div>
                    </div>

                    {p2.charterRubric?.approved && (
                      <>
                        <Confetti />
                        <motion.div
                          initial={{ x: 120, opacity: 0 }}
                          animate={{ x: 0, opacity: 1 }}
                          transition={{ delay: 0.9, type: 'spring', damping: 20 }}
                          className="flex gap-3 rounded-2xl border-l-4 border-[#e0452c] bg-white p-4 shadow-lg"
                        >
                          <Portrait who="anjali" size={52} />
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#c2321b]">
                              New message · Anjali Mehta, Northstar COO
                            </p>
                            <p className="mt-1 text-sm font-semibold leading-snug text-[#0B1F19]">
                              “I’ve seen the charter. Now show me what AI can really do with our complaints.”
                            </p>
                            <p className="mt-2 text-xs font-bold text-[#6b7c74]">Your answer to that is Phase 3.</p>
                          </div>
                        </motion.div>
                      </>
                    )}

                    <div className={`${card} space-y-3 p-5`}>
                      {[
                        { label: 'Initiation (Q1–Q5)', v: totals.initiationPoints, max: 25 },
                        { label: 'Stakeholders (Q6–Q15)', v: totals.stakeholderPoints, max: 20 },
                        { label: 'Decisions (Q16–Q27)', v: totals.decisionPoints, max: 15 },
                        { label: 'Charter (Q28–Q30)*', v: totals.charterPoints, max: 40 },
                      ].map((m, i) => (
                        <div key={m.label}>
                          <div className="mb-1 flex justify-between text-[13px] font-bold">
                            <span>{m.label}</span>
                            <span className="tabular-nums">{m.v} / {m.max}</span>
                          </div>
                          <div className="h-2.5 overflow-hidden rounded-full bg-[#F1F5F3]">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${Math.min(100, (m.v / m.max) * 100)}%` }}
                              transition={{ delay: 0.15 + i * 0.12, duration: 0.6 }}
                              className="h-full rounded-full bg-[#0F766E]"
                            />
                          </div>
                        </div>
                      ))}
                      <p className="text-[11px] text-[#6b7c74]">
                        *Charter blocks are checked against substantive criteria provisionally; final grading is confirmed by your instructor.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {PHASE2_CERTIFICATIONS.map((c) => (
                        <div key={c.id} className={`${card} p-4`}>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[13px] font-bold text-[#0B1F19]">{c.name}</span>
                            <span
                              className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                                c.awardedInPhase2
                                  ? 'bg-[#DCF5E6] text-[#0B3B2E]'
                                  : 'bg-[#F1F5F3] text-[#8a9a92]'
                              }`}
                            >
                              {c.awardedInPhase2 ? 'Demonstrated' : 'Phase 3 Locked'}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs leading-snug text-[#52635b]">{c.outcome}</p>
                        </div>
                      ))}
                    </div>

                    <div className={`${card} space-y-2 p-4 text-xs`}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 font-bold text-[#0B1F19]">
                          <BookOpen className="w-3.5 h-3.5 text-[#0F766E]" />
                          Phase 1 Continuity Reference (Carried Forward from Phase 1)
                        </span>
                        <span className="font-mono text-[10px] text-[#6b7c74]">
                          {p1Continuity.processMapSubmitted
                            ? `Submitted As-Is Map (${p1Continuity.processMapScore}/40)`
                            : 'Phase 1 Map Not Submitted'}
                          {' · '}Docs {p1Continuity.reviewedDocsCount}/3 · Notes {p1Continuity.notes.length}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 gap-1.5 text-[11px] sm:grid-cols-2">
                        {PHASE1_PROCESS_MAP_ROWS.map((r) => {
                          const cell = p1Continuity.processMap[r.key];
                          return (
                            <div key={r.key} className="rounded-xl border-2 border-[#E3EAE6] p-2.5">
                              <p className="font-bold text-[#0B1F19]">{r.label}</p>
                              <p>Task: {cell?.exactTask || 'Not mapped'}</p>
                              <p className="text-[#6b7c74]">Bottleneck: {cell?.bottlenecks || '—'}</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        disabled={!canEnterPhase3}
                        title={canEnterPhase3 ? 'Start Phase 3 — AI Feasibility & Discovery' : phase3BlockReason}
                        onClick={() => {
                          if (!canEnterPhase3) return;
                          p2.closeDrawer();
                          useNorthstarPhase3Store.getState().enterPhase3();
                        }}
                        className={primaryBtn(canEnterPhase3)}
                      >
                        {canEnterPhase3 ? <ArrowRight className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                        {p3LockedByInstructor
                          ? 'Phase 3 Locked by Instructor'
                          : 'Start Phase 3 — AI Feasibility & Discovery'}
                      </button>
                      <div className="flex flex-wrap gap-2">
                        <button type="button" onClick={() => downloadNorthstarPhase2Pdf(p2, learnerName)} className={darkBtn}>
                          <Download className="w-4 h-4 text-[#FFD43B]" />
                          Download Charter &amp; Scorecard PDF
                        </button>
                        <button type="button" onClick={p2.resetPhase2} className={lightBtn}>
                          <RotateCcw className="w-3.5 h-3.5" />
                          Reset Phase 2
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* NOTES & PHASE 1 CONTINUITY REFERENCE */}
                {drawer === 'p2_notes_drawer' && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setNotesTab('p2_notes')}
                        className={`rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
                          notesTab === 'p2_notes' ? 'bg-[#0B1F19] text-white' : 'border-2 border-[#E3EAE6] bg-white'
                        }`}
                      >
                        Phase 2 Notes ({p2.notes.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setNotesTab('p1_ref')}
                        className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
                          notesTab === 'p1_ref' ? 'bg-[#0B1F19] text-white' : 'border-2 border-[#E3EAE6] bg-white'
                        }`}
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        Phase 1 Continuity Reference
                      </button>
                    </div>

                    {notesTab === 'p2_notes' ? (
                      <div className="space-y-2.5">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={newNote}
                            onChange={(e) => setNewNote(e.target.value)}
                            placeholder="Add Phase 2 initiation note..."
                            className={`${inputClass} flex-1`}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (!newNote.trim()) return;
                              p2.addNote('PM Initiation Note', newNote.trim());
                              setNewNote('');
                            }}
                            className={darkBtn}
                          >
                            Add
                          </button>
                        </div>
                        {p2.notes.length === 0 ? (
                          <p className="text-xs text-[#6b7c74]">No Phase 2 notes saved yet.</p>
                        ) : (
                          p2.notes.map((n) => (
                            <div
                              key={n.id}
                              className="flex items-start justify-between gap-2 rounded-xl border-l-4 border-[#FFD43B] bg-[#FFFBEA] p-3 text-[13px]"
                            >
                              <div>
                                <span className="text-[10px] font-bold uppercase tracking-wider text-[#0F766E]">{n.source}</span>
                                <p className="mt-0.5">{n.text}</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => p2.removeNote(n.id)}
                                className="p-1 text-[#8a9a92] hover:text-[#e0452c] cursor-pointer"
                                title="Delete note"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    ) : (
                      <div className="space-y-3 text-[13px]">
                        <div className={`${card} space-y-1 p-4`}>
                          <p className={eyebrow}>Established Contract Baseline</p>
                          {PHASE2_CONTINUITY_FACTS.map((f) => (
                            <p key={f.label}>
                              <strong>{f.label}:</strong> {f.value}
                            </p>
                          ))}
                        </div>
                        <div className={`${card} space-y-1.5 p-4`}>
                          <p className={eyebrow}>
                            Phase 1 As-Is Process Map Snapshot (
                            {p1Continuity.processMapSubmitted ? `Submitted · ${p1Continuity.processMapScore}/40` : 'Not yet submitted'})
                          </p>
                          {PHASE1_PROCESS_MAP_ROWS.map((r) => {
                            const cell = p1Continuity.processMap[r.key];
                            return (
                              <p key={r.key}>
                                <strong>{r.label}:</strong> {cell?.exactTask || 'Not mapped'} | Bottleneck:{' '}
                                {cell?.bottlenecks || '—'}
                              </p>
                            );
                          })}
                        </div>
                        <div className={`${card} space-y-1 p-4`}>
                          <p className={eyebrow}>Phase 1 Investigation Notes ({p1Continuity.notes.length})</p>
                          {p1Continuity.notes.length === 0 ? (
                            <p className="text-[#6b7c74]">No Phase 1 notes recorded.</p>
                          ) : (
                            p1Continuity.notes.map((n) => (
                              <p key={n.id}>
                                • <strong>[{n.source}]</strong> {n.text}
                              </p>
                            ))
                          )}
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
