import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  Calculator,
  Check,
  CheckCircle2,
  Download,
  NotebookPen,
  PauseCircle,
  Phone,
  X,
} from 'lucide-react';
import { CAST, CastId, Portrait, Reaction, ScoreRing, card, eyebrow, primaryBtn } from './phase1/ui';
import { actionBarClass } from './game/actionBar';
import { formatClock, useGameStore } from '../store/useGameStore';
import {
  PHASE7_BACKLOG_ITEMS,
  PHASE7_CATEGORIZABLE_METRICS,
  PHASE7_EVAL_DATASET,
  PHASE7_EXECUTION_LOGS,
  PHASE7_EXPERIMENT_CONFIGS,
  PHASE7_MCQS,
  PHASE7_METRIC_CATEGORIES,
  PHASE7_METRIC_DEFINITIONS,
  PHASE7_PILOT_METRICS,
  PHASE7_SOP_RECONCILIATION_NOTE,
  Phase7McqOptionKey,
} from '../data/northstarPhase7Data';
import {
  EvalVerdict,
  computePhase7Economics,
  computePhase7EvalMetrics,
  computePhase7Totals,
  useNorthstarPhase7Store,
} from '../store/useNorthstarPhase7Store';
import { useNorthstarPhase2Store } from '../store/useNorthstarPhase2Store';
import { useNorthstarPhase8Store } from '../store/useNorthstarPhase8Store';
import { isCohortPhaseUnlocked, subscribeCohortState } from '../store/cohortSync';
import { useSimulationStore } from '../store/useSimulationStore';
import { downloadNorthstarPhase7Pdf } from '../utils/northstarPhase7Pdf';

/** Speakers with a portrait; anyone else in the bank answers back with initials. */
const SPEAKERS: Partial<Record<string, CastId>> = {
  'Kavita Desai': 'kavita',
  'Imran Shaikh': 'imran',
  'Vikram Shah': 'vikram',
  'Ravi Menon': 'ravi',
  'Sneha Joshi': 'sneha',
  'Meera Iyer': 'meera',
  'Ankit Rao': 'ankit',
};

const field = 'rounded-xl border-2 border-[#E3EAE6] bg-white focus:border-[#0F766E] focus:outline-none';
const tile = `${card} p-3`;
const pickable = (on: boolean) =>
  on ? 'border-[#0B1F19] bg-[#EAF9F0] shadow-md' : 'border-[#E3EAE6] bg-white hover:border-[#0F766E]';
const ghostBtn =
  'inline-flex items-center justify-center gap-2 rounded-xl border-2 border-[#E3EAE6] bg-white px-4 py-2.5 text-sm font-bold text-[#0B1F19] hover:border-[#0B1F19] cursor-pointer';

const GuestReaction: React.FC<{ name: string; ok: boolean; text: string }> = ({ name, ok, text }) => (
  <motion.div
    key={text}
    initial={{ opacity: 0, x: -14 }}
    animate={{ opacity: 1, x: 0 }}
    className={`flex items-start gap-3 rounded-2xl p-3 ${ok ? 'bg-[#EAF9F0] text-[#0B3B2E]' : 'bg-[#FFF7E8] text-[#7c4a03]'}`}
  >
    <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#0B1F19] text-xs font-extrabold text-[#FFD43B]">
      {name.split(' ').map((w) => w[0]).join('')}
    </span>
    <div className="min-w-0 flex-1">
      <p className="text-[11px] font-bold uppercase tracking-wider">
        {name.split(' ')[0]} {ok ? 'is with you' : 'pushes back'}
      </p>
      <p className="text-[13px] font-semibold leading-snug">{text}</p>
      {!ok && <p className="mt-1 text-xs">Have another go.</p>}
    </div>
  </motion.div>
);

const McqBlock: React.FC<{ q: (typeof PHASE7_MCQS)[number] }> = ({ q }) => {
  const ans = useNorthstarPhase7Store((s) => s.mcqAnswers[q.id]);
  const submitMcq = useNorthstarPhase7Store((s) => s.submitMcq);
  const picked = ans?.selected;
  const ok = Boolean(ans?.isCorrectLatest);
  const speaker = SPEAKERS[q.speaker];
  const reply = picked ? (ok ? q.correctFeedback : q.optionExplanations[picked]) : '';

  return (
    <div className={`${card} space-y-3 p-4`}>
      <span className={eyebrow}>{q.title}</span>
      <p className="text-[15px] font-bold leading-snug text-[#0B1F19]">
        {q.speaker}: “{q.prompt}”
      </p>
      <div className="space-y-2">
        {(['A', 'B', 'C', 'D'] as Phase7McqOptionKey[]).map((key) => {
          const isSel = picked === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={isSel}
              onClick={() => submitMcq(q.id, key)}
              className={`group flex w-full items-center gap-3 rounded-xl border-2 p-3 text-left text-[13px] leading-snug transition-all cursor-pointer ${
                isSel
                  ? ok
                    ? 'border-[#16a34a] bg-[#EAF9F0] font-semibold text-[#0B3B2E]'
                    : 'border-[#f59e0b] bg-[#FFF7E8] font-semibold text-[#7c4a03]'
                  : 'border-[#E3EAE6] bg-white text-[#23352d] hover:-translate-y-px hover:border-[#0F766E] hover:shadow-md'
              }`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                  isSel
                    ? ok
                      ? 'bg-[#16a34a] text-white'
                      : 'bg-[#f59e0b] text-white'
                    : 'bg-[#F1F5F3] text-[#5b6b64] group-hover:bg-[#0F766E] group-hover:text-white'
                }`}
              >
                {isSel && ok ? <Check className="h-4 w-4" strokeWidth={3} /> : key}
              </span>
              <span>{q.options[key]}</span>
            </button>
          );
        })}
      </div>
      {picked &&
        (speaker ? (
          <Reaction who={speaker} ok={ok} text={reply} />
        ) : (
          <GuestReaction name={q.speaker} ok={ok} text={reply} />
        ))}
    </div>
  );
};

/** The same clock as the HUD, so it stays in sight while a mission is open. */
const DrawerClock: React.FC = () => {
  const remaining = useGameStore((s) => s.runs[7]?.remaining);
  if (remaining === undefined) return null;
  const late = remaining === 0;
  return (
    <span
      role="timer"
      aria-label={late ? 'Performance review has started' : `${formatClock(remaining)} until the Performance review`}
      className={`flex items-center gap-2 rounded-xl px-3 py-2 font-mono text-sm font-extrabold tabular-nums text-white ${
        remaining <= 180 ? 'animate-pulse bg-[#7a1c10]' : 'bg-[#0B1F19]'
      }`}
    >
      <Phone className="h-3.5 w-3.5 text-[#FFD43B]" />
      {late ? 'LIVE' : formatClock(remaining)}
    </span>
  );
};

export const NorthstarPhase7Overlay: React.FC = () => {
  const activeProject = useSimulationStore((s) => s.activeProject);
  const learnerName = useSimulationStore((s) => s.playerCustomization.displayName) || 'PM Learner';
  const interactWithCharacter = useSimulationStore((s) => s.interactWithCharacter);

  const p2 = useNorthstarPhase2Store();
  const p7 = useNorthstarPhase7Store();
  const p8Active = useNorthstarPhase8Store((s) => s.phase8Active);
  const totals = computePhase7Totals(p7);
  const evalMetrics = computePhase7EvalMetrics(p7.evalAssessments);
  const econ = computePhase7Economics(p7.econInputs);

  const [newNote, setNewNote] = useState('');
  const [logFilter, setLogFilter] = useState<'ALL' | 'ERRORS'>('ALL');
  const [cohortTick, setCohortTick] = useState(0);
  const [pillTopOffset, setPillTopOffset] = useState(124);
  const menuOpen = useGameStore((s) => s.menuOpen);
  const dialogueOpen = useSimulationStore((s) => Boolean(s.activeDialogueNodeId));

  useEffect(() => subscribeCohortState(() => setCohortTick((n) => n + 1)), []);

  useEffect(() => {
    if (typeof window === 'undefined' || activeProject !== 'northstar' || !p7.phase7Active || p8Active) return;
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
  }, [activeProject, p7.phase7Active, p8Active, p7.scene, menuOpen]);

  void cohortTick;
  const p8CohortUnlocked = isCohortPhaseUnlocked(8);
  const p8StoreLocked = useNorthstarPhase8Store((s) => s.phase8Locked);
  const p8LockedByInstructor = p7.phase8Locked || p8StoreLocked || !p8CohortUnlocked;
  const canEnterPhase8 = p7.instructorReviewed && p7.approvedForPhase8 && !p8LockedByInstructor;
  const phase8BlockReason =
    !p7.instructorReviewed || !p7.approvedForPhase8
      ? 'Phase 7 optimization review requires instructor approval first.'
      : p8LockedByInstructor
        ? 'Phase 8 is locked by your instructor. Wait for your instructor to unlock it.'
        : 'Go to Phase 8';

  const s2Mcqs = PHASE7_MCQS.filter((m) => m.scene === 2);
  const s3Mcqs = PHASE7_MCQS.filter((m) => m.scene === 3);
  const s4Mcqs = PHASE7_MCQS.filter((m) => m.scene === 4);
  const s5Mcqs = PHASE7_MCQS.filter((m) => m.scene === 5);
  const s6Mcqs = PHASE7_MCQS.filter((m) => m.scene === 6);
  const s7Mcqs = PHASE7_MCQS.filter((m) => m.scene === 7);
  const s8Mcqs = PHASE7_MCQS.filter((m) => m.scene === 8);
  const allMcqsDone = (list: typeof PHASE7_MCQS) =>
    list.every((m) => Boolean(p7.mcqAnswers[m.id]?.isCorrectLatest));

  if (activeProject !== 'northstar' || !p7.phase7Active || p8Active) return null;

  const handleNextStep = () => {
    const map: Record<number, () => void> = {
      1: () => {
        interactWithCharacter('arjun');
        p7.openDrawer('perf_review');
      },
      2: () => p7.openDrawer('metric_literacy'),
      3: () => {
        interactWithCharacter('karan');
        p7.openDrawer('observability_logs');
      },
      4: () => p7.openDrawer('eval_dataset'),
      5: () => {
        interactWithCharacter('arjun');
        p7.openDrawer('unit_economics');
      },
      6: () => p7.openDrawer('backlog_rice'),
      7: () => p7.openDrawer('improvement_exp'),
      8: () => {
        interactWithCharacter('ravi');
        p7.openDrawer('stakeholder_review');
      },
      9: () => p7.openDrawer(p7.approvedForPhase8 ? 'phase7_complete' : 'optimization_scorecard'),
    };
    (map[p7.scene] ?? map[1])();
  };

  const nextLabels: Record<number, string> = {
    1: 'Pilot Performance Review (Vikram)',
    2: 'Metric Literacy & Categorization',
    3: 'AI Observability Logs',
    4: '30-Case AI Evaluation Dataset',
    5: 'Unit Economics Calculator',
    6: 'RICE Optimization Backlog',
    7: 'Improvement Experiment',
    8: 'Stakeholder Performance Review',
    9: 'Optimization Report & Scorecard',
  };

  const drawerTitles: Record<Exclude<typeof p7.activeDrawer, null>, string> = {
    perf_review: 'Scene 01 · First Pilot Performance Review (Vikram)',
    metric_literacy: 'Scene 02 · Understanding Performance Metrics',
    observability_logs: 'Scene 03 · AI Observability & Execution Log Explorer',
    eval_dataset: 'Scene 04 · 30-Case AI Evaluation Dataset',
    unit_economics: 'Scene 05 · Unit Economics & Business Value',
    backlog_rice: 'Scene 06 · Product Optimization & RICE Prioritization',
    improvement_exp: 'Scene 07 · Continuous Improvement Experiment',
    stakeholder_review: 'Scene 08 · Stakeholder Performance Review',
    optimization_scorecard: 'Scene 09 · Optimization Report & Scorecard',
    phase7_complete: 'Phase 7 Approved · Ready for Project Closure',
    p7_notes_drawer: 'Phase 7 Notes',
  };

  const rail: Record<Exclude<typeof p7.activeDrawer, null>, { who: CastId; quote: string }> = {
    perf_review: { who: 'vikram', quote: 'Speed is one thing. Value is another.' },
    metric_literacy: { who: 'ravi', quote: 'Say what each number is before you say what it means.' },
    observability_logs: { who: 'ankit', quote: 'Open the run. Don’t guess at the cause.' },
    eval_dataset: { who: 'ankit', quote: 'Your verdict, case by case.' },
    unit_economics: { who: 'vikram', quote: 'Walk me through the money, assumption by assumption.' },
    backlog_rice: { who: 'sneha', quote: 'Show me what you would fix first, and why.' },
    improvement_exp: { who: 'ankit', quote: 'Write the test so someone else could run it.' },
    stakeholder_review: { who: 'ravi', quote: 'The room is yours. Keep it straight.' },
    optimization_scorecard: { who: 'you', quote: 'This is what goes on record.' },
    phase7_complete: { who: 'you', quote: 'This is what goes on record.' },
    p7_notes_drawer: { who: 'you', quote: 'Good PMs keep receipts.' },
  };
  const person = p7.activeDrawer ? rail[p7.activeDrawer] : null;

  const filteredLogs =
    logFilter === 'ERRORS'
      ? PHASE7_EXECUTION_LOGS.filter((l) => l.finalStatus !== 'Completed')
      : PHASE7_EXECUTION_LOGS;

  return (
    <>
      {p7.phase7Paused && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#04120E]/85 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md space-y-3 rounded-3xl bg-[#0B1F19] p-6 text-center text-white shadow-2xl">
            <PauseCircle className="mx-auto h-10 w-10 text-[#FFD43B]" />
            <h3 className="text-lg font-extrabold">Phase 7 Paused by Instructor</h3>
            <p className="text-xs text-white/70">
              Performance Monitoring &amp; Optimization is paused for instructor debrief.
            </p>
          </div>
        </div>
      )}

      {/* Phase 7 pill. Under the classic bars it is measured; in the game HUD it sits below the clock. */}
      <div
        data-testid="phase7-action-pill"
        style={menuOpen ? { top: `${pillTopOffset}px` } : undefined}
        className={actionBarClass(menuOpen, dialogueOpen)}
      >
        {p7.practiceMode && (
          <span data-keep className="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[10px] font-extrabold uppercase tracking-wider">
            Practice Mode (Prior Phase Unapproved)
          </span>
        )}
        <span className="px-2.5 py-1 rounded-lg bg-white/10 text-[#FFD43B] text-[11px] font-bold">
          Phase 7 · Scene {String(p7.scene).padStart(2, '0')}/09
        </span>
        <span className="text-xs font-bold text-white/90 px-1">Score: {totals.total}/100</span>
        <button
          type="button"
          onClick={handleNextStep}
          className="px-3.5 py-1.5 rounded-xl bg-[#FFD43B] hover:bg-[#ffdc5c] text-[#0B1F19] font-bold text-xs flex items-center gap-1.5 cursor-pointer"
        >
          {nextLabels[p7.scene] ?? 'Continue Phase 7'}
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => p7.openDrawer('p7_notes_drawer')}
          className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
        >
          <NotebookPen className="w-3.5 h-3.5 text-[#FFD43B]" />
          Notes ({p7.notes.length})
        </button>
        <button
          type="button"
          onClick={p7.exitToPhase6}
          className="px-2.5 py-1 rounded-lg border border-white/15 text-white/70 hover:text-white text-[11px] font-semibold cursor-pointer"
        >
          Phase 6
        </button>
        <button
          type="button"
          disabled={!canEnterPhase8}
          title={phase8BlockReason}
          onClick={() => {
            if (!canEnterPhase8) return;
            const res = useNorthstarPhase8Store.getState().enterPhase8(false);
            if (res.entered) p7.closeDrawer();
          }}
          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 ${
            canEnterPhase8
              ? 'bg-[#4ADE80] text-[#0B1F19] cursor-pointer'
              : 'bg-white/5 text-white/35 cursor-not-allowed'
          }`}
        >
          Go to Phase 8
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>

      {/* Modal Drawer */}
      {p7.activeDrawer && person && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#04120E]/70 p-3 backdrop-blur-sm sm:p-6"
        >
          <motion.div
            key={p7.activeDrawer}
            role="dialog"
            aria-label={drawerTitles[p7.activeDrawer]}
            initial={{ y: 24, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            transition={{ type: 'spring', damping: 24, stiffness: 260 }}
            className="flex h-[92vh] max-h-[860px] w-full max-w-[1120px] overflow-hidden rounded-3xl bg-[#F6F8F7] shadow-2xl"
          >
            {/* Left rail: who you are talking to */}
            <aside className="relative hidden w-[248px] shrink-0 flex-col overflow-hidden bg-[#0B1F19] p-5 text-white md:flex">
              <div className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-[#0F766E]/40 blur-3xl" />
              <div className="relative">
                <Portrait who={person.who} size={88} />
                <p className="mt-3 text-base font-bold">{person.who === 'you' ? learnerName : CAST[person.who].name}</p>
                <p className="text-xs text-white/55">{CAST[person.who].role}</p>
                <p className="mt-4 rounded-2xl rounded-tl-md bg-white/10 p-3.5 text-[13px] leading-relaxed text-white/90">“{person.quote}”</p>
              </div>
              <div className="relative mt-auto space-y-3">
                <p className="text-sm font-bold">Mission {p7.scene} of 9</p>
                <div className="flex gap-1" aria-hidden>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                    <span
                      key={n}
                      className={`h-1.5 flex-1 rounded-full ${n < p7.scene || p7.scene === 9 ? 'bg-[#4ADE80]' : n === p7.scene ? 'bg-[#FFD43B]' : 'bg-white/15'}`}
                    />
                  ))}
                </div>
              </div>
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">
              <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E3EAE6] bg-white px-4 py-3 sm:px-6 sm:py-4">
                <div className="min-w-0">
                  <p className={eyebrow}>
                    Northstar Bank × Sahyadri Tech · Phase 7: Performance Monitoring &amp; Optimization
                  </p>
                  <h2 className="text-lg font-extrabold tracking-tight text-[#0B1F19]">{drawerTitles[p7.activeDrawer]}</h2>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {p7.scene < 9 && <DrawerClock />}
                  <button
                    type="button"
                    onClick={p7.closeDrawer}
                    aria-label="Close"
                    className="rounded-xl bg-[#F1F5F3] p-2.5 text-[#0B1F19] hover:bg-[#E3EAE6] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </header>

              <div className="flex-1 space-y-4 overflow-y-auto overflow-x-hidden p-4 text-[13px] text-[#23352d] sm:p-6">
              {/* SCENE 01: PILOT PERFORMANCE REVIEW */}
              {p7.activeDrawer === 'perf_review' && (
                <div className="space-y-4">
                  <div className="rounded-3xl bg-[#0B1F19] p-5 text-white">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#FFD43B]">Vikram Shah (Finance &amp; Operations Review):</p>
                    <p className="mt-1 text-base font-bold leading-snug">
                      “We have introduced an AI solution, but how do we know whether it has actually created business value? Show me the evidence.”
                    </p>
                  </div>
                  <div className="rounded-xl border-l-4 border-[#FFD43B] bg-[#FFFBEA] p-3">
                    <strong>Simulated Pilot Data Notice:</strong> Values below are illustrative simulated pilot observations compared against the Charter baseline ({p2.charter.objectives || '72h -> <=4h TAT, <=$12 cost, 0 fraud misses'}). The pilot improved speed and cost significantly, <strong>but has NOT yet met every business target</strong>.
                  </div>
                  <div className={`${card} overflow-x-auto`}>
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-[#0B1F19] text-[#FFD43B]">
                        <tr>
                          <th className="p-2.5">Metric</th>
                          <th className="p-2.5">Before (Baseline)</th>
                          <th className="p-2.5">Simulated Pilot</th>
                          <th className="p-2.5">Approved Target</th>
                          <th className="p-2.5">Assessment</th>
                        </tr>
                      </thead>
                      <tbody>
                        {PHASE7_PILOT_METRICS.map((m) => (
                          <tr key={m.metric} className="border-b border-slate-100">
                            <td className="p-2.5 font-bold">{m.metric}</td>
                            <td className="p-2.5">{m.before}</td>
                            <td className="p-2.5 font-bold text-[#0F766E]">{m.pilot}</td>
                            <td className="p-2.5">{m.target}</td>
                            <td className="p-2.5">{m.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        p7.unlockScene(2);
                        p7.openDrawer('metric_literacy');
                      }}
                      className={primaryBtn(true)}
                    >
                      Understanding Performance Metrics (Scene 02)
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* SCENE 02: METRIC LITERACY */}
              {p7.activeDrawer === 'metric_literacy' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {PHASE7_METRIC_DEFINITIONS.map((d) => (
                      <div key={d.term} className={tile}>
                        <p className="font-bold text-[#0B1F19]">{d.term}</p>
                        <p className="text-[11px] mt-0.5">{d.desc}</p>
                      </div>
                    ))}
                  </div>
                  <div className={`${card} space-y-2 p-4`}>
                    <p className={eyebrow}>Categorize Pilot Metrics</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {PHASE7_CATEGORIZABLE_METRICS.map((m) => (
                        <div key={m.id} className="flex items-center justify-between gap-2 rounded-xl bg-[#F6F8F7] p-2.5">
                          <span className="font-semibold">{m.name}</span>
                          <select
                            value={p7.metricCategories[m.id] ?? ''}
                            onChange={(e) => p7.setMetricCategory(m.id, e.target.value)}
                            className={`${field} p-1.5`}
                          >
                            <option value="">Select category...</option>
                            {PHASE7_METRIC_CATEGORIES.map((c) => (
                              <option key={c} value={c}>{c}</option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2.5">{s2Mcqs.map((q) => <McqBlock key={q.id} q={q} />)}</div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={!allMcqsDone(s2Mcqs)}
                      onClick={() => {
                        p7.unlockScene(3);
                        p7.openDrawer('observability_logs');
                      }}
                      className={primaryBtn(Boolean(allMcqsDone(s2Mcqs)))}
                    >
                      AI Observability &amp; Logs (Scene 03)
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* SCENE 03: AI OBSERVABILITY & LOG EXPLORER */}
              {p7.activeDrawer === 'observability_logs' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-bold text-[#0B1F19]">Simulated Execution Log Explorer (Select failing logs to investigate)</p>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setLogFilter('ALL')}
                        className={`px-3 py-1 rounded-lg border font-bold cursor-pointer ${logFilter === 'ALL' ? 'border-[#0B1F19] bg-[#0B1F19] text-white' : 'bg-white border-[#E3EAE6]'}`}
                      >
                        All ({PHASE7_EXECUTION_LOGS.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setLogFilter('ERRORS')}
                        className={`px-3 py-1 rounded-lg border font-bold cursor-pointer ${logFilter === 'ERRORS' ? 'border-[#7a1c10] bg-[#7a1c10] text-white' : 'bg-white border-[#E3EAE6]'}`}
                      >
                        Errors / Corrections ({PHASE7_EXECUTION_LOGS.filter((l) => l.finalStatus !== 'Completed').length})
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {filteredLogs.map((l) => {
                      const checked = p7.investigatedLogIds.includes(l.id);
                      return (
                        <div key={l.id} className={`${card} space-y-1 p-3 ${checked ? '!border-[#86d5a5]' : ''}`}>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono font-bold text-[#0B1F19]">{l.id} · {l.category} · {l.model}</span>
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] text-slate-500">{l.tokensIn}+{l.tokensOut} tok · {l.latencyMs}ms · Schema: {l.schemaValid ? 'Valid' : 'Invalid'}</span>
                              <button
                                type="button"
                                onClick={() => p7.toggleInvestigatedLog(l.id)}
                                className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                                  checked ? 'bg-[#EAF9F0] text-[#0B3B2E]' : 'bg-[#0B1F19] text-[#FFD43B]'
                                }`}
                              >
                                {checked ? 'Investigated ✓' : 'Mark Investigated'}
                              </button>
                            </div>
                          </div>
                          <p>Path: {l.path} | Human: {l.humanApproval} | Status: <strong>{l.finalStatus}</strong></p>
                          {l.errorDetail !== 'None' && <p className="text-rose-700 font-semibold">Detail: {l.errorDetail}</p>}
                        </div>
                      );
                    })}
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Root-cause findings from EXE-902 (incorrect classification) & EXE-903 (retrieval failure) (min 15 chars)..."
                    value={p7.logInvestigationNote}
                    onChange={(e) => p7.setLogInvestigationNote(e.target.value)}
                    className={`${field} w-full p-3`}
                  />
                  <div className="space-y-2.5">{s3Mcqs.map((q) => <McqBlock key={q.id} q={q} />)}</div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={p7.investigatedLogIds.length < 2 || p7.logInvestigationNote.trim().length < 15 || !allMcqsDone(s3Mcqs)}
                      onClick={() => {
                        p7.unlockScene(4);
                        p7.openDrawer('eval_dataset');
                      }}
                      className={primaryBtn(Boolean(p7.investigatedLogIds.length >= 2 && p7.logInvestigationNote.trim().length >= 15 && allMcqsDone(s3Mcqs)))}
                    >
                      30-Case Evaluation Dataset (Scene 04)
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* SCENE 04: 30-CASE EVALUATION DATASET */}
              {p7.activeDrawer === 'eval_dataset' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div className={tile}>
                      <span className="text-slate-500">Evaluated</span>
                      <p className="font-bold text-sm">{evalMetrics.evaluated} / {evalMetrics.totalCases}</p>
                    </div>
                    <div className={tile}>
                      <span className="text-slate-500">Matches</span>
                      <p className="font-bold text-sm text-[#0B1F19]">{evalMetrics.matches}</p>
                    </div>
                    <div className={tile}>
                      <span className="text-slate-500">Mismatches</span>
                      <p className="font-bold text-sm text-rose-700">{evalMetrics.mismatches}</p>
                    </div>
                    <div className={tile}>
                      <span className="text-slate-500">Measured Accuracy</span>
                      <p className="font-bold text-sm">{evalMetrics.accuracyPct}%</p>
                    </div>
                  </div>
                  <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2">
                    Metrics are calculated strictly from your actual assessment inputs below (unassessed cases earn 0 marks). Simulated dataset evaluation is separate from externally verified live n8n executions.
                  </p>
                  <div
                    data-testid="phase7-sop-reconciliation-note"
                    className="text-[11px] text-rose-950 bg-rose-50 border border-rose-200 rounded-lg p-2.5"
                  >
                    <strong>SOP-FRD-901 vs EV-23/EV-26 Reconciliation Notice:</strong> {PHASE7_SOP_RECONCILIATION_NOTE}
                  </div>
                  <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                    {PHASE7_EVAL_DATASET.map((c) => {
                      const rec = p7.evalAssessments[c.id];
                      return (
                        <div key={c.id} className={`${card} grid grid-cols-1 items-center gap-2 p-3 sm:grid-cols-12`}>
                          <div className="sm:col-span-6">
                            <p className="font-bold text-[#0B1F19]">{c.id} · {c.category}</p>
                            <p className="text-[11px]">{c.scenario}</p>
                            <p className="text-[10px] text-slate-500">Expected: {c.expectedClass} → {c.expectedRouting} ({c.expectedApproval}, {c.expectedPolicy})</p>
                            <p className="text-[10px] text-[#0F766E]">Simulated Output: {c.simulatedModelOutput}</p>
                            {c.reconciliationFlag && (
                              <p className="text-[10px] font-bold text-rose-800 bg-rose-50 border border-rose-200 rounded px-1.5 py-0.5 mt-1 inline-block">
                                ⚠ {c.reconciliationFlag}
                              </p>
                            )}
                          </div>
                          <div className="sm:col-span-3">
                            <select
                              value={rec?.verdict ?? ''}
                              onChange={(e) => p7.setEvalCase(c.id, e.target.value as EvalVerdict)}
                              className={`${field} w-full p-1.5`}
                            >
                              <option value="">Verdict...</option>
                              <option value="Match">Match</option>
                              <option value="Mismatch">Mismatch</option>
                              <option value="Needs Review">Needs Review</option>
                            </select>
                          </div>
                          <div className="sm:col-span-3">
                            <input
                              value={rec?.note ?? ''}
                              onChange={(e) => p7.setEvalCase(c.id, rec?.verdict ?? '', e.target.value)}
                              placeholder="Eval note..."
                              className={`${field} w-full px-2 py-1.5`}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="space-y-2.5">{s4Mcqs.map((q) => <McqBlock key={q.id} q={q} />)}</div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={evalMetrics.evaluated < 15 || !allMcqsDone(s4Mcqs)}
                      onClick={() => {
                        p7.unlockScene(5);
                        p7.openDrawer('unit_economics');
                      }}
                      className={primaryBtn(Boolean(evalMetrics.evaluated >= 15 && allMcqsDone(s4Mcqs)))}
                    >
                      Unit Economics Calculator (Scene 05)
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* SCENE 05: UNIT ECONOMICS */}
              {p7.activeDrawer === 'unit_economics' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(
                      [
                        ['monthlyVolume', 'Monthly Volume'],
                        ['prevManualCostPerComplaint', 'Prev Manual Cost ($)'],
                        ['newHumanReviewCostPerComplaint', 'New Human Review ($)'],
                        ['aiTokenCostPerComplaint', 'AI Token Cost ($)'],
                        ['monthlyInfraCost', 'Infra Cost ($/mo)'],
                        ['monthlyEscalationCost', 'Escalation Cost ($/mo)'],
                        ['monthlyMaintenanceCost', 'Maintenance ($/mo)'],
                        ['oneTimeImplementationCost', 'One-Time Setup ($)'],
                      ] as const
                    ).map(([k, label]) => (
                      <div key={k}>
                        <label className="font-semibold text-[11px]">{label}</label>
                        <input
                          type="number"
                          value={p7.econInputs[k]}
                          onChange={(e) => p7.updateEconInputs({ [k]: Math.max(0, Number(e.target.value) || 0) })}
                          className={`${field} mt-0.5 w-full px-2 py-1.5`}
                        />
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
                      <span className="text-slate-600 flex items-center gap-1"><Calculator className="w-3 h-3" /> Cost / Complaint</span>
                      <p className="font-bold text-sm text-[#0B1F19]">${econ.costPerComplaint.toFixed(2)}</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
                      <span className="text-slate-600">Monthly / Annual Savings</span>
                      <p className="font-bold text-sm text-[#0B1F19]">${Math.round(econ.monthlySavings).toLocaleString()} / ${Math.round(econ.annualizedSavings).toLocaleString()}</p>
                    </div>
                    <div className={tile}>
                      <span className="text-slate-600">Payback / ROI</span>
                      <p className="font-bold text-sm">{Number.isFinite(econ.paybackMonths) ? `${econ.paybackMonths.toFixed(1)} mo` : 'N/A'} · {econ.roiPct.toFixed(0)}%</p>
                    </div>
                    <div className={tile}>
                      <span className="text-slate-600">Break-Even Volume</span>
                      <p className="font-bold text-sm">{Number.isFinite(econ.breakEvenVolume) ? `${econ.breakEvenVolume}/mo` : 'N/A'}</p>
                    </div>
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Distinguish operational capacity released (analysts freed) from realized cash savings (min 15 chars)..."
                    value={p7.econInputs.capacityVsCashNote}
                    onChange={(e) => p7.updateEconInputs({ capacityVsCashNote: e.target.value })}
                    className={`${field} w-full p-3`}
                  />
                  <div className="space-y-2.5">{s5Mcqs.map((q) => <McqBlock key={q.id} q={q} />)}</div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={p7.econInputs.capacityVsCashNote.trim().length < 15 || !allMcqsDone(s5Mcqs)}
                      onClick={() => {
                        p7.unlockScene(6);
                        p7.openDrawer('backlog_rice');
                      }}
                      className={primaryBtn(Boolean(p7.econInputs.capacityVsCashNote.trim().length >= 15 && allMcqsDone(s5Mcqs)))}
                    >
                      RICE Backlog Prioritization (Scene 06)
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* SCENE 06: BACKLOG & RICE */}
              {p7.activeDrawer === 'backlog_rice' && (
                <div className="space-y-4">
                  <p className="rounded-xl border-l-4 border-[#FFD43B] bg-[#FFFBEA] p-3 text-xs">
                    <strong>RICE = (Reach × Impact × Confidence) / Effort.</strong> Safety-critical fixes must be prioritized over ordinary feature improvements.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {PHASE7_BACKLOG_ITEMS.map((item) => {
                      const rice = ((item.reach * item.impact * item.confidence) / item.effort).toFixed(1);
                      const sel = p7.selectedBacklogIds.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={sel}
                          onClick={() => p7.toggleBacklogItem(item.id)}
                          className={`rounded-2xl border-2 p-3 text-left transition-all cursor-pointer ${pickable(sel)}`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-[#0B1F19]">{item.title}</span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100">RICE: {rice}</span>
                          </div>
                          {item.safetyCritical && (
                            <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 text-[10px] font-bold">
                              Safety-Critical Fix
                            </span>
                          )}
                          <p className="text-[11px] text-slate-600 mt-1">{item.note}</p>
                        </button>
                      );
                    })}
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Justify trade-offs and why safety-critical items take priority (min 12 chars)..."
                    value={p7.backlogJustification}
                    onChange={(e) => p7.setBacklogJustification(e.target.value)}
                    className={`${field} w-full p-3`}
                  />
                  <div className="space-y-2.5">{s6Mcqs.map((q) => <McqBlock key={q.id} q={q} />)}</div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={p7.selectedBacklogIds.length < 3 || p7.backlogJustification.trim().length < 12 || !allMcqsDone(s6Mcqs)}
                      onClick={() => {
                        p7.unlockScene(7);
                        p7.openDrawer('improvement_exp');
                      }}
                      className={primaryBtn(Boolean(p7.selectedBacklogIds.length >= 3 && p7.backlogJustification.trim().length >= 12 && allMcqsDone(s6Mcqs)))}
                    >
                      Continuous Improvement Experiment (Scene 07)
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* SCENE 07: IMPROVEMENT EXPERIMENT */}
              {p7.activeDrawer === 'improvement_exp' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {PHASE7_EXPERIMENT_CONFIGS.map((cfg) => (
                      <button
                        key={cfg.id}
                        type="button"
                        disabled={!cfg.governanceCompliant}
                        onClick={() => p7.setExperimentConfig(cfg.id)}
                        className={`rounded-2xl border-2 p-3 text-left transition-all ${
                          !cfg.governanceCompliant
                            ? 'bg-rose-50 border-rose-200 text-rose-800 opacity-75 cursor-not-allowed'
                            : `cursor-pointer ${pickable(p7.selectedExperimentConfig === cfg.id)}`
                        }`}
                      >
                        <p className="font-bold">{cfg.label}</p>
                        <p className="text-[11px] mt-0.5">Accuracy: {cfg.accuracy} · TAT: {cfg.tat} · Cost: {cfg.cost} · Review: {cfg.humanReview}</p>
                        <p className="text-[10px] mt-1 font-semibold">{cfg.note}</p>
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(
                      [
                        ['hypothesis', 'Hypothesis'],
                        ['independentVar', 'Independent Variable'],
                        ['baseline', 'Baseline'],
                        ['successMetric', 'Success Metric'],
                        ['guardrailMetric', 'Guardrail Metric'],
                        ['evalSample', 'Evaluation Sample'],
                        ['acceptanceThreshold', 'Acceptance Threshold'],
                        ['decisionCriteria', 'Decision Criteria'],
                      ] as const
                    ).map(([k, label]) => (
                      <div key={k}>
                        <label className="font-semibold text-[11px]">{label}</label>
                        <input
                          value={p7.experimentDesign[k]}
                          onChange={(e) => p7.updateExperimentDesign({ [k]: e.target.value })}
                          placeholder={`Specify ${label.toLowerCase()}...`}
                          className={`${field} mt-0.5 w-full px-2 py-1.5`}
                        />
                      </div>
                    ))}
                  </div>
                  <div className="space-y-2.5">{s7Mcqs.map((q) => <McqBlock key={q.id} q={q} />)}</div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={!p7.selectedExperimentConfig || Object.values(p7.experimentDesign).some((v) => v.trim().length < 6) || !allMcqsDone(s7Mcqs)}
                      onClick={() => {
                        p7.unlockScene(8);
                        p7.openDrawer('stakeholder_review');
                      }}
                      className={primaryBtn(Boolean(p7.selectedExperimentConfig && Object.values(p7.experimentDesign).every((v) => v.trim().length >= 6) && allMcqsDone(s7Mcqs)))}
                    >
                      Stakeholder Performance Review (Scene 08)
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* SCENE 08: STAKEHOLDER PERFORMANCE REVIEW */}
              {p7.activeDrawer === 'stakeholder_review' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(
                      [
                        ['whatImproved', 'What Improved'],
                        ['targetsMissed', 'Which Targets Were Missed'],
                        ['identifiedRisks', 'Identified Risks'],
                        ['recommendedImprovements', 'Recommended Improvements'],
                        ['expectedImpact', 'Expected Business Impact'],
                        ['requiredResources', 'Required Resources'],
                      ] as const
                    ).map(([k, label]) => (
                      <div key={k}>
                        <label className="font-semibold text-[11px]">{label}</label>
                        <input
                          value={p7.stakeholderComm[k]}
                          onChange={(e) => p7.updateStakeholderComm({ [k]: e.target.value })}
                          placeholder={`Enter ${label.toLowerCase()}...`}
                          className={`${field} mt-0.5 w-full px-2 py-1.5`}
                        />
                      </div>
                    ))}
                  </div>
                  <div>
                    <label className="font-semibold text-[11px]">Pilot Expansion Recommendation</label>
                    <select
                      value={p7.stakeholderComm.expandPilotDecision}
                      onChange={(e) => p7.updateStakeholderComm({ expandPilotDecision: e.target.value as typeof p7.stakeholderComm.expandPilotDecision })}
                      className={`${field} mt-0.5 w-full p-2`}
                    >
                      <option value="">Select recommendation...</option>
                      <option value="Hold & Optimize First">Hold Expansion — Improve Accuracy &amp; Re-validate First</option>
                      <option value="Expand Now">Expand Immediately Across All 59 Analysts</option>
                    </select>
                  </div>
                  <div className="space-y-2.5">{s8Mcqs.map((q) => <McqBlock key={q.id} q={q} />)}</div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={!allMcqsDone(s8Mcqs)}
                      onClick={() => {
                        p7.unlockScene(9);
                        p7.openDrawer('optimization_scorecard');
                      }}
                      className={primaryBtn(Boolean(allMcqsDone(s8Mcqs)))}
                    >
                      Optimization Report &amp; Scorecard (Scene 09)
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* SCENE 09 & COMPLETE */}
              {(p7.activeDrawer === 'optimization_scorecard' || p7.activeDrawer === 'phase7_complete') && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                    <div className={tile}>
                      <span className="text-slate-500">Metrics (Q1–Q5)</span>
                      <p className="font-bold text-sm">{totals.metricLiteracyPoints}/20</p>
                    </div>
                    <div className={tile}>
                      <span className="text-slate-500">Logs (Q6–Q10)</span>
                      <p className="font-bold text-sm">{totals.perfObservabilityMcqPoints}/10</p>
                    </div>
                    <div className={tile}>
                      <span className="text-slate-500">Eval (Q11–Q15)</span>
                      <p className="font-bold text-sm">{totals.modelEvalMcqPoints}/10</p>
                    </div>
                    <div className={tile}>
                      <span className="text-slate-500">Econ (Q16–Q20)</span>
                      <p className="font-bold text-sm">{totals.unitEconMcqPoints}/10</p>
                    </div>
                    <div className={tile}>
                      <span className="text-slate-500">Opt (Q21–Q25)</span>
                      <p className="font-bold text-sm">{totals.optimizationMcqPoints}/10</p>
                    </div>
                    <div className={tile}>
                      <span className="text-slate-500">Practicals Q26–28*</span>
                      <p className="font-bold text-sm">{totals.q26Points + totals.q27Points + totals.q28Points}/40</p>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    *Practicals (Q26 Logs/Eval: {totals.q26Points}/20 · Q27 Econ: {totals.q27Points}/10 · Q28 Backlog/Exp: {totals.q28Points}/10) are provisional pending instructor review.
                  </p>
                  <div className="flex flex-wrap items-center gap-5 rounded-3xl bg-[#0B1F19] p-5 text-white">
                    <ScoreRing value={totals.total} size={72} />
                    <div className="min-w-[220px] flex-1 space-y-1">
                    <p className="flex items-center gap-1.5 text-base font-extrabold">
                      <BarChart3 className="w-4 h-4 text-[#FFD43B]" /> Phase 7 Status: {p7.approvedForPhase8 ? 'Approved for Phase 8 Closure' : p7.reportSubmitted ? 'Submitted — Awaiting Instructor Approval' : 'Draft'}
                    </p>
                    {p7.instructorFeedback && <p className="text-white/85"><strong>Instructor Feedback:</strong> {p7.instructorFeedback}</p>}
                    {p7.approvedForPhase8 && (
                      <p className="text-[#4ADE80] font-semibold flex items-center gap-1 mt-1">
                        <CheckCircle2 className="w-4 h-4" /> Phase 8 Unlocked! Proceed to Project Closure &amp; Client Handover.
                      </p>
                    )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => downloadNorthstarPhase7Pdf(learnerName, p7)}
                      className={ghostBtn}
                    >
                      <Download className="w-4 h-4 text-[#0F766E]" />
                      Download AI Performance &amp; Impact Report PDF
                    </button>
                    <button
                      type="button"
                      disabled={!canEnterPhase8}
                      title={phase8BlockReason}
                      onClick={() => {
                        if (!canEnterPhase8) return;
                        const res = useNorthstarPhase8Store.getState().enterPhase8(false);
                        if (res.entered) p7.closeDrawer();
                      }}
                      className={primaryBtn(canEnterPhase8)}
                    >
                      Enter Phase 8 — Project Closure
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    {!p7.approvedForPhase8 && (
                      <button
                        type="button"
                        onClick={() => p7.submitOptimizationReport()}
                        className="rounded-xl bg-[#0B1F19] px-5 py-3 text-sm font-bold text-white hover:bg-[#12332a] cursor-pointer"
                      >
                        Submit Optimization Report
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* NOTES DRAWER */}
              {p7.activeDrawer === 'p7_notes_drawer' && (
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <input
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      placeholder="Add Phase 7 performance/economics note..."
                      className={`${field} flex-1 px-3 py-2`}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newNote.trim()) return;
                        p7.addNote(`Scene ${p7.scene}`, newNote.trim());
                        setNewNote('');
                      }}
                      className={primaryBtn(true)}
                    >
                      Save Note
                    </button>
                  </div>
                  {p7.notes.map((n) => (
                    <div key={n.id} className={`${card} flex justify-between gap-2 p-3`}>
                      <span><strong>[{n.source}]</strong> {n.text}</span>
                      <button type="button" onClick={() => p7.removeNote(n.id)} className="text-rose-600 cursor-pointer">Delete</button>
                    </div>
                  ))}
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
