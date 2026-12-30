import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookmarkPlus,
  Check,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Laptop,
  Lock,
  MessageSquare,
  Pause,
  Play,
  RotateCcw,
  Send,
  ShieldAlert,
  Timer,
  Trash2,
  X,
} from 'lucide-react';
import {
  DocumentId,
  McqOptionKey,
  PHASE1_DECISIONS,
  PHASE1_DOCUMENTS,
  PHASE1_MCQS,
  PHASE1_PROCESS_MAP_ROWS,
  PHASE1_SHORT_ANSWERS,
  PHASE1_TICKETS,
  PHASE1_TIMING_DATA,
  Phase1Mcq,
  Phase1ShortAnswer,
  TicketId,
  WorkflowStepIndex,
} from '../data/northstarPhase1Data';
import { isCohortPhaseUnlocked, subscribeCohortState } from '../store/cohortSync';
import { computePhase1Totals, useNorthstarPhase1Store } from '../store/useNorthstarPhase1Store';
import { useNorthstarPhase2Store } from '../store/useNorthstarPhase2Store';
import { useNorthstarPhase3Store } from '../store/useNorthstarPhase3Store';
import { useNorthstarPhase4Store } from '../store/useNorthstarPhase4Store';
import { useNorthstarPhase5Store } from '../store/useNorthstarPhase5Store';
import { useNorthstarPhase6Store } from '../store/useNorthstarPhase6Store';
import { useNorthstarPhase7Store } from '../store/useNorthstarPhase7Store';
import { useNorthstarPhase8Store } from '../store/useNorthstarPhase8Store';
import { useSimulationStore } from '../store/useSimulationStore';
import { badgesFor, formatClock, usePhase1GameStore } from '../store/usePhase1GameStore';
import { downloadNorthstarPhase1Pdf } from '../utils/northstarPhase1Pdf';
import { CallCountdown } from './phase1/CallCountdown';
import { Confetti, GameLayer } from './phase1/GameLayer';
import { Phase1Hud } from './phase1/Phase1Hud';
import { CAST, CastId, Portrait, Reaction, ScoreRing, card, eyebrow, primaryBtn } from './phase1/ui';

const speakerId = (speaker: string): CastId =>
  speaker.startsWith('Vikram') ? 'vikram' : speaker.startsWith('Meera') ? 'meera' : 'ravi';

const inputBox =
  'w-full rounded-xl border-2 border-[#E3EAE6] bg-white p-3 text-[13px] focus:border-[#0F766E] focus:outline-none';

const outlineBtn =
  'flex items-center gap-1.5 rounded-xl border border-[#cfdad4] bg-white px-4 py-2.5 text-xs font-semibold text-[#23352d] hover:border-[#0F766E] cursor-pointer';

const OptionButton: React.FC<{
  letter: McqOptionKey;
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

const McqInlineCard: React.FC<{ q: Phase1Mcq }> = ({ q }) => {
  const ans = useNorthstarPhase1Store((s) => s.mcqAnswers[q.id]);
  const submitMcq = useNorthstarPhase1Store((s) => s.submitMcq);
  const picked = ans?.latestAttempt ?? null;
  const ok = ans?.isCorrectLatest ?? false;

  return (
    <div className={`${card} space-y-3 p-4`}>
      <span className={eyebrow}>Your call · {q.title}</span>
      <p className="text-[15px] font-bold leading-snug text-[#0B1F19]">
        {q.speaker}: “{q.prompt}”
      </p>
      <div className="space-y-2">
        {(['A', 'B', 'C', 'D'] as McqOptionKey[]).map((key) => (
          <OptionButton
            key={key}
            letter={key}
            text={q.options[key]}
            state={picked === key ? (ok ? 'right' : 'wrong') : 'idle'}
            onClick={() => submitMcq(q.id, key)}
          />
        ))}
      </div>
      {picked && (
        <Reaction who={speakerId(q.speaker)} ok={ok} text={ok ? q.correctFeedback : q.optionExplanations[picked]} />
      )}
    </div>
  );
};

const ShortAnswerCard: React.FC<{ q: Phase1ShortAnswer }> = ({ q }) => {
  const value = useNorthstarPhase1Store((s) => s.shortAnswers?.[q.id] ?? '');
  const submitShortAnswer = useNorthstarPhase1Store((s) => s.submitShortAnswer);
  const ready = value.trim().length >= 15;

  return (
    <div className={`${card} space-y-3 p-4`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={eyebrow}>In your words · {q.title}</span>
        <span
          className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
            ready ? 'bg-[#DCF5E6] text-[#0B3B2E]' : 'bg-[#F1F5F3] text-[#5b6b64]'
          }`}
        >
          {ready ? 'Answered' : 'Response Required'}
        </span>
      </div>
      <p className="text-[15px] font-bold leading-snug text-[#0B1F19]">{q.prompt}</p>
      <p className="text-xs text-[#6b7c74]">{q.guidanceHint}</p>
      <textarea
        rows={3}
        aria-label={q.title}
        value={value}
        onChange={(e) => submitShortAnswer(q.id, e.target.value)}
        placeholder="Write a concise, evidence-based answer (2–4 sentences)..."
        className={inputBox}
      />
      {ready && (
        <div className="flex items-center gap-3 rounded-2xl bg-[#FFF1EC] p-3">
          <Portrait who={speakerId(q.speaker)} size={40} />
          <p className="text-[13px] font-semibold leading-snug text-[#0B1F19]">
            “Noted. Your instructor will read this one.”
          </p>
        </div>
      )}
      <p className="text-[10px] text-[#8a9a92]">
        Provisional keyword check only — final short-answer marks are verified by your instructor.
      </p>
    </div>
  );
};

export const NorthstarPhase1Overlay: React.FC = () => {
  const activeProject = useSimulationStore((s) => s.activeProject);
  const phase2Active = useNorthstarPhase2Store((s) => s.phase2Active);
  const phase3Active = useNorthstarPhase3Store((s) => s.phase3Active);
  const phase4Active = useNorthstarPhase4Store((s) => s.phase4Active);
  const phase5Active = useNorthstarPhase5Store((s) => s.phase5Active);
  const phase6Active = useNorthstarPhase6Store((s) => s.phase6Active);
  const phase7Active = useNorthstarPhase7Store((s) => s.phase7Active);
  const phase8Active = useNorthstarPhase8Store((s) => s.phase8Active);
  const learnerName = useSimulationStore((s) => s.playerCustomization.displayName) || 'PM Learner';
  const interactWithCharacter = useSimulationStore((s) => s.interactWithCharacter);
  const walkToPoint = useSimulationStore((s) => s.walkToPoint);

  const p1 = useNorthstarPhase1Store();
  const game = usePhase1GameStore();
  const totals = computePhase1Totals(p1);

  const [activeDoc, setActiveDoc] = useState<DocumentId>('doc_client_req');
  const [activeTicketId, setActiveTicketId] = useState<TicketId>('NS-001');
  const [activeStepIdx, setActiveStepIdx] = useState<WorkflowStepIndex>(0);
  const [activeQId, setActiveQId] = useState<string>('doing');
  const [savedToast, setSavedToast] = useState<string | null>(null);
  const [newNote, setNewNote] = useState('');
  const [hoursInput, setHoursInput] = useState<string>(() => String(p1.calculatorHours ?? 1000));
  const [showShadowWarn, setShowShadowWarn] = useState(false);
  const [justifications, setJustifications] = useState<Record<string, string>>({
    p1_q21: p1.decisionAnswers.p1_q21?.justification ?? '',
    p1_q22: p1.decisionAnswers.p1_q22?.justification ?? '',
    p1_q23: p1.decisionAnswers.p1_q23?.justification ?? '',
    p1_q24: p1.decisionAnswers.p1_q24?.justification ?? '',
  });
  const [, setCohortTick] = useState(0);

  useEffect(() => subscribeCohortState(() => setCohortTick((v) => v + 1)), []);

  useEffect(() => {
    if (p1.activeDrawer !== 'pm_workstation' || !p1.timerRunning) return;
    const id = window.setInterval(() => p1.tickTimer(), 1000);
    return () => window.clearInterval(id);
  }, [p1.activeDrawer, p1.timerRunning]);

  useEffect(() => {
    setHoursInput((prev) => {
      if (prev.trim() === '' && p1.calculatorHours === 0) return prev;
      return String(p1.calculatorHours);
    });
  }, [p1.calculatorHours]);

  // Nothing from Phase 1 (HUD, clock, interruptions, drawers) shows while a later phase or project is open.
  if (
    activeProject !== 'northstar' ||
    phase2Active ||
    phase3Active ||
    phase4Active ||
    phase5Active ||
    phase6Active ||
    phase7Active ||
    phase8Active
  )
    return null;

  const toast = (msg: string) => {
    setSavedToast(msg);
    setTimeout(() => setSavedToast(null), 2000);
  };

  const formatTimer = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const handleNextStepWalk = () => {
    if (!p1.assignmentAccepted || p1.scene === 1) {
      p1.closeDrawer();
      interactWithCharacter('ravi');
      return;
    }
    if (p1.scene === 2) {
      p1.closeDrawer();
      interactWithCharacter('ravi');
    } else if (p1.scene === 3) {
      p1.closeDrawer();
      interactWithCharacter('riya'); // Vikram Shah
    } else if (p1.scene === 4) {
      p1.closeDrawer();
      interactWithCharacter('priya'); // Meera Iyer
    } else if (p1.scene === 5) {
      walkToPoint([-2.2, 0, 1.5], 'learner_desk');
      p1.openDrawer('pm_workstation');
    } else if (p1.scene === 6) {
      p1.closeDrawer();
      interactWithCharacter('ravi');
    } else {
      p1.openDrawer('phase1_complete');
    }
  };

  const drawer = p1.activeDrawer;
  const meta: { scene: number; who: CastId; title: string; sub: string; quote: string } = (() => {
    switch (drawer) {
      case 'ravi_docs':
        return { scene: 2, who: 'ravi', title: 'Read the contract', sub: 'Ravi Menon’s cabin · Q1–Q2', quote: 'Three briefs. Know them before you open your mouth with the client.' };
      case 'vikram_finance':
        return { scene: 3, who: 'vikram', title: 'Follow the money', sub: 'Finance desk · Q3–Q4', quote: 'We bill by the hour. Think about what that means before you make anything faster.' };
      case 'meera_floor':
        return { scene: 4, who: 'meera', title: 'Shadow the floor', sub: 'Complaint delivery floor · Q5–Q16', quote: 'Pull up a chair. The process on paper is not the process I actually run.' };
      case 'pm_workstation':
        return { scene: 5, who: 'you', title: 'Map the process', sub: 'Your PM desk · Q17–Q20', quote: 'Only write down what you saw. No solutions yet.' };
      case 'ravi_debrief':
        return { scene: 6, who: 'ravi', title: 'Debrief with Ravi', sub: 'Delivery Head cabin · Q21–Q24', quote: 'Right. Tell me what you would actually do.' };
      case 'phase1_complete':
        return { scene: 7, who: 'you', title: 'Phase 1 report', sub: 'Business discovery', quote: 'You now understand the business better than most people who try to automate it.' };
      default:
        return { scene: 0, who: 'you', title: 'Field notes', sub: 'Your evidence', quote: 'Good PMs keep receipts.' };
    }
  })();

  const badges = badgesFor(p1, game);
  const canEnterPhase2 = isCohortPhaseUnlocked(2);

  return (
    <>
      <GameLayer />
      <Phase1Hud
        learnerName={learnerName}
        onContinue={handleNextStepWalk}
        onAccept={() => {
          p1.acceptAssignment();
          interactWithCharacter('ravi');
        }}
      />

      {drawer && (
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
            className="flex h-[92vh] max-h-[860px] w-full max-w-[1120px] overflow-hidden rounded-3xl bg-[#F6F8F7] shadow-2xl"
          >
            {/* Left rail: who you are talking to */}
            <aside className="relative hidden w-[264px] shrink-0 flex-col overflow-hidden bg-[#0B1F19] p-5 text-white md:flex">
              <div className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-[#0F766E]/40 blur-3xl" />
              <div className="relative">
                <Portrait who={meta.who} size={88} />
                <p className="mt-3 text-base font-bold">{meta.who === 'you' ? learnerName : CAST[meta.who].name}</p>
                <p className="text-xs text-white/55">{CAST[meta.who].role}</p>
                <p className="mt-4 rounded-2xl rounded-tl-md bg-white/10 p-3.5 text-[13px] leading-relaxed text-white/90">“{meta.quote}”</p>
              </div>
              <div className="relative mt-auto space-y-3">
                <p className="text-[10px] leading-snug text-white/40">
                  Northstar Bank · Phase 1 — Business Discovery (24 Items · 100 Marks)
                </p>
                <p className="text-sm font-bold">Mission {p1.scene} of 7</p>
                <div className="flex gap-1" aria-hidden>
                  {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                    <span key={n} className={`h-1.5 flex-1 rounded-full ${n < p1.scene || p1.scene === 7 ? 'bg-[#4ADE80]' : n === p1.scene ? 'bg-[#FFD43B]' : 'bg-white/15'}`} />
                  ))}
                </div>
              </div>
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">
              <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E3EAE6] bg-white px-4 py-3 sm:px-6 sm:py-4">
                <div className="min-w-0">
                  <p className={eyebrow}>
                    {meta.scene ? `Mission ${meta.scene} of 7` : meta.sub}
                    {meta.scene ? <span className="hidden sm:inline"> · {meta.sub}</span> : null}
                  </p>
                  <h2 className="truncate text-lg font-extrabold tracking-tight text-[#0B1F19] sm:text-xl">{meta.title}</h2>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {p1.assignmentAccepted && p1.scene < 7 && <CallCountdown />}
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
                    onClick={p1.closeDrawer}
                    aria-label="Close"
                    className="rounded-xl bg-[#F1F5F3] p-2.5 text-[#0B1F19] hover:bg-[#E3EAE6] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </header>

              <div className="flex-1 space-y-5 overflow-y-auto overflow-x-hidden p-4 text-[#23352d] sm:p-6">
                {/* SCENE 02: RAVI DOCS + Q1–Q2 */}
                {drawer === 'ravi_docs' && (() => {
                  const doc = PHASE1_DOCUMENTS.find((d) => d.id === activeDoc) ?? PHASE1_DOCUMENTS[0];
                  const q1 = PHASE1_MCQS.find((m) => m.id === 'p1_q1')!;
                  const q2 = PHASE1_MCQS.find((m) => m.id === 'p1_q2')!;
                  const ready =
                    p1.reviewedDocs.length >= 3 &&
                    Boolean(p1.mcqAnswers.p1_q1?.isCorrectLatest) &&
                    Boolean(p1.mcqAnswers.p1_q2?.isCorrectLatest);

                  return (
                    <div className="space-y-5">
                      <div className="grid gap-2 sm:grid-cols-3">
                        {PHASE1_DOCUMENTS.map((d) => {
                          const read = p1.reviewedDocs.includes(d.id);
                          const on = activeDoc === d.id;
                          return (
                            <button
                              key={d.id}
                              type="button"
                              onClick={() => {
                                setActiveDoc(d.id);
                                p1.markDocReviewed(d.id);
                              }}
                              className={`rounded-2xl border-2 p-3 text-left transition-all cursor-pointer ${
                                on ? 'border-[#0B1F19] bg-[#0B1F19] text-white shadow-lg' : 'border-[#E3EAE6] bg-white hover:border-[#0F766E]'
                              }`}
                            >
                              <span className="flex items-center justify-between">
                                <FileText className={`h-4 w-4 ${on ? 'text-[#FFD43B]' : 'text-[#0F766E]'}`} />
                                {read ? (
                                  <CheckCircle2 className="h-4 w-4 text-[#22c55e]" />
                                ) : (
                                  <span className="rounded-full bg-[#FFD43B] px-2 py-0.5 text-[10px] font-bold text-[#0B1F19]">Tap to read</span>
                                )}
                              </span>
                              <span className={`mt-2 block text-[10px] font-bold ${on ? 'text-white/50' : 'text-[#8a9a92]'}`}>{d.code}</span>
                              <span className="block text-[13px] font-bold leading-snug">{d.title}</span>
                            </button>
                          );
                        })}
                      </div>

                      <div className={`${card} p-5`}>
                        <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                          {doc.sections.map((sec) => (
                            <div key={sec.heading}>
                              <p className="mb-1.5 text-[13px] font-bold text-[#0B1F19]">{sec.heading}</p>
                              <ul className="space-y-1.5 text-[13px] leading-snug text-[#52635b]">
                                {sec.content.map((c, idx) => (
                                  <li key={idx} className="flex gap-2">
                                    <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#0F766E]/50" />
                                    {c}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <p className={eyebrow}>Key Facts from {doc.code} (Save to Investigation Notes)</p>
                        {doc.highlights.map((hl, i) => {
                          const pinned = p1.notes.some((n) => n.text === hl);
                          return (
                            <div key={i} className="flex items-center justify-between gap-3 rounded-xl border-l-4 border-[#FFD43B] bg-[#FFFBEA] py-2.5 pl-3.5 pr-2.5 text-[13px]">
                              <span>{hl}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  p1.markDocReviewed(doc.id);
                                  p1.addNote(doc.code, hl);
                                  toast('Saved highlight');
                                }}
                                className={`flex shrink-0 items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-bold shadow-sm hover:bg-[#0F766E] hover:text-white cursor-pointer ${
                                  pinned ? 'text-[#16a34a]' : 'text-[#0F766E]'
                                }`}
                              >
                                {pinned ? <Check className="h-3.5 w-3.5" /> : <BookmarkPlus className="h-3.5 w-3.5" />}
                                {pinned ? 'Saved' : 'Save'}
                              </button>
                            </div>
                          );
                        })}
                      </div>

                      <McqInlineCard q={q1} />
                      <McqInlineCard q={q2} />

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs font-semibold text-[#6b7c74]">
                          Docs reviewed: {p1.reviewedDocs.length}/3 · Answer Q1–Q2 accurately to proceed
                        </span>
                        <button
                          type="button"
                          disabled={!ready}
                          onClick={() => {
                            p1.unlockScene(3);
                            p1.closeDrawer();
                            interactWithCharacter('riya');
                          }}
                          className={primaryBtn(ready)}
                        >
                          {ready ? <ArrowRight className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                          Walk to Vikram Shah (Finance Desk)
                        </button>
                      </div>
                    </div>
                  );
                })()}

                {/* SCENE 03: VIKRAM FINANCE + Q3–Q4 */}
                {drawer === 'vikram_finance' && (() => {
                  const q3 = PHASE1_MCQS.find((m) => m.id === 'p1_q3')!;
                  const q4 = PHASE1_MCQS.find((m) => m.id === 'p1_q4')!;
                  const safeHours =
                    Number.isFinite(p1.calculatorHours) && p1.calculatorHours >= 0 ? p1.calculatorHours : 0;
                  const rev = Math.round(safeHours * 28 * 100) / 100;
                  const cost = Math.round(safeHours * 11 * 100) / 100;
                  const gp = Math.round(safeHours * 17 * 100) / 100;
                  const ready =
                    p1.reviewedFinance &&
                    Boolean(p1.mcqAnswers.p1_q3?.isCorrectLatest) &&
                    Boolean(p1.mcqAnswers.p1_q4?.isCorrectLatest);

                  return (
                    <div className="space-y-5">
                      <div className="space-y-5 rounded-3xl bg-[#0B1F19] p-5 text-white">
                        <div className="flex flex-wrap items-end justify-between gap-3">
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#FFD43B]">
                              Illustrative Hourly Economics Calculator ($28/hr · $11/hr · $17/hr)
                            </p>
                            <label className="mt-1 flex items-baseline gap-2">
                              <span className="text-sm text-white/60">Billable Hours:</span>
                              <input
                                type="number"
                                min={0}
                                step="any"
                                aria-label="Billable Hours"
                                value={hoursInput}
                                onChange={(e) => {
                                  const raw = e.target.value;
                                  setHoursInput(raw);
                                  if (raw.trim() === '') {
                                    p1.setCalculatorHours(0);
                                    return;
                                  }
                                  const parsed = Number(raw);
                                  if (!Number.isFinite(parsed) || parsed < 0) {
                                    setHoursInput('0');
                                    p1.setCalculatorHours(0);
                                    return;
                                  }
                                  p1.setCalculatorHours(parsed);
                                }}
                                onBlur={() => {
                                  const parsed = Number(hoursInput);
                                  if (hoursInput.trim() === '' || !Number.isFinite(parsed) || parsed < 0) {
                                    setHoursInput(String(safeHours));
                                  }
                                }}
                                className="w-36 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-3xl font-extrabold tabular-nums text-white focus:border-[#FFD43B] focus:outline-none"
                              />
                            </label>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setHoursInput('1000');
                              p1.setCalculatorHours(1000);
                            }}
                            className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold hover:bg-white/20 cursor-pointer"
                          >
                            Set 1,000 Hours
                          </button>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={5000}
                          step={50}
                          aria-label="Billable Hours Slider"
                          value={Math.min(5000, safeHours)}
                          onChange={(e) => {
                            const val = Math.max(0, Number(e.target.value) || 0);
                            setHoursInput(String(val));
                            p1.setCalculatorHours(val);
                          }}
                          className="w-full accent-[#FFD43B] cursor-pointer"
                        />
                        <div className="grid grid-cols-3 gap-3">
                          {[
                            { label: 'Revenue ($28/hr)', v: rev, color: 'text-white' },
                            { label: 'Cost ($11/hr)', v: cost, color: 'text-[#FF9B87]' },
                            { label: 'Gross Profit ($17/hr)', v: gp, color: 'text-[#4ADE80]' },
                          ].map((m) => (
                            <div key={m.label} className="rounded-2xl bg-white/[0.07] p-3.5">
                              <p className="text-[11px] text-white/55">{m.label}</p>
                              <p className={`mt-1 text-xl font-extrabold tabular-nums sm:text-2xl ${m.color}`}>
                                ${m.v.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                              </p>
                            </div>
                          ))}
                        </div>
                        <div>
                          <div className="flex h-3 overflow-hidden rounded-full bg-white/10">
                            <span className="bg-[#FF9B87]" style={{ width: `${(11 / 28) * 100}%` }} />
                            <span className="bg-[#4ADE80]" style={{ width: `${(17 / 28) * 100}%` }} />
                          </div>
                          <p className="mt-2 text-xs text-white/55">Of every $28 billed, $11 is cost and $17 is gross profit.</p>
                        </div>
                      </div>

                      <McqInlineCard q={q3} />
                      <McqInlineCard q={q4} />

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs font-semibold text-[#6b7c74]">
                          Use the calculator and answer Q3–Q4 accurately to proceed
                        </span>
                        <button
                          type="button"
                          disabled={!ready}
                          onClick={() => {
                            p1.unlockScene(4);
                            p1.closeDrawer();
                            interactWithCharacter('priya');
                          }}
                          className={primaryBtn(ready)}
                        >
                          {ready ? <ArrowRight className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                          Walk to Meera Iyer (Complaint Delivery Floor)
                        </button>
                      </div>
                    </div>
                  );
                })()}

                {/* SCENE 04: MEERA COMPLAINT FLOOR + Q5–Q16 */}
                {drawer === 'meera_floor' && (() => {
                  const ticket = PHASE1_TICKETS.find((t) => t.id === activeTicketId) ?? PHASE1_TICKETS[0];
                  const step = ticket.steps[activeStepIdx];
                  const q = step.questions.find((x) => x.id === activeQId) ?? step.questions[0];
                  const exploredSteps = Object.values(p1.investigatedTickets).reduce((a, b) => a + b.length, 0);
                  const seen = p1.investigatedTickets[ticket.id] ?? [];

                  const ticketMcqs = PHASE1_MCQS.filter(
                    (m) => m.part === 'investigation' && m.ticketId === activeTicketId
                  );
                  const ticketShort = PHASE1_SHORT_ANSWERS.find((sa) => sa.ticketId === activeTicketId);

                  const allInvMcqs = PHASE1_MCQS.filter((m) => m.part === 'investigation');
                  const solvedInvMcqs = allInvMcqs.filter((m) => Boolean(p1.mcqAnswers[m.id]?.isCorrectLatest)).length;
                  const doneShortCount = PHASE1_SHORT_ANSWERS.filter(
                    (sa) => (p1.shortAnswers?.[sa.id] ?? '').trim().length >= 15
                  ).length;

                  const ready =
                    exploredSteps >= 3 &&
                    solvedInvMcqs === allInvMcqs.length &&
                    doneShortCount === PHASE1_SHORT_ANSWERS.length;

                  const ticketCompletion = (tid: TicketId) => {
                    const mcqsForT = allInvMcqs.filter((m) => m.ticketId === tid);
                    const saForT = PHASE1_SHORT_ANSWERS.find((sa) => sa.ticketId === tid);
                    const done =
                      mcqsForT.filter((m) => Boolean(p1.mcqAnswers[m.id]?.isCorrectLatest)).length +
                      (saForT && (p1.shortAnswers?.[saForT.id] ?? '').trim().length >= 15 ? 1 : 0);
                    return { done, total: mcqsForT.length + (saForT ? 1 : 0) };
                  };

                  return (
                    <div className="space-y-5">
                      <div>
                        <p className={`${eyebrow} mb-2`}>Live queue · pick a complaint</p>
                        <div className="grid gap-2 sm:grid-cols-3">
                          {PHASE1_TICKETS.map((t) => {
                            const prog = ticketCompletion(t.id);
                            return (
                              <button
                                key={t.id}
                                type="button"
                                onClick={() => {
                                  setActiveTicketId(t.id);
                                  setActiveStepIdx(0);
                                  p1.recordTicketStep(t.id, 0);
                                }}
                                className={`rounded-2xl border-2 bg-white p-3.5 text-left transition-all cursor-pointer ${
                                  t.id === activeTicketId ? 'border-[#0B1F19] shadow-lg' : 'border-[#E3EAE6] hover:border-[#0F766E]'
                                }`}
                              >
                                <span className="flex items-center justify-between">
                                  <span className="font-mono text-[11px] font-bold text-[#8a9a92]">{t.id}</span>
                                  <span className="text-base font-extrabold text-[#0B1F19]">{t.amount}</span>
                                </span>
                                <span className="mt-1 block text-[13px] font-bold">{t.category}</span>
                                <span className="mt-1.5 flex items-center justify-between gap-2 text-[10px] font-bold">
                                  <span className={`rounded-full px-2 py-0.5 ${t.id === 'NS-003' ? 'bg-[#FFE4DE] text-[#b42318]' : 'bg-[#F1F5F3] text-[#5b6b64]'}`}>
                                    {t.riskLevel}
                                  </span>
                                  <span className={`rounded-full px-2 py-0.5 ${prog.done === prog.total ? 'bg-[#DCF5E6] text-[#0B3B2E]' : 'bg-[#F1F5F3] text-[#5b6b64]'}`}>
                                    {prog.done}/{prog.total} Qs
                                  </span>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className={`${card} overflow-hidden`}>
                        <div className="grid grid-cols-2 border-b border-[#E3EAE6] sm:grid-cols-4">
                          {ticket.steps.map((st, idx) => {
                            const on = activeStepIdx === idx;
                            const done = seen.includes(idx as WorkflowStepIndex);
                            return (
                              <button
                                key={st.stepTitle}
                                type="button"
                                onClick={() => {
                                  const sIdx = idx as WorkflowStepIndex;
                                  setActiveStepIdx(sIdx);
                                  p1.recordTicketStep(ticket.id, sIdx);
                                }}
                                className={`flex items-center gap-2 border-b-[3px] p-3 text-left text-xs font-bold cursor-pointer ${
                                  on ? 'border-[#0F766E] bg-[#EFF8F5] text-[#0B1F19]' : 'border-transparent text-[#6b7c74] hover:bg-[#F6F8F7]'
                                }`}
                              >
                                <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] ${done ? 'bg-[#16a34a] text-white' : 'bg-[#E3EAE6]'}`}>
                                  {done ? <Check className="h-3 w-3" strokeWidth={3} /> : idx + 1}
                                </span>
                                {st.stepTitle}
                              </button>
                            );
                          })}
                        </div>

                        <div className="space-y-4 p-4">
                          <div className="grid gap-2 sm:grid-cols-2">
                            {step.fields.map((f) => (
                              <div key={f.label} className="rounded-xl bg-[#F6F8F7] p-3">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-[#8a9a92]">{f.label}</span>
                                <p className="text-[13px] font-semibold text-[#0B1F19]">{f.value}</p>
                              </div>
                            ))}
                          </div>

                          <div>
                            <p className="mb-2 text-xs font-bold text-[#0B1F19]">Ask Meera</p>
                            <div className="flex flex-wrap gap-2">
                              {step.questions.map((sq) => (
                                <button
                                  key={sq.id}
                                  type="button"
                                  onClick={() => {
                                    setActiveQId(sq.id);
                                    p1.recordTicketStep(ticket.id, activeStepIdx);
                                    p1.recordQuestionAsked(`${ticket.id}_${activeStepIdx}_${sq.id}`);
                                  }}
                                  className={`rounded-full border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                                    q.id === sq.id ? 'border-[#0F766E] bg-[#0F766E] text-white' : 'border-[#cfdad4] bg-white hover:border-[#0F766E]'
                                  }`}
                                >
                                  <MessageSquare className="mr-1.5 inline h-3 w-3" />
                                  {sq.question}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="flex gap-3">
                            <Portrait who="meera" size={40} />
                            <motion.div
                              key={`${ticket.id}-${activeStepIdx}-${q.id}`}
                              initial={{ opacity: 0, x: -8 }}
                              animate={{ opacity: 1, x: 0 }}
                              className="flex-1 rounded-2xl rounded-tl-md bg-[#FFF1EC] p-3.5 text-[13px] leading-relaxed"
                            >
                              “{q.answer}”
                              <button
                                type="button"
                                onClick={() => {
                                  p1.addNote(`${ticket.id} Step ${activeStepIdx + 1}`, q.evidenceNote);
                                  toast('Saved insight');
                                }}
                                className="mt-2 flex items-center gap-1 text-xs font-bold text-[#9a3412] hover:underline cursor-pointer"
                              >
                                <BookmarkPlus className="h-3.5 w-3.5" />
                                Save Note
                              </button>
                            </motion.div>
                          </div>
                        </div>
                      </div>

                      <div className={`${card} space-y-3 p-4`}>
                        <p className="flex items-center gap-2 text-[13px] font-bold text-[#0B1F19]">
                          <Clock className="h-4 w-4 text-[#0F766E]" />
                          {PHASE1_TIMING_DATA.title}
                        </p>
                        <div className="flex h-3 overflow-hidden rounded-full bg-[#F1F5F3]">
                          <span className="bg-[#0F766E]" style={{ width: `${(PHASE1_TIMING_DATA.totalActiveMin / PHASE1_TIMING_DATA.totalElapsedMin) * 100}%` }} />
                          <span className="bg-[#FFB020]" style={{ width: `${(PHASE1_TIMING_DATA.totalWaitingMin / PHASE1_TIMING_DATA.totalElapsedMin) * 100}%` }} />
                        </div>
                        <div className="flex flex-wrap gap-4 text-xs font-semibold">
                          <span className="text-[#0F766E]">● {PHASE1_TIMING_DATA.totalActiveMin}m active</span>
                          <span className="text-[#b45309]">● {PHASE1_TIMING_DATA.totalWaitingMin}m wait</span>
                          <span className="text-[#6b7c74]">{PHASE1_TIMING_DATA.totalElapsedMin}m total</span>
                        </div>
                        <div className="flex items-center gap-2 rounded-xl bg-[#FFE4DE] p-3 text-xs font-semibold text-[#912018]">
                          <ShieldAlert className="h-4 w-4 shrink-0" />
                          NS-003 ($1,200 unauthorized) requires mandatory human fraud judgment (SOP-FRD-901).
                        </div>
                      </div>

                      <p className="text-xs font-bold text-[#064E3B]">
                        {ticket.id} Investigation Questions (Switch tabs above to finish all 3 tickets: Q5–Q16)
                      </p>
                      {ticketMcqs.map((m) => (
                        <McqInlineCard key={m.id} q={m} />
                      ))}
                      {ticketShort && <ShortAnswerCard key={ticketShort.id} q={ticketShort} />}

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs font-semibold text-[#6b7c74]">
                          Steps: {exploredSteps}/3 · Investigation MCQs: {solvedInvMcqs}/{allInvMcqs.length} · Short Answers: {doneShortCount}/{PHASE1_SHORT_ANSWERS.length}
                        </span>
                        <button
                          type="button"
                          disabled={!ready}
                          onClick={() => {
                            p1.unlockScene(5);
                            walkToPoint([-2.2, 0, 1.5], 'learner_desk');
                            p1.openDrawer('pm_workstation');
                          }}
                          className={primaryBtn(ready)}
                        >
                          {ready ? <Laptop className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                          Open Your PM Desk (As-Is Map)
                        </button>
                      </div>
                    </div>
                  );
                })()}

                {/* SCENE 05: PM WORKSTATION — Q17–Q20 As-Is Process Map */}
                {drawer === 'pm_workstation' && (() => {
                  const mapMcqs = PHASE1_MCQS.filter((m) => m.part === 'process_map');
                  const allAnswered = mapMcqs.every((m) => Boolean(p1.mcqAnswers[m.id]?.latestAttempt));
                  const rightRows = mapMcqs.filter((m) => Boolean(p1.mcqAnswers[m.id]?.isCorrectLatest)).length;
                  const allRight = rightRows === mapMcqs.length;

                  const handleMapSubmit = (confirmSkip = false) => {
                    const res = p1.submitProcessMap(confirmSkip);
                    if (res.needsShadowWarning) {
                      setShowShadowWarn(true);
                      return;
                    }
                    setShowShadowWarn(false);
                    if (res.applyPenalty) {
                      useSimulationStore.setState((prev) => ({
                        daysRemaining: Math.max(0, prev.daysRemaining - 5),
                        trust: Math.max(0, prev.trust - 10),
                        lastConsequence:
                          'Skipped Complaint Shadowing: -5 timeline days and -10% client trust applied.',
                      }));
                    }
                    toast('As-Is Process Map submitted');
                  };

                  return (
                    <div className="space-y-4">
                      <div className={`${card} flex flex-wrap items-center justify-between gap-3 p-4`}>
                        <p className="min-w-[200px] flex-1 text-xs text-[#52635b]">
                          Select the row that accurately captures each As-Is stage (Task | Required Info | Owner | Bottlenecks). 10 marks each (40 marks total).
                        </p>
                        <div className="flex items-center gap-2 rounded-lg border border-[#E3EAE6] bg-white px-2.5 py-1">
                          <Timer className="h-3.5 w-3.5 text-[#0F766E]" />
                          <span className="font-mono text-xs font-bold">{formatTimer(p1.timerSeconds)}</span>
                          <button
                            type="button"
                            onClick={p1.toggleTimer}
                            aria-label={p1.timerRunning ? 'Pause timer' : 'Start timer'}
                            className="cursor-pointer"
                          >
                            {p1.timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      </div>

                      {mapMcqs.map((q) => (
                        <McqInlineCard key={q.id} q={q} />
                      ))}

                      {/* Preview table of mapped rows carried forward to Phases 2–4 */}
                      <div className={`${card} overflow-x-auto`}>
                        <table className="w-full min-w-[680px] text-left text-xs">
                          <thead className="border-b border-[#E3EAE6] bg-[#F6F8F7] text-[10px] uppercase text-[#8a9a92]">
                            <tr>
                              <th className="p-2.5">Stage</th>
                              <th className="p-2.5">Exact Task</th>
                              <th className="p-2.5">Required Info</th>
                              <th className="p-2.5">Owner</th>
                              <th className="p-2.5">Bottlenecks</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E3EAE6]">
                            {PHASE1_PROCESS_MAP_ROWS.map((r) => {
                              const c = p1.processMap[r.key];
                              return (
                                <tr key={r.key} className="align-top text-[11px]">
                                  <td className="whitespace-nowrap p-2.5 font-bold text-[#064E3B]">{r.label}</td>
                                  <td className="p-2.5">{c.exactTask || '—'}</td>
                                  <td className="p-2.5">{c.requiredInfo || '—'}</td>
                                  <td className="p-2.5">{c.owner || '—'}</td>
                                  <td className="p-2.5">{c.bottlenecks || '—'}</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      <textarea
                        rows={2}
                        value={p1.recommendations}
                        onChange={(e) => p1.setRecommendations(e.target.value)}
                        placeholder="Optional initial observations for your Business Discovery Report PDF..."
                        className={inputBox}
                      />

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <button type="button" onClick={() => toast('Draft saved locally')} className={outlineBtn}>
                            Save Draft
                          </button>
                          <button
                            type="button"
                            disabled={!allAnswered}
                            onClick={() => handleMapSubmit(false)}
                            className={`flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-bold ${
                              allAnswered ? 'bg-[#0B1F19] text-white cursor-pointer' : 'bg-[#E8EDEA] text-[#8a9a92] cursor-not-allowed'
                            }`}
                          >
                            <Send className="h-3.5 w-3.5 text-[#FFD43B]" />
                            {p1.processMapSubmitted ? 'Re-Submit As-Is Process Map' : 'Submit As-Is Process Map'}
                          </button>
                        </div>

                        {p1.processMapSubmitted && (
                          <button type="button" onClick={() => p1.openDrawer('ravi_debrief')} className={primaryBtn(true)}>
                            Meet Ravi for Debrief (Q21–Q24)
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>

                      {p1.processMapSubmitted && (
                        <Reaction
                          who="ravi"
                          ok={allRight}
                          text={
                            allRight
                              ? 'That’s the floor exactly. I’d put this in front of the client.'
                              : rightRows >= mapMcqs.length - 1
                                ? 'Close. One row doesn’t match what Meera actually does.'
                                : 'This isn’t the floor I know. Check who owns each step, and where it waits.'
                          }
                        />
                      )}

                      {showShadowWarn && (
                        <div className="space-y-2 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
                          <p className="flex items-center gap-1.5 font-bold">
                            <AlertTriangle className="h-4 w-4 text-amber-700" />
                            You skipped Complaint Shadowing (&lt;3 steps inspected with Meera).
                          </p>
                          <p>Submitting without shadowing costs -5 timeline days and -10% client trust.</p>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setShowShadowWarn(false);
                                p1.openDrawer('meera_floor');
                              }}
                              className="rounded-lg bg-[#064E3B] px-3 py-1.5 font-semibold text-white cursor-pointer"
                            >
                              Return to Shadow Meera
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMapSubmit(true)}
                              className="rounded-lg bg-amber-200 px-3 py-1.5 font-semibold text-amber-950 cursor-pointer"
                            >
                              Submit Anyway (-5d / -10% Trust)
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* SCENE 06: RAVI DEBRIEF — Q21–Q24 */}
                {drawer === 'ravi_debrief' && (() => {
                  const allDone = PHASE1_DECISIONS.every((d) => Boolean(p1.decisionAnswers[d.id]?.isCorrectLatest));
                  return (
                    <div className="space-y-5">
                      {PHASE1_DECISIONS.map((dec) => {
                        const ans = p1.decisionAnswers[dec.id];
                        const ok = Boolean(ans?.isCorrectLatest);
                        const picked = ans?.latestAttempt;
                        return (
                          <div key={dec.id} className={`${card} space-y-3 p-4`}>
                            <span className={eyebrow}>Ravi asks · {dec.title}</span>
                            <p className="text-[15px] font-bold leading-snug text-[#0B1F19]">“{dec.prompt}”</p>
                            <div className="space-y-2">
                              {(['A', 'B', 'C', 'D'] as McqOptionKey[]).map((key) => (
                                <OptionButton
                                  key={key}
                                  letter={key}
                                  text={dec.options[key]}
                                  state={picked === key ? (ok ? 'right' : 'wrong') : 'idle'}
                                  onClick={() => p1.submitDecision(dec.id, key, justifications[dec.id])}
                                />
                              ))}
                            </div>
                            <input
                              type="text"
                              aria-label={`Rationale for ${dec.title}`}
                              placeholder="1-line rationale (optional)..."
                              value={justifications[dec.id] ?? ''}
                              onChange={(e) => {
                                const v = e.target.value;
                                setJustifications((prev) => ({ ...prev, [dec.id]: v }));
                                if (picked) p1.submitDecision(dec.id, picked, v);
                              }}
                              className={inputBox}
                            />
                            {picked && <Reaction who="ravi" ok={ok} text={ok ? dec.feedback : dec.optionExplanations[picked]} />}
                          </div>
                        );
                      })}
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs font-semibold text-[#6b7c74]">
                          {allDone
                            ? 'All 4 managerial decisions aligned. Ready to generate scorecard.'
                            : 'Select and align all 4 managerial decisions (Q21–Q24) to unlock Scene 07.'}
                        </span>
                        <button type="button" disabled={!allDone} onClick={p1.completePhase1} className={primaryBtn(allDone)}>
                          {allDone ? <CheckCircle2 className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                          Complete Phase 1
                        </button>
                      </div>
                    </div>
                  );
                })()}

                {/* SCENE 07: PHASE 1 COMPLETE */}
                {drawer === 'phase1_complete' && (
                  <div className="space-y-5">
                    <div className="relative flex flex-wrap items-center gap-6 overflow-hidden rounded-3xl bg-[#0B1F19] p-6 text-white">
                      <div className="pointer-events-none absolute -right-16 -top-20 h-60 w-60 rounded-full bg-[#FFD43B]/20 blur-3xl" />
                      <ScoreRing value={totals.total} size={128} stroke={12} />
                      <div className="relative min-w-[220px] flex-1">
                        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#FFD43B]">
                          <Award className="h-4 w-4" /> Phase 1 Complete · {learnerName}
                        </p>
                        <p className="mt-1 text-2xl font-extrabold">
                          {totals.total} / 100 · {totals.band}
                        </p>
                        <p className="mt-1 text-sm text-white/70">
                          Your Business Discovery Report and 24-item assessment have been recorded. Short answers (Q8, Q12, Q16)
                          carry provisional scores pending trainer review.
                        </p>
                        {game.elapsed > 0 && (
                          <p className="mt-1 text-sm font-bold text-[#FFD43B]">
                            {game.remaining > 0
                              ? `You beat the client call with ${formatClock(game.remaining)} to spare.`
                              : 'Northstar was already on the call when you finished.'}
                          </p>
                        )}
                      </div>
                    </div>

                    {p1.scene === 7 && <Confetti />}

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
                          “Good, you understand the problem. Now the bad news: renewal is 30 days away. Show me a credible AI
                          transformation proposal, or we will look at other partners.”
                        </p>
                        <button
                          type="button"
                          disabled={!canEnterPhase2}
                          onClick={() => {
                            if (!canEnterPhase2) return;
                            p1.closeDrawer();
                            useNorthstarPhase2Store.getState().enterPhase2();
                          }}
                          className={`${primaryBtn(canEnterPhase2)} mt-3`}
                        >
                          {canEnterPhase2 ? 'Start Phase 2 — Project Initiation' : 'Waiting for Instructor to Unlock Phase 2'}
                          {canEnterPhase2 ? <ArrowRight className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                        </button>
                      </div>
                    </motion.div>

                    <div className={`${card} p-5`}>
                      <p className={eyebrow}>
                        Badges · {badges.filter((b) => b.earned).length} of {badges.length}
                      </p>
                      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {badges.map((b) => (
                          <div
                            key={b.id}
                            className={`rounded-xl p-3 ${b.earned ? 'bg-[#FFF6D6]' : 'border border-dashed border-[#cfdad4] opacity-60'}`}
                          >
                            {b.earned ? <Award className="h-5 w-5 text-[#b7791f]" /> : <Lock className="h-5 w-5 text-[#8a9a92]" />}
                            <p className="mt-1.5 text-xs font-bold text-[#0B1F19]">{b.name}</p>
                            <p className="text-[10px] leading-snug text-[#6b7c74]">{b.how}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className={`${card} space-y-3 p-5`}>
                      {[
                        { label: 'Commercial (Q1–Q4)', v: totals.commercialPoints, max: 25 },
                        { label: 'Investigation (Q5–Q16)*', v: totals.invPoints, max: 15 },
                        { label: 'As-Is Map (Q17–Q20)', v: totals.processPoints, max: 40 },
                        { label: 'Decisions (Q21–Q24)', v: totals.decisionPoints, max: 20 },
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
                        *Includes Q8, Q12, Q16 short answers ({totals.shortAnswerPoints}/6 provisional — final verification by instructor).
                      </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      {totals.certifications.map((c) => (
                        <div key={c.id} className={`${card} p-4`}>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[13px] font-bold text-[#0B1F19]">{c.name}</span>
                            <span
                              className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                                c.status === 'Demonstrated' ? 'bg-[#DCF5E6] text-[#0B3B2E]' : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {c.status}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs leading-snug text-[#52635b]">{c.focus}</p>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <button type="button" onClick={() => downloadNorthstarPhase1Pdf(p1, learnerName)} className={primaryBtn(true)}>
                        <Download className="h-4 w-4" />
                        Download as PDF
                      </button>
                      <button type="button" onClick={p1.resetPhase1} className={outlineBtn}>
                        <RotateCcw className="h-3.5 w-3.5" />
                        Reset Phase 1
                      </button>
                    </div>
                  </div>
                )}

                {/* NOTES DRAWER */}
                {drawer === 'notes_drawer' && (
                  <div className="space-y-3">
                    <form
                      className="flex gap-2"
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!newNote.trim()) return;
                        p1.addNote('PM Field Note', newNote.trim());
                        setNewNote('');
                      }}
                    >
                      <input
                        type="text"
                        aria-label="New field note"
                        value={newNote}
                        onChange={(e) => setNewNote(e.target.value)}
                        placeholder="Add a PM field observation..."
                        className={`${inputBox} flex-1`}
                      />
                      <button type="submit" className={primaryBtn(true)}>Add</button>
                    </form>
                    {p1.notes.length === 0 ? (
                      <p className="rounded-2xl border border-dashed border-[#cfdad4] p-8 text-center text-[13px] text-[#6b7c74]">
                        No notes saved yet.
                      </p>
                    ) : (
                      p1.notes.map((n) => (
                        <div key={n.id} className="flex items-start justify-between gap-2 rounded-xl border-l-4 border-[#FFD43B] bg-white p-3.5 shadow-sm">
                          <div className="min-w-0 flex-1">
                            <span className="font-mono text-[10px] font-bold text-[#0F766E]">{n.source}</span>
                            <p className="mt-0.5 break-words text-[13px]">{n.text}</p>
                          </div>
                          <button
                            type="button"
                            aria-label={`Delete note ${n.source}`}
                            onClick={() => p1.removeNote(n.id)}
                            className="shrink-0 rounded-lg p-1.5 text-[#8a9a92] hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                            title="Delete note"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))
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
