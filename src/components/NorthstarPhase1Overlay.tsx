import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookmarkPlus,
  Calculator,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Laptop,
  MessageSquare,
  NotebookPen,
  Pause,
  Play,
  RotateCcw,
  Send,
  ShieldAlert,
  Timer,
  Trash2,
  UserCheck,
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
import { isCohortPhaseUnlocked } from '../store/cohortSync';
import {
  computePhase1Totals,
  scorePhase1ShortAnswer,
  useNorthstarPhase1Store,
} from '../store/useNorthstarPhase1Store';
import { useNorthstarPhase2Store } from '../store/useNorthstarPhase2Store';
import { useNorthstarPhase3Store } from '../store/useNorthstarPhase3Store';
import { useNorthstarPhase4Store } from '../store/useNorthstarPhase4Store';
import { useNorthstarPhase5Store } from '../store/useNorthstarPhase5Store';
import { useSimulationStore } from '../store/useSimulationStore';
import { downloadNorthstarPhase1Pdf } from '../utils/northstarPhase1Pdf';

const McqInlineCard: React.FC<{ q: Phase1Mcq }> = ({ q }) => {
  const ans = useNorthstarPhase1Store((s) => s.mcqAnswers[q.id]);
  const submitMcq = useNorthstarPhase1Store((s) => s.submitMcq);
  const picked = ans?.latestAttempt ?? null;
  const ok = ans?.isCorrectLatest ?? false;
  const earned = ok
    ? ans?.isCorrectFirstTry
      ? q.points
      : q.points > 1
      ? Math.max(1, q.points - 1)
      : 1
    : 0;

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-[#0F766E]">
          {q.title} · {q.points} {q.points === 1 ? 'pt' : 'pts'} · {q.competencyLabel}
        </span>
        {ans && (
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
              ok ? 'bg-emerald-100 text-[#064E3B]' : 'bg-amber-100 text-amber-800'
            }`}
          >
            {ok ? `+${earned} ${earned === 1 ? 'pt' : 'pts'}` : 'Revise'}
          </span>
        )}
      </div>
      <p className="text-xs font-bold text-slate-900">
        {q.speaker}: “{q.prompt}”
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
        {(['A', 'B', 'C', 'D'] as McqOptionKey[]).map((key) => {
          const isSel = picked === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => submitMcq(q.id, key)}
              className={`text-left p-2.5 rounded-lg border text-xs flex items-start gap-2 cursor-pointer transition-colors ${
                isSel
                  ? ok
                    ? 'bg-emerald-50 border-[#064E3B] text-[#064E3B] font-semibold'
                    : 'bg-amber-50 border-amber-400 text-amber-950 font-semibold'
                  : 'bg-white border-slate-200 hover:border-[#0F766E] text-slate-800'
              }`}
            >
              <span className="w-4 h-4 rounded bg-slate-100 text-[10px] font-bold flex items-center justify-center shrink-0">
                {key}
              </span>
              <span>{q.options[key]}</span>
            </button>
          );
        })}
      </div>
      {ans && picked && (
        <p className={`text-[11px] font-medium ${ok ? 'text-[#064E3B]' : 'text-amber-800'}`}>
          {ok ? q.correctFeedback : q.optionExplanations[picked]}
        </p>
      )}
    </div>
  );
};

const ShortAnswerCard: React.FC<{ q: Phase1ShortAnswer }> = ({ q }) => {
  const value = useNorthstarPhase1Store((s) => s.shortAnswers?.[q.id] ?? '');
  const submitShortAnswer = useNorthstarPhase1Store((s) => s.submitShortAnswer);
  const evalRes = scorePhase1ShortAnswer(q.id, value);
  const ready = value.trim().length >= 15;

  return (
    <div className="bg-slate-50 border border-[#0F766E]/30 rounded-xl p-4 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-[#0F766E]">
          {q.title} · {q.points} pts (Provisional) · {q.competencyLabel}
        </span>
        <span
          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
            ready ? 'bg-emerald-100 text-[#064E3B]' : 'bg-slate-200 text-slate-600'
          }`}
        >
          {ready ? `Provisional ${evalRes.score}/${q.points}` : 'Response Required'}
        </span>
      </div>
      <p className="text-xs font-bold text-slate-900">{q.prompt}</p>
      <p className="text-[11px] text-slate-500">{q.guidanceHint}</p>
      <textarea
        rows={3}
        value={value}
        onChange={(e) => submitShortAnswer(q.id, e.target.value)}
        placeholder="Write a concise, evidence-based answer (2–4 sentences)..."
        className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs focus:outline-none focus:border-[#0F766E]"
      />
      <p className="text-[10px] text-slate-500">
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
  const learnerName = useSimulationStore((s) => s.playerCustomization.displayName) || 'PM Learner';
  const interactWithCharacter = useSimulationStore((s) => s.interactWithCharacter);
  const walkToPoint = useSimulationStore((s) => s.walkToPoint);

  const p1 = useNorthstarPhase1Store();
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

  if (activeProject !== 'northstar' || phase2Active || phase3Active || phase4Active || phase5Active) return null;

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

  const nextActionLabel =
    !p1.assignmentAccepted || p1.scene === 1
      ? 'Walk to Ravi Menon (Cabin)'
      : p1.scene === 2
      ? 'Open Ravi’s Docs (Cabin)'
      : p1.scene === 3
      ? 'Walk to Vikram Shah (Finance)'
      : p1.scene === 4
      ? 'Walk to Meera Iyer (Ops Floor)'
      : p1.scene === 5
      ? 'Open Your PM Desk (As-Is Map)'
      : p1.scene === 6
      ? 'Walk to Ravi Menon (Debrief)'
      : 'View Phase 1 Scorecard';

  return (
    <>
      {/* Floating Phase 1 Action Pill */}
      <div className="fixed top-16 sm:top-[68px] left-1/2 -translate-x-1/2 z-30 w-max max-w-[calc(100vw-1.5rem)] flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 bg-white/95 backdrop-blur-md border border-[#064E3B]/20 shadow-lg rounded-2xl px-2.5 sm:px-3.5 py-1.5">
        <span className="px-2.5 py-1 rounded-lg bg-[#064E3B] text-[#FFD43B] text-[11px] font-bold">
          Phase 1 · Scene 0{p1.scene}
        </span>
        <span className="text-xs font-bold text-slate-800 px-1">
          Score: {totals.total}/100
        </span>
        <button
          type="button"
          onClick={handleNextStepWalk}
          className="px-3.5 py-1.5 rounded-xl bg-[#FFD43B] hover:bg-amber-300 text-slate-900 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          {nextActionLabel}
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => p1.openDrawer('notes_drawer')}
          className="px-3 py-1.5 rounded-xl border border-slate-200 hover:border-[#0F766E] text-slate-700 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
        >
          <NotebookPen className="w-3.5 h-3.5 text-[#0F766E]" />
          Notes ({p1.notes.length})
        </button>
        {(() => {
          const canEnterPhase2 = p1.unlockedScenes.includes(7) && isCohortPhaseUnlocked(2);
          return (
            <button
              type="button"
              disabled={!canEnterPhase2}
              title={
                !p1.unlockedScenes.includes(7)
                  ? 'Complete Scene 07 (Phase 1 Scorecard) to unlock Phase 2'
                  : !isCohortPhaseUnlocked(2)
                  ? 'Waiting for your instructor to unlock Phase 2'
                  : 'Go to Phase 2'
              }
              onClick={() => {
                if (!canEnterPhase2) return;
                p1.closeDrawer();
                useNorthstarPhase2Store.getState().enterPhase2();
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 ${
                canEnterPhase2
                  ? 'bg-[#064E3B] text-[#FFD43B] cursor-pointer'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}
            >
              Go to Phase 2
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          );
        })()}
      </div>

      {/* Scene 01 Assignment Notification Banner */}
      {p1.scene === 1 && !p1.assignmentAccepted && p1.activeDrawer === null && (
        <div className="fixed top-32 sm:top-28 right-4 z-30 max-w-sm bg-white border-2 border-[#064E3B]/30 rounded-2xl p-4 shadow-xl space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#0F766E] font-bold">
                Incoming Assignment · Sahyadri Tech
              </span>
              <h3 className="text-sm font-bold text-slate-900">Ravi Menon · Delivery Head</h3>
            </div>
            <button
              type="button"
              onClick={p1.viewSenderProfile}
              className="px-2 py-1 rounded-lg border border-slate-200 text-[10px] font-semibold text-slate-700 flex items-center gap-1 cursor-pointer"
            >
              <UserCheck className="w-3 h-3 text-[#0F766E]" />
              {p1.senderProfileViewed ? 'Profile Viewed' : 'View Profile'}
            </button>
          </div>
          {p1.senderProfileViewed && (
            <p className="text-[11px] bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-600">
              15 yrs exp · Practical, business-focused · Owns Northstar Bank client delivery ($4.96M, 59 analysts).
            </p>
          )}
          <p className="text-xs text-slate-700 leading-relaxed">
            “Welcome to Sahyadri Tech, {learnerName}. Before recommending any AI changes, review our Northstar contract briefs in my cabin.”
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                p1.acceptAssignment();
                interactWithCharacter('ravi');
              }}
              className="flex-1 py-2 rounded-xl bg-[#064E3B] text-white text-xs font-bold cursor-pointer"
            >
              Accept &amp; Visit Ravi&apos;s Cabin
            </button>
          </div>
        </div>
      )}

      {/* Interactive Modal Drawer */}
      {p1.activeDrawer && (
        <div className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full max-h-[88vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Drawer Header */}
            <div className="px-5 py-3.5 bg-[#064E3B] text-white flex items-center justify-between gap-3 shrink-0">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#FFD43B]">
                  Northstar Bank · Phase 1 — Business Discovery (24 Items · 100 Marks)
                </span>
                <h2 className="text-base font-bold">
                  {p1.activeDrawer === 'ravi_docs' && 'Scene 02 · Ravi Menon’s Cabin — Client Briefs & Q1–Q2'}
                  {p1.activeDrawer === 'vikram_finance' && 'Scene 03 · Finance Desk — Vikram Shah & Q3–Q4'}
                  {p1.activeDrawer === 'meera_floor' && 'Scene 04 · Complaint Delivery Floor — Meera Iyer & Q5–Q16'}
                  {p1.activeDrawer === 'pm_workstation' && 'Scene 05 · Your PM Desk — As-Is Process Map (Q17–Q20)'}
                  {p1.activeDrawer === 'ravi_debrief' && 'Scene 06 · Ravi Menon Debrief — Managerial Decisions (Q21–Q24)'}
                  {p1.activeDrawer === 'phase1_complete' && 'Scene 07 · Phase 1 Complete & Business Discovery Report'}
                  {p1.activeDrawer === 'notes_drawer' && 'Investigation Notes & Field Evidence'}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                {savedToast && (
                  <span className="px-2.5 py-1 rounded-lg bg-[#FFD43B] text-slate-900 text-[11px] font-bold">
                    {savedToast}
                  </span>
                )}
                <button
                  type="button"
                  onClick={p1.closeDrawer}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Drawer Body */}
            <div className="p-5 overflow-y-auto space-y-4 flex-1 text-slate-800">
              {/* SCENE 02: RAVI DOCS + Q1–Q2 */}
              {p1.activeDrawer === 'ravi_docs' && (() => {
                const doc = PHASE1_DOCUMENTS.find((d) => d.id === activeDoc) ?? PHASE1_DOCUMENTS[0];
                const q1 = PHASE1_MCQS.find((m) => m.id === 'p1_q1')!;
                const q2 = PHASE1_MCQS.find((m) => m.id === 'p1_q2')!;
                const ready =
                  p1.reviewedDocs.length >= 3 &&
                  Boolean(p1.mcqAnswers.p1_q1?.isCorrectLatest) &&
                  Boolean(p1.mcqAnswers.p1_q2?.isCorrectLatest);

                return (
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
                      {PHASE1_DOCUMENTS.map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => {
                            setActiveDoc(d.id);
                            p1.markDocReviewed(d.id);
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border cursor-pointer ${
                            activeDoc === d.id
                              ? 'bg-[#064E3B] border-[#064E3B] text-white'
                              : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        >
                          <FileText className="w-3.5 h-3.5" />
                          {d.code}: {d.title}
                          {p1.reviewedDocs.includes(d.id) && <CheckCircle2 className="w-3.5 h-3.5 text-[#FFD43B]" />}
                        </button>
                      ))}
                    </div>

                    <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3.5 space-y-2">
                      <p className="text-[11px] font-bold uppercase text-amber-900">
                        Key Facts from {doc.code} (Save to Investigation Notes)
                      </p>
                      {doc.highlights.map((hl, i) => (
                        <div key={i} className="flex items-center justify-between gap-2 bg-white rounded-lg px-3 py-2 text-xs border border-amber-200/70">
                          <span>{hl}</span>
                          <button
                            type="button"
                            onClick={() => {
                              p1.markDocReviewed(doc.id);
                              p1.addNote(doc.code, hl);
                              toast('Saved highlight');
                            }}
                            className="text-[#0F766E] font-bold flex items-center gap-1 shrink-0 cursor-pointer"
                          >
                            <BookmarkPlus className="w-3.5 h-3.5" />
                            Save
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {doc.sections.map((sec) => (
                        <div key={sec.heading} className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs">
                          <p className="font-bold text-slate-900 mb-1">{sec.heading}</p>
                          <ul className="list-disc pl-4 space-y-0.5 text-slate-600">
                            {sec.content.map((c, idx) => <li key={idx}>{c}</li>)}
                          </ul>
                        </div>
                      ))}
                    </div>

                    <McqInlineCard q={q1} />
                    <McqInlineCard q={q2} />

                    <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                      <span className="text-xs text-slate-500">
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
                        className={`px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                          ready
                            ? 'bg-[#FFD43B] text-slate-900 cursor-pointer'
                            : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        Walk to Vikram Shah (Finance Desk)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 03: VIKRAM FINANCE + Q3–Q4 */}
              {p1.activeDrawer === 'vikram_finance' && (() => {
                const q3 = PHASE1_MCQS.find((m) => m.id === 'p1_q3')!;
                const q4 = PHASE1_MCQS.find((m) => m.id === 'p1_q4')!;
                const safeHours =
                  Number.isFinite(p1.calculatorHours) && p1.calculatorHours >= 0
                    ? p1.calculatorHours
                    : 0;
                const rev = Math.round(safeHours * 28 * 100) / 100;
                const cost = Math.round(safeHours * 11 * 100) / 100;
                const gp = Math.round(safeHours * 17 * 100) / 100;
                const ready =
                  p1.reviewedFinance &&
                  Boolean(p1.mcqAnswers.p1_q3?.isCorrectLatest) &&
                  Boolean(p1.mcqAnswers.p1_q4?.isCorrectLatest);

                return (
                  <div className="space-y-4">
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Calculator className="w-4 h-4 text-[#064E3B]" />
                          <span className="text-xs font-bold text-slate-900">
                            Illustrative Hourly Economics Calculator ($28/hr · $11/hr · $17/hr)
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                            <span>Billable Hours:</span>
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
                              className="w-24 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-mono font-bold text-slate-900"
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              setHoursInput('1000');
                              p1.setCalculatorHours(1000);
                            }}
                            className="px-3 py-1 rounded-lg bg-white border border-slate-200 text-xs font-semibold cursor-pointer"
                          >
                            Set 1,000 Hours
                          </button>
                        </div>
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
                        className="w-full accent-[#064E3B] cursor-pointer"
                      />
                      <div className="grid grid-cols-3 gap-3 text-center">
                        <div className="bg-white rounded-xl border border-slate-200 p-3">
                          <p className="text-[10px] text-slate-500 font-semibold">Revenue ($28/hr)</p>
                          <p className="text-lg font-bold text-slate-900">
                            ${rev.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                          </p>
                        </div>
                        <div className="bg-white rounded-xl border border-slate-200 p-3">
                          <p className="text-[10px] text-slate-500 font-semibold">Cost ($11/hr)</p>
                          <p className="text-lg font-bold text-rose-700">
                            ${cost.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                          </p>
                        </div>
                        <div className="bg-emerald-50 rounded-xl border border-emerald-200 p-3">
                          <p className="text-[10px] text-[#064E3B] font-semibold">Gross Profit ($17/hr)</p>
                          <p className="text-lg font-bold text-[#064E3B]">
                            ${gp.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                          </p>
                        </div>
                      </div>
                    </div>

                    <McqInlineCard q={q3} />
                    <McqInlineCard q={q4} />

                    <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                      <span className="text-xs text-slate-500">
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
                        className={`px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                          ready
                            ? 'bg-[#FFD43B] text-slate-900 cursor-pointer'
                            : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        Walk to Meera Iyer (Complaint Delivery Floor)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 04: MEERA COMPLAINT FLOOR + Q5–Q16 */}
              {p1.activeDrawer === 'meera_floor' && (() => {
                const ticket = PHASE1_TICKETS.find((t) => t.id === activeTicketId) ?? PHASE1_TICKETS[0];
                const step = ticket.steps[activeStepIdx];
                const q = step.questions.find((x) => x.id === activeQId) ?? step.questions[0];
                const exploredSteps = Object.values(p1.investigatedTickets).reduce((a, b) => a + b.length, 0);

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
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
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
                            className={`text-left p-3 rounded-xl border text-xs cursor-pointer ${
                              t.id === activeTicketId
                                ? 'border-2 border-[#064E3B] bg-emerald-50/40'
                                : 'border-slate-200 bg-white'
                            }`}
                          >
                            <div className="flex justify-between font-bold">
                              <span className="text-[#064E3B]">{t.id}</span>
                              <span>{t.amount}</span>
                            </div>
                            <p className="font-semibold text-slate-900 mt-0.5">{t.category}</p>
                            <div className="flex items-center justify-between text-[10px] mt-1">
                              <span className="text-slate-500">{t.riskLevel}</span>
                              <span
                                className={`font-bold px-1.5 py-0.5 rounded ${
                                  prog.done === prog.total
                                    ? 'bg-emerald-100 text-[#064E3B]'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {prog.done}/{prog.total} Qs
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {ticket.steps.map((st, idx) => (
                        <button
                          key={st.stepTitle}
                          type="button"
                          onClick={() => {
                            const sIdx = idx as WorkflowStepIndex;
                            setActiveStepIdx(sIdx);
                            p1.recordTicketStep(ticket.id, sIdx);
                          }}
                          className={`p-2 rounded-xl border text-left text-[11px] font-semibold cursor-pointer ${
                            activeStepIdx === idx
                              ? 'bg-[#064E3B] border-[#064E3B] text-white'
                              : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        >
                          {st.stepTitle}
                        </button>
                      ))}
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2.5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {step.fields.map((f) => (
                          <div key={f.label} className="bg-white rounded-lg p-2 border border-slate-200">
                            <span className="text-[10px] font-bold uppercase text-slate-400">{f.label}</span>
                            <p className="font-medium text-slate-800">{f.value}</p>
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {step.questions.map((sq) => (
                          <button
                            key={sq.id}
                            type="button"
                            onClick={() => {
                              setActiveQId(sq.id);
                              p1.recordTicketStep(ticket.id, activeStepIdx);
                              p1.recordQuestionAsked(`${ticket.id}_${activeStepIdx}_${sq.id}`);
                            }}
                            className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                              activeQId === sq.id
                                ? 'bg-[#0F766E] border-[#0F766E] text-white'
                                : 'bg-white border-slate-200 text-slate-700'
                            }`}
                          >
                            <MessageSquare className="w-3 h-3 inline mr-1" />
                            {sq.question}
                          </button>
                        ))}
                      </div>

                      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <div>
                          <strong className="text-[#064E3B]">Meera:</strong> “{q.answer}”
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            p1.addNote(`${ticket.id} Step ${activeStepIdx + 1}`, q.evidenceNote);
                            toast('Saved insight');
                          }}
                          className="shrink-0 px-3 py-1.5 rounded-lg bg-[#064E3B] text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <BookmarkPlus className="w-3.5 h-3.5" />
                          Save Note
                        </button>
                      </div>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-xl p-3.5 text-xs space-y-2">
                      <div className="flex items-center justify-between font-bold">
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-[#0F766E]" />
                          {PHASE1_TIMING_DATA.title}
                        </span>
                        <span className="text-[#064E3B]">
                          {PHASE1_TIMING_DATA.totalActiveMin}m active · {PHASE1_TIMING_DATA.totalWaitingMin}m wait · {PHASE1_TIMING_DATA.totalElapsedMin}m total
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-rose-800 bg-rose-50 border border-rose-200 rounded-lg p-2">
                        <ShieldAlert className="w-4 h-4 shrink-0" />
                        <span>NS-003 ($1,200 unauthorized) requires mandatory human fraud judgment (SOP-FRD-901).</span>
                      </div>
                    </div>

                    <div className="space-y-3 pt-1">
                      <p className="text-xs font-bold text-[#064E3B]">
                        {ticket.id} Investigation Questions (Switch tabs above to finish all 3 tickets: Q5–Q16)
                      </p>
                      {ticketMcqs.map((m) => (
                        <McqInlineCard key={m.id} q={m} />
                      ))}
                      {ticketShort && <ShortAnswerCard q={ticketShort} />}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
                      <span className="text-xs text-slate-600">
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
                        className={`px-5 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 ${
                          ready
                            ? 'bg-[#FFD43B] text-slate-900 cursor-pointer'
                            : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        <Laptop className="w-3.5 h-3.5" />
                        Open Your PM Desk (As-Is Map)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 05: PM WORKSTATION — Q17–Q20 As-Is Process Map */}
              {p1.activeDrawer === 'pm_workstation' && (() => {
                const mapMcqs = PHASE1_MCQS.filter((m) => m.part === 'process_map');
                const allAnswered = mapMcqs.every((m) => Boolean(p1.mcqAnswers[m.id]?.latestAttempt));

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
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl p-3">
                      <div className="text-xs text-slate-600">
                        Select the row that accurately captures each As-Is stage (Task | Required Info | Owner | Bottlenecks). 10 marks each (40 marks total).
                      </div>
                      <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-2.5 py-1">
                        <Timer className="w-3.5 h-3.5 text-[#0F766E]" />
                        <span className="font-mono text-xs font-bold">{formatTimer(p1.timerSeconds)}</span>
                        <button type="button" onClick={p1.toggleTimer} className="cursor-pointer">
                          {p1.timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {mapMcqs.map((q) => (
                        <McqInlineCard key={q.id} q={q} />
                      ))}
                    </div>

                    {/* Preview table of mapped rows carried forward to Phases 2–4 */}
                    <div className="overflow-x-auto border border-slate-200 rounded-xl">
                      <table className="w-full text-left text-xs min-w-[680px]">
                        <thead className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase text-slate-500">
                          <tr>
                            <th className="p-2">Stage</th>
                            <th className="p-2">Exact Task</th>
                            <th className="p-2">Required Info</th>
                            <th className="p-2">Owner</th>
                            <th className="p-2">Bottlenecks</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {PHASE1_PROCESS_MAP_ROWS.map((r) => {
                            const c = p1.processMap[r.key];
                            return (
                              <tr key={r.key} className="align-top text-[11px]">
                                <td className="p-2 font-bold text-[#064E3B] whitespace-nowrap">{r.label}</td>
                                <td className="p-2">{c.exactTask || '—'}</td>
                                <td className="p-2">{c.requiredInfo || '—'}</td>
                                <td className="p-2">{c.owner || '—'}</td>
                                <td className="p-2">{c.bottlenecks || '—'}</td>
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
                      className="w-full rounded-xl border border-slate-200 p-2.5 text-xs"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toast('Draft saved locally')}
                          className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:border-[#0F766E] text-slate-700 text-xs font-semibold cursor-pointer"
                        >
                          Save Draft
                        </button>
                        <button
                          type="button"
                          disabled={!allAnswered}
                          onClick={() => handleMapSubmit(false)}
                          className={`px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                            allAnswered ? 'bg-[#064E3B] text-white cursor-pointer' : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          <Send className="w-3.5 h-3.5 text-[#FFD43B]" />
                          {p1.processMapSubmitted ? `Re-Submit (${p1.processMapScore}/40)` : 'Submit As-Is Process Map'}
                        </button>
                      </div>

                      {p1.processMapSubmitted && (
                        <button
                          type="button"
                          onClick={() => p1.openDrawer('ravi_debrief')}
                          className="px-5 py-2 rounded-xl bg-[#FFD43B] text-slate-900 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                        >
                          Meet Ravi for Debrief (Q21–Q24)
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {showShadowWarn && (
                      <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 space-y-2 text-xs text-amber-950">
                        <p className="font-bold flex items-center gap-1.5">
                          <AlertTriangle className="w-4 h-4 text-amber-700" />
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
                            className="px-3 py-1.5 rounded-lg bg-[#064E3B] text-white font-semibold cursor-pointer"
                          >
                            Return to Shadow Meera
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMapSubmit(true)}
                            className="px-3 py-1.5 rounded-lg bg-amber-200 text-amber-950 font-semibold cursor-pointer"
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
              {p1.activeDrawer === 'ravi_debrief' && (() => {
                const allDone = PHASE1_DECISIONS.every((d) =>
                  Boolean(p1.decisionAnswers[d.id]?.isCorrectLatest)
                );
                return (
                  <div className="space-y-4">
                    {PHASE1_DECISIONS.map((dec) => {
                      const ans = p1.decisionAnswers[dec.id];
                      const ok = Boolean(ans?.isCorrectLatest);
                      const picked = ans?.latestAttempt;
                      const earned = ok
                        ? ans?.isCorrectFirstTry
                          ? dec.points
                          : Math.max(1, dec.points - 1)
                        : 0;
                      return (
                        <div key={dec.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                          <div className="flex justify-between items-center text-[10px] font-mono font-bold text-[#0F766E]">
                            <span>{dec.title} · {dec.points} pts · {dec.competencyLabel}</span>
                            {ans && (
                              <span
                                className={`px-2 py-0.5 rounded-full ${
                                  ok ? 'bg-emerald-100 text-[#064E3B]' : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {ok ? `Aligned (+${earned} pts)` : 'Revise'}
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-bold text-slate-900">{dec.prompt}</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                            {(['A', 'B', 'C', 'D'] as McqOptionKey[]).map((key) => (
                              <button
                                key={key}
                                type="button"
                                onClick={() => p1.submitDecision(dec.id, key, justifications[dec.id])}
                                className={`text-left p-2.5 rounded-lg border text-xs cursor-pointer ${
                                  picked === key
                                    ? ok
                                      ? 'bg-emerald-50 border-[#064E3B] text-[#064E3B] font-semibold'
                                      : 'bg-amber-50 border-amber-400 text-amber-950 font-semibold'
                                    : 'bg-white border-slate-200'
                                }`}
                              >
                                <strong>{key}.</strong> {dec.options[key]}
                              </button>
                            ))}
                          </div>
                          <input
                            type="text"
                            placeholder="1-line rationale (optional)..."
                            value={justifications[dec.id] ?? ''}
                            onChange={(e) => {
                              const v = e.target.value;
                              setJustifications((prev) => ({ ...prev, [dec.id]: v }));
                              if (picked) p1.submitDecision(dec.id, picked, v);
                            }}
                            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                          />
                          {ans && picked && (
                            <p className={`text-[11px] font-medium ${ok ? 'text-[#064E3B]' : 'text-amber-800'}`}>
                              {ok ? dec.feedback : dec.optionExplanations[picked]}
                            </p>
                          )}
                        </div>
                      );
                    })}
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200">
                      <span className="text-xs text-slate-500">
                        {allDone
                          ? 'All 4 managerial decisions aligned. Ready to generate scorecard.'
                          : 'Select and align all 4 managerial decisions (Q21–Q24) to unlock Scene 07.'}
                      </span>
                      <button
                        type="button"
                        disabled={!allDone}
                        onClick={p1.completePhase1}
                        className={`px-6 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 ${
                          allDone ? 'bg-[#FFD43B] text-slate-900 cursor-pointer' : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Complete Phase 1
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 07: PHASE 1 COMPLETE */}
              {p1.activeDrawer === 'phase1_complete' && (
                <div className="space-y-4">
                  <div className="bg-gradient-to-br from-[#064E3B] to-[#0F766E] text-white rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1 max-w-xl">
                      <div className="inline-flex items-center gap-1.5 text-[#FFD43B] text-xs font-bold">
                        <Award className="w-4 h-4" />
                        Phase 1 Complete · {learnerName}
                      </div>
                      <p className="text-sm font-medium text-emerald-50">
                        Phase 1 complete. Your Business Discovery Report and 24-item assessment have been recorded. Short answers (Q8, Q12, Q16) carry provisional scores pending trainer review.
                      </p>
                    </div>
                    <div className="bg-white/10 rounded-xl px-4 py-2.5 text-center">
                      <p className="text-[10px] uppercase text-emerald-200">Score</p>
                      <p className="text-2xl font-extrabold text-[#FFD43B]">{totals.total} / 100</p>
                      <p className="text-[10px]">{totals.band}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500">Commercial (Q1–Q4)</span>
                      <p className="font-bold text-base">{totals.commercialPoints} / 25</p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500">Investigation (Q5–Q16)*</span>
                      <p className="font-bold text-base">{totals.invPoints} / 15</p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500">As-Is Map (Q17–Q20)</span>
                      <p className="font-bold text-base">{totals.processPoints} / 40</p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500">Decisions (Q21–Q24)</span>
                      <p className="font-bold text-base">{totals.decisionPoints} / 20</p>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    *Includes Q8, Q12, Q16 short answers ({totals.shortAnswerPoints}/6 provisional — final verification by instructor).
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {totals.certifications.map((c) => (
                      <div key={c.id} className="border border-slate-200 rounded-xl p-3 text-xs">
                        <div className="flex items-center justify-between font-bold">
                          <span>{c.name}</span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] ${
                              c.status === 'Demonstrated'
                                ? 'bg-emerald-100 text-[#064E3B]'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {c.status}
                          </span>
                        </div>
                        <p className="text-slate-600 mt-1">{c.focus}</p>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
                    {(() => {
                      const canEnterPhase2 = isCohortPhaseUnlocked(2);
                      return (
                        <button
                          type="button"
                          disabled={!canEnterPhase2}
                          onClick={() => {
                            if (!canEnterPhase2) return;
                            p1.closeDrawer();
                            useNorthstarPhase2Store.getState().enterPhase2();
                          }}
                          className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 ${
                            canEnterPhase2
                              ? 'bg-[#064E3B] text-white cursor-pointer'
                              : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          <ArrowRight className="w-4 h-4 text-[#FFD43B]" />
                          {canEnterPhase2
                            ? 'Start Phase 2 — Project Initiation'
                            : 'Waiting for Instructor to Unlock Phase 2'}
                        </button>
                      );
                    })()}
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => downloadNorthstarPhase1Pdf(p1, learnerName)}
                        className="px-4 py-2 rounded-xl bg-[#FFD43B] text-slate-900 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        Download as PDF
                      </button>
                      <button
                        type="button"
                        onClick={p1.resetPhase1}
                        className="px-3 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reset Phase 1
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* NOTES DRAWER */}
              {p1.activeDrawer === 'notes_drawer' && (
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      placeholder="Add a PM field observation..."
                      className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newNote.trim()) return;
                        p1.addNote('PM Field Note', newNote.trim());
                        setNewNote('');
                      }}
                      className="px-4 py-2 rounded-xl bg-[#064E3B] text-white text-xs font-bold cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                  {p1.notes.length === 0 ? (
                    <p className="text-xs text-slate-500">No notes saved yet.</p>
                  ) : (
                    p1.notes.map((n) => (
                      <div key={n.id} className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <span className="text-[10px] font-mono font-bold text-[#0F766E]">{n.source}</span>
                          <p className="text-slate-800 mt-0.5 break-words">{n.text}</p>
                        </div>
                        <button
                          type="button"
                          aria-label={`Delete note ${n.source}`}
                          onClick={() => p1.removeNote(n.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer shrink-0 transition-colors"
                          title="Delete note"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
