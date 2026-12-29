import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  Calculator,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Cpu,
  Download,
  Eye,
  GitBranch,
  NotebookPen,
  PauseCircle,
  RotateCcw,
  Save,
  Send,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import {
  PHASE3_ARCH_COMPONENTS,
  PHASE3_CERTIFICATIONS,
  PHASE3_CONCEPT_CARDS,
  PHASE3_CONSTRAINTS,
  PHASE3_DECISIONS,
  PHASE3_ILLUSTRATIVE_MODELS,
  PHASE3_MCQS,
  PHASE3_MODEL_TASKS,
  PHASE3_OPPORTUNITY_ACTIVITIES,
  PHASE3_REPORT_BLOCKS,
  PHASE3_TECHNOLOGY_OPTIONS,
  Phase3Decision,
  Phase3Mcq,
  Phase3McqOptionKey,
} from '../data/northstarPhase3Data';
import { PHASE3_SCRIPT } from '../data/game/phase3';
import { formatClock, useGameStore } from '../store/useGameStore';
import { Confetti } from './phase1/GameLayer';
import { CAST, CastId, Portrait, Reaction, ScoreRing, card, eyebrow, primaryBtn } from './phase1/ui';
import { actionBarClass } from './game/actionBar';
import { PHASE1_PROCESS_MAP_ROWS } from '../data/northstarPhase1Data';
import { isCohortPhaseUnlocked, subscribeCohortState } from '../store/cohortSync';
import { useNorthstarPhase1Store } from '../store/useNorthstarPhase1Store';
import { getPhase1ContinuitySummary, useNorthstarPhase2Store } from '../store/useNorthstarPhase2Store';
import {
  computePhase3Costs,
  computePhase3Totals,
  useNorthstarPhase3Store,
} from '../store/useNorthstarPhase3Store';
import { useNorthstarPhase4Store } from '../store/useNorthstarPhase4Store';
import { useNorthstarPhase5Store } from '../store/useNorthstarPhase5Store';
import { useSimulationStore } from '../store/useSimulationStore';
import { downloadNorthstarPhase3Pdf } from '../utils/northstarPhase3Pdf';

/** Who answers back. Ankit covers the lab, the matrix and the architecture items. */
const SPEAKERS: Record<string, CastId> = {
  'Ravi Menon': 'ravi',
  'Vikram Shah': 'vikram',
  'Prioritization Review': 'ravi',
};

/** The decisions carry no speaker in the bank, so each goes to whoever owns the topic. */
const DECIDERS: Record<string, CastId> = {
  p3_q21: 'sneha',
  p3_q22: 'ankit',
  p3_q23: 'sneha',
  p3_q24: 'vikram',
  p3_q25: 'sneha',
  p3_q26: 'ravi',
  p3_q27: 'ravi',
};

const OptionButton: React.FC<{
  letter: Phase3McqOptionKey;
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

const Phase3McqCard: React.FC<{ q: Phase3Mcq }> = ({ q }) => {
  const ans = useNorthstarPhase3Store((s) => s.mcqAnswers[q.id]);
  const submitMcq = useNorthstarPhase3Store((s) => s.submitMcq);
  const picked = ans?.latestAttempt ?? null;
  const ok = ans?.isCorrectLatest ?? false;

  return (
    <div className={`${card} space-y-3 p-4`}>
      <span className={eyebrow}>{q.title}</span>
      <p className="text-[15px] font-bold leading-snug text-[#0B1F19]">
        {q.speaker}: “{q.prompt}”
      </p>
      <div className="space-y-2">
        {(['A', 'B', 'C', 'D'] as Phase3McqOptionKey[]).map((key) => (
          <OptionButton
            key={key}
            letter={key}
            text={q.options[key]}
            state={picked === key ? (ok ? 'right' : 'wrong') : 'idle'}
            onClick={() => submitMcq(q.id, key)}
          />
        ))}
      </div>
      {ans && picked && (
        <Reaction who={SPEAKERS[q.speaker] ?? 'ankit'} ok={ok} text={ok ? q.correctFeedback : q.optionExplanations[picked]} />
      )}
    </div>
  );
};

const Phase3DecisionCard: React.FC<{ dec: Phase3Decision }> = ({ dec }) => {
  const ans = useNorthstarPhase3Store((s) => s.decisionAnswers[dec.id]);
  const submitDecision = useNorthstarPhase3Store((s) => s.submitDecision);
  const picked = ans?.latestAttempt ?? null;
  const ok = ans?.isCorrectLatest ?? false;
  const who = DECIDERS[dec.id] ?? 'ravi';

  return (
    <div className={`${card} space-y-3 p-4`}>
      <div className="flex items-center gap-2.5">
        <Portrait who={who} size={32} />
        <span className={eyebrow}>
          {CAST[who].name.split(' ')[0]} asks · {dec.title}
        </span>
      </div>
      <p className="text-[15px] font-bold leading-snug text-[#0B1F19]">{dec.prompt}</p>
      <div className="space-y-2">
        {(['A', 'B', 'C', 'D'] as Phase3McqOptionKey[]).map((key) => (
          <OptionButton
            key={key}
            letter={key}
            text={dec.options[key]}
            state={picked === key ? (ok ? 'right' : 'wrong') : 'idle'}
            onClick={() => submitDecision(dec.id, key)}
          />
        ))}
      </div>
      {ans && picked && <Reaction who={who} ok={ok} text={ok ? dec.feedback : dec.optionExplanations[picked]} />}
    </div>
  );
};

/** The drawer covers the HUD, so the clock travels with it. */
const DrawerClock: React.FC = () => {
  const remaining = useGameStore((s) => s.runs[3]?.remaining);
  if (remaining === undefined) return null;
  const late = remaining === 0;
  return (
    <span
      role="timer"
      aria-label={
        late
          ? `${PHASE3_SCRIPT.deadline} has started`
          : `${formatClock(remaining)} until the ${PHASE3_SCRIPT.deadline}`
      }
      className={`rounded-xl px-3 py-2 font-mono text-sm font-extrabold tabular-nums ${
        remaining <= 180 ? 'animate-pulse bg-[#7a1c10] text-white' : 'bg-[#0B1F19] text-[#FFD43B]'
      }`}
    >
      {late ? 'LIVE' : formatClock(remaining)}
    </span>
  );
};

/** Who you are talking to in each drawer. */
const DRAWER_META: Record<string, { who: CastId; quote: string }> = {
  ravi_charter_handoff: {
    who: 'ravi',
    quote:
      'Your project charter is approved. Now work with Ankit Rao to evaluate where AI, deterministic APIs, and human judgment fit—without assuming production access or skipping mandatory controls.',
  },
  ankit_concepts: {
    who: 'ankit',
    quote:
      'Before choosing a solution, verify the fundamentals: LLMs handle language, deterministic APIs supply authoritative records, and synthetic demos never prove production permissions.',
  },
  opportunity_matrix: { who: 'ankit', quote: 'Four stages. Do not give them all the same answer.' },
  model_economics: { who: 'ankit', quote: 'Three tiers, four tasks. Choose with evidence, not with brand names.' },
  architecture_choice: { who: 'ankit', quote: 'Show me what happens on a bad day, not just a good one.' },
  feasibility_prioritization: { who: 'ravi', quote: 'Right. Which of these would you put your name to?' },
  feasibility_report: { who: 'you', quote: 'Write only what you can defend.' },
  ravi_ankit_presentation: { who: 'ravi', quote: 'Ankit and I have read it. Here is where we land.' },
  phase3_complete: { who: 'you', quote: 'You know what to build, what not to, and what is still unproven.' },
  p3_notes_drawer: { who: 'you', quote: 'Good PMs keep receipts.' },
};

export const NorthstarPhase3Overlay: React.FC = () => {
  const activeProject = useSimulationStore((s) => s.activeProject);
  const learnerName =
    useSimulationStore((s) => s.playerCustomization.displayName) || 'PM Learner';
  const interactWithCharacter = useSimulationStore((s) => s.interactWithCharacter);
  const walkToPoint = useSimulationStore((s) => s.walkToPoint);

  const p1 = useNorthstarPhase1Store();
  const p2 = useNorthstarPhase2Store();
  const p3 = useNorthstarPhase3Store();
  const p4Active = useNorthstarPhase4Store((s) => s.phase4Active);
  const p4Locked = useNorthstarPhase4Store((s) => s.phase4Locked);
  const p5Active = useNorthstarPhase5Store((s) => s.phase5Active);
  const menuOpen = useGameStore((s) => s.menuOpen);
  const dialogueOpen = useSimulationStore((s) => Boolean(s.activeDialogueNodeId));
  const totals = computePhase3Totals(p3);
  const costs = computePhase3Costs(p3.costCalc);

  const [savedToast, setSavedToast] = useState<string | null>(null);
  const [newNote, setNewNote] = useState('');
  const [refTab, setRefTab] = useState<'p3_notes' | 'p1_p2_ref'>('p3_notes');
  const [showRefRecommendations, setShowRefRecommendations] = useState(false);
  const [previewReport, setPreviewReport] = useState(false);
  const [, setCohortTick] = useState(0);
  const [pillTopOffset, setPillTopOffset] = useState<number>(96);

  useEffect(() => subscribeCohortState(() => setCohortTick((v) => v + 1)), []);

  useEffect(() => {
    if (activeProject !== 'northstar' || !p3.phase3Active || p4Active || p5Active) return;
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
  }, [activeProject, p3.phase3Active, p3.scene, p4Active, p5Active, menuOpen, dialogueOpen]);

  if (activeProject !== 'northstar' || !p3.phase3Active || p4Active || p5Active) return null;

  const p1Continuity = p1.processMapSubmitted || p1.notes.length > 0 ? p1 : getPhase1ContinuitySummary();
  const phase4CohortUnlocked = isCohortPhaseUnlocked(4);
  const p4LockedByInstructor = p3.phase4Locked || p4Locked || !phase4CohortUnlocked;
  const canEnterPhase4 =
    p3.unlockedScenes.includes(8) &&
    Boolean(p3.reportRubric?.approved) &&
    !p4LockedByInstructor;
  const phase4BlockReason = !p3.unlockedScenes.includes(8) || !p3.reportRubric?.approved
    ? 'Complete and approve your Feasibility Report (Scene 08) to unlock Phase 4'
    : 'Waiting for your instructor to unlock Phase 4';

  // The game HUD owns the top of the screen, so the pill docks at the bottom. With the
  // menu or a conversation open it goes back under the top bar.
  const meta = p3.activeDrawer ? DRAWER_META[p3.activeDrawer] : null;

  const toast = (msg: string) => {
    setSavedToast(msg);
    setTimeout(() => setSavedToast(null), 2200);
  };

  const handleNextStep = () => {
    if (p3.scene === 1) {
      interactWithCharacter('ravi');
      p3.openDrawer('ravi_charter_handoff');
    } else if (p3.scene === 2) {
      interactWithCharacter('karan');
      p3.openDrawer('ankit_concepts');
    } else if (p3.scene === 3) {
      p3.openDrawer('opportunity_matrix');
    } else if (p3.scene === 4) {
      interactWithCharacter('karan');
      p3.openDrawer('model_economics');
    } else if (p3.scene === 5) {
      interactWithCharacter('karan');
      p3.openDrawer('architecture_choice');
    } else if (p3.scene === 6) {
      p3.openDrawer('feasibility_prioritization');
    } else if (p3.scene === 7) {
      walkToPoint([-2.2, 0, 1.5], 'learner_desk');
      p3.openDrawer('feasibility_report');
    } else {
      p3.openDrawer('phase3_complete');
    }
  };

  const nextLabel =
    p3.scene === 1
      ? 'Charter Handoff & Q1'
      : p3.scene === 2
        ? 'Ankit Concepts & Q2–Q5'
        : p3.scene === 3
          ? 'Opportunity Matrix & Q11–Q14'
          : p3.scene === 4
            ? 'Models, Cost Calc & Q6–Q10'
            : p3.scene === 5
              ? 'Architecture Lab & Q15–Q19'
              : p3.scene === 6
                ? 'Feasibility & Decisions (Q20–Q27)'
                : p3.scene === 7
                  ? 'Feasibility Report (Q28–Q30)'
                  : 'View Phase 3 Scorecard & PDF';

  return (
    <>
      {p3.phase3Paused && (
        <div className="fixed top-0 inset-x-0 z-50 bg-amber-400 text-slate-950 px-4 py-1.5 text-xs font-bold flex items-center justify-center gap-2 shadow">
          <PauseCircle className="w-4 h-4" />
          Phase 3 Paused by Instructor — Please wait for the facilitator to resume.
        </div>
      )}

      {/* Phase 3 pill: docked clear of the game HUD (DEF-P3-001) */}
      <div
        data-testid="phase3-action-pill"
        style={menuOpen ? { top: `${pillTopOffset}px` } : undefined}
        className={actionBarClass(menuOpen, dialogueOpen)}
      >
        <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-[#FFD43B]">
          Phase 3 · Scene 0{p3.scene}
        </span>
        <button
          type="button"
          onClick={handleNextStep}
          className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#FFD43B] px-3.5 py-1.5 text-xs font-bold text-[#0B1F19] transition-colors hover:bg-[#ffdc5c]"
        >
          {nextLabel}
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => p3.openDrawer('p3_notes_drawer')}
          className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold hover:bg-white/20"
        >
          <NotebookPen className="w-3.5 h-3.5 text-[#FFD43B]" />
          Notes &amp; P1–2 Ref ({p3.notes.length})
        </button>
        <button
          type="button"
          onClick={p3.exitToPhase2}
          className="cursor-pointer rounded-lg border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-white/70 hover:text-white"
          title="Return to Phase 2 view (preserves all progress)"
        >
          Phase 2
        </button>
        <button
          type="button"
          disabled={!canEnterPhase4}
          title={canEnterPhase4 ? 'Go to Phase 4' : phase4BlockReason}
          onClick={() => {
            if (!canEnterPhase4) return;
            p3.closeDrawer();
            useNorthstarPhase4Store.getState().enterPhase4();
          }}
          className={`flex items-center gap-1 rounded-lg px-3 py-1 text-[11px] font-bold ${
            canEnterPhase4
              ? 'cursor-pointer border border-[#FFD43B] text-[#FFD43B] hover:bg-[#FFD43B] hover:text-[#0B1F19]'
              : 'cursor-not-allowed bg-white/5 text-white/35'
          }`}
        >
          Go to Phase 4
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>

      {/* Interactive Modal Drawer */}
      {p3.activeDrawer && meta && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#04120E]/70 p-3 backdrop-blur-sm sm:p-6"
        >
          <motion.div
            key={p3.activeDrawer}
            role="dialog"
            aria-labelledby="p3-drawer-title"
            initial={{ y: 24, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            transition={{ type: 'spring', damping: 24, stiffness: 260 }}
            className="flex h-[92vh] max-h-[860px] w-full max-w-[1120px] overflow-hidden rounded-3xl bg-[#F6F8F7] shadow-2xl"
          >
            {/* Left rail: who you are talking to */}
            <aside className="relative hidden w-[264px] shrink-0 flex-col overflow-y-auto overflow-x-hidden bg-[#0B1F19] p-5 text-white md:flex">
              <div className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-[#0F766E]/40 blur-3xl" />
              <div className="relative">
                <Portrait who={meta.who} size={88} />
                <p className="mt-3 text-base font-bold">{meta.who === 'you' ? learnerName : CAST[meta.who].name}</p>
                <p className="text-xs text-white/55">{CAST[meta.who].role}</p>
                <p className="mt-4 rounded-2xl rounded-tl-md bg-white/10 p-3.5 text-[13px] leading-relaxed text-white/90">“{meta.quote}”</p>
              </div>
              <div className="relative mt-auto space-y-3 pt-5">
                <p className="text-sm font-bold">Mission {p3.scene} of 8</p>
                <div className="flex gap-1" aria-hidden>
                  {PHASE3_SCRIPT.missions.map((m, i) => (
                    <span
                      key={m.title}
                      className={`h-1.5 flex-1 rounded-full ${
                        i + 1 < p3.scene || p3.scene === 8 ? 'bg-[#4ADE80]' : i + 1 === p3.scene ? 'bg-[#FFD43B]' : 'bg-white/15'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">
              <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E3EAE6] bg-white px-4 py-3 sm:px-6 sm:py-4">
                <div className="min-w-0">
                  <p className={eyebrow}>Northstar Bank · Phase 3 — AI Feasibility &amp; Solution Discovery (30 Items · 100 Marks)</p>
                  <h2 id="p3-drawer-title" className="text-lg font-extrabold tracking-tight text-[#0B1F19] sm:text-xl">
                  {p3.activeDrawer === 'ravi_charter_handoff' && 'Scene 01 · Charter Handoff & Discovery (Q1)'}
                  {p3.activeDrawer === 'ankit_concepts' && 'Scene 02 · AI Lab — Core Concepts (Q2–Q5)'}
                  {p3.activeDrawer === 'opportunity_matrix' && 'Scene 03 · Guided Opportunity Matrix & Assessment (Q11–Q14)'}
                  {p3.activeDrawer === 'model_economics' && 'Scene 04 · Model Selection, Cost Calculator & Economics (Q6–Q10)'}
                  {p3.activeDrawer === 'architecture_choice' && 'Scene 05 · Conceptual Architecture & Safety Routing (Q15–Q19)'}
                  {p3.activeDrawer === 'feasibility_prioritization' && 'Scene 06 · Constraints, Prioritization & Decisions (Q20–Q27)'}
                  {p3.activeDrawer === 'feasibility_report' && 'Scene 07 · AI Feasibility Report Builder (Q28–Q30)'}
                  {p3.activeDrawer === 'ravi_ankit_presentation' && 'Scene 08 · Present Recommendation to Ravi & Ankit'}
                  {p3.activeDrawer === 'phase3_complete' && 'Scene 08 · Phase 3 Complete & Deliverables'}
                  {p3.activeDrawer === 'p3_notes_drawer' && 'Phase 3 Notes & Phase 1–2 Continuity Reference'}
                  </h2>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {p3.scene < 8 && <DrawerClock />}
                  {savedToast && (
                    <motion.span
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="rounded-full bg-[#FFD43B] px-3 py-1.5 text-xs font-bold text-[#0B1F19]"
                    >
                      {savedToast}
                    </motion.span>
                  )}
                  <button
                    type="button"
                    onClick={p3.closeDrawer}
                    aria-label="Close"
                    className="cursor-pointer rounded-xl bg-[#F1F5F3] p-2.5 text-[#0B1F19] hover:bg-[#E3EAE6]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </header>

              <div className="flex-1 space-y-4 overflow-y-auto overflow-x-hidden p-4 text-[#23352d] sm:p-6">
              {/* SCENE 01: CHARTER HANDOFF + Q1 */}
              {p3.activeDrawer === 'ravi_charter_handoff' && (() => {
                const s1Mcqs = PHASE3_MCQS.filter((m) => m.scene === 1);
                const checks = [
                  { id: 'obj', label: 'Business objectives: Reduce manual effort & wait times while preserving quality' },
                  { id: 'bot', label: 'Operational evidence: 165m waiting vs 17m active work in routine example (not portfolio average)' },
                  { id: 'scp', label: 'Chartered scope: No core banking rebuild; mandatory human oversight on fraud/financials' },
                  { id: 'cmp', label: 'Dependencies: Transaction API access unconfirmed; SOP versions & accuracy require validation' },
                  { id: 'out', label: 'Outcomes: Measurable turnaround, cost per complaint, accuracy & compliance metrics' },
                ];
                const ready =
                  p3.charterReviewChecks.length >= 3 &&
                  s1Mcqs.every((m) => Boolean(p3.mcqAnswers[m.id]?.isCorrectLatest));
                return (
                  <div className="space-y-4">
                    <div className="flex items-start gap-3 rounded-2xl bg-[#0B1F19] p-4 text-[13px] text-white md:hidden">
                      <Portrait who="ravi" size={44} />
                      <div className="space-y-1">
                        <p className="font-bold text-[#FFD43B]">Ravi Menon · Delivery Head Cabin:</p>
                        <p>
                          “Your project charter is approved. Now work with Ankit Rao to evaluate where AI, deterministic APIs, and human judgment fit—without assuming production access or skipping mandatory controls.”
                        </p>
                      </div>
                    </div>

                    <div className="bg-white border border-[#E3EAE6] rounded-2xl p-4 space-y-2 text-xs">
                      <p className="font-bold text-[#0B1F19]">
                        Confirm Charter Inputs (Guided Check: {p3.charterReviewChecks.length}/5 · min 3 required):
                      </p>
                      {checks.map((c) => {
                        const checked = p3.charterReviewChecks.includes(c.id);
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => p3.toggleCharterCheck(c.id)}
                            className={`w-full text-left p-2.5 rounded-lg border flex items-center gap-2 cursor-pointer ${
                              checked ? 'bg-emerald-50 border-[#0B1F19] text-[#0B1F19] font-semibold' : 'bg-white border-[#E3EAE6]'
                            }`}
                          >
                            <CheckCircle2 className={`w-4 h-4 shrink-0 ${checked ? 'text-[#0B1F19]' : 'text-[#b8c5bf]'}`} />
                            <span>{c.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {s1Mcqs.map((m) => (
                      <Phase3McqCard key={m.id} q={m} />
                    ))}

                    <div className="flex items-center justify-between pt-2 border-t border-[#E3EAE6]">
                      <span className="text-xs text-[#6b7c74]">
                        Checks: {p3.charterReviewChecks.length}/3 · Align Q1 to visit the AI Lab.
                      </span>
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => {
                          p3.unlockScene(2);
                          interactWithCharacter('karan');
                          p3.openDrawer('ankit_concepts');
                        }}
                        className={primaryBtn(ready)}
                      >
                        Walk to Ankit Rao · AI Lab (Scene 02)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 02: 9 CONCEPTS + Q2–Q5 */}
              {p3.activeDrawer === 'ankit_concepts' && (() => {
                const s2Mcqs = PHASE3_MCQS.filter((m) => m.scene === 2);
                const solved = s2Mcqs.filter((m) => Boolean(p3.mcqAnswers[m.id]?.isCorrectLatest)).length;
                const ready = solved === s2Mcqs.length;
                return (
                  <div className="space-y-4">
                    <div className="flex items-start gap-3 rounded-2xl bg-[#0B1F19] p-4 text-[13px] text-white md:hidden">
                      <Portrait who="ankit" size={44} />
                      <div className="space-y-1">
                        <p className="font-bold text-[#FFD43B]">Ankit Rao · Technical Lead (AI Lab):</p>
                        <p>
                          “Before choosing a solution, verify the fundamentals: LLMs handle language, deterministic APIs supply authoritative records, and synthetic demos never prove production permissions.”
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs font-bold text-[#0B1F19]">
                        Core AI &amp; Systems Concepts (Guided Reference — not extra scored items: {p3.viewedConcepts.length}/9)
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {PHASE3_CONCEPT_CARDS.map((card) => {
                          const viewed = p3.viewedConcepts.includes(card.id);
                          return (
                            <button
                              key={card.id}
                              type="button"
                              onClick={() => p3.markConceptViewed(card.id)}
                              className={`text-left p-3 rounded-xl border cursor-pointer ${
                                viewed ? 'bg-emerald-50/60 border-[#0B1F19]/40' : 'bg-white border-[#E3EAE6] hover:border-[#0F766E]'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-[#0B1F19]">{card.term}</span>
                                {viewed && <CheckCircle2 className="w-3.5 h-3.5 text-[#0B1F19]" />}
                              </div>
                              <p className="text-[11px] text-[#52635b] mt-1">{card.explanation}</p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {s2Mcqs.map((m) => (
                      <Phase3McqCard key={m.id} q={m} />
                    ))}

                    <div className="flex items-center justify-between pt-2 border-t border-[#E3EAE6]">
                      <span className="text-xs text-[#6b7c74]">Aligned: {solved}/{s2Mcqs.length} (Q2–Q5)</span>
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => {
                          p3.unlockScene(3);
                          p3.openDrawer('opportunity_matrix');
                        }}
                        className={primaryBtn(ready)}
                      >
                        Assess AI Opportunities (Scene 03)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 03: GUIDED OPPORTUNITY MATRIX + Q11–Q14 */}
              {p3.activeDrawer === 'opportunity_matrix' && (() => {
                const s3Mcqs = PHASE3_MCQS.filter((m) => m.scene === 3);
                const solved = s3Mcqs.filter((m) => Boolean(p3.mcqAnswers[m.id]?.isCorrectLatest)).length;
                const ready = solved === s3Mcqs.length;
                return (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-[#E3EAE6] rounded-2xl p-3 text-xs">
                      <span>
                        <strong>Guided Workspace</strong> (not separately scored) — Assessment points come from <strong>Q11–Q14 (12 marks)</strong> below.
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowRefRecommendations((v) => !v)}
                        className="px-3 py-1 rounded-lg bg-white border border-[#cfd9d4] font-semibold cursor-pointer"
                      >
                        {showRefRecommendations ? 'Hide Stage Notes' : 'Show Stage Notes'}
                      </button>
                    </div>

                    {showRefRecommendations && (
                      <div className="bg-[#EAF9F0] border border-[#bfe8cf] rounded-2xl p-3 text-xs space-y-1">
                        <p className="font-bold text-[#0B1F19]">Stage Evidence Hints:</p>
                        {PHASE3_OPPORTUNITY_ACTIVITIES.map((a) => (
                          <p key={a.id}>
                            • <strong>{a.activity}:</strong> {a.defaultDataRequired}
                          </p>
                        ))}
                      </div>
                    )}

                    <div className="space-y-2.5">
                      {PHASE3_OPPORTUNITY_ACTIVITIES.map((act) => {
                        const row = p3.opportunityMatrix[act.id];
                        return (
                          <div key={act.id} className="border border-[#E3EAE6] rounded-2xl p-3 space-y-2 text-xs bg-white">
                            <span className="font-bold text-[#0B1F19]">{act.activity}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {PHASE3_TECHNOLOGY_OPTIONS.map((tech) => {
                                const active = row.technologies.includes(tech);
                                return (
                                  <button
                                    key={tech}
                                    type="button"
                                    onClick={() => {
                                      const next = active
                                        ? row.technologies.filter((t) => t !== tech)
                                        : [...row.technologies, tech];
                                      p3.updateOpportunityRow(act.id, { technologies: next });
                                    }}
                                    className={`px-2 py-0.5 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                                      active
                                        ? 'bg-[#0B1F19] border-[#0B1F19] text-white'
                                        : 'bg-white border-[#E3EAE6] text-[#23352d]'
                                    }`}
                                  >
                                    {tech}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {s3Mcqs.map((m) => (
                      <Phase3McqCard key={m.id} q={m} />
                    ))}

                    <div className="flex items-center justify-between pt-2 border-t border-[#E3EAE6]">
                      <span className="text-xs text-[#6b7c74]">Aligned: {solved}/{s3Mcqs.length} (Q11–Q14)</span>
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => {
                          p3.unlockScene(4);
                          p3.openDrawer('model_economics');
                        }}
                        className={primaryBtn(ready)}
                      >
                        Models &amp; Cost Calculator (Scene 04)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 04: MODELS, COST CALC + Q6–Q10 */}
              {p3.activeDrawer === 'model_economics' && (() => {
                const s4Mcqs = PHASE3_MCQS.filter((m) => m.scene === 4);
                const solved = s4Mcqs.filter((m) => Boolean(p3.mcqAnswers[m.id]?.isCorrectLatest)).length;
                const ready = solved === s4Mcqs.length;
                return (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                      {PHASE3_ILLUSTRATIVE_MODELS.map((m) => (
                        <div key={m.id} className="border border-[#E3EAE6] rounded-2xl p-3 bg-white space-y-1">
                          <span className="font-bold text-[#0B1F19]">{m.name}</span>
                          <p className="text-[#52635b]">{m.strength}</p>
                          <p className="text-[11px] font-mono text-[#0F766E]">
                            Speed: {m.relativeSpeed} · Cost: {m.relativeCost}
                          </p>
                          <p className="text-[10px] text-[#8a9a92]">
                            Illustrative: ${m.illustrativeInputPer1M}/1M in · ${m.illustrativeOutputPer1M}/1M out
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="bg-white border border-[#E3EAE6] rounded-2xl p-4 space-y-2 text-xs">
                      <p className="font-bold text-[#0B1F19]">
                        Guided Task Mapping Notes (Optional Scratchpad):
                      </p>
                      {PHASE3_MODEL_TASKS.map((task) => (
                        <div key={task.id} className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center bg-white border border-[#E3EAE6] rounded-lg p-2">
                          <span className="font-semibold">{task.label}</span>
                          <select
                            value={p3.modelSelections[task.id] ?? ''}
                            onChange={(e) => p3.setModelSelection(task.id, e.target.value)}
                            className="rounded-lg border border-[#E3EAE6] p-1.5"
                          >
                            <option value="">Pick Model...</option>
                            <option value="Model A">Model A (Fast / Low Cost)</option>
                            <option value="Model B">Model B (Balanced)</option>
                            <option value="Model C">Model C (Complex Reasoning)</option>
                          </select>
                          <input
                            type="text"
                            placeholder="Brief rationale..."
                            value={p3.modelJustifications[task.id] ?? ''}
                            onChange={(e) => p3.setModelJustification(task.id, e.target.value)}
                            className="rounded-lg border border-[#E3EAE6] px-2 py-1.5"
                          />
                        </div>
                      ))}
                    </div>

                    {/* Interactive AI Cost Calculator */}
                    <div className="bg-white border border-[#E3EAE6] rounded-2xl p-4 space-y-3 text-xs">
                      <span className="font-bold text-[#0B1F19] flex items-center gap-1.5">
                        <Calculator className="w-4 h-4 text-[#0B1F19]" />
                        Interactive AI Cost Calculator (Token Spend Only — Fictional Illustrative Inputs)
                      </span>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        {(
                          [
                            ['monthlyVolume', 'Monthly Complaint Volume', 1],
                            ['avgInputTokens', 'Avg Input Tokens / Call', 1],
                            ['avgOutputTokens', 'Avg Output Tokens / Call', 1],
                            ['callsPerComplaint', 'Model Calls / Complaint', 1],
                            ['inputPricePer1M', 'Input Price ($ / 1M tok)', 0.05],
                            ['outputPricePer1M', 'Output Price ($ / 1M tok)', 0.05],
                          ] as const
                        ).map(([field, label, step]) => (
                          <label key={field} className="space-y-1">
                            <span className="text-[11px] font-semibold text-[#52635b]">{label}</span>
                            <input
                              type="number"
                              min={0}
                              step={step}
                              value={p3.costCalc[field]}
                              onChange={(e) => {
                                const v = Number(e.target.value);
                                p3.updateCostCalc({ [field]: Number.isFinite(v) && v >= 0 ? v : 0 });
                              }}
                              className="w-full rounded-lg border border-[#E3EAE6] px-2.5 py-1.5 font-mono"
                            />
                          </label>
                        ))}
                      </div>
                      <div className="grid grid-cols-3 gap-2.5 text-center pt-1">
                        <div className="bg-white border border-[#E3EAE6] rounded-2xl p-2.5">
                          <span className="text-[10px] text-[#6b7c74]">AI Cost / Model Call</span>
                          <p className="text-base font-bold font-mono text-[#0B1F19]">${costs.costPerCall.toFixed(5)}</p>
                        </div>
                        <div className="bg-white border border-[#E3EAE6] rounded-2xl p-2.5">
                          <span className="text-[10px] text-[#6b7c74]">AI Cost / Complaint</span>
                          <p className="text-base font-bold font-mono text-[#0B1F19]">${costs.costPerComplaint.toFixed(4)}</p>
                        </div>
                        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-2.5">
                          <span className="text-[10px] text-[#0B1F19]">Est. Monthly Token Cost</span>
                          <p className="text-base font-bold font-mono text-[#0B1F19]">${costs.monthlyApiCost.toFixed(2)}</p>
                        </div>
                      </div>
                      <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
                        Token spend is only one component of total cost; integration, storage, monitoring, maintenance, and human review must also be evaluated.
                      </p>
                    </div>

                    {s4Mcqs.map((m) => (
                      <Phase3McqCard key={m.id} q={m} />
                    ))}

                    <div className="flex items-center justify-between pt-2 border-t border-[#E3EAE6]">
                      <span className="text-xs text-[#6b7c74]">Aligned: {solved}/{s4Mcqs.length} (Q6–Q10)</span>
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => {
                          p3.unlockScene(5);
                          p3.openDrawer('architecture_choice');
                        }}
                        className={primaryBtn(ready)}
                      >
                        Architecture Lab (Scene 05)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 05: ARCHITECTURE LAB + Q15–Q19 */}
              {p3.activeDrawer === 'architecture_choice' && (() => {
                const s5Mcqs = PHASE3_MCQS.filter((m) => m.scene === 5);
                const solved = s5Mcqs.filter((m) => Boolean(p3.mcqAnswers[m.id]?.isCorrectLatest)).length;
                const ready = solved === s5Mcqs.length;

                return (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                      <div className="border border-[#E3EAE6] rounded-2xl p-3 bg-white">
                        <p className="font-bold text-[#0B1F19]">Traditional Automation</p>
                        <p className="text-[#52635b] mt-1">Fixed rules, structured inputs, deterministic actions.</p>
                      </div>
                      <div className="border-2 border-[#0B1F19] rounded-2xl p-3 bg-emerald-50/40">
                        <p className="font-bold text-[#0B1F19] flex items-center gap-1">
                          <GitBranch className="w-3.5 h-3.5" />
                          Structured AI Workflow
                        </p>
                        <p className="text-[11px] text-[#23352d] mt-1">
                          Predefined stages with controlled branching, grounded lookups, and human approvals.
                        </p>
                      </div>
                      <div className="border border-[#E3EAE6] rounded-2xl p-3 bg-white">
                        <p className="font-bold text-[#0B1F19] flex items-center gap-1">
                          <Cpu className="w-3.5 h-3.5" />
                          Bounded AI Agent
                        </p>
                        <p className="text-[#52635b] mt-1">Allowlisted tool choice only where variable steps add demonstrated value.</p>
                      </div>
                    </div>

                    <div className="bg-white border border-[#E3EAE6] rounded-2xl p-4 space-y-2.5 text-xs">
                      <p className="font-bold text-[#0B1F19]">
                        Guided Input → Logic → Output Canvas (Optional Scratchpad):
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                        {(
                          [
                            ['archInputs', '1. Input Layer'],
                            ['archLogic', '2. Logic & Governance Layer'],
                            ['archOutputs', '3. Output & Action Layer'],
                          ] as const
                        ).map(([lane, title]) => (
                          <div key={lane} className="bg-white border border-[#E3EAE6] rounded-2xl p-3 space-y-1.5">
                            <p className="font-bold text-[#0B1F19]">{title}</p>
                            <div className="flex flex-wrap gap-1">
                              {PHASE3_ARCH_COMPONENTS.map((comp) => {
                                const on = p3[lane].includes(comp);
                                return (
                                  <button
                                    key={comp}
                                    type="button"
                                    onClick={() => p3.toggleArchComponent(lane, comp)}
                                    className={`px-2 py-0.5 rounded text-[10px] font-semibold border cursor-pointer ${
                                      on ? 'bg-[#0B1F19] border-[#0B1F19] text-white' : 'bg-[#F6F8F7] border-[#E3EAE6] text-[#52635b]'
                                    }`}
                                  >
                                    {comp}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {s5Mcqs.map((m) => (
                      <Phase3McqCard key={m.id} q={m} />
                    ))}

                    <div className="flex items-center justify-between pt-2 border-t border-[#E3EAE6]">
                      <span className="text-xs text-[#6b7c74]">Aligned: {solved}/{s5Mcqs.length} (Q15–Q19)</span>
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => {
                          p3.unlockScene(6);
                          p3.openDrawer('feasibility_prioritization');
                        }}
                        className={primaryBtn(ready)}
                      >
                        Constraints &amp; Decisions (Scene 06)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 06: CONSTRAINTS, PRIORITIZATION + Q20 + Q21–Q27 */}
              {p3.activeDrawer === 'feasibility_prioritization' && (() => {
                const s6Mcqs = PHASE3_MCQS.filter((m) => m.scene === 6);
                const s6McqsOk = s6Mcqs.filter((m) => Boolean(p3.mcqAnswers[m.id]?.isCorrectLatest)).length;
                const s6DecsOk = PHASE3_DECISIONS.filter((d) => Boolean(p3.decisionAnswers[d.id]?.isCorrectLatest)).length;
                const ready = s6McqsOk === s6Mcqs.length && s6DecsOk === PHASE3_DECISIONS.length;

                return (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                      <div className="border border-[#E3EAE6] rounded-2xl p-3 bg-white">
                        <p className="font-bold text-[#0B1F19]">Technical Constraints (Ankit)</p>
                        <ul className="list-disc pl-4 mt-1 space-y-0.5 text-[#52635b]">
                          {PHASE3_CONSTRAINTS.technical.map((c) => <li key={c}>{c}</li>)}
                        </ul>
                      </div>
                      <div className="border border-[#E3EAE6] rounded-2xl p-3 bg-white">
                        <p className="font-bold text-[#0F766E]">Business Constraints (Vikram)</p>
                        <ul className="list-disc pl-4 mt-1 space-y-0.5 text-[#52635b]">
                          {PHASE3_CONSTRAINTS.business.map((c) => <li key={c}>{c}</li>)}
                        </ul>
                      </div>
                      <div className="border border-rose-200 rounded-2xl p-3 bg-rose-50/50">
                        <p className="font-bold text-rose-900">Governance Constraints (Sneha)</p>
                        <ul className="list-disc pl-4 mt-1 space-y-0.5 text-rose-900/80">
                          {PHASE3_CONSTRAINTS.governance.map((c) => <li key={c}>{c}</li>)}
                        </ul>
                      </div>
                    </div>

                    <div className="bg-white border border-[#E3EAE6] rounded-2xl p-4 space-y-2.5 text-xs">
                      <p className="font-bold text-[#0B1F19]">
                        Guided Prioritization Estimates (1–5 — not separately scored):
                      </p>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left min-w-[580px]">
                          <thead className="bg-[#F6F8F7] text-[10px] uppercase text-[#6b7c74]">
                            <tr>
                              <th className="p-2">Activity</th>
                              <th className="p-2">Value</th>
                              <th className="p-2">Feasibility</th>
                              <th className="p-2">Complexity</th>
                              <th className="p-2">Risk</th>
                              <th className="p-2">Data Ready</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E3EAE6]">
                            {PHASE3_OPPORTUNITY_ACTIVITIES.map((act) => {
                              const sc = p3.prioritization[act.id];
                              return (
                                <tr key={act.id}>
                                  <td className="p-2 font-semibold">{act.activity}</td>
                                  {(
                                    ['businessValue', 'technicalFeasibility', 'operationalComplexity', 'risk', 'dataReadiness'] as const
                                  ).map((k) => (
                                    <td key={k} className="p-2">
                                      <input
                                        type="number"
                                        min={1}
                                        max={5}
                                        value={sc[k]}
                                        onChange={(e) =>
                                          p3.updatePrioritization(act.id, {
                                            [k]: Math.min(5, Math.max(1, Number(e.target.value) || 1)),
                                          })
                                        }
                                        className="w-12 rounded border border-[#E3EAE6] px-1.5 py-1 text-center font-mono"
                                      />
                                    </td>
                                  ))}
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {s6Mcqs.map((m) => (
                      <Phase3McqCard key={m.id} q={m} />
                    ))}

                    <div className="space-y-3 pt-1">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B1F19]">
                        Part 3 — Managerial Feasibility Decisions (Q21–Q27 · 15 marks)
                      </h3>
                      {PHASE3_DECISIONS.map((dec) => (
                        <Phase3DecisionCard key={dec.id} dec={dec} />
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#E3EAE6]">
                      <span className="text-xs text-[#6b7c74]">
                        Aligned: Q20 ({s6McqsOk}/{s6Mcqs.length}) · Decisions ({s6DecsOk}/{PHASE3_DECISIONS.length})
                      </span>
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => {
                          p3.unlockScene(7);
                          walkToPoint([-2.2, 0, 1.5], 'learner_desk');
                          p3.openDrawer('feasibility_report');
                        }}
                        className={primaryBtn(ready)}
                      >
                        Prepare Feasibility Report (Scene 07 · Q28–Q30)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 07: 3-BLOCK AI FEASIBILITY REPORT (Q28–Q30) */}
              {p3.activeDrawer === 'feasibility_report' && (() => {
                const blocks = p3.reportBlocks ?? { q28: '', q29: '', q30: '' };
                const canSubmit = PHASE3_REPORT_BLOCKS.every((b) => blocks[b.key].trim().length > 0);

                return (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-[#E3EAE6] rounded-2xl p-3 text-xs">
                      <span>
                        Status: <strong className="text-[#0B1F19]">{p3.report.approvalStatus}</strong> · Gate: <strong>≥21/30 + zero safety/access gaps</strong> (provisional pending trainer review)
                      </span>
                      <button
                        type="button"
                        onClick={() => setPreviewReport((v) => !v)}
                        className="px-3 py-1 rounded-lg bg-white border border-[#cfd9d4] font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        {previewReport ? 'Edit Report Blocks' : 'Preview Report'}
                      </button>
                    </div>

                    {previewReport ? (
                      <div className="border border-[#E3EAE6] rounded-2xl p-4 bg-white space-y-3 text-xs">
                        {PHASE3_REPORT_BLOCKS.map((b) => (
                          <div key={b.id} className="bg-white border border-[#E3EAE6] rounded-lg p-3">
                            <p className="font-bold text-[#0F766E] mb-1">{b.title} ({b.maxPoints} marks)</p>
                            <p className="whitespace-pre-wrap text-[#23352d]">{blocks[b.key] || '—'}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {PHASE3_REPORT_BLOCKS.map((b) => (
                          <div key={b.id} className="bg-white border border-[#E3EAE6] rounded-2xl p-4 space-y-2 text-xs">
                            <span className="font-mono text-[10px] font-bold uppercase text-[#0F766E]">
                              {b.title} · {b.maxPoints} marks
                            </span>
                            <p className="font-bold text-[#0B1F19]">{b.prompt}</p>
                            <ul className="list-disc pl-5 text-[11px] text-[#52635b] space-y-0.5">
                              {b.bulletPrompts.map((bp) => (
                                <li key={bp}>{bp}</li>
                              ))}
                            </ul>
                            <textarea
                              rows={5}
                              aria-label={b.title}
                              value={blocks[b.key]}
                              onChange={(e) => p3.setReportBlock(b.key, e.target.value)}
                              placeholder="Write concise, evidence-based bullets referencing your actual Phase 1–2 artifacts and calculator assumptions..."
                              className="w-full rounded-lg border border-[#cfd9d4] bg-white p-2.5 text-xs focus:outline-none focus:border-[#0F766E]"
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E3EAE6]">
                      <button
                        type="button"
                        onClick={() => {
                          p3.saveReportDraft();
                          toast('Feasibility report draft saved');
                        }}
                        className="px-4 py-2 rounded-xl border border-[#cfd9d4] bg-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" />
                        Save Draft
                      </button>

                      <button
                        type="button"
                        disabled={!canSubmit}
                        onClick={() => {
                          p3.submitReportForReview();
                          p3.openDrawer('ravi_ankit_presentation');
                        }}
                        className={primaryBtn(canSubmit)}
                      >
                        <Send className="w-3.5 h-3.5" />
                        Present Recommendation to Ravi &amp; Ankit
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 08: PRESENTATION & APPROVAL */}
              {p3.activeDrawer === 'ravi_ankit_presentation' && (() => {
                const rubric = p3.reportRubric;
                if (!rubric) return null;
                return (
                  <div className="space-y-4">
                    {!rubric.approved ? (
                      <div className="space-y-2 rounded-2xl border-l-4 border-[#e0452c] bg-white p-4 text-[13px] text-[#23352d] shadow-lg">
                        <div className="flex gap-2">
                          <Portrait who="ravi" size={44} />
                          <Portrait who="ankit" size={44} />
                        </div>
                        <p className="flex items-center gap-1.5 text-sm font-bold text-[#c2321b]">
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                          Ravi &amp; Ankit: Recommendation Returned for Revision ({rubric.total}/30 pts provisional)
                        </p>
                        <p>
                          Q28: {rubric.breakdown.q28}/10 · Q29: {rubric.breakdown.q29}/10 · Q30: {rubric.breakdown.q30}/10
                        </p>
                        <ul className="list-disc pl-5 space-y-1">
                          {rubric.missingFeedback.map((fb, idx) => <li key={idx}>{fb}</li>)}
                        </ul>
                        <button
                          type="button"
                          onClick={() => p3.openDrawer('feasibility_report')}
                          className="mt-2 px-4 py-2 rounded-xl bg-[#0B1F19] text-white font-bold text-xs cursor-pointer"
                        >
                          Return to Feasibility Report Builder
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="space-y-2 rounded-3xl bg-[#0B1F19] p-5 text-[13px] text-white">
                          <div className="flex gap-2">
                            <Portrait who="ravi" size={52} />
                            <Portrait who="ankit" size={52} />
                          </div>
                          <p className="flex items-center gap-2 text-sm font-bold text-[#FFD43B]">
                            <ClipboardCheck className="w-5 h-5 shrink-0" />
                            Ravi Menon &amp; Ankit Rao — Solution Recommendation Provisionally Approved ({rubric.total}/30 pts)
                          </p>
                          <p className="text-white/60">
                            Q28: {rubric.breakdown.q28}/10 · Q29: {rubric.breakdown.q29}/10 · Q30: {rubric.breakdown.q30}/10 (final verification by instructor).
                          </p>
                          <p className="rounded-2xl rounded-tl-md bg-white/10 p-3.5 leading-relaxed">
                            “You have separated deterministic API lookups, task-specific model tiers, and mandatory human oversight while making unresolved access and total costs transparent. Approved for Phase 4 planning.”
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => p3.openDrawer('phase3_complete')}
                          className={primaryBtn(true)}
                        >
                          Open Phase 3 Completion &amp; Deliverables
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* SCENE 08: PHASE 3 COMPLETE */}
              {p3.activeDrawer === 'phase3_complete' && (
                <div className="space-y-4">
                  <div className="relative flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-3xl bg-[#0B1F19] p-6 text-white">
                    <ScoreRing value={totals.total} size={112} stroke={11} />
                    <div className="min-w-[200px] max-w-xl flex-1 space-y-1">
                      <div className="inline-flex items-center gap-1.5 text-[#FFD43B] text-xs font-bold">
                        <Award className="w-4 h-4" />
                        Phase 3 Complete · {learnerName}
                      </div>
                      <p className="text-sm font-medium text-emerald-50">
                        Your 30-item feasibility assessment and recommendation report have been recorded. Report scores are provisional pending instructor verification.
                      </p>
                    </div>
                    <div className="bg-white/10 rounded-xl px-4 py-2.5 text-center">
                      <p className="text-[10px] uppercase text-emerald-200">Phase 3 Score</p>
                      <p className="text-2xl font-extrabold text-[#FFD43B]">{totals.total} / 100</p>
                      <p className="text-[10px]">{totals.band}</p>
                    </div>
                  </div>

                  <Confetti />

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                    <div className="p-3 rounded-xl bg-[#F6F8F7] border border-[#E3EAE6]">
                      <span className="text-[#6b7c74]">Fundamentals (Q1–Q10)</span>
                      <p className="font-bold text-base">{totals.fundamentalsPoints} / 25</p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F6F8F7] border border-[#E3EAE6]">
                      <span className="text-[#6b7c74]">Opp. &amp; Arch (Q11–Q20)</span>
                      <p className="font-bold text-base">{totals.opportunityArchPoints} / 30</p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F6F8F7] border border-[#E3EAE6]">
                      <span className="text-[#6b7c74]">Decisions (Q21–Q27)</span>
                      <p className="font-bold text-base">{totals.decisionPoints} / 15</p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F6F8F7] border border-[#E3EAE6]">
                      <span className="text-[#6b7c74]">Report (Q28–Q30)*</span>
                      <p className="font-bold text-base">{totals.reportPoints} / 30</p>
                    </div>
                  </div>

                  {p3.reportRubric && (
                    <div className="bg-amber-50/60 border border-amber-200 rounded-2xl p-3 text-xs flex items-start gap-2">
                      <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                      <span>
                        <strong>*Provisional Review Flags:</strong>{' '}
                        {p3.reportRubric.flaggedForInstructorReview.join(' · ')}.
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {PHASE3_CERTIFICATIONS.map((c) => (
                      <div key={c.id} className="border border-[#E3EAE6] rounded-2xl p-3 text-xs">
                        <div className="flex items-center justify-between font-bold">
                          <span>{c.name}</span>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-[#0B1F19] text-[10px]">
                            Demonstrated
                          </span>
                        </div>
                        <p className="text-[#52635b] mt-1">{c.competencies}</p>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E3EAE6]">
                    <button
                      type="button"
                      disabled={!canEnterPhase4}
                      title={canEnterPhase4 ? 'Start Phase 4 — Workflow Design & Execution' : phase4BlockReason}
                      onClick={() => {
                        if (!canEnterPhase4) return;
                        p3.closeDrawer();
                        useNorthstarPhase4Store.getState().enterPhase4();
                      }}
                      className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 ${
                        canEnterPhase4
                          ? 'bg-[#0B1F19] text-white cursor-pointer'
                          : 'bg-[#F1F5F3] text-[#8a9a92] cursor-not-allowed'
                      }`}
                    >
                      <ArrowRight className="w-4 h-4 text-[#FFD43B]" />
                      {p4LockedByInstructor
                        ? 'Phase 4 Locked by Instructor'
                        : 'Start Phase 4 — Workflow Design & Execution'}
                    </button>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => downloadNorthstarPhase3Pdf(p3, learnerName)}
                        className={primaryBtn(true)}
                      >
                        <Download className="w-4 h-4" />
                        Download Feasibility Report PDF
                      </button>
                      <button
                        type="button"
                        onClick={p3.resetPhase3}
                        className="px-3 py-2 rounded-xl border border-[#E3EAE6] text-[#52635b] text-xs font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reset Phase 3
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* NOTES & PHASE 1-2 CONTINUITY REFERENCE */}
              {p3.activeDrawer === 'p3_notes_drawer' && (
                <div className="space-y-3">
                  <div className="flex gap-2 border-b border-[#E3EAE6] pb-2">
                    <button
                      type="button"
                      onClick={() => setRefTab('p3_notes')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                        refTab === 'p3_notes' ? 'bg-[#0B1F19] text-white' : 'bg-[#F1F5F3] text-[#23352d]'
                      }`}
                    >
                      Phase 3 Notes ({p3.notes.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setRefTab('p1_p2_ref')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                        refTab === 'p1_p2_ref' ? 'bg-[#0B1F19] text-white' : 'bg-[#F1F5F3] text-[#23352d]'
                      }`}
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      Phase 1 &amp; Phase 2 Continuity Reference
                    </button>
                  </div>

                  {refTab === 'p3_notes' ? (
                    <div className="space-y-2.5">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newNote}
                          onChange={(e) => setNewNote(e.target.value)}
                          placeholder="Add Phase 3 feasibility note..."
                          className="flex-1 rounded-xl border border-[#E3EAE6] px-3 py-2 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!newNote.trim()) return;
                            p3.addNote('PM Feasibility Note', newNote.trim());
                            setNewNote('');
                          }}
                          className="px-4 py-2 rounded-xl bg-[#0B1F19] text-white text-xs font-bold cursor-pointer"
                        >
                          Add
                        </button>
                      </div>
                      {p3.notes.length === 0 ? (
                        <p className="text-xs text-[#6b7c74]">No Phase 3 notes saved yet.</p>
                      ) : (
                        p3.notes.map((n) => (
                          <div key={n.id} className="bg-white border border-[#E3EAE6] rounded-2xl p-3 text-xs flex items-start justify-between gap-2">
                            <div>
                              <span className="text-[10px] font-mono font-bold text-[#0F766E]">{n.source}</span>
                              <p className="text-[#23352d] mt-0.5">{n.text}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => p3.removeNote(n.id)}
                              className="p-1 text-[#8a9a92] hover:text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3 text-xs">
                      <div className="bg-white border border-[#E3EAE6] rounded-2xl p-3 space-y-1">
                        <p className="font-bold text-[#0B1F19]">
                          Phase 1 As-Is Process Map ({p1Continuity.processMapSubmitted ? `Submitted · ${p1Continuity.processMapScore}/40` : 'Not yet submitted'})
                        </p>
                        {PHASE1_PROCESS_MAP_ROWS.map((r) => {
                          const cell = p1Continuity.processMap[r.key];
                          return (
                            <p key={r.key}>
                              <strong>{r.label}:</strong> {cell?.exactTask || 'Not mapped in Phase 1'}
                              {cell?.bottlenecks ? ` | Bottleneck: ${cell.bottlenecks}` : ''}
                            </p>
                          );
                        })}
                        {p1Continuity.notes.length > 0 && (
                          <p className="text-[11px] text-[#6b7c74] pt-1">
                            Phase 1 Notes carried forward: {p1Continuity.notes.length}
                          </p>
                        )}
                      </div>
                      <div className="bg-white border border-[#E3EAE6] rounded-2xl p-3 space-y-1.5">
                        <p className="font-bold text-[#0B1F19]">
                          Phase 2 Project Charter ({p2.charter.approvalStatus})
                        </p>
                        {p2.charterBlocks?.q28?.trim() || p2.charterBlocks?.q29?.trim() || p2.charterBlocks?.q30?.trim() ? (
                          <>
                            <p className="whitespace-pre-wrap"><strong>Q28 Mandate &amp; Objectives:</strong> {p2.charterBlocks.q28.trim() || 'Not provided in Phase 2'}</p>
                            <p className="whitespace-pre-wrap"><strong>Q29 Scope, Measures &amp; Requirements:</strong> {p2.charterBlocks.q29.trim() || 'Not provided in Phase 2'}</p>
                            <p className="whitespace-pre-wrap"><strong>Q30 Stakeholders, Risks &amp; Plan:</strong> {p2.charterBlocks.q30.trim() || 'Not provided in Phase 2'}</p>
                          </>
                        ) : (
                          <>
                            <p><strong>Problem Statement:</strong> {p2.charter.problemStatement || 'Not yet submitted in Phase 2'}</p>
                            <p><strong>Objectives:</strong> {p2.charter.objectives || 'Not yet submitted in Phase 2'}</p>
                            <p><strong>In-Scope:</strong> {p2.charter.inScope || 'Not yet submitted in Phase 2'}</p>
                            <p><strong>Out-of-Scope:</strong> {p2.charter.outOfScope || 'Not yet submitted in Phase 2'}</p>
                          </>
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
