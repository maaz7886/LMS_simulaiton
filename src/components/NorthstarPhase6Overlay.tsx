import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  NotebookPen,
  PauseCircle,
  Play,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  PHASE6_ASIS_VS_TOBE_ROLES,
  PHASE6_DEPLOYMENT_OPTIONS,
  PHASE6_ENVIRONMENTS,
  PHASE6_MCQS,
  PHASE6_PERSONAS,
  PHASE6_READINESS_ITEMS,
  PHASE6_TRAINING_SCENARIO,
  Phase6McqOptionKey,
} from '../data/northstarPhase6Data';
import {
  Phase6DrawerMode,
  ReadinessStatus,
  computePhase6Totals,
  computeReadinessSummary,
  useNorthstarPhase6Store,
} from '../store/useNorthstarPhase6Store';
import { useNorthstarPhase5Store } from '../store/useNorthstarPhase5Store';
import { useNorthstarPhase7Store } from '../store/useNorthstarPhase7Store';
import { useNorthstarPhase4Store } from '../store/useNorthstarPhase4Store';
import { useNorthstarPhase2Store } from '../store/useNorthstarPhase2Store';
import { isCohortPhaseUnlocked, subscribeCohortState } from '../store/cohortSync';
import { useSimulationStore } from '../store/useSimulationStore';
import { formatClock, useGameStore } from '../store/useGameStore';
import { PHASE6_SCRIPT } from '../data/game/phase6';
import { downloadNorthstarPhase6Pdf } from '../utils/northstarPhase6Pdf';
import { CAST, CastId, Portrait, Reaction, ScoreRing, card, eyebrow, primaryBtn } from './phase1/ui';
import { actionBarClass } from './game/actionBar';

const SPEAKERS: Record<string, CastId> = {
  'Ravi Menon': 'ravi',
  'Ankit Rao': 'ankit',
  'Meera Iyer': 'meera',
  'Anjali Mehta': 'anjali',
  'Vikram Shah': 'vikram',
  'Sneha Joshi': 'sneha',
};

/** Who sits in the left rail of each drawer, and what they are saying. */
const DRAWER_META: Record<Exclude<Phase6DrawerMode, null>, { who: CastId; mission: number | null; quote: string }> = {
  deploy_kickoff: { who: 'ravi', mission: 1, quote: 'Tested is one thing. Live is another. Show me you know the difference.' },
  deploy_strategy: { who: 'ankit', mission: 2, quote: 'I can release the workflow. You tell me how far, how fast, and how we get back.' },
  readiness_review: { who: 'sneha', mission: 3, quote: 'Twelve lines. I will read every one.' },
  change_mgmt: { who: 'meera', mission: 4, quote: 'These are people, not seats. Answer their worries one by one.' },
  training_sop: { who: 'meera', mission: 5, quote: 'New tool, new job. Show me what they will practise.' },
  pilot_planner: { who: 'ankit', mission: 6, quote: 'Give me the limits and who is watching. Then we switch on the simulation.' },
  incident_response: { who: 'sneha', mission: 7, quote: 'It was caught before any money moved. I still need the full report.' },
  pilot_scorecard: { who: 'ravi', mission: 8, quote: 'Put it in front of them. Then we see what they decide.' },
  phase6_complete: { who: 'anjali', mission: 8, quote: 'You have your pilot. Now show me it works.' },
  p6_notes_drawer: { who: 'you', mission: null, quote: 'Write down what you will need later.' },
};

const field =
  'w-full rounded-xl border-2 border-[#E3EAE6] bg-white px-3 py-2 text-[13px] text-[#0B1F19] focus:border-[#0F766E] focus:outline-none';
const fieldLabel = 'text-[11px] font-bold text-[#23352d]';
const sectionTitle = 'text-[15px] font-extrabold text-[#0B1F19]';
const softBtn =
  'inline-flex items-center justify-center gap-2 rounded-xl border-2 border-[#E3EAE6] bg-white px-4 py-2.5 text-[13px] font-bold text-[#0B1F19] hover:border-[#0F766E] cursor-pointer';
const darkBtn = (enabled: boolean) =>
  `inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold ${
    enabled ? 'bg-[#0B1F19] text-[#FFD43B] hover:bg-[#12332a] cursor-pointer' : 'bg-[#E8EDEA] text-[#8a9a92] cursor-not-allowed'
  }`;

const Initials: React.FC<{ name: string; size: number }> = ({ name, size }) => (
  <span
    role="img"
    aria-label={name}
    className="flex shrink-0 items-center justify-center rounded-2xl bg-[#CDF5E4] text-xs font-extrabold text-[#0B3B2E]"
    style={{ width: size, height: size }}
  >
    {name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)}
  </span>
);

const Face: React.FC<{ name: string; size: number }> = ({ name, size }) =>
  SPEAKERS[name] ? <Portrait who={SPEAKERS[name]} size={size} /> : <Initials name={name} size={size} />;

/** The person who asked answers back. Imran has no portrait in the shared cast, so he gets his initials. */
const Answer: React.FC<{ speaker: string; ok: boolean; text: string }> = ({ speaker, ok, text }) => {
  const who = SPEAKERS[speaker];
  if (who) return <Reaction who={who} ok={ok} text={text} />;
  return (
    <motion.div
      key={text}
      initial={{ opacity: 0, x: -14 }}
      animate={{ opacity: 1, x: 0 }}
      className={`flex items-start gap-3 rounded-2xl p-3 ${ok ? 'bg-[#EAF9F0] text-[#0B3B2E]' : 'bg-[#FFF7E8] text-[#7c4a03]'}`}
    >
      <Initials name={speaker} size={40} />
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-bold uppercase tracking-wider">
          {speaker.split(' ')[0]} {ok ? 'is with you' : 'pushes back'}
        </p>
        <p className="text-[13px] font-semibold leading-snug">{text}</p>
        {!ok && <p className="mt-1 text-xs">Have another go.</p>}
      </div>
    </motion.div>
  );
};

const OptionButton: React.FC<{
  letter: Phase6McqOptionKey;
  text: string;
  state: 'idle' | 'right' | 'wrong';
  onClick: () => void;
}> = ({ letter, text, state, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={state !== 'idle'}
    className={`group flex w-full cursor-pointer items-center gap-3 rounded-xl border-2 p-3 text-left text-[13px] leading-snug transition-all ${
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

const McqBlock: React.FC<{ q: (typeof PHASE6_MCQS)[number] }> = ({ q }) => {
  const ans = useNorthstarPhase6Store((s) => s.mcqAnswers[q.id]);
  const submitMcq = useNorthstarPhase6Store((s) => s.submitMcq);
  const picked = ans?.selected;
  const ok = Boolean(ans?.isCorrectLatest);

  return (
    <div className={`${card} space-y-3 p-4`}>
      <div className="flex items-center gap-3">
        <Face name={q.speaker} size={36} />
        <span className={eyebrow}>
          {q.title} · {q.certification}
        </span>
      </div>
      <p className="text-[15px] font-bold leading-snug text-[#0B1F19]">
        {q.speaker}: “{q.prompt}”
      </p>
      <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
        {(['A', 'B', 'C', 'D'] as Phase6McqOptionKey[]).map((key) => (
          <OptionButton
            key={key}
            letter={key}
            text={q.options[key]}
            state={picked === key ? (ok ? 'right' : 'wrong') : 'idle'}
            onClick={() => submitMcq(q.id, key)}
          />
        ))}
      </div>
      {ans && picked && <Answer speaker={q.speaker} ok={ok} text={ok ? q.correctFeedback : q.optionExplanations[picked]} />}
    </div>
  );
};

/** The same clock as the HUD, kept in sight while a drawer covers it. */
const DrawerClock: React.FC = () => {
  const remaining = useGameStore((s) => s.runs[6]?.remaining);
  if (remaining === undefined) return null;
  const late = remaining === 0;
  const hot = remaining <= 180;
  return (
    <span
      role="timer"
      aria-label={late ? `${PHASE6_SCRIPT.deadline} has started` : `${formatClock(remaining)} until the ${PHASE6_SCRIPT.deadline}`}
      className={`rounded-xl px-3 py-1.5 font-mono text-sm font-extrabold tabular-nums text-white ${
        hot ? 'animate-pulse bg-[#7a1c10]' : 'bg-[#0B1F19]'
      }`}
    >
      {late ? 'LIVE' : formatClock(remaining)}
    </span>
  );
};

export const NorthstarPhase6Overlay: React.FC = () => {
  const activeProject = useSimulationStore((s) => s.activeProject);
  const learnerName = useSimulationStore((s) => s.playerCustomization.displayName) || 'PM Learner';
  const interactWithCharacter = useSimulationStore((s) => s.interactWithCharacter);
  const menuOpen = useGameStore((s) => s.menuOpen);
  const dialogueOpen = useSimulationStore((s) => Boolean(s.activeDialogueNodeId));

  const p2 = useNorthstarPhase2Store();
  const p4 = useNorthstarPhase4Store();
  const p5 = useNorthstarPhase5Store();
  const p6 = useNorthstarPhase6Store();
  const p7Active = useNorthstarPhase7Store((s) => s.phase7Active);
  const totals = computePhase6Totals(p6);
  const readiness = computeReadinessSummary(p6.readinessStates);

  const [newNote, setNewNote] = useState('');
  const [cohortTick, setCohortTick] = useState(0);
  const [pillTopOffset, setPillTopOffset] = useState(124);

  useEffect(() => subscribeCohortState(() => setCohortTick((n) => n + 1)), []);

  useEffect(() => {
    if (typeof window === 'undefined' || activeProject !== 'northstar' || !p6.phase6Active || p7Active) return;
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
  }, [activeProject, p6.phase6Active, p7Active, p6.scene, menuOpen]);

  void cohortTick;
  const p7CohortUnlocked = isCohortPhaseUnlocked(7);
  const p7StoreLocked = useNorthstarPhase7Store((s) => s.phase7Locked);
  const p7LockedByInstructor = p6.phase7Locked || p7StoreLocked || !p7CohortUnlocked;
  const canEnterPhase7 =
    p6.instructorReviewed &&
    p6.phase6Outcome === 'Approved for controlled pilot' &&
    !p7LockedByInstructor;
  const phase7BlockReason =
    !p6.instructorReviewed || p6.phase6Outcome !== 'Approved for controlled pilot'
      ? 'Phase 6 requires instructor pilot authorization first.'
      : p7LockedByInstructor
        ? 'Phase 7 is locked by your instructor. Wait for your instructor to unlock it.'
        : 'Go to Phase 7';

  if (activeProject !== 'northstar' || !p6.phase6Active || p7Active) return null;

  const handleNextStep = () => {
    const map: Record<number, () => void> = {
      1: () => {
        interactWithCharacter('ravi');
        p6.openDrawer('deploy_kickoff');
      },
      2: () => {
        interactWithCharacter('karan');
        p6.openDrawer('deploy_strategy');
      },
      3: () => {
        interactWithCharacter('neha');
        p6.openDrawer('readiness_review');
      },
      4: () => {
        interactWithCharacter('priya');
        p6.openDrawer('change_mgmt');
      },
      5: () => p6.openDrawer('training_sop'),
      6: () => p6.openDrawer('pilot_planner'),
      7: () => {
        interactWithCharacter('rahul');
        p6.openDrawer('incident_response');
      },
      8: () => p6.openDrawer(p6.phase6Outcome === 'Approved for controlled pilot' ? 'phase6_complete' : 'pilot_scorecard'),
    };
    (map[p6.scene] ?? map[1])();
  };

  const nextLabels: Record<number, string> = {
    1: 'Deployment Kickoff (Ravi)',
    2: 'Deployment Strategy',
    3: 'Operational Readiness Review',
    4: 'Change Management (Meera)',
    5: 'Training & SOP Transformation',
    6: 'Pilot Rollout Planner',
    7: 'Incident Response & Rollback',
    8: 'Pilot Authorization & Scorecard',
  };

  const drawerTitles: Record<Exclude<typeof p6.activeDrawer, null>, string> = {
    deploy_kickoff: 'Scene 01 · Deployment Kickoff (Ravi Menon)',
    deploy_strategy: 'Scene 02 · Deployment Strategy & Environments',
    readiness_review: 'Scene 03 · Operational Readiness Review',
    change_mgmt: 'Scene 04 · Organizational Change Management (Meera)',
    training_sop: 'Scene 05 · Training & SOP Transformation',
    pilot_planner: 'Scene 06 · Interactive Pilot Rollout Planner',
    incident_response: 'Scene 07 · Incident Response & Rollback',
    pilot_scorecard: 'Scene 08 · Pilot Authorization & Scorecard',
    phase6_complete: 'Phase 6 Complete · Ready for Performance Monitoring',
    p6_notes_drawer: 'Phase 6 Notes & Prior Phase Deliverables',
  };

  const s1Mcqs = PHASE6_MCQS.filter((m) => m.scene === 1);
  const s2Mcqs = PHASE6_MCQS.filter((m) => m.scene === 2);
  const s3Mcqs = PHASE6_MCQS.filter((m) => m.scene === 3);
  const s4Mcqs = PHASE6_MCQS.filter((m) => m.scene === 4);
  const s5Mcqs = PHASE6_MCQS.filter((m) => m.scene === 5);
  const s6Mcqs = PHASE6_MCQS.filter((m) => m.scene === 6);
  const s7Mcqs = PHASE6_MCQS.filter((m) => m.scene === 7);
  const allMcqsDone = (list: typeof PHASE6_MCQS) =>
    list.every((m) => Boolean(p6.mcqAnswers[m.id]?.isCorrectLatest));

  const meta = p6.activeDrawer ? DRAWER_META[p6.activeDrawer] : null;
  const approved = p6.phase6Outcome === 'Approved for controlled pilot';
  const verdict = approved
    ? p6.instructorReviewed
      ? 'Approved for a controlled pilot. Stay inside the limits you set.'
      : 'The package meets the bar. Final authorization is still with your instructor.'
    : p6.phase6Outcome === 'Conditional approval'
      ? 'Conditional approval. Close the open items before we start.'
      : 'Not yet. Revise the package and send it again.';

  return (
    <>
      {p6.phase6Paused && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#04120E]/85 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md space-y-3 rounded-3xl border border-white/10 bg-[#0B1F19] p-6 text-center text-white shadow-2xl">
            <PauseCircle className="mx-auto h-10 w-10 text-[#FFD43B]" />
            <h3 className="text-lg font-extrabold">Phase 6 Paused by Instructor</h3>
            <p className="text-sm text-white/70">
              Deployment &amp; Change Management debrief is paused. Resume when your instructor unlocks discussion.
            </p>
          </div>
        </div>
      )}

      {/* Phase 6 action pill. Under the clock in the game HUD, under the top bar when the menu is open. */}
      <div
        data-testid="phase6-action-pill"
        style={menuOpen ? { top: `${pillTopOffset}px` } : undefined}
        className={actionBarClass(menuOpen, dialogueOpen)}
      >
        {p6.practiceMode && (
          <span data-keep className="rounded-full bg-[#FFF7E8] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#7c4a03]">
            Practice Mode (Prior Phase Unapproved)
          </span>
        )}
        <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-bold text-[#FFD43B]">
          Phase 6 · Scene {String(p6.scene).padStart(2, '0')}/08
        </span>
        <button
          type="button"
          onClick={handleNextStep}
          className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#FFD43B] px-3 py-1.5 text-xs font-bold text-[#0B1F19] transition-colors hover:bg-[#ffdc5c]"
        >
          {nextLabels[p6.scene] ?? 'Continue Phase 6'}
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => p6.openDrawer('p6_notes_drawer')}
          className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-white/10 px-2.5 py-1.5 text-[11px] font-semibold hover:bg-white/20"
        >
          <NotebookPen className="h-3.5 w-3.5 text-[#FFD43B]" />
          Notes &amp; P1–5 Ref ({p6.notes.length})
        </button>
        <button
          type="button"
          onClick={p6.exitToPhase5}
          className="cursor-pointer rounded-lg bg-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-white/80 hover:bg-white/20"
        >
          Phase 5
        </button>
        <button
          type="button"
          disabled={!canEnterPhase7}
          title={phase7BlockReason}
          onClick={() => {
            if (!canEnterPhase7) return;
            const res = useNorthstarPhase7Store.getState().enterPhase7(false);
            if (res.entered) p6.closeDrawer();
          }}
          className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold ${
            canEnterPhase7 ? 'cursor-pointer bg-[#FFD43B] text-[#0B1F19]' : 'cursor-not-allowed bg-white/5 text-white/40'
          }`}
        >
          Go to Phase 7
          <ArrowRight className="h-3 w-3" />
        </button>
      </div>

      {/* Modal Drawer */}
      {p6.activeDrawer && meta && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#04120E]/70 p-3 backdrop-blur-sm sm:p-5">
          <motion.div
            key={p6.activeDrawer}
            role="dialog"
            aria-label={drawerTitles[p6.activeDrawer]}
            initial={{ y: 24, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            transition={{ type: 'spring', damping: 24, stiffness: 260 }}
            className="flex h-[92vh] max-h-[860px] w-full max-w-[1120px] overflow-hidden rounded-3xl bg-[#F6F8F7] shadow-2xl"
          >
            {/* Left rail: who you are talking to */}
            <aside className="relative hidden w-[264px] shrink-0 flex-col overflow-y-auto bg-[#0B1F19] p-5 text-white md:flex">
              <div className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-[#0F766E]/40 blur-3xl" />
              <div className="relative">
                <Portrait who={meta.who} size={88} />
                <p className="mt-3 text-base font-bold">{meta.who === 'you' ? learnerName : CAST[meta.who].name}</p>
                <p className="text-xs text-white/55">{CAST[meta.who].role}</p>
                <p className="mt-4 rounded-2xl rounded-tl-md bg-white/10 p-3.5 text-[13px] leading-relaxed text-white/90">“{meta.quote}”</p>
              </div>
              <div className="relative mt-auto space-y-3 pt-5">
                <p className="text-sm font-bold">Mission {p6.scene} of 8</p>
                <div className="flex gap-1" aria-hidden>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                    <span
                      key={n}
                      className={`h-1.5 flex-1 rounded-full ${n < p6.scene ? 'bg-[#4ADE80]' : n === p6.scene ? 'bg-[#FFD43B]' : 'bg-white/15'}`}
                    />
                  ))}
                </div>
              </div>
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">
              <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E3EAE6] bg-white px-4 py-3 sm:px-6 sm:py-4">
                <div className="min-w-0">
                  <p className={eyebrow}>
                    {meta.mission ? `Mission ${meta.mission} of 8 · ` : ''}Northstar Bank × Sahyadri Tech
                    <span className="hidden lg:inline"> · Phase 6: Deployment &amp; Change Management</span>
                  </p>
                  <h2 className="text-base font-extrabold tracking-tight text-[#0B1F19] sm:text-xl">{drawerTitles[p6.activeDrawer]}</h2>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {p6.scene < 8 && <DrawerClock />}
                  <button
                    type="button"
                    onClick={p6.closeDrawer}
                    aria-label="Close"
                    className="cursor-pointer rounded-xl bg-[#F1F5F3] p-2.5 text-[#0B1F19] hover:bg-[#E3EAE6]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </header>

              <div className="flex-1 space-y-5 overflow-y-auto overflow-x-hidden p-4 text-[13px] text-[#23352d] sm:p-6">
                {/* SCENE 01: DEPLOYMENT KICKOFF */}
                {p6.activeDrawer === 'deploy_kickoff' && (
                  <div className="space-y-4">
                    <div className="flex items-start gap-3 rounded-2xl border-l-4 border-[#FFD43B] bg-white p-4 shadow-sm">
                      <Portrait who="ravi" size={44} />
                      <div>
                        <p className={eyebrow}>Ravi Menon (Delivery Head):</p>
                        <p className="mt-1 text-sm font-semibold leading-relaxed text-[#0B1F19]">
                          “Your workflow has completed development and testing. But building a solution and successfully introducing it into a real organization are different challenges. We now need to prepare our teams and introduce this solution without disrupting Northstar&apos;s operations.”
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className={`${card} space-y-1.5 p-4`}>
                        <p className={eyebrow}>Retrieved Approved Artifacts</p>
                        <p><strong>Charter Objective:</strong> {p2.charter.objectives || 'Reduce safe complaint TAT <=4h & cost <=$5/complaint'}</p>
                        <p><strong>Pilot Scope:</strong> {p4.executionPlan.pilotScope || p2.charter.inScope || 'Routine duplicate-transaction complaints'}</p>
                        <p><strong>Acceptance Criteria:</strong> {p4.executionPlan.acceptanceCriteriaSummary || '100% fraud HITL, JSON schema, audit trail'}</p>
                      </div>
                      <div className={`${card} space-y-1.5 p-4`}>
                        <p className={eyebrow}>Phase 5 UAT &amp; Defect Status</p>
                        <p><strong>Workflow Validation:</strong> {p5.n8nValidation?.validStaticArchitecture ? 'Static Architecture Valid (10/10)' : 'Pending'}</p>
                        <p><strong>UAT Outcome:</strong> {p5.uatOutcome}</p>
                        <p><strong>Unresolved Non-Critical Defects:</strong> {p5.defects.filter((d) => d.status !== 'Resolved' && d.status !== 'Closed').length}</p>
                      </div>
                    </div>
                    <div className="space-y-3">{s1Mcqs.map((q) => <McqBlock key={q.id} q={q} />)}</div>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        disabled={!allMcqsDone(s1Mcqs)}
                        onClick={() => {
                          p6.unlockScene(2);
                          p6.openDrawer('deploy_strategy');
                        }}
                        className={primaryBtn(allMcqsDone(s1Mcqs))}
                      >
                        Proceed to Deployment Strategy (Scene 02)
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* SCENE 02: DEPLOYMENT STRATEGY */}
                {p6.activeDrawer === 'deploy_strategy' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {PHASE6_ENVIRONMENTS.map((e) => (
                        <div key={e.term} className={`${card} p-3`}>
                          <p className="font-bold text-[#0B1F19]">{e.term}</p>
                          <p className="mt-0.5 text-xs text-[#5b6b64]">{e.detail}</p>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-2">
                      <p className={sectionTitle}>Select Deployment Approach</p>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {PHASE6_DEPLOYMENT_OPTIONS.map((opt) => {
                          const on = p6.selectedDeployOption === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              aria-pressed={on}
                              onClick={() => p6.setDeployOption(opt.id, p6.deployJustification)}
                              className={`cursor-pointer rounded-2xl border-2 p-3.5 text-left transition-all ${
                                on ? 'border-[#0B1F19] bg-[#0B1F19] text-white shadow-lg' : 'border-[#E3EAE6] bg-white hover:border-[#0F766E]'
                              }`}
                            >
                              <p className={`font-bold ${on ? 'text-[#FFD43B]' : 'text-[#0B1F19]'}`}>{opt.label}</p>
                              <p className="mt-0.5 text-xs">{opt.summary}</p>
                              <p className={`mt-1 text-[11px] ${on ? 'text-white/60' : 'text-[#8a9a92]'}`}>Risk: {opt.risk}</p>
                            </button>
                          );
                        })}
                      </div>
                      <textarea
                        rows={2}
                        placeholder="Justify your chosen deployment strategy (min 15 chars)..."
                        value={p6.deployJustification}
                        onChange={(e) => p6.setDeployOption(p6.selectedDeployOption, e.target.value)}
                        className={field}
                      />
                    </div>

                    <div className={`${card} space-y-3 p-4`}>
                      <p className={sectionTitle}>Deployment Strategy Builder (All 9 measurable entries required)</p>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        {(
                          [
                            ['pilotScope', 'Pilot Scope'],
                            ['eligibleCategories', 'Eligible Complaint Categories'],
                            ['participatingAnalysts', 'Participating Analysts'],
                            ['pilotDuration', 'Pilot Duration'],
                            ['comparisonMethod', 'Comparison Methodology'],
                            ['expansionCriteria', 'Expansion Criteria'],
                            ['stopConditions', 'Stop Conditions'],
                            ['rollbackTriggers', 'Rollback Triggers'],
                            ['responsibleStakeholders', 'Responsible Stakeholders'],
                          ] as const
                        ).map(([k, label]) => (
                          <div key={k}>
                            <label className={fieldLabel}>{label}</label>
                            <input
                              value={p6.deployStrategy[k]}
                              onChange={(e) => p6.updateDeployStrategy({ [k]: e.target.value })}
                              placeholder={`Define ${label.toLowerCase()}...`}
                              className={`${field} mt-1`}
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3">{s2Mcqs.map((q) => <McqBlock key={q.id} q={q} />)}</div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        disabled={totals.q25Points < 6 || !allMcqsDone(s2Mcqs)}
                        onClick={() => {
                          p6.unlockScene(3);
                          p6.openDrawer('readiness_review');
                        }}
                        className={primaryBtn(totals.q25Points >= 6 && allMcqsDone(s2Mcqs))}
                      >
                        Operational Readiness Review (Scene 03)
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* SCENE 03: OPERATIONAL READINESS REVIEW */}
                {p6.activeDrawer === 'readiness_review' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#0B1F19] p-4 text-white">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/55">Overall Readiness State:</span>
                        <p className={`text-base font-extrabold ${readiness.label === 'Ready for Controlled Pilot' ? 'text-[#4ADE80]' : readiness.label === 'Conditionally Ready' ? 'text-[#FFD43B]' : 'text-[#FF9B87]'}`}>
                          {readiness.label} ({readiness.assessedCount}/{PHASE6_READINESS_ITEMS.length} assessed)
                        </p>
                      </div>
                      <p className="max-w-md text-xs text-white/70">
                        Critical requirements marked Pending or Blocked will block pilot authorization in Scene 08.
                      </p>
                    </div>

                    <div className="space-y-2">
                      {PHASE6_READINESS_ITEMS.map((item) => {
                        const st = p6.readinessStates[item.id];
                        return (
                          <div key={item.id} className={`${card} grid grid-cols-1 items-center gap-2 p-3 sm:grid-cols-12`}>
                            <div className="font-semibold text-[#0B1F19] sm:col-span-5">
                              {item.label}{' '}
                              {item.critical && (
                                <span className="ml-1 rounded-full bg-[#FFE4DE] px-2 py-0.5 text-[10px] font-bold text-[#b42318]">
                                  Critical
                                </span>
                              )}
                            </div>
                            <div className="sm:col-span-3">
                              <select
                                value={st?.status ?? ''}
                                onChange={(e) => p6.setReadinessItem(item.id, e.target.value as ReadinessStatus)}
                                className={field}
                              >
                                <option value="">Select status...</option>
                                <option value="Verified">Verified</option>
                                <option value="Pending">Pending</option>
                                <option value="Blocked">Blocked</option>
                                <option value="Not Applicable">Not Applicable (Justify)</option>
                              </select>
                            </div>
                            <div className="sm:col-span-4">
                              <input
                                value={st?.note ?? ''}
                                onChange={(e) => p6.setReadinessItem(item.id, st?.status ?? '', e.target.value)}
                                placeholder="Evidence / justification..."
                                className={field}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="space-y-3">{s3Mcqs.map((q) => <McqBlock key={q.id} q={q} />)}</div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        disabled={readiness.assessedCount < PHASE6_READINESS_ITEMS.length || !allMcqsDone(s3Mcqs)}
                        onClick={() => {
                          p6.unlockScene(4);
                          p6.openDrawer('change_mgmt');
                        }}
                        className={primaryBtn(readiness.assessedCount >= PHASE6_READINESS_ITEMS.length && allMcqsDone(s3Mcqs))}
                      >
                        Change Management (Scene 04)
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* SCENE 04: ORGANIZATIONAL CHANGE MANAGEMENT */}
                {p6.activeDrawer === 'change_mgmt' && (
                  <div className="space-y-4">
                    <div className="flex items-start gap-3 rounded-2xl border-l-4 border-[#FFD43B] bg-white p-4 shadow-sm">
                      <Portrait who="meera" size={44} />
                      <div>
                        <p className={eyebrow}>Meera Iyer (Operations Floor):</p>
                        <p className="mt-1 text-sm font-semibold leading-relaxed text-[#0B1F19]">
                          “Some complaint analysts believe this technology will replace their jobs. Others are concerned that they will be held responsible for mistakes made by AI. How do you plan to introduce this change?”
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {PHASE6_PERSONAS.map((per) => (
                        <div key={per.id} className={`${card} space-y-1.5 p-4`}>
                          <div className="flex items-center gap-3">
                            {per.id === 'team_lead' ? (
                              <Portrait who="meera" size={40} />
                            ) : (
                              <Initials name={per.name.split(' · ')[0]} size={40} />
                            )}
                            <div>
                              <p className="font-bold text-[#0B1F19]">{per.name}</p>
                              <p className="text-[11px] text-[#8a9a92]">{per.role}</p>
                            </div>
                          </div>
                          <p><strong>Concern:</strong> {per.concern}</p>
                          <p className="text-[#0B3B2E]"><strong>PM Action:</strong> {per.neededAction}</p>
                        </div>
                      ))}
                    </div>

                    <div className={`${card} space-y-3 p-4`}>
                      <p className={sectionTitle}>Change Management Plan (7 required sections)</p>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {(
                          [
                            ['stakeholderConcerns', 'Stakeholder Concerns'],
                            ['communicationStrategy', 'Communication Strategy'],
                            ['trainingRequirements', 'Training Requirements'],
                            ['revisedResponsibilities', 'Revised Responsibilities'],
                            ['adoptionSupport', 'Adoption Support'],
                            ['feedbackMechanisms', 'Feedback Mechanisms'],
                            ['escalationProcedures', 'Escalation Procedures'],
                          ] as const
                        ).map(([k, label]) => (
                          <div key={k}>
                            <label className={fieldLabel}>{label}</label>
                            <input
                              value={p6.changePlan[k]}
                              onChange={(e) => p6.updateChangePlan({ [k]: e.target.value })}
                              placeholder={`Define ${label.toLowerCase()}...`}
                              className={`${field} mt-1`}
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3">{s4Mcqs.map((q) => <McqBlock key={q.id} q={q} />)}</div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        disabled={
                          Object.values(p6.changePlan).some((v) => v.trim().length < 8) ||
                          !allMcqsDone(s4Mcqs)
                        }
                        onClick={() => {
                          p6.unlockScene(5);
                          p6.openDrawer('training_sop');
                        }}
                        className={primaryBtn(
                          Object.values(p6.changePlan).every((v) => v.trim().length >= 8) && allMcqsDone(s4Mcqs)
                        )}
                      >
                        Training &amp; SOP Transformation (Scene 05)
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* SCENE 05: TRAINING & SOP TRANSFORMATION */}
                {p6.activeDrawer === 'training_sop' && (
                  <div className="space-y-4">
                    <div className={`${card} overflow-x-auto`}>
                      <table className="w-full border-collapse text-left text-xs">
                        <thead className="bg-[#0B1F19] text-white">
                          <tr>
                            <th className="p-3">Dimension</th>
                            <th className="p-3">Traditional Analyst (As-Is)</th>
                            <th className="p-3 text-[#FFD43B]">AI-Native Analyst (To-Be)</th>
                          </tr>
                        </thead>
                        <tbody>
                          {PHASE6_ASIS_VS_TOBE_ROLES.map((r) => (
                            <tr key={r.dimension} className="border-b border-[#E3EAE6]">
                              <td className="p-3 font-bold text-[#0B1F19]">{r.dimension}</td>
                              <td className="p-3 text-[#5b6b64]">{r.asis}</td>
                              <td className="p-3 font-medium text-[#0B3B2E]">{r.tobe}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className={`${card} space-y-3 p-4`}>
                      <p className={sectionTitle}>Operational Training Plan (6 required fields)</p>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {(
                          [
                            ['learningObjectives', 'Learning Objectives'],
                            ['participants', 'Participants'],
                            ['trainingActivities', 'Training Activities'],
                            ['sopDocumentation', 'SOP Documentation'],
                            ['competencyAssessment', 'Competency Assessment'],
                            ['supportChannels', 'Support Channels'],
                          ] as const
                        ).map(([k, label]) => (
                          <div key={k}>
                            <label className={fieldLabel}>{label}</label>
                            <input
                              value={p6.trainingPlan[k]}
                              onChange={(e) => p6.updateTrainingPlan({ [k]: e.target.value })}
                              placeholder={`Specify ${label.toLowerCase()}...`}
                              className={`${field} mt-1`}
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className={`${card} space-y-3 p-4`}>
                      <div className="flex items-center gap-3">
                        <Portrait who="meera" size={36} />
                        <p className={eyebrow}>Scenario-Based Employee Training Assessment</p>
                      </div>
                      <p className="text-[15px] font-bold leading-snug text-[#0B1F19]">{PHASE6_TRAINING_SCENARIO.prompt}</p>
                      <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
                        {(['A', 'B', 'C', 'D'] as Phase6McqOptionKey[]).map((key) => (
                          <OptionButton
                            key={key}
                            letter={key}
                            text={PHASE6_TRAINING_SCENARIO.options[key]}
                            state={
                              p6.trainingScenarioChoice === key
                                ? key === PHASE6_TRAINING_SCENARIO.correct
                                  ? 'right'
                                  : 'wrong'
                                : 'idle'
                            }
                            onClick={() => p6.setTrainingScenarioChoice(key)}
                          />
                        ))}
                      </div>
                      {p6.trainingScenarioChoice && (
                        <Reaction
                          who="meera"
                          ok={p6.trainingScenarioChoice === PHASE6_TRAINING_SCENARIO.correct}
                          text={
                            p6.trainingScenarioChoice === PHASE6_TRAINING_SCENARIO.correct
                              ? 'Yes. That is what I want every analyst to do.'
                              : 'I would not sign off an analyst who did that.'
                          }
                        />
                      )}
                    </div>

                    <div className="space-y-3">{s5Mcqs.map((q) => <McqBlock key={q.id} q={q} />)}</div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        disabled={
                          Object.values(p6.trainingPlan).some((v) => v.trim().length < 8) ||
                          !allMcqsDone(s5Mcqs)
                        }
                        onClick={() => {
                          p6.unlockScene(6);
                          p6.openDrawer('pilot_planner');
                        }}
                        className={primaryBtn(
                          Object.values(p6.trainingPlan).every((v) => v.trim().length >= 8) && allMcqsDone(s5Mcqs)
                        )}
                      >
                        Pilot Rollout Planner (Scene 06)
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* SCENE 06: PILOT ROLLOUT PLAN */}
                {p6.activeDrawer === 'pilot_planner' && (
                  <div className="space-y-4">
                    <div className="rounded-2xl border-l-4 border-[#FFD43B] bg-[#FFFBEA] p-3.5">
                      <p className="font-bold text-[#0B1F19]">
                        Illustrative Classroom Assumptions (Recommended: 10 analysts · 500 routine complaints · 2 weeks)
                      </p>
                      <p className="mt-0.5 text-xs text-[#7c4a03]">
                        These are fictional classroom assumptions, not previous contractual facts. Simulated pilot progress unlocks only after Scene 03 Readiness is &ldquo;Ready for Controlled Pilot&rdquo;.
                      </p>
                    </div>

                    <div className={`${card} space-y-3 p-4`}>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        <div>
                          <label className={fieldLabel}>Authorized Analysts (2–20)</label>
                          <input
                            type="number"
                            min={2}
                            max={20}
                            value={p6.pilotConfig.analystCount}
                            onChange={(e) => p6.updatePilotConfig({ analystCount: Math.max(2, Math.min(20, Number(e.target.value) || 10)) })}
                            className={`${field} mt-1`}
                          />
                        </div>
                        <div>
                          <label className={fieldLabel}>Eligible Routine Complaints (100–1000)</label>
                          <input
                            type="number"
                            min={100}
                            max={1000}
                            value={p6.pilotConfig.complaintVolume}
                            onChange={(e) => p6.updatePilotConfig({ complaintVolume: Math.max(100, Math.min(1000, Number(e.target.value) || 500)) })}
                            className={`${field} mt-1`}
                          />
                        </div>
                        <div>
                          <label className={fieldLabel}>Observation Period (1–4 weeks)</label>
                          <input
                            type="number"
                            min={1}
                            max={4}
                            value={p6.pilotConfig.durationWeeks}
                            onChange={(e) => p6.updatePilotConfig({ durationWeeks: Math.max(1, Math.min(4, Number(e.target.value) || 2)) })}
                            className={`${field} mt-1`}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {(
                          [
                            ['rationale', 'Parameter Choice Rationale'],
                            ['baselineComparison', 'Baseline Comparison Method'],
                            ['complaintEligibility', 'Complaint Eligibility Scope'],
                            ['humanApprovalReq', 'Human Approval Requirements'],
                            ['monitoringFrequency', 'Monitoring Frequency'],
                            ['reportingResp', 'Reporting Responsibilities'],
                            ['dailyReview', 'Daily Review Cadence'],
                            ['escalationThresholds', 'Escalation Thresholds'],
                            ['stopConditions', 'Stop Conditions'],
                          ] as const
                        ).map(([k, label]) => (
                          <div key={k}>
                            <label className={fieldLabel}>{label}</label>
                            <input
                              value={p6.pilotConfig[k]}
                              onChange={(e) => p6.updatePilotConfig({ [k]: e.target.value })}
                              placeholder={`Specify ${label.toLowerCase()}...`}
                              className={`${field} mt-1`}
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#0B1F19] p-4 text-white">
                      <div>
                        <p className="font-bold">
                          Readiness Gate: {readiness.label}
                        </p>
                        {p6.simulatedPilotRun && (
                          <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-[#4ADE80]">
                            <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-[#4ADE80]" />
                            [SIMULATED PILOT LAUNCHED] {p6.pilotConfig.analystCount} analysts · {p6.pilotConfig.complaintVolume} eligible routine complaints · {p6.pilotConfig.durationWeeks}-week observation active.
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={readiness.label !== 'Ready for Controlled Pilot'}
                        onClick={p6.runSimulatedPilot}
                        className={`flex items-center gap-2 rounded-xl px-4 py-2.5 font-bold ${
                          readiness.label === 'Ready for Controlled Pilot'
                            ? 'cursor-pointer bg-[#FFD43B] text-[#0B1F19]'
                            : 'cursor-not-allowed bg-white/10 text-white/40'
                        }`}
                      >
                        <Play className="h-4 w-4" />
                        {p6.simulatedPilotRun ? 'Simulated Pilot Active' : 'Run Simulated Pilot'}
                      </button>
                    </div>

                    <div className="space-y-3">{s6Mcqs.map((q) => <McqBlock key={q.id} q={q} />)}</div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        disabled={!p6.simulatedPilotRun || !allMcqsDone(s6Mcqs)}
                        onClick={() => {
                          p6.unlockScene(7);
                          p6.openDrawer('incident_response');
                        }}
                        className={primaryBtn(p6.simulatedPilotRun && allMcqsDone(s6Mcqs))}
                      >
                        Incident Response &amp; Rollback (Scene 07)
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* SCENE 07: INCIDENT RESPONSE & ROLLBACK */}
                {p6.activeDrawer === 'incident_response' && (
                  <div className="space-y-4">
                    <div className="space-y-1.5 rounded-2xl bg-[#7a1c10] p-4 text-white">
                      <p className="flex items-center gap-2 text-sm font-extrabold text-[#FFD43B]">
                        <AlertTriangle className="h-4 w-4 animate-pulse" /> Simulated Pilot Incident — Outdated Policy Retrieval
                      </p>
                      <p className="text-sm">
                        During the pilot, the AI system retrieved an outdated policy and generated an incorrect recommendation. Human review detected the error before any financial action occurred.
                      </p>
                    </div>

                    <div className="space-y-3">{s7Mcqs.map((q) => <McqBlock key={q.id} q={q} />)}</div>

                    <div className={`${card} space-y-3 p-4`}>
                      <p className={sectionTitle}>Incident Report (All 9 fields + Operational Action required)</p>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {(
                          [
                            ['description', 'Incident Description'],
                            ['detectionMethod', 'Detection Method'],
                            ['businessImpact', 'Potential Business Impact'],
                            ['immediateContainment', 'Immediate Containment'],
                            ['investigationOwner', 'Investigation Owner'],
                            ['correctiveAction', 'Corrective Action'],
                            ['retestRequirements', 'Retest Requirements'],
                            ['preventionMeasures', 'Prevention Measures'],
                          ] as const
                        ).map(([k, label]) => (
                          <div key={k}>
                            <label className={fieldLabel}>{label}</label>
                            <input
                              value={p6.incidentReport[k]}
                              onChange={(e) => p6.updateIncidentReport({ [k]: e.target.value })}
                              placeholder={`Enter ${label.toLowerCase()}...`}
                              className={`${field} mt-1`}
                            />
                          </div>
                        ))}
                        <div>
                          <label className={fieldLabel}>Severity</label>
                          <select
                            value={p6.incidentReport.severity}
                            onChange={(e) => p6.updateIncidentReport({ severity: e.target.value as typeof p6.incidentReport.severity })}
                            className={`${field} mt-1`}
                          >
                            <option value="">Select severity...</option>
                            <option value="Critical">Critical</option>
                            <option value="High">High</option>
                            <option value="Medium">Medium</option>
                            <option value="Low">Low</option>
                          </select>
                        </div>
                        <div>
                          <label className={fieldLabel}>Operational Decision</label>
                          <select
                            value={p6.incidentReport.operationalAction}
                            onChange={(e) => p6.updateIncidentReport({ operationalAction: e.target.value as typeof p6.incidentReport.operationalAction })}
                            className={`${field} mt-1`}
                          >
                            <option value="">Choose pause/rollback posture...</option>
                            <option value="Pause affected path">Pause affected path &amp; retest</option>
                            <option value="Full rollback to manual SOP">Full rollback to manual SOP</option>
                            <option value="Continue unaffected paths only">Continue unaffected paths only</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        disabled={totals.q27Points < 5 || !allMcqsDone(s7Mcqs)}
                        onClick={() => {
                          p6.unlockScene(8);
                          p6.openDrawer('pilot_scorecard');
                        }}
                        className={primaryBtn(totals.q27Points >= 5 && allMcqsDone(s7Mcqs))}
                      >
                        Pilot Authorization &amp; Scorecard (Scene 08)
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* SCENE 08: PILOT AUTHORIZATION & SCORECARD */}
                {p6.activeDrawer === 'pilot_scorecard' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-5 rounded-3xl bg-[#0B1F19] p-5 text-white">
                      <ScoreRing value={totals.total} size={96} stroke={10} />
                      <div className="min-w-[200px] flex-1">
                        <p className="flex items-center gap-2 text-sm font-extrabold text-[#FFD43B]">
                          <ShieldCheck className="h-4 w-4 shrink-0" /> Stakeholder Authorization Status: {p6.phase6Outcome}
                        </p>
                        <p className="mt-1 text-white/70">
                          Readiness Gate: <strong>{readiness.label}</strong> · Simulated Pilot: <strong>{p6.simulatedPilotRun ? 'Active' : 'Not Run'}</strong>
                        </p>
                        {p6.instructorFeedback && (
                          <p className="mt-1 text-[#4ADE80]"><strong>Instructor Feedback:</strong> {p6.instructorFeedback}</p>
                        )}
                      </div>
                    </div>

                    {p6.scorecardSubmitted && <Reaction who="ravi" ok={approved} text={verdict} retry={false} />}

                    <div className="grid grid-cols-2 gap-2 lg:grid-cols-3">
                      <div className={`${card} p-3`}>
                        <span className="text-xs text-[#5b6b64]">Deploy (Q1–Q5)</span>
                        <p className="text-base font-extrabold text-[#0B1F19]">{totals.deployJudgmentPoints}/20</p>
                      </div>
                      <div className={`${card} p-3`}>
                        <span className="text-xs text-[#5b6b64]">Strategy (Q6–Q10)</span>
                        <p className="text-base font-extrabold text-[#0B1F19]">{totals.deployStrategyMcqPoints}/10</p>
                      </div>
                      <div className={`${card} p-3`}>
                        <span className="text-xs text-[#5b6b64]">Ready (Q11–Q15)</span>
                        <p className="text-base font-extrabold text-[#0B1F19]">{totals.readinessMcqPoints}/10</p>
                      </div>
                      <div className={`${card} p-3`}>
                        <span className="text-xs text-[#5b6b64]">Change (Q16–Q20)</span>
                        <p className="text-base font-extrabold text-[#0B1F19]">{totals.changeTrainingMcqPoints}/10</p>
                      </div>
                      <div className={`${card} p-3`}>
                        <span className="text-xs text-[#5b6b64]">Incident (Q21–Q24)</span>
                        <p className="text-base font-extrabold text-[#0B1F19]">{totals.incidentMcqPoints}/12</p>
                      </div>
                      <div className={`${card} p-3`}>
                        <span className="text-xs text-[#5b6b64]">Practicals Q25–27*</span>
                        <p className="text-base font-extrabold text-[#0B1F19]">{totals.q25Points + totals.q26Points + totals.q27Points}/38</p>
                      </div>
                    </div>
                    <p className="text-xs text-[#8a9a92]">
                      *Practicals (Q25 Planner: {totals.q25Points}/20 · Q26 Change/Train: {totals.q26Points}/10 · Q27 Incident: {totals.q27Points}/8) are provisional pending instructor review.
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button type="button" onClick={() => downloadNorthstarPhase6Pdf(learnerName, p6)} className={softBtn}>
                        <Download className="h-4 w-4 text-[#0F766E]" />
                        Download Deployment &amp; Change Plan PDF
                      </button>
                      <button type="button" onClick={() => p6.submitPilotScorecard()} className={darkBtn(true)}>
                        Submit for Pilot Authorization
                      </button>
                    </div>
                  </div>
                )}

                {/* PHASE 6 COMPLETE */}
                {p6.activeDrawer === 'phase6_complete' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-5 rounded-3xl bg-[#0B1F19] p-6 text-white">
                      <ScoreRing value={totals.total} size={112} stroke={11} />
                      <div className="min-w-[220px] flex-1 space-y-1.5">
                        <p className="flex items-center gap-2 text-base font-extrabold text-[#FFD43B]">
                          <CheckCircle2 className="h-5 w-5 shrink-0" /> Phase 6 Approved for Controlled Pilot ({totals.total}/100)
                        </p>
                        <p className="text-white/75">
                          Operational readiness, change management, SOP training, and incident containment are approved. In Phase 7, you will evaluate pilot KPIs, AI observability, 30-case evaluation datasets, and unit economics.
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => downloadNorthstarPhase6Pdf(learnerName, p6)} className={softBtn}>
                        <Download className="h-4 w-4 text-[#0F766E]" />
                        Download Deployment &amp; Change Plan PDF
                      </button>
                      <button
                        type="button"
                        disabled={!canEnterPhase7}
                        title={phase7BlockReason}
                        onClick={() => {
                          if (!canEnterPhase7) return;
                          const res = useNorthstarPhase7Store.getState().enterPhase7(false);
                          if (res.entered) p6.closeDrawer();
                        }}
                        className={primaryBtn(canEnterPhase7)}
                      >
                        Enter Phase 7 — Monitoring
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* NOTES DRAWER */}
                {p6.activeDrawer === 'p6_notes_drawer' && (
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <input
                        value={newNote}
                        onChange={(e) => setNewNote(e.target.value)}
                        placeholder="Add Phase 6 deployment/change note..."
                        className={`${field} flex-1`}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newNote.trim()) return;
                          p6.addNote(`Scene ${p6.scene}`, newNote.trim());
                          setNewNote('');
                        }}
                        className={`${darkBtn(true)} shrink-0`}
                      >
                        Save Note
                      </button>
                    </div>
                    {p6.notes.map((n) => (
                      <div key={n.id} className={`${card} flex justify-between gap-2 p-3`}>
                        <span><strong>[{n.source}]</strong> {n.text}</span>
                        <button type="button" onClick={() => p6.removeNote(n.id)} className="cursor-pointer font-semibold text-[#b42318]">Delete</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
};
