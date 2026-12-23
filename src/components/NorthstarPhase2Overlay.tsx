import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  BookmarkPlus,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Eye,
  Mail,
  MessageSquare,
  NotebookPen,
  PauseCircle,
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
} from '../data/northstarPhase2Data';
import { PHASE1_PROCESS_MAP_ROWS } from '../data/northstarPhase1Data';
import {
  computePhase2Totals,
  getPhase1ContinuitySummary,
  useNorthstarPhase2Store,
} from '../store/useNorthstarPhase2Store';
import { isCohortPhaseUnlocked, subscribeCohortState } from '../store/cohortSync';
import { useNorthstarPhase3Store } from '../store/useNorthstarPhase3Store';
import { useNorthstarPhase4Store } from '../store/useNorthstarPhase4Store';
import { useNorthstarPhase5Store } from '../store/useNorthstarPhase5Store';
import { useSimulationStore } from '../store/useSimulationStore';
import { downloadNorthstarPhase2Pdf } from '../utils/northstarPhase2Pdf';

const Phase2McqCard: React.FC<{ q: Phase2Mcq }> = ({ q }) => {
  const ans = useNorthstarPhase2Store((s) => s.mcqAnswers[q.id]);
  const submitMcq = useNorthstarPhase2Store((s) => s.submitMcq);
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
        {(['A', 'B', 'C', 'D'] as Phase2McqOptionKey[]).map((key) => {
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

const Phase2DecisionCard: React.FC<{ dec: Phase2Decision }> = ({ dec }) => {
  const ans = useNorthstarPhase2Store((s) => s.decisionAnswers[dec.id]);
  const submitDecision = useNorthstarPhase2Store((s) => s.submitDecision);
  const picked = ans?.latestAttempt ?? null;
  const ok = ans?.isCorrectLatest ?? false;
  const earned = ok
    ? ans?.isCorrectFirstTry
      ? dec.points
      : dec.points > 1
      ? Math.max(1, dec.points - 1)
      : 1
    : 0;

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[10px] font-mono font-bold uppercase text-[#0F766E]">
          {dec.title} · {dec.points} {dec.points === 1 ? 'pt' : 'pts'} · {dec.competencyLabel}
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
      <p className="text-xs font-bold text-slate-900">{dec.prompt}</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
        {(['A', 'B', 'C', 'D'] as Phase2McqOptionKey[]).map((key) => {
          const isSel = picked === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => submitDecision(dec.id, key)}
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
              <span>{dec.options[key]}</span>
            </button>
          );
        })}
      </div>
      {ans && picked && (
        <p className={`text-[11px] font-medium ${ok ? 'text-[#064E3B]' : 'text-amber-800'}`}>
          {ok ? dec.feedback : dec.optionExplanations[picked]}
        </p>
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
  }, [activeProject, p2.phase2Active, p2.scene, p3Active, p4Active, p5Active]);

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

  return (
    <>
      {p2.phase2Paused && (
        <div className="fixed top-14 inset-x-0 z-40 bg-amber-400 text-slate-950 px-4 py-1.5 text-xs font-bold flex items-center justify-center gap-2 shadow">
          <PauseCircle className="w-4 h-4" />
          Phase 2 Paused by Instructor — Please wait for the facilitator to resume.
        </div>
      )}

      {/* Docked Phase 2 Pill — dynamically offset below HUD / CURRENT OBJECTIVE */}
      <div
        data-testid="phase2-action-pill"
        style={{ top: `${pillTopOffset}px` }}
        className="fixed left-1/2 -translate-x-1/2 z-30 w-[calc(100%-1.5rem)] max-w-3xl flex flex-wrap items-center justify-center gap-2 bg-white/95 backdrop-blur-md border border-[#064E3B]/20 shadow-lg rounded-2xl px-3 py-1.5"
      >
        <span className="px-2.5 py-1 rounded-lg bg-[#064E3B] text-[#FFD43B] text-[11px] font-bold">
          Phase 2 · Scene 0{p2.scene}
        </span>
        <span className="text-xs font-bold text-slate-800 px-1">
          Score: {totals.total}/100
        </span>
        <button
          type="button"
          onClick={handleNextStep}
          className="px-3.5 py-1.5 rounded-xl bg-[#FFD43B] hover:bg-amber-300 text-slate-900 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          {nextLabel}
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => p2.openDrawer('p2_notes_drawer')}
          className="px-3 py-1.5 rounded-xl border border-slate-200 hover:border-[#0F766E] text-slate-700 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
        >
          <NotebookPen className="w-3.5 h-3.5 text-[#0F766E]" />
          Notes &amp; Phase 1 Ref ({p2.notes.length})
        </button>
        <button
          type="button"
          onClick={p2.exitToPhase1}
          className="px-2.5 py-1 rounded-lg border border-slate-200 hover:border-[#0F766E] text-slate-600 text-[11px] font-semibold cursor-pointer"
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
          className={`px-3 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 ${
            canEnterPhase3
              ? 'bg-[#064E3B] text-[#FFD43B] cursor-pointer'
              : 'bg-slate-100 text-slate-400 cursor-not-allowed'
          }`}
        >
          Go to Phase 3
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>

      {/* Interactive Phase 2 Modal */}
      {p2.activeDrawer && (
        <div className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full max-h-[88vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="px-5 py-3.5 bg-[#064E3B] text-white flex items-center justify-between gap-3 shrink-0">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#FFD43B]">
                  Northstar Bank · Phase 2 — Project Initiation (30 Items · 100 Marks)
                </span>
                <h2 className="text-base font-bold">
                  {p2.activeDrawer === 'client_email' && 'Scene 01 · Northstar Ultimatum & Initiation Judgment (Q1–Q2)'}
                  {p2.activeDrawer === 'ravi_initiation' && 'Scene 02 · Ravi Menon & Concept Cards (Q3–Q5)'}
                  {p2.activeDrawer === 'stakeholder_interview' && 'Scene 03 · Guided Stakeholder Evidence & Alignment (Q6–Q15)'}
                  {p2.activeDrawer === 'problem_statement' && 'Scene 04 · Problem, Objectives & Scope Decisions (Q16–Q21)'}
                  {p2.activeDrawer === 'goals_scope_metrics' && 'Scene 05 · Metrics, Risk, Milestones & Approval Gate (Q22–Q27)'}
                  {p2.activeDrawer === 'charter_builder' && 'Scene 06 · Project Charter Builder (Q28–Q30)'}
                  {p2.activeDrawer === 'ravi_approval' && 'Scene 07 · Project Charter Review with Ravi Menon'}
                  {p2.activeDrawer === 'phase2_complete' && 'Scene 07 · Phase 2 Complete & Deliverables'}
                  {p2.activeDrawer === 'p2_notes_drawer' && 'Phase 2 Notes & Phase 1 Continuity Reference'}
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
                  onClick={p2.closeDrawer}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-5 overflow-y-auto space-y-4 flex-1 text-slate-800">
              {/* SCENE 01: CLIENT EMAIL + Q1–Q2 */}
              {p2.activeDrawer === 'client_email' && (() => {
                const s1Mcqs = PHASE2_MCQS.filter((m) => m.scene === 1);
                const ready = s1Mcqs.every((m) => Boolean(p2.mcqAnswers[m.id]?.isCorrectLatest));
                return (
                  <div className="space-y-4">
                    <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 text-xs text-amber-950 space-y-1">
                      <p className="font-bold">Ravi Menon (Urgent Notification · 30 Days Before Renewal):</p>
                      <p>
                        “We have received an important communication from Northstar Bank. Their expectations for the next contract have changed significantly. Please review this email and meet me in my cabin.”
                      </p>
                    </div>

                    <div className="border border-slate-200 rounded-xl overflow-hidden">
                      <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2 font-bold text-slate-900">
                          <Mail className="w-4 h-4 text-[#0F766E]" />
                          Subject: {PHASE2_CLIENT_EMAIL.subject}
                        </div>
                        <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 text-[10px] font-bold">
                          {PHASE2_CLIENT_EMAIL.deadlineLabel}
                        </span>
                      </div>
                      <div className="p-4 space-y-2 text-xs text-slate-700 leading-relaxed">
                        {PHASE2_CLIENT_EMAIL.body.map((line, idx) => (
                          <p key={idx}>{line}</p>
                        ))}
                      </div>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                      <p className="text-xs font-bold text-slate-900">
                        Extract Key Signals from Northstar’s Email (Guided Notes — not separately scored):
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        <label className="space-y-1">
                          <span className="text-[11px] font-semibold text-slate-600">Business Need</span>
                          <input
                            type="text"
                            placeholder="e.g., AI-powered complaint operations..."
                            value={p2.emailIdentified.businessNeed}
                            onChange={(e) => p2.saveEmailAnalysis({ businessNeed: e.target.value })}
                            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="text-[11px] font-semibold text-slate-600">Client Expectations</span>
                          <input
                            type="text"
                            placeholder="e.g., Lower costs, faster times, accuracy & compliance..."
                            value={p2.emailIdentified.clientExpectations}
                            onChange={(e) => p2.saveEmailAnalysis({ clientExpectations: e.target.value })}
                            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="text-[11px] font-semibold text-slate-600">Deadline</span>
                          <input
                            type="text"
                            placeholder="e.g., Before upcoming contract renewal (30 days)"
                            value={p2.emailIdentified.deadline}
                            onChange={(e) => p2.saveEmailAnalysis({ deadline: e.target.value })}
                            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="text-[11px] font-semibold text-slate-600">Business Risk</span>
                          <input
                            type="text"
                            placeholder="e.g., Losing $4.96M renewal if proposal isn't credible"
                            value={p2.emailIdentified.businessRisk}
                            onChange={(e) => p2.saveEmailAnalysis({ businessRisk: e.target.value })}
                            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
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
                        className="px-3.5 py-1.5 rounded-lg bg-[#064E3B] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                      >
                        <BookmarkPlus className="w-3.5 h-3.5" />
                        Save Signals to Investigation Notes
                      </button>
                    </div>

                    {s1Mcqs.map((m) => (
                      <Phase2McqCard key={m.id} q={m} />
                    ))}

                    <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                      <span className="text-xs text-slate-500">Align Q1–Q2 to visit Ravi Menon’s cabin.</span>
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => {
                          p2.unlockScene(2);
                          p2.closeDrawer();
                          interactWithCharacter('ravi');
                        }}
                        className={`px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                          ready ? 'bg-[#FFD43B] text-slate-900 cursor-pointer' : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        Visit Ravi Menon’s Cabin (Scene 02)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 02: MEETING RAVI + 7 CONCEPTS + Q3–Q5 */}
              {p2.activeDrawer === 'ravi_initiation' && (() => {
                const s2Mcqs = PHASE2_MCQS.filter((m) => m.scene === 2);
                const ready = s2Mcqs.every((m) => Boolean(p2.mcqAnswers[m.id]?.isCorrectLatest));

                return (
                  <div className="space-y-4">
                    <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 text-xs text-slate-800 space-y-2">
                      <p className="font-bold text-[#064E3B]">Ravi Menon · Delivery Head:</p>
                      <p>
                        “Northstar is asking us to rethink how we deliver complaint-handling services. Our existing model depends on human billable hours. Simply introducing AI is not enough. We need to understand what the client wants, what is technically feasible and how this transformation will affect our business.”
                      </p>
                      <p className="font-semibold">
                        “I am assigning you responsibility for initiating this project. Your first deliverable is a project charter.”
                      </p>
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs font-bold text-slate-900">
                        Project Initiation Concepts (Guided Reference — click to mark reviewed: {p2.viewedConcepts.length}/7)
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                        {PHASE2_CONCEPT_CARDS.map((card) => {
                          const viewed = p2.viewedConcepts.includes(card.id);
                          return (
                            <button
                              key={card.id}
                              type="button"
                              onClick={() => p2.markConceptViewed(card.id)}
                              className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                                viewed
                                  ? 'bg-emerald-50/60 border-[#064E3B]/40'
                                  : 'bg-white border-slate-200 hover:border-[#0F766E]'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-[#064E3B]">{card.term}</span>
                                {viewed && <CheckCircle2 className="w-3.5 h-3.5 text-[#064E3B]" />}
                              </div>
                              <p className="text-[11px] text-slate-600 mt-1 leading-snug">{card.definition}</p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {s2Mcqs.map((m) => (
                      <Phase2McqCard key={m.id} q={m} />
                    ))}

                    <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                      <span className="text-xs text-slate-500">Align Q3–Q5 to begin stakeholder discovery.</span>
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => {
                          p2.unlockScene(3);
                          p2.openDrawer('stakeholder_interview', 'northstar_rep');
                        }}
                        className={`px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                          ready ? 'bg-[#FFD43B] text-slate-900 cursor-pointer' : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        Begin Stakeholder Discovery (Scene 03)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 03: GUIDED STAKEHOLDER EVIDENCE + Q6–Q15 */}
              {p2.activeDrawer === 'stakeholder_interview' && (() => {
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
                  <div className="space-y-4">
                    <p className="text-[11px] text-slate-500 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                      Guided stakeholder evidence cards (not extra scored questions). Explore all 6 stakeholders, then answer Q6–Q15 (2 marks each = 20 marks).
                    </p>

                    <div className="overflow-x-auto border border-slate-200 rounded-xl">
                      <table className="w-full text-left text-xs min-w-[680px]">
                        <thead className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase text-slate-500">
                          <tr>
                            <th className="p-2.5">Stakeholder</th>
                            <th className="p-2.5">Role &amp; Location</th>
                            <th className="p-2.5">Primary Expectations</th>
                            <th className="p-2.5">Status</th>
                            <th className="p-2.5">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {PHASE2_STAKEHOLDERS.map((st) => {
                            const askedCount = st.questions.filter(
                              (q) => p2.interviewedQuestions[`${st.id}_${q.id}`]
                            ).length;
                            const isSel = st.id === activeSt.id;
                            return (
                              <tr key={st.id} className={isSel ? 'bg-emerald-50/50' : 'bg-white'}>
                                <td className="p-2.5 font-bold text-slate-900">{st.name}</td>
                                <td className="p-2.5 text-slate-600">
                                  {st.role}
                                  <span className="block text-[10px] text-[#0F766E]">{st.locationLabel}</span>
                                </td>
                                <td className="p-2.5 text-slate-700">{st.primaryExpectations}</td>
                                <td className="p-2.5">
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                      askedCount > 0
                                        ? 'bg-emerald-100 text-[#064E3B]'
                                        : 'bg-slate-100 text-slate-500'
                                    }`}
                                  >
                                    {askedCount}/{st.questions.length} Qs
                                  </span>
                                </td>
                                <td className="p-2.5">
                                  <button
                                    type="button"
                                    onClick={() => p2.setActiveStakeholder(st.id)}
                                    className="px-2.5 py-1 rounded-lg bg-[#064E3B] text-white text-[11px] font-semibold cursor-pointer"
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

                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-mono font-bold uppercase text-[#0F766E]">
                            {activeSt.perspective} · {activeSt.locationLabel}
                          </span>
                          <h3 className="text-sm font-bold text-slate-900">
                            {activeSt.name} ({activeSt.role})
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            p2.closeDrawer();
                            interactWithCharacter(activeSt.charId);
                          }}
                          className="px-3 py-1 rounded-lg border border-slate-300 bg-white text-[11px] font-semibold cursor-pointer"
                        >
                          Walk to {activeSt.name.split(' ')[0]} in 3D
                        </button>
                      </div>

                      <div className="space-y-2">
                        {activeSt.questions.map((q) => {
                          const asked = Boolean(p2.interviewedQuestions[`${activeSt.id}_${q.id}`]);
                          return (
                            <div key={q.id} className="bg-white border border-slate-200 rounded-xl p-3 text-xs space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <button
                                  type="button"
                                  onClick={() => p2.recordInterviewQuestion(activeSt.id, q.id)}
                                  className="text-left font-bold text-[#064E3B] hover:underline flex items-center gap-1.5 cursor-pointer"
                                >
                                  <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                                  {q.question}
                                </button>
                                {asked && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      p2.addNote(activeSt.name, q.evidenceNote);
                                      toast('Saved response to notes');
                                    }}
                                    className="px-2 py-0.5 rounded bg-emerald-50 text-[#064E3B] text-[10px] font-bold flex items-center gap-1 shrink-0 cursor-pointer"
                                  >
                                    <BookmarkPlus className="w-3 h-3" />
                                    Save Note
                                  </button>
                                )}
                              </div>
                              {asked && <p className="text-slate-700 pl-5">“{q.answer}”</p>}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#064E3B]">
                        Client Sponsor, Delivery &amp; Finance (Q6–Q10)
                      </h3>
                      {g1Mcqs.map((m) => (
                        <Phase2McqCard key={m.id} q={m} />
                      ))}
                    </div>

                    <div className="space-y-3">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#064E3B]">
                        Complaint Operations, Technology &amp; Compliance (Q11–Q15)
                      </h3>
                      {g2Mcqs.map((m) => (
                        <Phase2McqCard key={m.id} q={m} />
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
                      <span className="text-xs text-slate-500">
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
                        className={`px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                          ready ? 'bg-[#FFD43B] text-slate-900 cursor-pointer' : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        Managerial Decisions Part A (Scene 04)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 04: MANAGERIAL DECISIONS Q16–Q21 */}
              {p2.activeDrawer === 'problem_statement' && (() => {
                const s4Decs = PHASE2_DECISIONS.filter((d) => d.scene === 4);
                const solved = s4Decs.filter((d) => Boolean(p2.decisionAnswers[d.id]?.isCorrectLatest)).length;
                const ready = solved === s4Decs.length;

                return (
                  <div className="space-y-4">
                    <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 text-xs space-y-1">
                      <p className="font-bold text-[#064E3B]">
                        Part 3A — Problem Statement, Objectives, Scope &amp; Approval Boundaries (Q16–Q21)
                      </p>
                      <p className="text-slate-700">
                        Apply your Phase 1 evidence and six stakeholder interviews to frame boundaries without locking unvalidated solutions or bypassing required human approvals.
                      </p>
                    </div>

                    {s4Decs.map((dec) => (
                      <Phase2DecisionCard key={dec.id} dec={dec} />
                    ))}

                    <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                      <span className="text-xs text-slate-500">
                        Aligned: {solved}/{s4Decs.length} decisions
                      </span>
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => {
                          p2.unlockScene(5);
                          p2.openDrawer('goals_scope_metrics');
                        }}
                        className={`px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                          ready ? 'bg-[#FFD43B] text-slate-900 cursor-pointer' : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        Metrics, Risk &amp; Gates (Scene 05)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 05: MANAGERIAL DECISIONS Q22–Q27 */}
              {p2.activeDrawer === 'goals_scope_metrics' && (() => {
                const s5Decs = PHASE2_DECISIONS.filter((d) => d.scene === 5);
                const solved = s5Decs.filter((d) => Boolean(p2.decisionAnswers[d.id]?.isCorrectLatest)).length;
                const ready = solved === s5Decs.length;

                return (
                  <div className="space-y-4">
                    <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 text-xs space-y-1">
                      <p className="font-bold text-[#064E3B]">
                        Part 3B — Unit Economics, Metrics, Risks, Milestones &amp; Charter Gate (Q22–Q27)
                      </p>
                      <p className="text-slate-700">
                        Select outcomes, risk treatments, and a defensible 30-day renewal proposal sequence before drafting your Project Charter.
                      </p>
                    </div>

                    {s5Decs.map((dec) => (
                      <Phase2DecisionCard key={dec.id} dec={dec} />
                    ))}

                    <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                      <span className="text-xs text-slate-500">
                        Aligned: {solved}/{s5Decs.length} decisions
                      </span>
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => {
                          p2.unlockScene(6);
                          p2.openDrawer('charter_builder');
                        }}
                        className={`px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                          ready ? 'bg-[#FFD43B] text-slate-900 cursor-pointer' : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        Draft Project Charter (Scene 06 · Q28–Q30)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 06: PROJECT CHARTER BUILDER — Q28–Q30 */}
              {p2.activeDrawer === 'charter_builder' && (() => {
                const blocks = p2.charterBlocks ?? { q28: '', q29: '', q30: '' };
                const canSubmit = PHASE2_CHARTER_BLOCKS.every((b) => blocks[b.key].trim().length > 0);

                return (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs">
                      <span>
                        Status: <strong className="text-[#064E3B]">{p2.charter.approvalStatus}</strong> · Gate: <strong>≥28/40 + zero material control/access/ownership gaps</strong> (provisional pending trainer review)
                      </span>
                      <button
                        type="button"
                        onClick={() => setPreviewCharter((v) => !v)}
                        className="px-3 py-1 rounded-lg bg-white border border-slate-300 font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        {previewCharter ? 'Edit Charter Blocks' : 'Preview Charter'}
                      </button>
                    </div>

                    {previewCharter ? (
                      <div className="border border-slate-200 rounded-xl p-5 bg-slate-50/50 space-y-3 text-xs">
                        <h3 className="text-base font-bold text-[#064E3B]">{p2.charter.projectName}</h3>
                        <p><strong>Approval Status:</strong> {p2.charter.approvalStatus}</p>
                        {PHASE2_CHARTER_BLOCKS.map((b) => (
                          <div key={b.id} className="bg-white border border-slate-200 rounded-lg p-3">
                            <p className="font-bold text-[#0F766E] mb-1">{b.title} ({b.maxPoints} marks)</p>
                            <p className="whitespace-pre-wrap text-slate-800">{blocks[b.key] || '—'}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {PHASE2_CHARTER_BLOCKS.map((b) => (
                          <div key={b.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2 text-xs">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-mono text-[10px] font-bold uppercase text-[#0F766E]">
                                {b.title} · {b.maxPoints} marks
                              </span>
                            </div>
                            <p className="font-bold text-slate-900">{b.prompt}</p>
                            <ul className="list-disc pl-5 text-[11px] text-slate-600 space-y-0.5">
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
                              className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs focus:outline-none focus:border-[#0F766E]"
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
                      <button
                        type="button"
                        onClick={() => {
                          p2.saveCharterDraft();
                          toast('Charter draft saved');
                        }}
                        className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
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
                        className={`px-5 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 ${
                          canSubmit
                            ? 'bg-[#FFD43B] text-slate-900 cursor-pointer'
                            : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        <Send className="w-3.5 h-3.5" />
                        Present Charter to Ravi Menon
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 07: RAVI APPROVAL OR REVISION */}
              {p2.activeDrawer === 'ravi_approval' && (() => {
                const rubric = p2.charterRubric;
                if (!rubric) return null;
                return (
                  <div className="space-y-4">
                    {!rubric.approved ? (
                      <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 space-y-2 text-xs text-amber-950">
                        <p className="font-bold flex items-center gap-1.5 text-sm">
                          <AlertTriangle className="w-4 h-4 text-amber-700" />
                          Ravi Menon: Charter Returned for Targeted Revision ({rubric.total}/40 pts provisional)
                        </p>
                        <p>
                          Q28: {rubric.breakdown.q28}/14 · Q29: {rubric.breakdown.q29}/14 · Q30: {rubric.breakdown.q30}/12
                        </p>
                        <p>Resolve the following substantive gaps before approval:</p>
                        <ul className="list-disc pl-5 space-y-1">
                          {rubric.missingFeedback.map((fb, idx) => (
                            <li key={idx}>{fb}</li>
                          ))}
                        </ul>
                        <button
                          type="button"
                          onClick={() => p2.openDrawer('charter_builder')}
                          className="mt-2 px-4 py-2 rounded-xl bg-[#064E3B] text-white font-bold text-xs cursor-pointer"
                        >
                          Return to Project Charter Builder
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 space-y-2 text-xs">
                          <p className="font-bold text-[#064E3B] text-sm flex items-center gap-2">
                            <ClipboardCheck className="w-5 h-5" />
                            Ravi Menon — Project Charter Provisionally Approved ({rubric.total}/40 pts)
                          </p>
                          <p className="text-slate-600">
                            Q28 Mandate &amp; Objectives: {rubric.breakdown.q28}/14 · Q29 Scope &amp; Measures: {rubric.breakdown.q29}/14 · Q30 Stakeholders &amp; Plan: {rubric.breakdown.q30}/12 (final verification by instructor).
                          </p>
                          <p className="text-slate-800 leading-relaxed">
                            “Your project charter meets our substantive initiation gate. You have established boundaries, authorized access assumptions, and human approval gates. Your next responsibility is technical feasibility and solution discovery in Phase 3.”
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => p2.openDrawer('phase2_complete')}
                          className="px-5 py-2.5 rounded-xl bg-[#FFD43B] text-slate-900 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                        >
                          Open Phase 2 Completion &amp; Deliverables
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* SCENE 07: PHASE 2 COMPLETE */}
              {p2.activeDrawer === 'phase2_complete' && (
                <div className="space-y-4">
                  <div className="bg-gradient-to-br from-[#064E3B] to-[#0F766E] text-white rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1 max-w-xl">
                      <div className="inline-flex items-center gap-1.5 text-[#FFD43B] text-xs font-bold">
                        <Award className="w-4 h-4" />
                        Phase 2 Complete · {learnerName}
                      </div>
                      <p className="text-sm font-medium text-emerald-50">
                        Your 30-item initiation assessment and Project Charter have been recorded. Charter scoring is provisional pending instructor review.
                      </p>
                    </div>
                    <div className="bg-white/10 rounded-xl px-4 py-2.5 text-center">
                      <p className="text-[10px] uppercase text-emerald-200">Phase 2 Score</p>
                      <p className="text-2xl font-extrabold text-[#FFD43B]">{totals.total} / 100</p>
                      <p className="text-[10px]">{totals.band}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500">Initiation (Q1–Q5)</span>
                      <p className="font-bold text-base">{totals.initiationPoints} / 25</p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500">Stakeholders (Q6–Q15)</span>
                      <p className="font-bold text-base">{totals.stakeholderPoints} / 20</p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500">Decisions (Q16–Q27)</span>
                      <p className="font-bold text-base">{totals.decisionPoints} / 15</p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500">Charter (Q28–Q30)*</span>
                      <p className="font-bold text-base">{totals.charterPoints} / 40</p>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    *Charter blocks are checked against substantive criteria provisionally; final grading is confirmed by your instructor.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {PHASE2_CERTIFICATIONS.map((c) => (
                      <div key={c.id} className="border border-slate-200 rounded-xl p-3 text-xs">
                        <div className="flex items-center justify-between font-bold gap-2">
                          <span>{c.name}</span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] shrink-0 ${
                              c.awardedInPhase2
                                ? 'bg-emerald-100 text-[#064E3B]'
                                : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {c.awardedInPhase2 ? 'Demonstrated' : 'Phase 3 Locked'}
                          </span>
                        </div>
                        <p className="text-slate-600 mt-1">{c.outcome}</p>
                      </div>
                    ))}
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-[#064E3B] flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5" />
                        Phase 1 Continuity Reference (Carried Forward from Phase 1)
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">
                        {p1Continuity.processMapSubmitted
                          ? `Submitted As-Is Map (${p1Continuity.processMapScore}/40)`
                          : 'Phase 1 Map Not Submitted'}
                        {' · '}Docs {p1Continuity.reviewedDocsCount}/3 · Notes {p1Continuity.notes.length}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-slate-700">
                      {PHASE1_PROCESS_MAP_ROWS.map((r) => {
                        const cell = p1Continuity.processMap[r.key];
                        return (
                          <div key={r.key} className="bg-white border border-slate-200 rounded-lg p-2">
                            <p className="font-semibold text-slate-900">{r.label}</p>
                            <p>Task: {cell?.exactTask || 'Not mapped'}</p>
                            <p className="text-slate-500">Bottleneck: {cell?.bottlenecks || '—'}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
                    <button
                      type="button"
                      disabled={!canEnterPhase3}
                      title={canEnterPhase3 ? 'Start Phase 3 — AI Feasibility & Discovery' : phase3BlockReason}
                      onClick={() => {
                        if (!canEnterPhase3) return;
                        p2.closeDrawer();
                        useNorthstarPhase3Store.getState().enterPhase3();
                      }}
                      className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 ${
                        canEnterPhase3
                          ? 'bg-[#064E3B] text-white cursor-pointer'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <ArrowRight className="w-4 h-4 text-[#FFD43B]" />
                      {p3LockedByInstructor
                        ? 'Phase 3 Locked by Instructor'
                        : 'Start Phase 3 — AI Feasibility & Discovery'}
                    </button>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => downloadNorthstarPhase2Pdf(p2, learnerName)}
                        className="px-4 py-2 rounded-xl bg-[#FFD43B] text-slate-900 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        Download Charter &amp; Scorecard PDF
                      </button>
                      <button
                        type="button"
                        onClick={p2.resetPhase2}
                        className="px-3 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reset Phase 2
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* NOTES & PHASE 1 CONTINUITY REFERENCE */}
              {p2.activeDrawer === 'p2_notes_drawer' && (
                <div className="space-y-3">
                  <div className="flex gap-2 border-b border-slate-200 pb-2">
                    <button
                      type="button"
                      onClick={() => setNotesTab('p2_notes')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                        notesTab === 'p2_notes' ? 'bg-[#064E3B] text-white' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      Phase 2 Notes ({p2.notes.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setNotesTab('p1_ref')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                        notesTab === 'p1_ref' ? 'bg-[#064E3B] text-white' : 'bg-slate-100 text-slate-700'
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
                          className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!newNote.trim()) return;
                            p2.addNote('PM Initiation Note', newNote.trim());
                            setNewNote('');
                          }}
                          className="px-4 py-2 rounded-xl bg-[#064E3B] text-white text-xs font-bold cursor-pointer"
                        >
                          Add
                        </button>
                      </div>
                      {p2.notes.length === 0 ? (
                        <p className="text-xs text-slate-500">No Phase 2 notes saved yet.</p>
                      ) : (
                        p2.notes.map((n) => (
                          <div
                            key={n.id}
                            className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs flex items-start justify-between gap-2"
                          >
                            <div>
                              <span className="text-[10px] font-mono font-bold text-[#0F766E]">{n.source}</span>
                              <p className="text-slate-800 mt-0.5">{n.text}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => p2.removeNote(n.id)}
                              className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                              title="Delete note"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3 text-xs">
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-1">
                        <p className="font-bold text-[#064E3B]">Established Contract Baseline</p>
                        {PHASE2_CONTINUITY_FACTS.map((f) => (
                          <p key={f.label}>
                            <strong>{f.label}:</strong> {f.value}
                          </p>
                        ))}
                      </div>
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-1.5">
                        <p className="font-bold text-[#064E3B]">
                          Phase 1 As-Is Process Map Snapshot{' '}
                          <span className="text-[11px] font-normal text-slate-500">
                            ({p1Continuity.processMapSubmitted ? `Submitted · ${p1Continuity.processMapScore}/40` : 'Not yet submitted'})
                          </span>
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
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-1">
                        <p className="font-bold text-[#064E3B]">
                          Phase 1 Investigation Notes ({p1Continuity.notes.length})
                        </p>
                        {p1Continuity.notes.length === 0 ? (
                          <p className="text-slate-500">No Phase 1 notes recorded.</p>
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
        </div>
      )}
    </>
  );
};
