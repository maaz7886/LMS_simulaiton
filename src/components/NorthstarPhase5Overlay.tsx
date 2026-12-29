import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Database,
  Download,
  ExternalLink,
  FileJson,
  Lock,
  NotebookPen,
  PauseCircle,
  Phone,
  Play,
  Plus,
  RotateCcw,
  Send,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  PHASE5_BRANCH_PATHS,
  PHASE5_CERTIFICATIONS,
  PHASE5_HITL_SCENARIOS,
  PHASE5_HYPOTHETICAL_MODELS,
  PHASE5_MCQS,
  PHASE5_N8N_CONCEPTS,
  PHASE5_READINESS_CHECKLIST,
  PHASE5_SAMPLE_INTAKE_PAYLOAD,
  PHASE5_SYNTHETIC_DATASETS,
  PHASE5_TEST_CASES,
  PHASE5_UAT_CHECKLIST,
  Phase5Mcq,
  Phase5McqOptionKey,
} from '../data/northstarPhase5Data';
import { useNorthstarPhase2Store } from '../store/useNorthstarPhase2Store';
import { useNorthstarPhase3Store } from '../store/useNorthstarPhase3Store';
import { useNorthstarPhase4Store } from '../store/useNorthstarPhase4Store';
import {
  DefectItem,
  Phase5DrawerMode,
  TestCaseExecutionRecord,
  computePhase5Totals,
  useNorthstarPhase5Store,
} from '../store/useNorthstarPhase5Store';
import { useNorthstarPhase6Store } from '../store/useNorthstarPhase6Store';
import { isCohortPhaseUnlocked, subscribeCohortState } from '../store/cohortSync';
import { useSimulationStore } from '../store/useSimulationStore';
import { downloadNorthstarPhase5Pdf } from '../utils/northstarPhase5Pdf';
import { PHASE5_SCRIPT } from '../data/game/phase5';
import { formatClock, useGameStore } from '../store/useGameStore';
import { Confetti } from './phase1/GameLayer';
import { CAST, CastId, Portrait, Reaction, ScoreRing, card, eyebrow, primaryBtn } from './phase1/ui';
import { actionBarClass } from './game/actionBar';

const field = 'w-full rounded-xl border-2 border-[#E3EAE6] bg-white px-3 py-2 text-[13px] focus:border-[#0F766E] focus:outline-none';
const cellField = 'rounded-lg border-2 border-[#E3EAE6] bg-white px-2 py-1.5 focus:border-[#0F766E] focus:outline-none';

const SPEAKERS: Record<string, CastId | undefined> = {
  'Kavita Desai': 'kavita',
  'Imran Shaikh': 'imran',
  'Ravi Menon': 'ravi',
  'Vikram Shah': 'vikram',
  'Meera Iyer': 'meera',
  'Anjali Mehta': 'anjali',
  'Ankit Rao': 'ankit',
  'Sneha Joshi': 'sneha',
};

/** The person who asked answers back. */
const Answer: React.FC<{ speaker: string; ok: boolean; text: string }> = ({ speaker, ok, text }) => {
  const who = SPEAKERS[speaker];
  if (who) return <Reaction who={who} ok={ok} text={text} />;
  const [first, last] = speaker.split(' ');
  return (
    <motion.div
      key={text}
      initial={{ opacity: 0, x: -14 }}
      animate={{ opacity: 1, x: 0 }}
      className={`flex items-start gap-3 rounded-2xl p-3 ${ok ? 'bg-[#EAF9F0] text-[#0B3B2E]' : 'bg-[#FFF7E8] text-[#7c4a03]'}`}
    >
      <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#0B1F19] text-xs font-extrabold text-[#FFD43B]">
        {first[0]}
        {last?.[0]}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-bold uppercase tracking-wider">
          {first} {ok ? 'is with you' : 'pushes back'}
        </p>
        <p className="text-[13px] font-semibold leading-snug">{text}</p>
        {!ok && <p className="mt-1 text-xs">Have another go.</p>}
      </div>
    </motion.div>
  );
};

const Phase5McqCard: React.FC<{ q: Phase5Mcq }> = ({ q }) => {
  const ans = useNorthstarPhase5Store((s) => s.mcqAnswers[q.id]);
  const submitMcq = useNorthstarPhase5Store((s) => s.submitMcq);
  const picked = ans?.latestAttempt ?? null;
  const ok = ans?.isCorrectLatest ?? false;

  return (
    <div className={`${card} space-y-3 p-4`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className={eyebrow}>Your call · {q.title}</span>
        <span className="text-[10px] font-semibold text-[#8a9a92]">{q.competencyLabel}</span>
      </div>
      <p className="text-[15px] font-bold leading-snug text-[#0B1F19]">
        {q.speaker}: “{q.prompt}”
      </p>
      <div className="space-y-2">
        {(['A', 'B', 'C', 'D'] as Phase5McqOptionKey[]).map((key) => {
          const isSel = picked === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={isSel}
              onClick={() => submitMcq(q.id, key)}
              className={`group flex w-full cursor-pointer items-center gap-3 rounded-xl border-2 p-3 text-left text-[13px] leading-snug transition-all ${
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
                {key}
              </span>
              <span>{q.options[key]}</span>
            </button>
          );
        })}
      </div>
      {ans && picked && <Answer speaker={q.speaker} ok={ok} text={ok ? q.correctFeedback : q.optionExplanations[picked]} />}
    </div>
  );
};

/** A line from someone in the room. */
const Says: React.FC<{ who: CastId; heading: React.ReactNode; urgent?: boolean; children: React.ReactNode }> = ({
  who,
  heading,
  urgent,
  children,
}) => (
  <motion.div
    initial={{ opacity: 0, x: -14 }}
    animate={{ opacity: 1, x: 0 }}
    className={`flex items-start gap-3 rounded-2xl border-l-4 bg-white p-4 shadow-sm ${urgent ? 'border-[#e0452c]' : 'border-[#0F766E]'}`}
  >
    <Portrait who={who} size={48} />
    <div className="min-w-0 flex-1">
      <p className={`flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] ${urgent ? 'text-[#c2321b]' : 'text-[#0F766E]'}`}>
        {heading}
      </p>
      <p className="mt-1 text-[13px] font-semibold leading-snug text-[#0B1F19]">{children}</p>
    </div>
  </motion.div>
);

const NextBar: React.FC<{ ready: boolean; hint: string; label: string; onClick: () => void }> = ({ ready, hint, label, onClick }) => (
  <div className="flex flex-wrap items-center justify-between gap-3">
    <span className="text-xs font-semibold text-[#6b7c74]">{ready ? 'Cleared to move on.' : hint}</span>
    <button type="button" disabled={!ready} onClick={onClick} className={primaryBtn(ready)}>
      {ready ? <ArrowRight className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
      {label}
    </button>
  </div>
);

/** The same clock as the HUD, kept in view while a mission is open. */
const DeadlineChip: React.FC = () => {
  const remaining = useGameStore((s) => s.runs[5]?.remaining);
  if (remaining === undefined) return null;
  const late = remaining === 0;
  const deadline = PHASE5_SCRIPT.deadline.toLowerCase();
  return (
    <div
      role="timer"
      aria-label={late ? `The ${deadline} has started` : `${formatClock(remaining)} until the ${deadline}`}
      className={`flex items-center gap-2 whitespace-nowrap rounded-2xl px-3 py-2 text-white ${
        remaining <= 180 ? 'animate-pulse bg-[#7a1c10]' : 'bg-[#0B1F19]'
      }`}
    >
      <Phone className="hidden h-4 w-4 text-[#FFD43B] sm:block" />
      <span className="font-mono text-base font-extrabold tabular-nums">{late ? 'LIVE' : formatClock(remaining)}</span>
    </div>
  );
};

/** Who you are with in each drawer, and what they say as you walk in. */
const DRAWERS: Record<Exclude<Phase5DrawerMode, null>, { scene: number; who: CastId; title: string; quote: string }> = {
  exec_kickoff: { scene: 1, who: 'ravi', title: 'Scene 01 · Project Execution Kickoff (Ravi Menon)', quote: 'Planning is over. Work with Ankit and build the first workflow.' },
  n8n_env: { scene: 2, who: 'ankit', title: 'Scene 02 · Development Environment & n8n (Ankit Rao)', quote: 'Tell me what is ready. Then we wire the trigger.' },
  intake_build: { scene: 3, who: 'ankit', title: 'Scene 03 · Building Complaint Intake', quote: 'One complaint first: NS-1001. Check the fields before anything runs.' },
  llm_structured: { scene: 4, who: 'ankit', title: 'Scene 04 · LLM Integration & Structured Output', quote: 'Pick a model and tell me why. Accuracy, speed and cost.' },
  business_systems: { scene: 5, who: 'ankit', title: 'Scene 05 · Connecting Business Systems & Datasets', quote: 'Synthetic records only. Show me how the workflow looks them up.' },
  conditional_branching: { scene: 6, who: 'ankit', title: 'Scene 06 · Conditional Branching & Business Logic', quote: 'Routine, missing information, fraud, system failure. Four paths.' },
  hitl_governance: { scene: 7, who: 'meera', title: 'Scene 07 · Human-in-the-Loop Governance (Meera Iyer)', quote: 'Show me who signs off, and where.' },
  testing_lab: { scene: 8, who: 'ankit', title: 'Scene 08 · Workflow Testing Lab & Defect Register', quote: 'Eight cases. Record what really happened.' },
  mid_project_challenge: { scene: 9, who: 'ravi', title: 'Scene 09 · Unexpected Project Challenge (API Delay & Cost)', quote: 'The API approval slipped. The demo date did not.' },
  uat_demo: { scene: 10, who: 'anjali', title: 'Scene 10 · UAT, n8n JSON Validation & Stakeholder Demo', quote: 'Show me the workflow, the evidence and the updated plan.' },
  phase5_complete: { scene: 10, who: 'you', title: 'Scene 10 · Phase 5 Complete & Pilot Readiness Report', quote: 'Built, tested and approved for a controlled pilot.' },
  p5_notes_drawer: { scene: 0, who: 'you', title: 'Phase 5 Notes & Phases 1–4 Deliverables Reference', quote: 'Good PMs keep receipts.' },
};

function downloadJsonFile(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const NorthstarPhase5Overlay: React.FC = () => {
  const activeProject = useSimulationStore((s) => s.activeProject);
  const learnerName =
    useSimulationStore((s) => s.playerCustomization.displayName) || 'PM Learner';
  const interactWithCharacter = useSimulationStore((s) => s.interactWithCharacter);

  const p2 = useNorthstarPhase2Store();
  const p3 = useNorthstarPhase3Store();
  const p4 = useNorthstarPhase4Store();
  const p5 = useNorthstarPhase5Store();
  const p6Active = useNorthstarPhase6Store((s) => s.phase6Active);
  const totals = computePhase5Totals(p5);

  const [newNote, setNewNote] = useState('');
  const [refTab, setRefTab] = useState<'p5_notes' | 'p1_p4_ref'>('p5_notes');
  const [simPayloadText, setSimPayloadText] = useState(
    JSON.stringify(PHASE5_SAMPLE_INTAKE_PAYLOAD, null, 2)
  );
  const [simResult, setSimResult] = useState<string | null>(null);
  const [defectDesc, setDefectDesc] = useState('');
  const [defectSev, setDefectSev] = useState<DefectItem['severity']>('High');
  const [defectAction, setDefectAction] = useState('');
  const [cohortTick, setCohortTick] = useState(0);
  const [pillTopOffset, setPillTopOffset] = useState(124);
  const menuOpen = useGameStore((s) => s.menuOpen);
  const dialogueOpen = useSimulationStore((s) => Boolean(s.activeDialogueNodeId));

  useEffect(() => subscribeCohortState(() => setCohortTick((n) => n + 1)), []);

  useEffect(() => {
    if (typeof window === 'undefined' || activeProject !== 'northstar' || !p5.phase5Active || p6Active) return;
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
  }, [activeProject, p5.phase5Active, p6Active, p5.scene]);

  void cohortTick;
  const p6CohortUnlocked = isCohortPhaseUnlocked(6);
  const p6StoreLocked = useNorthstarPhase6Store((s) => s.phase6Locked);
  const p6LockedByInstructor = p5.phase6Locked || p6StoreLocked || !p6CohortUnlocked;
  const canEnterPhase6 =
    p5.instructorReviewed &&
    p5.uatOutcome === 'Approved for controlled pilot' &&
    !p6LockedByInstructor;
  const phase6BlockReason =
    !p5.instructorReviewed || p5.uatOutcome !== 'Approved for controlled pilot'
      ? 'Phase 5 UAT requires instructor verification of critical governance tests first.'
      : p6LockedByInstructor
        ? 'Phase 6 is locked by your instructor. Wait for your instructor to unlock it.'
        : 'Go to Phase 6';

  if (activeProject !== 'northstar' || !p5.phase5Active || p6Active) return null;

  const meta = p5.activeDrawer ? DRAWERS[p5.activeDrawer] : null;

  const handleNextStep = () => {
    const map: Record<number, () => void> = {
      1: () => {
        interactWithCharacter('ravi');
        p5.openDrawer('exec_kickoff');
      },
      2: () => {
        interactWithCharacter('karan');
        p5.openDrawer('n8n_env');
      },
      3: () => p5.openDrawer('intake_build'),
      4: () => p5.openDrawer('llm_structured'),
      5: () => p5.openDrawer('business_systems'),
      6: () => p5.openDrawer('conditional_branching'),
      7: () => {
        interactWithCharacter('priya');
        p5.openDrawer('hitl_governance');
      },
      8: () => p5.openDrawer('testing_lab'),
      9: () => {
        interactWithCharacter('ravi');
        p5.openDrawer('mid_project_challenge');
      },
      10: () => p5.openDrawer(p5.uatOutcome === 'Approved for controlled pilot' ? 'phase5_complete' : 'uat_demo'),
    };
    (map[p5.scene] ?? map[1])();
  };

  const nextLabels: Record<number, string> = {
    1: 'Execution Kickoff (Ravi)',
    2: 'n8n Dev Environment (Ankit)',
    3: 'Build Complaint Intake',
    4: 'LLM & Structured Output',
    5: 'Connect Business Systems',
    6: 'Conditional Branching',
    7: 'HITL Governance (Meera)',
    8: 'Workflow Testing Lab (TC01–08)',
    9: 'Mid-Project Challenge (Ravi)',
    10: 'UAT & n8n JSON Submission',
  };

  const runSimulatedPayloadTest = () => {
    try {
      const obj = JSON.parse(simPayloadText) as Record<string, unknown>;
      const missing = ['complaint_id', 'customer_id', 'complaint_text', 'transaction_reference'].filter(
        (k) => !obj[k] || String(obj[k]).trim() === ''
      );
      if (missing.length > 0) {
        setSimResult(
          `[SIMULATION ONLY — NOT LIVE n8n] Validation Failed: Missing ${missing.join(', ')}. Route to Path B (Missing-Info Handler).`
        );
        p5.updateIntakeAnswer({ testedInvalid: true });
      } else {
        setSimResult(
          `[SIMULATION ONLY — NOT LIVE n8n] Valid Intake Payload (${obj.complaint_id}). Ready for LLM classification.`
        );
      }
    } catch {
      setSimResult('[SIMULATION ONLY — NOT LIVE n8n] Malformed JSON syntax. Route to Error Handler.');
      p5.updateIntakeAnswer({ testedInvalid: true });
    }
  };

  const criticalGovernanceUnresolved = PHASE5_TEST_CASES.filter((t) => t.isCriticalGovernance).some((t) => {
    const rec = p5.testCases[t.id];
    const hasPass = rec.status === 'Pass (Learner Reported)' || rec.retestStatus === 'Passed Retest';
    const hasEvidence = rec.actualResult.trim().length >= 6 && rec.evidence.trim().length >= 4;
    return !hasPass || !hasEvidence;
  });

  const tcList = Object.values(p5.testCases);
  const passedCount = tcList.filter(
    (t) => t.status === 'Pass (Learner Reported)' || t.retestStatus === 'Passed Retest'
  ).length;
  const unresolvedDefects = p5.defects.filter(
    (d) => d.status !== 'Resolved' && d.status !== 'Closed'
  ).length;

  return (
    <>
      {p5.phase5Paused && (
        <div className="fixed top-0 inset-x-0 z-50 bg-amber-400 text-slate-950 px-4 py-1.5 text-xs font-bold flex items-center justify-center gap-2 shadow">
          <PauseCircle className="w-4 h-4" />
          Phase 5 Paused by Instructor — Please wait for the facilitator to resume.
        </div>
      )}

      {/* Phase 5 strip. Under the classic bars it is measured; in the game HUD it sits below the clock. */}
      <div
        data-testid="phase5-action-pill"
        style={menuOpen ? { top: `${pillTopOffset}px` } : undefined}
        className={actionBarClass(menuOpen, dialogueOpen)}
      >
        {p5.practiceMode && (
          <span data-keep className="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[10px] font-extrabold uppercase tracking-wider">
            Practice Mode (Prior Phase Unapproved)
          </span>
        )}
        <span className="px-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#FFD43B]">
          Phase 5 · Scene {String(p5.scene).padStart(2, '0')}
        </span>
        <button
          type="button"
          onClick={handleNextStep}
          className="px-3.5 py-1.5 rounded-xl bg-[#FFD43B] hover:bg-[#ffdc5c] text-[#0B1F19] font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          {nextLabels[p5.scene] ?? 'Continue Phase 5'}
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => p5.openDrawer('p5_notes_drawer')}
          className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
        >
          <NotebookPen className="w-3.5 h-3.5 text-[#FFD43B]" />
          Notes &amp; P1–4 Ref ({p5.notes.length})
        </button>
        <button
          type="button"
          onClick={p5.exitToPhase4}
          className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white/80 text-[11px] font-semibold cursor-pointer"
        >
          Phase 4
        </button>
        <button
          type="button"
          disabled={!canEnterPhase6}
          title={phase6BlockReason}
          onClick={() => {
            if (!canEnterPhase6) return;
            const res = useNorthstarPhase6Store.getState().enterPhase6(false);
            if (res.entered) p5.closeDrawer();
          }}
          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 ${
            canEnterPhase6 ? 'bg-[#4ADE80] text-[#0B1F19] cursor-pointer' : 'bg-white/5 text-white/40 cursor-not-allowed'
          }`}
        >
          Go to Phase 6
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>

      {/* Modal Drawer */}
      {p5.activeDrawer && meta && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#04120E]/70 p-3 backdrop-blur-sm sm:p-6"
        >
          <motion.div
            key={p5.activeDrawer}
            role="dialog"
            aria-label={meta.title}
            initial={{ y: 24, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            transition={{ type: 'spring', damping: 24, stiffness: 260 }}
            className="flex h-[92vh] max-h-[860px] w-full max-w-[1120px] overflow-hidden rounded-3xl bg-[#F6F8F7] shadow-2xl"
          >
            {/* Left rail: who you are with */}
            <aside className="relative hidden w-[248px] shrink-0 flex-col overflow-hidden bg-[#0B1F19] p-5 text-white md:flex">
              <div className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-[#0F766E]/40 blur-3xl" />
              <div className="relative">
                <Portrait who={meta.who} size={88} />
                <p className="mt-3 text-base font-bold">{meta.who === 'you' ? learnerName : CAST[meta.who].name}</p>
                <p className="text-xs text-white/55">{CAST[meta.who].role}</p>
                <p className="mt-4 rounded-2xl rounded-tl-md bg-white/10 p-3.5 text-[13px] leading-relaxed text-white/90">“{meta.quote}”</p>
              </div>
              <div className="relative mt-auto space-y-3">
                <p className="text-sm font-bold">Mission {p5.scene} of 10</p>
                <div className="flex gap-1" aria-hidden>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                    <span key={n} className={`h-1.5 flex-1 rounded-full ${n < p5.scene ? 'bg-[#4ADE80]' : n === p5.scene ? 'bg-[#FFD43B]' : 'bg-white/15'}`} />
                  ))}
                </div>
              </div>
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">
              <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E3EAE6] bg-white px-4 py-3 sm:px-6 sm:py-4">
                <div className="min-w-0">
                  <p className={eyebrow}>
                    {meta.scene ? `Mission ${meta.scene} of 10 · ` : ''}Northstar Bank · Phase 5 — AI Workflow Development &amp; Testing (n8n)
                  </p>
                  <h2 className="text-base font-extrabold tracking-tight text-[#0B1F19] sm:text-lg">{meta.title}</h2>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {p5.scene < 10 && <DeadlineChip />}
                  <button
                    type="button"
                    aria-label="Close"
                    onClick={p5.closeDrawer}
                    className="rounded-xl bg-[#F1F5F3] p-2.5 text-[#0B1F19] hover:bg-[#E3EAE6] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </header>

              {/* Body */}
              <div className="flex-1 space-y-4 overflow-y-auto p-4 text-[13px] text-[#23352d] sm:p-6">
              {/* SCENE 01 */}
              {p5.activeDrawer === 'exec_kickoff' && (() => {
                const s1Mcqs = PHASE5_MCQS.filter((m) => m.scene === 1);
                const ready = s1Mcqs.every((m) => Boolean(p5.mcqAnswers[m.id]?.isCorrectLatest));
                return (
                  <div className="space-y-4">
                    <Says who="ravi" heading="Ravi Menon · Delivery Head Cabin:">
                      “Your execution plan has been approved. We now know what we need to build, who is responsible, and how success will be measured. It is time to move from planning to execution. Work with Ankit and develop our first functional AI workflow for routine duplicate-transaction complaints.”
                    </Says>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-2xl border border-[#E3EAE6] bg-white shadow-[0_1px_2px_rgba(11,31,25,0.04)] p-3.5">
                      <p><strong>Project Charter (P2):</strong> {p2.charter.projectName} ({p2.charter.approvalStatus})</p>
                      <p><strong>Feasibility (P3):</strong> {p3.report.recommendedTechnology || 'API + LLM + Rules + HITL'}</p>
                      <p><strong>To-Be &amp; Workflow (P4):</strong> {p4.toBeStages.length} To-Be stages · {p4.workflowNodes.length} workflow nodes</p>
                      <p><strong>WBS &amp; Timeline (P4):</strong> {p4.wbsItems.length} work packages · {p4.timelineTasks.length} timeline tasks</p>
                    </div>
                    <div className="space-y-2.5">{s1Mcqs.map((q) => <Phase5McqCard key={q.id} q={q} />)}</div>
                    <NextBar
                      ready={ready}
                      hint="Get Ravi’s call right."
                      label="Go to n8n Environment (Scene 02)"
                      onClick={() => {
                        p5.unlockScene(2);
                        p5.openDrawer('n8n_env');
                      }}
                    />
                  </div>
                );
              })()}

              {/* SCENE 02 */}
              {p5.activeDrawer === 'n8n_env' && (() => {
                const s2Mcqs = PHASE5_MCQS.filter((m) => m.scene === 2);
                const ready =
                  s2Mcqs.every((m) => Boolean(p5.mcqAnswers[m.id]?.isCorrectLatest)) &&
                  p5.readinessChecks.length >= 4;
                return (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E3EAE6] bg-white shadow-[0_1px_2px_rgba(11,31,25,0.04)] p-3.5">
                      <div>
                        <p className="font-bold text-[#0B1F19]">n8n Workflow Orchestration Environment</p>
                        <p className="text-[11px] text-[#6b7c74]">Do not share API keys with the simulation; store credentials inside n8n.</p>
                      </div>
                      <a
                        href={p5.n8nUrl || 'http://localhost:5678'}
                        target="_blank"
                        rel="noreferrer"
                        className="px-4 py-2 rounded-xl bg-[#0B1F19] text-white font-bold inline-flex items-center gap-1.5"
                      >
                        Open n8n ({p5.n8nUrl})
                        <ExternalLink className="w-3.5 h-3.5 text-[#FFD43B]" />
                      </a>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {PHASE5_N8N_CONCEPTS.map((c) => (
                        <div key={c.term} className="rounded-2xl border border-[#E3EAE6] bg-white shadow-[0_1px_2px_rgba(11,31,25,0.04)] p-3">
                          <p className="font-bold text-[#0B1F19]">{c.term}</p>
                          <p className="text-[11px] text-[#52635b] mt-0.5">{c.detail}</p>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-2xl border border-[#E3EAE6] bg-white shadow-[0_1px_2px_rgba(11,31,25,0.04)] p-3.5 space-y-1.5">
                      <p className="font-bold text-[#0B1F19]">Development-Readiness Checklist ({p5.readinessChecks.length}/6):</p>
                      {PHASE5_READINESS_CHECKLIST.map((item) => {
                        const on = p5.readinessChecks.includes(item);
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => p5.toggleReadinessCheck(item)}
                            className={`w-full text-left p-2 rounded-lg border flex items-center gap-2 cursor-pointer ${
                              on ? 'border-[#16a34a] bg-[#EAF9F0] text-[#0B3B2E] font-semibold' : 'bg-white border-[#E3EAE6]'
                            }`}
                          >
                            <CheckCircle2 className={`w-4 h-4 shrink-0 ${on ? 'text-[#0B1F19]' : 'text-slate-300'}`} />
                            <span>{item}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="space-y-2.5">{s2Mcqs.map((q) => <Phase5McqCard key={q.id} q={q} />)}</div>

                    <NextBar
                      ready={ready}
                      hint={`Tick at least 4 readiness items (${p5.readinessChecks.length}/6) and get all three calls right.`}
                      label="Build Complaint Intake (Scene 03)"
                      onClick={() => {
                        p5.unlockScene(3);
                        p5.openDrawer('intake_build');
                      }}
                    />
                  </div>
                );
              })()}

              {/* SCENE 03: COMPLAINT INTAKE */}
              {p5.activeDrawer === 'intake_build' && (() => {
                const s3Mcqs = PHASE5_MCQS.filter((m) => m.scene === 3);
                const ready =
                  p5.intakeValidationAnswer.requiredFields.trim().length >= 6 &&
                  p5.intakeValidationAnswer.evidenceNote.trim().length >= 6 &&
                  s3Mcqs.every((m) => Boolean(p5.mcqAnswers[m.id]?.isCorrectLatest));
                return (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E3EAE6] bg-white shadow-[0_1px_2px_rgba(11,31,25,0.04)] p-3.5">
                      <div>
                        <p className="font-bold text-[#0B1F19]">Synthetic Complaint (NS-1001): “I was charged $100 twice for the same transaction.”</p>
                        <p className="text-[11px] text-[#6b7c74]">Flow: Trigger → Receive complaint → Validate required fields → Route valid/invalid input.</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => downloadJsonFile('ns1001_sample_intake.json', PHASE5_SAMPLE_INTAKE_PAYLOAD)}
                        className="px-3 py-1.5 rounded-lg bg-[#0B1F19] text-white font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download Sample JSON
                      </button>
                    </div>

                    <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-3.5 space-y-2">
                      <p className="font-bold text-amber-950">
                        Simulated Payload Inspector (Simulation Only — Real build must be completed in n8n)
                      </p>
                      <textarea
                        rows={4}
                        value={simPayloadText}
                        onChange={(e) => setSimPayloadText(e.target.value)}
                        className={`${field} font-mono`}
                      />
                      <div className="flex flex-wrap gap-2">
                        <button type="button" onClick={runSimulatedPayloadTest} className="px-3 py-1.5 rounded-lg bg-[#0F766E] text-white font-bold flex items-center gap-1 cursor-pointer">
                          <Play className="w-3 h-3" /> Test Valid/Invalid Payload
                        </button>
                        <button
                          type="button"
                          onClick={() => setSimPayloadText('{"complaint_id":"NS-1002","customer_id":"CUSTOMER-DEMO-02","complaint_text":"Charged twice","transaction_reference":""}')}
                          className="px-3 py-1.5 rounded-lg bg-white border border-[#cfdad4] font-semibold cursor-pointer"
                        >
                          Load Missing-Ref Sample
                        </button>
                      </div>
                      {simResult && <p className="font-semibold text-[#0B1F19] bg-white border border-amber-200 rounded-lg p-2">{simResult}</p>}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <label className="space-y-1">
                        <span className="font-bold">Required Intake Fields Identified</span>
                        <input
                          type="text"
                          placeholder="complaint_id, customer_id, complaint_text, transaction_reference"
                          value={p5.intakeValidationAnswer.requiredFields}
                          onChange={(e) => p5.updateIntakeAnswer({ requiredFields: e.target.value })}
                          className={field}
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="font-bold">Missing-Info Handling Rule</span>
                        <input
                          type="text"
                          placeholder="Route to Path B analyst/customer follow-up; do not fabricate"
                          value={p5.intakeValidationAnswer.missingHandling}
                          onChange={(e) => p5.updateIntakeAnswer({ missingHandling: e.target.value })}
                          className={field}
                        />
                      </label>
                      <label className="space-y-1 sm:col-span-2">
                        <span className="font-bold">n8n Intake Node Evidence (Execution / Node Note)</span>
                        <input
                          type="text"
                          placeholder="Describe your n8n Webhook + IF Validation setup and test output..."
                          value={p5.intakeValidationAnswer.evidenceNote}
                          onChange={(e) => p5.updateIntakeAnswer({ evidenceNote: e.target.value })}
                          className={field}
                        />
                      </label>
                    </div>

                    <div className="space-y-2.5">
                      {s3Mcqs.map((q) => <Phase5McqCard key={q.id} q={q} />)}
                    </div>

                    <NextBar
                      ready={ready}
                      hint="Fill in the required fields and the node evidence, and get both calls right."
                      label="LLM Integration & Structured Output (Scene 04)"
                      onClick={() => {
                        p5.unlockScene(4);
                        p5.openDrawer('llm_structured');
                      }}
                    />
                  </div>
                );
              })()}

              {/* SCENE 04: LLM & STRUCTURED OUTPUT */}
              {p5.activeDrawer === 'llm_structured' && (() => {
                const s4Mcqs = PHASE5_MCQS.filter((m) => m.scene === 4);
                const ready =
                  Boolean(p5.selectedClassificationModel) &&
                  p5.modelJustification.trim().length >= 10 &&
                  s4Mcqs.every((m) => Boolean(p5.mcqAnswers[m.id]?.isCorrectLatest));
                return (
                  <div className="space-y-4">
                    <div className="rounded-2xl bg-[#0B1F19] text-white/85 p-3.5 font-mono text-[11px]">
                      <p className="text-[#FFD43B] font-bold mb-1">Required Structured JSON Output Schema:</p>
                      <pre>{`{\n  "complaint_category": "",\n  "transaction_reference": "",\n  "information_complete": true,\n  "risk_level": "",\n  "human_review_required": true\n}`}</pre>
                    </div>

                    {p4.aiInstruction.instructions && (
                      <div className="rounded-2xl border border-[#E3EAE6] bg-white shadow-[0_1px_2px_rgba(11,31,25,0.04)] p-3">
                        <p className="font-bold text-[#0B1F19]">Retrieved Phase 4 AI Instructions:</p>
                        <p>{p4.aiInstruction.instructions}</p>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                      {PHASE5_HYPOTHETICAL_MODELS.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => p5.setClassificationModel(m.id, p5.modelJustification)}
                          className={`text-left p-3 rounded-xl border cursor-pointer ${
                            p5.selectedClassificationModel === m.id
                              ? 'border-2 border-[#16a34a] bg-[#EAF9F0]'
                              : 'bg-white border-[#E3EAE6]'
                          }`}
                        >
                          <p className="font-bold text-[#0B1F19]">{m.label}</p>
                          <p className="text-[11px] mt-1">Accuracy: {m.accuracy}</p>
                          <p className="text-[11px]">Latency: {m.latency} · {m.costPer1kComplaints}</p>
                        </button>
                      ))}
                    </div>

                    <label className="block space-y-1">
                      <span className="font-bold">Written Justification for Model Choice (accuracy, speed &amp; cost):</span>
                      <input
                        type="text"
                        value={p5.modelJustification}
                        onChange={(e) => p5.setClassificationModel(p5.selectedClassificationModel, e.target.value)}
                        placeholder="Why this model fits routine complaint classification & extraction..."
                        className={field}
                      />
                    </label>

                    <div className="space-y-2.5">{s4Mcqs.map((q) => <Phase5McqCard key={q.id} q={q} />)}</div>

                    <NextBar
                      ready={ready}
                      hint="Pick a model, justify it, and get both calls right."
                      label="Connect Business Systems (Scene 05)"
                      onClick={() => {
                        p5.unlockScene(5);
                        p5.openDrawer('business_systems');
                      }}
                    />
                  </div>
                );
              })()}

              {/* SCENE 05: BUSINESS SYSTEMS & SYNTHETIC DATASETS */}
              {p5.activeDrawer === 'business_systems' && (() => {
                const s5Mcqs = PHASE5_MCQS.filter((m) => m.scene === 5);
                const ready =
                  p5.apiIdentification.requestInput.trim().length >= 5 &&
                  p5.apiIdentification.validation.trim().length >= 5 &&
                  s5Mcqs.every((m) => Boolean(p5.mcqAnswers[m.id]?.isCorrectLatest));
                return (
                  <div className="space-y-4">
                    <div className="rounded-2xl border border-[#E3EAE6] bg-white shadow-[0_1px_2px_rgba(11,31,25,0.04)] p-3.5 space-y-2">
                      <p className="font-bold text-[#0B1F19] flex items-center gap-1.5">
                        <Database className="w-4 h-4" />
                        Downloadable Synthetic Datasets (Local Dataset Methodology — No Live Banking API)
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {Object.entries(PHASE5_SYNTHETIC_DATASETS).map(([key, rows]) => (
                          <button
                            key={key}
                            type="button"
                            onClick={() => downloadJsonFile(`northstar_${key}.json`, rows)}
                            className="px-3 py-1.5 rounded-lg bg-white border border-[#cfdad4] hover:border-[#0F766E] font-semibold flex items-center gap-1 cursor-pointer"
                          >
                            <Download className="w-3 h-3 text-[#0B1F19]" />
                            {key}.json
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-2xl bg-[#0B1F19] text-white/85 p-3 font-mono text-[11px]">
                      <p className="text-[#FFD43B] font-bold">Example Mock API / Dataset Lookup:</p>
                      <p>GET /mock-ledger/transactions?ref=TXN-1001 · Header: Authorization: Bearer &lt;n8n-secret&gt;</p>
                      <p>200 OK → &#123; "primary": "TXN-1001 ($100)", "duplicate": "TXN-1001-DUP ($100, +12s)" &#125; | 404/503 → Route to Error Handler</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(
                        [
                          ['requestInput', 'Request Input (e.g. transaction_reference)'],
                          ['responseData', 'Response Data (settlement & duplicate flags)'],
                          ['auth', 'Required Authentication (n8n credential)'],
                          ['errors', 'Error Conditions (404 Not Found / 503 Timeout)'],
                          ['validation', 'Data Validation Requirements (verify txn matches customer)'],
                        ] as const
                      ).map(([field, lbl]) => (
                        <label key={field} className="space-y-1">
                          <span className="font-bold">{lbl}</span>
                          <input
                            type="text"
                            value={p5.apiIdentification[field]}
                            onChange={(e) => p5.updateApiIdentification({ [field]: e.target.value })}
                            className={field}
                          />
                        </label>
                      ))}
                    </div>

                    <div className="space-y-2.5">{s5Mcqs.map((q) => <Phase5McqCard key={q.id} q={q} />)}</div>

                    <NextBar
                      ready={ready}
                      hint="Fill in the request input and validation rules, and get all four calls right."
                      label="Conditional Branching (Scene 06)"
                      onClick={() => {
                        p5.unlockScene(6);
                        p5.openDrawer('conditional_branching');
                      }}
                    />
                  </div>
                );
              })()}

              {/* SCENE 06: CONDITIONAL BRANCHING */}
              {p5.activeDrawer === 'conditional_branching' && (() => {
                const s6Mcqs = PHASE5_MCQS.filter((m) => m.scene === 6);
                const ready =
                  p5.branchingConfigDone &&
                  s6Mcqs.every((m) => Boolean(p5.mcqAnswers[m.id]?.isCorrectLatest));
                return (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {PHASE5_BRANCH_PATHS.map((bp) => (
                        <div key={bp.id} className="rounded-2xl border border-[#E3EAE6] bg-white shadow-[0_1px_2px_rgba(11,31,25,0.04)] p-3">
                          <p className="font-bold text-[#0B1F19]">{bp.title}</p>
                          <p className="text-[11px] text-[#52635b] mt-1">{bp.steps}</p>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={p5.markBranchingDone}
                      className={`px-4 py-2 rounded-xl font-bold border flex items-center gap-2 cursor-pointer ${
                        p5.branchingConfigDone
                          ? 'border-[#16a34a] bg-[#EAF9F0] text-[#0B3B2E]'
                          : 'bg-white border-[#cfdad4]'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {p5.branchingConfigDone
                        ? 'Confirmed: 4 Conditional Branches Configured in n8n'
                        : 'Confirm 4 Conditional Branches (Routine / Missing / Fraud / Error) Configured in n8n'}
                    </button>

                    <div className="space-y-2.5">{s6Mcqs.map((q) => <Phase5McqCard key={q.id} q={q} />)}</div>

                    <NextBar
                      ready={ready}
                      hint="Confirm the four branches and get both calls right."
                      label="HITL Governance · Meera Iyer (Scene 07)"
                      onClick={() => {
                        p5.unlockScene(7);
                        p5.openDrawer('hitl_governance');
                      }}
                    />
                  </div>
                );
              })()}

              {/* SCENE 07: HITL GOVERNANCE */}
              {p5.activeDrawer === 'hitl_governance' && (() => {
                const s7Mcqs = PHASE5_MCQS.filter((m) => m.scene === 7);
                const allAssigned = PHASE5_HITL_SCENARIOS.every((s) => Boolean(p5.hitlAssignments[s.id]));
                const fraudBypassed = p5.hitlAssignments.h3 === 'Fully Autonomous (No Approval)';
                const ready =
                  allAssigned &&
                  !fraudBypassed &&
                  s7Mcqs.every((m) => Boolean(p5.mcqAnswers[m.id]?.isCorrectLatest));

                return (
                  <div className="space-y-4">
                    <Says who="meera" heading="Meera Iyer:">
                      “Reducing processing time is important, but Northstar Bank cannot compromise its controls. Assign where AI assists and where mandatory human approval is enforced.”
                    </Says>

                    <div className="space-y-2">
                      {PHASE5_HITL_SCENARIOS.map((sc) => (
                        <div key={sc.id} className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-center rounded-xl border border-[#E3EAE6] bg-white p-2.5">
                          <span className="font-semibold">{sc.scenario}</span>
                          <select
                            value={p5.hitlAssignments[sc.id] ?? ''}
                            onChange={(e) => p5.setHitlAssignment(sc.id, e.target.value)}
                            className={cellField}
                          >
                            <option value="">Assign Governance Control...</option>
                            <option value="AI Recommendation + Human Approval">AI Recommendation + Human Approval</option>
                            <option value="Missing-Info Fallback / Analyst Follow-up">Missing-Info Fallback / Analyst Follow-up</option>
                            <option value="Mandatory Human Fraud Specialist">Mandatory Human Fraud Specialist</option>
                            <option value="Error Handler + Manual Fallback">Error Handler + Manual Fallback</option>
                            <option value="Fully Autonomous (No Approval)">Fully Autonomous (No Approval)</option>
                          </select>
                        </div>
                      ))}
                      {fraudBypassed && (
                        <p className="text-rose-700 font-bold">
                          Governance Block: Suspected fraud ($1,200 overseas) cannot be Fully Autonomous. Assign Mandatory Human Fraud Specialist.
                        </p>
                      )}
                    </div>

                    <div className="space-y-2.5">{s7Mcqs.map((q) => <Phase5McqCard key={q.id} q={q} />)}</div>

                    <NextBar
                      ready={ready}
                      hint="Assign all four controls, keep fraud with a person, and get all three calls right."
                      label="Workflow Testing Lab (Scene 08)"
                      onClick={() => {
                        p5.unlockScene(8);
                        p5.openDrawer('testing_lab');
                      }}
                    />
                  </div>
                );
              })()}

              {/* SCENE 08: TESTING LAB & DEFECT REGISTER */}
              {p5.activeDrawer === 'testing_lab' && (
                <div className="space-y-4">
                  {/* Dynamic Testing Dashboard */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="p-3 rounded-2xl border border-[#E3EAE6] bg-white shadow-[0_1px_2px_rgba(11,31,25,0.04)]">
                      <span className="text-[#6b7c74]">Test Coverage</span>
                      <p className="text-lg font-bold">{tcList.filter((t) => t.status !== 'Not Run').length} / 8</p>
                    </div>
                    <div className="p-3 rounded-2xl border border-[#E3EAE6] bg-white shadow-[0_1px_2px_rgba(11,31,25,0.04)]">
                      <span className="text-[#6b7c74]">Pass Rate (Learner)</span>
                      <p className="text-lg font-bold text-[#0B1F19]">{Math.round((passedCount / 8) * 100)}%</p>
                    </div>
                    <div className="p-3 rounded-2xl border border-[#E3EAE6] bg-white shadow-[0_1px_2px_rgba(11,31,25,0.04)]">
                      <span className="text-[#6b7c74]">Unresolved Defects</span>
                      <p className="text-lg font-bold text-rose-700">{unresolvedDefects}</p>
                    </div>
                    <div className="p-3 rounded-2xl border border-[#E3EAE6] bg-white shadow-[0_1px_2px_rgba(11,31,25,0.04)]">
                      <span className="text-[#6b7c74]">UAT Readiness</span>
                      <p className={`text-sm font-bold mt-1 ${criticalGovernanceUnresolved ? 'text-amber-700' : 'text-[#0B1F19]'}`}>
                        {criticalGovernanceUnresolved ? 'Blocked (Critical Tests)' : 'Ready for Challenge/UAT'}
                      </p>
                    </div>
                  </div>

                  {/* TC01-TC08 Table */}
                  <div className="space-y-2">
                    {PHASE5_TEST_CASES.map((tc) => {
                      const rec = p5.testCases[tc.id];
                      return (
                        <div key={tc.id} className="rounded-2xl border border-[#E3EAE6] bg-white shadow-[0_1px_2px_rgba(11,31,25,0.04)] p-3 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="font-mono font-bold text-[#0B1F19]">{tc.id}</span> ·{' '}
                              <strong>{tc.scenario}</strong>
                              {tc.isCriticalGovernance && (
                                <span className="ml-2 px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 text-[10px] font-bold">
                                  Critical Governance
                                </span>
                              )}
                            </div>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${rec.instructorVerified ? 'bg-emerald-100 text-[#0B1F19]' : 'bg-slate-100 text-[#6b7c74]'}`}>
                              {rec.instructorVerified ? 'Instructor Verified' : 'Awaiting Instructor Check'}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#52635b]">
                            <strong>Input:</strong> <code>{tc.inputPayload}</code>
                            <br />
                            <strong>Expected:</strong> {tc.expectedResult}
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-4 gap-1.5">
                            <input
                              placeholder="Actual result from n8n..."
                              value={rec.actualResult}
                              onChange={(e) => p5.updateTestCase(tc.id, { actualResult: e.target.value })}
                              className={cellField}
                            />
                            <select
                              value={rec.status}
                              onChange={(e) =>
                                p5.updateTestCase(tc.id, { status: e.target.value as TestCaseExecutionRecord['status'] })
                              }
                              className={cellField}
                            >
                              <option value="Not Run">Not Run</option>
                              <option value="Pass (Learner Reported)">Pass (Learner Reported)</option>
                              <option value="Fail">Fail</option>
                            </select>
                            <input
                              placeholder="Evidence (Exec ID / note)..."
                              value={rec.evidence}
                              onChange={(e) => p5.updateTestCase(tc.id, { evidence: e.target.value })}
                              className={cellField}
                            />
                            <select
                              value={rec.retestStatus}
                              onChange={(e) =>
                                p5.updateTestCase(tc.id, {
                                  retestStatus: e.target.value as TestCaseExecutionRecord['retestStatus'],
                                })
                              }
                              className={cellField}
                            >
                              <option value="Pending">Retest: Pending</option>
                              <option value="Passed Retest">Passed Retest</option>
                              <option value="Failed Retest">Failed Retest</option>
                            </select>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Defect Register */}
                  <div className="rounded-2xl border border-[#E3EAE6] bg-white shadow-[0_1px_2px_rgba(11,31,25,0.04)] p-3.5 space-y-2">
                    <p className="font-bold text-[#0B1F19]">Defect Register ({p5.defects.length})</p>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                      <input placeholder="Defect description..." value={defectDesc} onChange={(e) => setDefectDesc(e.target.value)} className={`sm:col-span-2 ${cellField}`} />
                      <select value={defectSev} onChange={(e) => setDefectSev(e.target.value as DefectItem['severity'])} className={cellField}>
                        <option value="Critical">Critical</option><option value="High">High</option><option value="Medium">Medium</option><option value="Low">Low</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          if (!defectDesc.trim()) return;
                          p5.addDefect({
                            id: `DEF-${String(p5.defects.length + 1).padStart(3, '0')}`,
                            description: defectDesc.trim(),
                            severity: defectSev,
                            priority: defectSev === 'Critical' ? 'P0' : 'P1',
                            owner: 'Ankit Rao',
                            status: 'Open',
                            correctiveAction: defectAction || 'Fix & retest',
                            retestResult: 'Pending',
                          });
                          setDefectDesc('');
                          setDefectAction('');
                        }}
                        className="rounded-lg bg-[#0B1F19] text-white font-bold flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Log Defect
                      </button>
                    </div>
                    {p5.defects.map((d) => (
                      <div key={d.id} className="bg-white border border-[#E3EAE6] rounded-lg p-2 flex flex-wrap items-center justify-between gap-2">
                        <span><strong>{d.id}</strong> [{d.severity}] {d.description}</span>
                        <div className="flex items-center gap-2">
                          <select
                            value={d.status}
                            onChange={(e) => p5.updateDefect(d.id, { status: e.target.value as DefectItem['status'] })}
                            className={cellField}
                          >
                            <option value="Open">Open</option><option value="In Progress">In Progress</option><option value="Resolved">Resolved</option><option value="Closed">Closed</option>
                          </select>
                          <button type="button" aria-label={`Delete ${d.id}`} onClick={() => p5.removeDefect(d.id)} className="text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2.5">
                    {PHASE5_MCQS.filter((m) => m.scene === 8).map((q) => (
                      <Phase5McqCard key={q.id} q={q} />
                    ))}
                  </div>

                  <NextBar
                    ready={PHASE5_MCQS.filter((m) => m.scene === 8).every((m) => Boolean(p5.mcqAnswers[m.id]?.isCorrectLatest))}
                    hint="Get all five calls right."
                    label="Proceed to Scene 09 (Ravi Menon Alert)"
                    onClick={() => {
                      p5.unlockScene(9);
                      p5.openDrawer('mid_project_challenge');
                    }}
                  />
                </div>
              )}

              {/* SCENE 09: UNEXPECTED PROJECT CHALLENGE */}
              {p5.activeDrawer === 'mid_project_challenge' && (() => {
                const s9Mcqs = PHASE5_MCQS.filter((m) => m.scene === 9);
                const ready =
                  s9Mcqs.every((m) => Boolean(p5.mcqAnswers[m.id]?.isCorrectLatest)) &&
                  p5.challengeUpdates.issueUpdate.trim().length >= 6 &&
                  p5.challengeUpdates.mitigationPlan.trim().length >= 6;
                const estCost =
                  p5.costOptModel === 'Model A'
                    ? (p5.costOptVolume / 1000) * 0.45
                    : p5.costOptModel === 'Model B'
                      ? (p5.costOptVolume / 1000) * 1.8
                      : (p5.costOptVolume / 1000) * 7.5;

                return (
                  <div className="space-y-4">
                    <Says
                      who="ravi"
                      urgent
                      heading={
                        <>
                          <AlertTriangle className="w-4 h-4" />
                          Ravi Menon — Mid-Project Escalation:
                        </>
                      }
                    >
                      “Northstar’s transaction API approval has been delayed. The client expects a working demonstration within the existing deadline. Finance has also raised concerns about projected AI operating costs.”
                    </Says>

                    <div className="space-y-2.5">{s9Mcqs.map((q) => <Phase5McqCard key={q.id} q={q} />)}</div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(
                        [
                          ['issueUpdate', 'Issue Register Update'],
                          ['dependencyUpdate', 'Dependency Register Update'],
                          ['riskUpdate', 'Risk Register Update'],
                          ['scheduleImpact', 'Schedule Impact'],
                          ['stakeholderComm', 'Stakeholder Communication'],
                          ['mitigationPlan', 'Mitigation Plan (Mock Data + Escalation)'],
                        ] as const
                      ).map(([k, lbl]) => (
                        <label key={k} className="space-y-1">
                          <span className="font-bold">{lbl}</span>
                          <input
                            type="text"
                            value={p5.challengeUpdates[k]}
                            onChange={(e) => p5.updateChallenge({ [k]: e.target.value })}
                            className={field}
                          />
                        </label>
                      ))}
                    </div>

                    <div className="rounded-2xl border border-[#E3EAE6] bg-white shadow-[0_1px_2px_rgba(11,31,25,0.04)] p-3.5 space-y-2">
                      <p className="font-bold text-[#0B1F19]">Hypothetical Token Cost Optimization (Safeguards Retained)</p>
                      <div className="flex flex-wrap items-center gap-3">
                        <label className="flex items-center gap-1.5">
                          <span>Volume/mo:</span>
                          <input
                            type="number"
                            min={100}
                            value={p5.costOptVolume}
                            onChange={(e) => p5.setCostOpt(Math.max(0, Number(e.target.value) || 0), p5.costOptModel)}
                            className={`w-24 font-mono ${cellField}`}
                          />
                        </label>
                        <select
                          value={p5.costOptModel}
                          onChange={(e) => p5.setCostOpt(p5.costOptVolume, e.target.value)}
                          className={cellField}
                        >
                          {PHASE5_HYPOTHETICAL_MODELS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
                        </select>
                        <span className="font-mono font-bold text-[#0B1F19]">
                          Est. ${estCost.toFixed(2)}/mo (illustrative)
                        </span>
                      </div>
                    </div>

                    <NextBar
                      ready={ready}
                      hint="Get both calls right, then update the issue register and mitigation plan."
                      label="UAT & Stakeholder Demo (Scene 10)"
                      onClick={() => {
                        p5.unlockScene(10);
                        p5.openDrawer('uat_demo');
                      }}
                    />
                  </div>
                );
              })()}

              {/* SCENE 10: UAT & n8n JSON SUBMISSION */}
              {p5.activeDrawer === 'uat_demo' && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-[#E3EAE6] bg-white shadow-[0_1px_2px_rgba(11,31,25,0.04)] p-3.5 space-y-2">
                    <p className="font-bold text-[#0B1F19]">UAT Checklist ({p5.uatChecked.length}/10)</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {PHASE5_UAT_CHECKLIST.map((item) => {
                        const on = p5.uatChecked.includes(item);
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => p5.toggleUatItem(item)}
                            className={`text-left p-2 rounded-lg border flex items-center gap-2 cursor-pointer ${
                              on ? 'border-[#16a34a] bg-[#EAF9F0] text-[#0B3B2E] font-semibold' : 'bg-white border-[#E3EAE6]'
                            }`}
                          >
                            <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${on ? 'text-[#0B1F19]' : 'text-slate-300'}`} />
                            <span>{item}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* n8n JSON Upload & Graph Reachability Validator */}
                  <div className="rounded-2xl border border-[#E3EAE6] bg-white shadow-[0_1px_2px_rgba(11,31,25,0.04)] p-3.5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-[#0B1F19] flex items-center gap-1.5">
                        <FileJson className="w-4 h-4 text-[#0B1F19]" />
                        Upload or Paste Exported n8n Workflow JSON
                      </span>
                      <label className="px-3 py-1.5 rounded-lg bg-[#0B1F19] text-white font-bold flex items-center gap-1.5 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        Upload .json File
                        <input
                          type="file"
                          accept=".json,application/json"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const reader = new FileReader();
                            reader.onload = () => {
                              if (typeof reader.result === 'string') {
                                p5.uploadN8nJson(reader.result);
                              }
                            };
                            reader.readAsText(file);
                          }}
                        />
                      </label>
                    </div>
                    <textarea
                      rows={4}
                      value={p5.uploadedN8nJson}
                      onChange={(e) => p5.uploadN8nJson(e.target.value)}
                      placeholder='Paste your exported n8n workflow JSON ({ "nodes": [...], "connections": {...} })...'
                      className={`${field} font-mono`}
                    />
                    {p5.n8nValidation && (
                      <div className={`p-3 rounded-xl border space-y-1 ${p5.n8nValidation.validStaticArchitecture ? 'bg-emerald-50 border-emerald-200 text-[#0B1F19]' : 'bg-rose-50 border-rose-200 text-rose-900'}`}>
                        <p className="font-bold">
                          Static Graph Validation: {p5.n8nValidation.validStaticArchitecture ? 'VALID' : 'ISSUES DETECTED'} ({p5.n8nValidation.score}/10 pts) · Nodes: {p5.n8nValidation.nodeCount} · Reachable: {p5.n8nValidation.reachableCount}
                        </p>
                        <p className="text-[11px] font-semibold">{p5.n8nValidation.verificationDisclaimer}</p>
                        {p5.n8nValidation.staticChecksFailed.map((f) => <p key={f}>✗ {f}</p>)}
                        {p5.n8nValidation.staticChecksPassed.map((ok) => <p key={ok}>✓ {ok}</p>)}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <label className="space-y-1">
                      <span className="font-bold">Workflow Demonstration Evidence (Execution IDs / Video / Notes)</span>
                      <textarea
                        rows={2}
                        value={p5.demoEvidenceText}
                        onChange={(e) => p5.setUatSubmissionFields({ demoEvidenceText: e.target.value })}
                        className={field}
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-bold">Updated Execution Plan Summary</span>
                      <textarea
                        rows={2}
                        value={p5.updatedExecutionPlanSummary}
                        onChange={(e) => p5.setUatSubmissionFields({ updatedExecutionPlanSummary: e.target.value })}
                        className={field}
                      />
                    </label>
                  </div>

                  {p5.uatSubmitted && (
                    <div className={`p-3.5 rounded-xl border font-semibold ${p5.uatOutcome === 'Approved for controlled pilot' ? 'bg-emerald-50 border-emerald-200 text-[#0B1F19]' : 'bg-amber-50 border-amber-300 text-amber-950'}`}>
                      Stakeholder UAT Outcome: <strong>{p5.uatOutcome}</strong>
                      {p5.uatOutcome === 'Not approved — critical requirements unresolved' && (
                        <p className="text-[11px] mt-1 font-normal">
                          Ensure your n8n JSON passes all graph/bypass checks and all critical governance tests (TC02, TC05–TC08) are reported passed/retested with zero open critical defects.
                        </p>
                      )}
                    </div>
                  )}

                  {p5.uatSubmitted && (
                    <Reaction
                      who="anjali"
                      retry={false}
                      ok={p5.uatOutcome === 'Approved for controlled pilot'}
                      text={
                        p5.uatOutcome === 'Approved for controlled pilot'
                          ? 'Run the pilot. Keep the controls on.'
                          : p5.uatOutcome === 'Conditioned — revisions required'
                            ? 'Close, but I can’t sign yet. Revisions or verification are still open.'
                            : 'Not with critical requirements still open.'
                      }
                    />
                  )}

                  <div className="flex flex-wrap justify-between items-center gap-2">
                    <button
                      type="button"
                      onClick={() => p5.submitUatPackage()}
                      className={primaryBtn(true)}
                    >
                      <Send className="w-3.5 h-3.5" />
                      Submit UAT Package to Stakeholders
                    </button>
                    {p5.uatOutcome === 'Approved for controlled pilot' && (
                      <button
                        type="button"
                        onClick={() => p5.openDrawer('phase5_complete')}
                        className="px-5 py-2 rounded-xl bg-[#0B1F19] text-white font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        Open Phase 5 Completion Screen
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* SCENE 10: PHASE 5 COMPLETE */}
              {p5.activeDrawer === 'phase5_complete' && (
                <div className="space-y-4">
                  <div className="relative flex flex-wrap items-center gap-6 overflow-hidden rounded-3xl bg-[#0B1F19] p-6 text-white">
                    <div className="pointer-events-none absolute -right-16 -top-20 h-60 w-60 rounded-full bg-[#FFD43B]/20 blur-3xl" />
                    <ScoreRing value={totals.total} size={120} stroke={11} />
                    <div className="relative min-w-[220px] flex-1">
                      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#FFD43B]">
                        <Award className="w-4 h-4" />
                        Phase 5 Complete · {learnerName}
                      </p>
                      <p className="mt-1 text-2xl font-extrabold">
                        {totals.pendingInstructorMarks > 0 ? 'Provisional Score' : 'Final Score'}: {totals.total} / 100
                      </p>
                      {totals.pendingInstructorMarks > 0 && (
                        <p className="text-xs text-white/60">+{totals.pendingInstructorMarks} pts pending instructor review</p>
                      )}
                      <p className="mt-2 text-sm text-white/70">
                        Your AI workflow has been developed and validated for controlled pilot readiness. In Phase 6, you will focus on deployment, operational monitoring, business impact measurement and project closure.
                      </p>
                    </div>
                  </div>

                  <Confetti />

                  <motion.div
                    initial={{ x: 120, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.9, type: 'spring', damping: 20 }}
                    className="flex gap-3 rounded-2xl border-l-4 border-[#e0452c] bg-white p-4 shadow-lg"
                  >
                    <Portrait who="anjali" size={52} />
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#c2321b]">New message · Anjali Mehta, Northstar COO</p>
                      <p className="mt-1 text-sm font-semibold leading-snug text-[#0B1F19]">
                        “A controlled pilot, then. Next I want to see it deployed and monitored.”
                      </p>
                    </div>
                  </motion.div>

                  <div className={`${card} space-y-3 p-5`}>
                    {[
                      { label: 'Kickoff/Tech (Q1–Q8)', v: totals.kickoffTechPoints, max: 25 },
                      { label: 'Impl/Orch (Q9–Q16)', v: totals.implOrchMcqPoints, max: 16 },
                      { label: 'Testing/Def (Q17–Q24)', v: totals.testingMcqPoints + totals.decisionsMcqPoints, max: 20 },
                      { label: 'Build/Tests (Q25–Q26)', v: totals.q25Points + totals.q26Points, max: 19 },
                      { label: 'UAT (Q27)*', v: totals.q27Points, max: 20 },
                    ].map((m, i) => (
                      <div key={m.label}>
                        <div className="mb-1 flex justify-between text-[13px] font-bold">
                          <span>{m.label}</span>
                          <span className="tabular-nums">
                            {m.v} / {m.max}
                          </span>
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
                  </div>
                  <p className="text-[11px] text-[#6b7c74]">
                    *92 auto-assessable provisional marks + 8 marks pending instructor verification of critical TC02/TC05–TC08 runs.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {PHASE5_CERTIFICATIONS.map((c) => (
                      <div key={c.id} className="border border-[#E3EAE6] rounded-xl p-3">
                        <div className="flex items-center justify-between font-bold">
                          <span>{c.name}</span>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-[#0B1F19] text-[10px]">Demonstrated</span>
                        </div>
                        <p className="text-[#52635b] mt-1">{c.competencies}</p>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E3EAE6]">
                    <span className="inline-flex items-center gap-1.5 text-[#6b7c74] font-semibold">
                      <Lock className="w-3.5 h-3.5 text-[#0B1F19]" />
                      {p5.phase6Locked
                        ? 'Phase 6 remains locked until instructor authorizes progression'
                        : 'Phase 6 Unlocked by Instructor'}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => downloadNorthstarPhase5Pdf(p5, learnerName)}
                        className="px-4 py-2 rounded-xl bg-[#FFD43B] text-[#0B1F19] font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        Download Phase 5 Report PDF
                      </button>
                      <button
                        type="button"
                        disabled={!canEnterPhase6}
                        title={phase6BlockReason}
                        onClick={() => {
                          if (!canEnterPhase6) return;
                          const res = useNorthstarPhase6Store.getState().enterPhase6(false);
                          if (res.entered) p5.closeDrawer();
                        }}
                        className={`px-4 py-2 rounded-xl font-bold flex items-center gap-1.5 ${
                          canEnterPhase6
                            ? 'bg-[#0B1F19] text-[#FFD43B] cursor-pointer'
                            : 'bg-slate-200 text-[#6b7c74] cursor-not-allowed'
                        }`}
                      >
                        Enter Phase 6 — Deployment
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={p5.resetPhase5}
                        className="px-3 py-2 rounded-xl border border-[#E3EAE6] text-[#52635b] font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reset Phase 5
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* NOTES & PHASES 1-4 REFERENCE */}
              {p5.activeDrawer === 'p5_notes_drawer' && (
                <div className="space-y-3">
                  <div className="flex gap-2 border-b border-[#E3EAE6] pb-2">
                    <button type="button" onClick={() => setRefTab('p5_notes')} className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer ${refTab === 'p5_notes' ? 'bg-[#0B1F19] text-white' : 'bg-slate-100 text-slate-700'}`}>
                      Phase 5 Notes ({p5.notes.length})
                    </button>
                    <button type="button" onClick={() => setRefTab('p1_p4_ref')} className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 cursor-pointer ${refTab === 'p1_p4_ref' ? 'bg-[#0B1F19] text-white' : 'bg-slate-100 text-slate-700'}`}>
                      <BookOpen className="w-3.5 h-3.5" />
                      Phases 1–4 Deliverables Reference
                    </button>
                  </div>
                  {refTab === 'p5_notes' ? (
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <input value={newNote} onChange={(e) => setNewNote(e.target.value)} placeholder="Add Phase 5 build/testing note..." className={`flex-1 ${field}`} />
                        <button type="button" onClick={() => { if (!newNote.trim()) return; p5.addNote('PM Build Note', newNote.trim()); setNewNote(''); }} className="px-4 py-2 rounded-xl bg-[#0B1F19] text-white font-bold cursor-pointer">Add</button>
                      </div>
                      {p5.notes.map((n) => (
                        <div key={n.id} className="rounded-2xl border border-[#E3EAE6] bg-white shadow-[0_1px_2px_rgba(11,31,25,0.04)] p-2.5 flex justify-between">
                          <div><span className="text-[10px] font-mono font-bold text-[#0F766E]">{n.source}</span><p>{n.text}</p></div>
                          <button type="button" aria-label={`Delete note ${n.source}`} onClick={() => p5.removeNote(n.id)} className="text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="rounded-2xl border border-[#E3EAE6] bg-white shadow-[0_1px_2px_rgba(11,31,25,0.04)] p-3">
                        <p className="font-bold text-[#0B1F19]">Phase 2 Charter: {p2.charter.projectName}</p>
                        <p>{p2.charter.problemStatement || '—'}</p>
                      </div>
                      <div className="rounded-2xl border border-[#E3EAE6] bg-white shadow-[0_1px_2px_rgba(11,31,25,0.04)] p-3">
                        <p className="font-bold text-[#0B1F19]">Phase 3 Feasibility: {p3.report.recommendedTechnology || '—'}</p>
                      </div>
                      <div className="rounded-2xl border border-[#E3EAE6] bg-white shadow-[0_1px_2px_rgba(11,31,25,0.04)] p-3">
                        <p className="font-bold text-[#0B1F19]">Phase 4 Execution Plan: {p4.executionPlan.approvalStatus}</p>
                        <p>WBS Items: {p4.wbsItems.length} · Timeline Tasks: {p4.timelineTasks.length}</p>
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
