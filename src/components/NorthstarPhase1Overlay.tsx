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
  PHASE1_TICKETS,
  PHASE1_TIMING_DATA,
  Phase1Mcq,
  TicketId,
  WorkflowStepIndex,
} from '../data/northstarPhase1Data';
import { isCohortPhaseUnlocked } from '../store/cohortSync';
import {
  computePhase1Totals,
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

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-[#0F766E]">
          {q.title} · {q.points} pts · {q.competencyLabel}
        </span>
        {ans && (
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
              ok ? 'bg-emerald-100 text-[#064E3B]' : 'bg-amber-100 text-amber-800'
            }`}
          >
            {ok ? (ans.isCorrectFirstTry ? `+${q.points} pts` : `+${Math.max(3, q.points - 1)} pts`) : 'Revise'}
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
      {ans && (
        <p className={`text-[11px] font-medium ${ok ? 'text-[#064E3B]' : 'text-amber-800'}`}>
          {ok ? q.correctFeedback : q.incorrectFeedback}
        </p>
      )}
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
    dec1: p1.decisionAnswers.dec1?.justification ?? '',
    dec2: p1.decisionAnswers.dec2?.justification ?? '',
    dec3: p1.decisionAnswers.dec3?.justification ?? '',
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
      ? 'Open Your PM Desk (4×4 Map)'
      : p1.scene === 6
      ? 'Walk to Ravi Menon (Debrief)'
      : 'View Phase 1 Scorecard';

  return (
    <>
      {/* Floating Phase 1 Action Pill (Top Center below HUD, clears bottom toolbar & CTA) */}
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

      {/* Scene 01 Assignment Notification Banner (until accepted) */}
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
                  Northstar Bank · Phase 1 (Understanding the Existing Business)
                </span>
                <h2 className="text-base font-bold">
                  {p1.activeDrawer === 'ravi_docs' && 'Scene 02 · Ravi Menon’s Cabin — Client & Contract Briefs'}
                  {p1.activeDrawer === 'vikram_finance' && 'Scene 03 · Finance Desk — Vikram Shah (Hourly Economics)'}
                  {p1.activeDrawer === 'meera_floor' && 'Scene 04 · Complaint Delivery Floor — Shadow Meera Iyer'}
                  {p1.activeDrawer === 'pm_workstation' && 'Scene 05 · Your PM Desk — 4×4 As-Is Process Map'}
                  {p1.activeDrawer === 'ravi_debrief' && 'Scene 06 · Ravi Menon Debrief — Managerial Decisions'}
                  {p1.activeDrawer === 'phase1_complete' && 'Scene 07 · Phase 1 Complete & PDF Deliverable'}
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
              {/* SCENE 02: RAVI DOCS */}
              {p1.activeDrawer === 'ravi_docs' && (() => {
                const doc = PHASE1_DOCUMENTS.find((d) => d.id === activeDoc) ?? PHASE1_DOCUMENTS[0];
                const mcq1 = PHASE1_MCQS.find((m) => m.id === 'mcq1')!;
                const mcq2 = PHASE1_MCQS.find((m) => m.id === 'mcq2')!;
                const ready =
                  p1.reviewedDocs.length >= 3 &&
                  p1.mcqAnswers.mcq1?.isCorrectLatest &&
                  p1.mcqAnswers.mcq2?.isCorrectLatest;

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

                    <McqInlineCard q={mcq1} />
                    <McqInlineCard q={mcq2} />

                    <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                      <span className="text-xs text-slate-500">
                        Docs reviewed: {p1.reviewedDocs.length}/3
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

              {/* SCENE 03: VIKRAM FINANCE */}
              {p1.activeDrawer === 'vikram_finance' && (() => {
                const mcq3 = PHASE1_MCQS.find((m) => m.id === 'mcq3')!;
                const mcq4 = PHASE1_MCQS.find((m) => m.id === 'mcq4')!;
                const safeHours =
                  Number.isFinite(p1.calculatorHours) && p1.calculatorHours >= 0
                    ? p1.calculatorHours
                    : 0;
                const rev = Math.round(safeHours * 28 * 100) / 100;
                const cost = Math.round(safeHours * 11 * 100) / 100;
                const gp = Math.round(safeHours * 17 * 100) / 100;
                const ready =
                  p1.reviewedFinance &&
                  p1.mcqAnswers.mcq3?.isCorrectLatest &&
                  p1.mcqAnswers.mcq4?.isCorrectLatest;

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
                                if (!Number.isFinite(parsed)) {
                                  p1.setCalculatorHours(0);
                                  return;
                                }
                                if (parsed < 0) {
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

                    <McqInlineCard q={mcq3} />
                    <McqInlineCard q={mcq4} />

                    <div className="flex items-center justify-end pt-2 border-t border-slate-200">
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

              {/* SCENE 04: MEERA COMPLAINT FLOOR */}
              {p1.activeDrawer === 'meera_floor' && (() => {
                const ticket = PHASE1_TICKETS.find((t) => t.id === activeTicketId) ?? PHASE1_TICKETS[0];
                const step = ticket.steps[activeStepIdx];
                const q = step.questions.find((x) => x.id === activeQId) ?? step.questions[0];
                const mcq5 = PHASE1_MCQS.find((m) => m.id === 'mcq5')!;
                const exploredSteps = Object.values(p1.investigatedTickets).reduce((a, b) => a + b.length, 0);

                return (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {PHASE1_TICKETS.map((t) => (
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
                          <p className="text-[10px] text-slate-500">{t.riskLevel}</p>
                        </button>
                      ))}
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

                    <McqInlineCard q={mcq5} />

                    {(() => {
                      const ready = exploredSteps >= 3 && Boolean(p1.mcqAnswers.mcq5?.isCorrectLatest);
                      return (
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
                          <span className="text-xs text-slate-600">
                            {ready
                              ? `Ready! ${exploredSteps} steps inspected & Question 5 answered.`
                              : `Inspect at least 3 workflow steps (${exploredSteps}/3) and answer Question 5 correctly to unlock your PM Desk.`}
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
                            Open Your PM Desk (4×4 Map)
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })()}
                  </div>
                );
              })()}

              {/* SCENE 05: PM WORKSTATION 4x4 PROCESS MAP */}
              {p1.activeDrawer === 'pm_workstation' && (() => {
                const allFilled = PHASE1_PROCESS_MAP_ROWS.every((r) => {
                  const c = p1.processMap[r.key];
                  return Boolean(c.exactTask && c.requiredInfo && c.owner && c.bottlenecks);
                });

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
                  toast('Process Map submitted');
                };

                return (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl p-3">
                      <div className="text-xs text-slate-600">
                        Map all 4 stages across 4 columns. Suggested timer does not auto-lock your screen.
                      </div>
                      <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-2.5 py-1">
                        <Timer className="w-3.5 h-3.5 text-[#0F766E]" />
                        <span className="font-mono text-xs font-bold">{formatTimer(p1.timerSeconds)}</span>
                        <button type="button" onClick={p1.toggleTimer} className="cursor-pointer">
                          {p1.timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                    <div className="overflow-x-auto border border-slate-200 rounded-xl">
                      <table className="w-full text-left text-xs min-w-[860px]">
                        <thead className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase text-slate-500">
                          <tr>
                            <th className="p-2.5">Stage</th>
                            <th className="p-2.5">Exact Task</th>
                            <th className="p-2.5">Required Info</th>
                            <th className="p-2.5">Owner</th>
                            <th className="p-2.5">Delays / Bottlenecks</th>
                            <th className="p-2.5">Notes &amp; Evidence</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {PHASE1_PROCESS_MAP_ROWS.map((row) => {
                            const c = p1.processMap[row.key];
                            return (
                              <tr key={row.key} className="align-top">
                                <td className="p-2.5 font-bold text-slate-900 w-36">{row.label}</td>
                                <td className="p-2">
                                  <select
                                    value={c.exactTask}
                                    onChange={(e) => p1.updateMapCell(row.key, 'exactTask', e.target.value)}
                                    className="w-full rounded-lg border border-slate-200 p-1.5 text-xs"
                                  >
                                    <option value="">Select...</option>
                                    {row.exactTaskOptions.map((o) => <option key={o} value={o}>{o}</option>)}
                                  </select>
                                </td>
                                <td className="p-2">
                                  <select
                                    value={c.requiredInfo}
                                    onChange={(e) => p1.updateMapCell(row.key, 'requiredInfo', e.target.value)}
                                    className="w-full rounded-lg border border-slate-200 p-1.5 text-xs"
                                  >
                                    <option value="">Select...</option>
                                    {row.requiredInfoOptions.map((o) => <option key={o} value={o}>{o}</option>)}
                                  </select>
                                </td>
                                <td className="p-2">
                                  <select
                                    value={c.owner}
                                    onChange={(e) => p1.updateMapCell(row.key, 'owner', e.target.value)}
                                    className="w-full rounded-lg border border-slate-200 p-1.5 text-xs"
                                  >
                                    <option value="">Select...</option>
                                    {row.ownerOptions.map((o) => <option key={o} value={o}>{o}</option>)}
                                  </select>
                                </td>
                                <td className="p-2">
                                  <select
                                    value={c.bottlenecks}
                                    onChange={(e) => p1.updateMapCell(row.key, 'bottlenecks', e.target.value)}
                                    className="w-full rounded-lg border border-slate-200 p-1.5 text-xs"
                                  >
                                    <option value="">Select...</option>
                                    {row.bottleneckOptions.map((o) => <option key={o} value={o}>{o}</option>)}
                                  </select>
                                </td>
                                <td className="p-2 space-y-1.5 min-w-[180px]">
                                  <select
                                    aria-label={`Link saved note for ${row.label}`}
                                    value={c.evidenceRef ?? ''}
                                    onChange={(e) => p1.updateMapCell(row.key, 'evidenceRef', e.target.value)}
                                    className="w-full rounded-lg border border-slate-200 p-1.5 text-xs bg-white"
                                  >
                                    <option value="">Link saved note...</option>
                                    {p1.notes.map((n) => (
                                      <option key={n.id} value={n.id}>
                                        {n.source}: {n.text.length > 42 ? `${n.text.slice(0, 42)}…` : n.text}
                                      </option>
                                    ))}
                                  </select>
                                  <input
                                    type="text"
                                    aria-label={`Optional notes for ${row.label}`}
                                    value={c.notes ?? ''}
                                    onChange={(e) => p1.updateMapCell(row.key, 'notes', e.target.value)}
                                    placeholder="Optional notes..."
                                    className="w-full rounded-lg border border-slate-200 p-1.5 text-xs"
                                  />
                                </td>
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
                      placeholder="Optional initial observations for your PDF deliverable..."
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
                          disabled={!allFilled}
                          onClick={() => handleMapSubmit(false)}
                          className={`px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                            allFilled ? 'bg-[#064E3B] text-white cursor-pointer' : 'bg-slate-100 text-slate-400'
                          }`}
                        >
                          <Send className="w-3.5 h-3.5 text-[#FFD43B]" />
                          {p1.processMapSubmitted ? `Re-Submit (${p1.processMapScore}/40)` : 'Submit Process Map'}
                        </button>
                      </div>

                      {p1.processMapSubmitted && (
                        <button
                          type="button"
                          onClick={() => p1.openDrawer('ravi_debrief')}
                          className="px-5 py-2 rounded-xl bg-[#FFD43B] text-slate-900 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                        >
                          Meet Ravi for Debrief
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

              {/* SCENE 06: RAVI DEBRIEF */}
              {p1.activeDrawer === 'ravi_debrief' && (() => {
                const allDone = PHASE1_DECISIONS.every((d) =>
                  Boolean(p1.decisionAnswers[d.id]?.isCorrectLatest)
                );
                return (
                  <div className="space-y-4">
                    {PHASE1_DECISIONS.map((dec) => {
                      const ans = p1.decisionAnswers[dec.id];
                      const ok = Boolean(ans?.isCorrectLatest);
                      return (
                        <div key={dec.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                          <div className="flex justify-between items-center text-[10px] font-mono font-bold text-[#0F766E]">
                            <span>{dec.title} · {dec.points} pts</span>
                            {ans && (
                              <span
                                className={`px-2 py-0.5 rounded-full ${
                                  ok ? 'bg-emerald-100 text-[#064E3B]' : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {ok ? 'Aligned' : 'Revise'}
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
                                  ans?.latestAttempt === key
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
                              if (ans?.latestAttempt) p1.submitDecision(dec.id, ans.latestAttempt, v);
                            }}
                            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                          />
                          {ans && (
                            <p className={`text-[11px] font-medium ${ok ? 'text-[#064E3B]' : 'text-amber-800'}`}>
                              {ok ? dec.feedback : dec.incorrectFeedback}
                            </p>
                          )}
                        </div>
                      );
                    })}
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200">
                      <span className="text-xs text-slate-500">
                        {allDone
                          ? 'All 3 executive decisions aligned. Ready to generate scorecard.'
                          : 'Select and align all 3 managerial decisions to unlock Scene 07.'}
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
                        Phase 1 complete. Your current-state assessment has been submitted. Please wait for your instructor to introduce the next assignment.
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
                      <span className="text-slate-500">MCQs</span>
                      <p className="font-bold text-base">{totals.mcqPoints} / 25</p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500">Investigation</span>
                      <p className="font-bold text-base">{totals.invPoints} / 15</p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500">Process Map</span>
                      <p className="font-bold text-base">{totals.processPoints} / 40</p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500">Decisions</span>
                      <p className="font-bold text-base">{totals.decisionPoints} / 20</p>
                    </div>
                  </div>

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
                    <button
                      type="button"
                      onClick={() => {
                        p1.closeDrawer();
                        useNorthstarPhase2Store.getState().enterPhase2();
                      }}
                      className="px-4 py-2 rounded-xl bg-[#064E3B] text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <ArrowRight className="w-4 h-4 text-[#FFD43B]" />
                      Start Phase 2 — Project Initiation
                    </button>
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
