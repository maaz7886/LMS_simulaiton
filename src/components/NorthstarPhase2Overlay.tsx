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
  PHASE2_CHARTER_REQUIREMENT_PRESETS,
  PHASE2_CHARTER_RISK_PRESETS,
  PHASE2_CLIENT_EMAIL,
  PHASE2_CONCEPT_CARDS,
  PHASE2_CONTINUITY_FACTS,
  PHASE2_DECISIONS,
  PHASE2_GOAL_OPTIONS,
  PHASE2_MCQS,
  PHASE2_SCOPE_ITEMS,
  PHASE2_STAKEHOLDERS,
  PHASE2_SUCCESS_METRICS,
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
            {ok
              ? ans.isCorrectFirstTry
                ? `+${q.points} pts`
                : `+${Math.max(3, q.points - 1)} pts`
              : 'Revise'}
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
      {ans && (
        <p className={`text-[11px] font-medium ${ok ? 'text-[#064E3B]' : 'text-amber-800'}`}>
          {ok ? q.correctFeedback : q.incorrectFeedback}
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

  useEffect(() => subscribeCohortState(() => setCohortTick((v) => v + 1)), []);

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
      ? 'Read Northstar Ultimatum Email'
      : p2.scene === 2
      ? 'Meet Ravi Menon (Initiation)'
      : p2.scene === 3
      ? `Stakeholder Interviews (${totals.interviewedStakeholders}/6)`
      : p2.scene === 4
      ? 'Define Problem Statement (PM Desk)'
      : p2.scene === 5
      ? 'Goals, Scope & Metrics (PM Desk)'
      : p2.scene === 6
      ? 'Build Project Charter (PM Desk)'
      : 'View Phase 2 Scorecard';

  return (
    <>
      {p2.phase2Paused && (
        <div className="fixed top-14 inset-x-0 z-40 bg-amber-400 text-slate-950 px-4 py-1.5 text-xs font-bold flex items-center justify-center gap-2 shadow">
          <PauseCircle className="w-4 h-4" />
          Phase 2 Paused by Instructor — Please wait for the facilitator to resume.
        </div>
      )}

      {/* Non-overlapping Top-Center Phase 2 Pill */}
      <div className="fixed top-16 sm:top-[68px] left-1/2 -translate-x-1/2 z-30 w-[calc(100%-1.5rem)] max-w-3xl flex flex-wrap items-center justify-center gap-2 bg-white/95 backdrop-blur-md border border-[#064E3B]/20 shadow-lg rounded-2xl px-3 py-1.5">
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
                  Northstar Bank · Phase 2 — Project Initiation (30 Days to Renewal)
                </span>
                <h2 className="text-base font-bold">
                  {p2.activeDrawer === 'client_email' && 'Scene 01 · Northstar Bank’s Ultimatum'}
                  {p2.activeDrawer === 'ravi_initiation' && 'Scene 02 · Meeting the Delivery Head (Ravi Menon)'}
                  {p2.activeDrawer === 'stakeholder_interview' && 'Scene 03 · Stakeholder Discovery (6 Interviews)'}
                  {p2.activeDrawer === 'problem_statement' && 'Scene 04 · Define the Problem Statement'}
                  {p2.activeDrawer === 'goals_scope_metrics' && 'Scene 05 · Project Goals, Scope & Success Metrics'}
                  {p2.activeDrawer === 'charter_builder' && 'Scene 06 · Project Charter Builder (PM Desk)'}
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
              {/* SCENE 01: CLIENT EMAIL */}
              {p2.activeDrawer === 'client_email' && (() => {
                const mcq1 = PHASE2_MCQS.find((m) => m.id === 'p2_mcq1')!;
                const ready = Boolean(p2.mcqAnswers.p2_mcq1?.isCorrectLatest);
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

                    {/* Learner Identification Activity */}
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                      <p className="text-xs font-bold text-slate-900">
                        Identify Key Signals from Northstar’s Email:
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

                    <Phase2McqCard q={mcq1} />

                    <div className="flex justify-end pt-2 border-t border-slate-200">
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

              {/* SCENE 02: MEETING RAVI + 7 CONCEPTS + DECISION 1 + MCQ 2 */}
              {p2.activeDrawer === 'ravi_initiation' && (() => {
                const mcq2 = PHASE2_MCQS.find((m) => m.id === 'p2_mcq2')!;
                const dec1 = PHASE2_DECISIONS.find((d) => d.id === 'p2_dec1')!;
                const ans1 = p2.decisionAnswers[dec1.id];
                const ready =
                  Boolean(p2.mcqAnswers.p2_mcq2?.isCorrectLatest) &&
                  Boolean(ans1?.isCorrectLatest);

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

                    {/* 7 Interactive Learning Cards */}
                    <div className="space-y-2">
                      <p className="text-xs font-bold text-slate-900">
                        Project Initiation Concepts (Click cards to mark reviewed: {p2.viewedConcepts.length}/7)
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

                    <Phase2McqCard q={mcq2} />

                    {/* Managerial Decision 1 */}
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5">
                      <span className="text-[10px] font-mono font-bold uppercase text-[#0F766E]">
                        {dec1.title} · {dec1.points} pts
                      </span>
                      <p className="text-xs font-bold text-slate-900">{dec1.prompt}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {(['A', 'B', 'C', 'D'] as Phase2McqOptionKey[]).map((key) => (
                          <button
                            key={key}
                            type="button"
                            onClick={() => p2.submitDecision(dec1.id, key)}
                            className={`text-left p-2.5 rounded-lg border text-xs cursor-pointer ${
                              ans1?.latestAttempt === key
                                ? ans1.isCorrectLatest
                                  ? 'bg-emerald-50 border-[#064E3B] text-[#064E3B] font-semibold'
                                  : 'bg-amber-50 border-amber-400 text-amber-950 font-semibold'
                                : 'bg-white border-slate-200'
                            }`}
                          >
                            <strong>{key}.</strong> {dec1.options[key]}
                          </button>
                        ))}
                      </div>
                      {ans1 && (
                        <p className={`text-[11px] font-medium ${ans1.isCorrectLatest ? 'text-[#064E3B]' : 'text-amber-800'}`}>
                          {ans1.isCorrectLatest ? dec1.feedback : dec1.incorrectFeedback}
                        </p>
                      )}
                    </div>

                    <div className="flex justify-end pt-2 border-t border-slate-200">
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

              {/* SCENE 03: STAKEHOLDER DISCOVERY */}
              {p2.activeDrawer === 'stakeholder_interview' && (() => {
                const activeSt =
                  PHASE2_STAKEHOLDERS.find((s) => s.id === p2.activeStakeholderId) ??
                  PHASE2_STAKEHOLDERS[0];
                const mcq3 = PHASE2_MCQS.find((m) => m.id === 'p2_mcq3')!;
                const allInterviewed = totals.interviewedStakeholders === PHASE2_STAKEHOLDERS.length;
                const ready = allInterviewed && Boolean(p2.mcqAnswers.p2_mcq3?.isCorrectLatest);

                return (
                  <div className="space-y-4">
                    {/* Stakeholder Tracker Table */}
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

                    {/* Active Stakeholder Interview Panel */}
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

                      <div className="flex flex-wrap gap-1.5">
                        {activeSt.concerns.map((c) => (
                          <span key={c} className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[10px] text-slate-600">
                            {c}
                          </span>
                        ))}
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

                    <Phase2McqCard q={mcq3} />

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
                      <span className="text-xs text-slate-500">
                        Interviewed: {totals.interviewedStakeholders}/6 essential stakeholders (all 6 required)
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
                        Define Problem Statement (Scene 04)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 04: DEFINE PROBLEM STATEMENT */}
              {p2.activeDrawer === 'problem_statement' && (() => {
                const mcq4 = PHASE2_MCQS.find((m) => m.id === 'p2_mcq4')!;
                const dec2 = PHASE2_DECISIONS.find((d) => d.id === 'p2_dec2')!;
                const ans2 = p2.decisionAnswers[dec2.id];
                const ready =
                  p2.selectedProblemOption === 'C' &&
                  Boolean(p2.mcqAnswers.p2_mcq4?.isCorrectLatest) &&
                  Boolean(ans2?.isCorrectLatest);

                const options = [
                  { key: 'A' as const, text: '“We need to replace complaint analysts with AI agents.”' },
                  { key: 'B' as const, text: '“We need to build an AI chatbot for Northstar Bank.”' },
                  {
                    key: 'C' as const,
                    text: '“Northstar Bank’s existing complaint-handling process involves significant manual effort, waiting time and operational costs. The project must identify opportunities to improve efficiency while maintaining accuracy, compliance and appropriate human oversight.”',
                  },
                ];

                return (
                  <div className="space-y-4">
                    <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 text-xs space-y-1.5">
                      <p className="font-bold text-[#064E3B]">
                        Problem vs. Solution vs. Desired Outcome
                      </p>
                      <p>
                        • <strong>Business Problem:</strong> High manual effort, queue waiting times (165m/182m), and operational costs.
                        <br />• <strong>Proposed Solution (Avoid locking prematurely):</strong> Jumping straight to “AI chatbot” or “replace analysts”.
                        <br />• <strong>Desired Outcome:</strong> Measurable efficiency gains while preserving accuracy, compliance, and human oversight.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs font-bold text-slate-900">
                        Select the strongest Problem Statement:
                      </p>
                      {options.map((opt) => {
                        const sel = p2.selectedProblemOption === opt.key;
                        return (
                          <button
                            key={opt.key}
                            type="button"
                            onClick={() => p2.setProblemOption(opt.key)}
                            className={`w-full text-left p-3 rounded-xl border text-xs cursor-pointer ${
                              sel
                                ? opt.key === 'C'
                                  ? 'bg-emerald-50 border-[#064E3B] text-[#064E3B] font-semibold'
                                  : 'bg-amber-50 border-amber-400 text-amber-950 font-semibold'
                                : 'bg-white border-slate-200 hover:border-[#0F766E]'
                            }`}
                          >
                            <strong>Option {opt.key}:</strong> {opt.text}
                          </button>
                        );
                      })}
                      {p2.selectedProblemOption && p2.selectedProblemOption !== 'C' && (
                        <p className="text-xs text-amber-800 font-medium">
                          That option jumps directly to a proposed solution instead of framing the operational problem and governance outcomes. Try Option C.
                        </p>
                      )}
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                      <label className="block text-xs font-bold text-slate-900">
                        Draft Your Problem Statement (Used in Project Charter):
                      </label>
                      <textarea
                        rows={3}
                        value={p2.customProblemDraft}
                        onChange={(e) => p2.setCustomProblemDraft(e.target.value)}
                        placeholder="Draft a problem statement referencing your Phase 1 & Phase 2 investigation notes (note: root causes & exact AI solution are still subject to feasibility evaluation)..."
                        className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs"
                      />
                    </div>

                    <Phase2McqCard q={mcq4} />

                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                      <span className="text-[10px] font-mono font-bold uppercase text-[#0F766E]">
                        {dec2.title} · {dec2.points} pts
                      </span>
                      <p className="text-xs font-bold text-slate-900">{dec2.prompt}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {(['A', 'B', 'C', 'D'] as Phase2McqOptionKey[]).map((key) => (
                          <button
                            key={key}
                            type="button"
                            onClick={() => p2.submitDecision(dec2.id, key)}
                            className={`text-left p-2.5 rounded-lg border text-xs cursor-pointer ${
                              ans2?.latestAttempt === key
                                ? ans2.isCorrectLatest
                                  ? 'bg-emerald-50 border-[#064E3B] text-[#064E3B] font-semibold'
                                  : 'bg-amber-50 border-amber-400 text-amber-950 font-semibold'
                                : 'bg-white border-slate-200'
                            }`}
                          >
                            <strong>{key}.</strong> {dec2.options[key]}
                          </button>
                        ))}
                      </div>
                      {ans2 && (
                        <p className={`text-[11px] font-medium ${ans2.isCorrectLatest ? 'text-[#064E3B]' : 'text-amber-800'}`}>
                          {ans2.isCorrectLatest ? dec2.feedback : dec2.incorrectFeedback}
                        </p>
                      )}
                    </div>

                    <div className="flex justify-end pt-2 border-t border-slate-200">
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
                        Goals, Scope &amp; Metrics (Scene 05)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 05: GOALS, SCOPE, METRICS */}
              {p2.activeDrawer === 'goals_scope_metrics' && (() => {
                const mcq5 = PHASE2_MCQS.find((m) => m.id === 'p2_mcq5')!;
                const dec3 = PHASE2_DECISIONS.find((d) => d.id === 'p2_dec3')!;
                const ans3 = p2.decisionAnswers[dec3.id];
                const allScopeClassified = PHASE2_SCOPE_ITEMS.every(
                  (it) => Boolean(p2.scopeClassifications[it.id])
                );
                const recommendedGoalCount = PHASE2_GOAL_OPTIONS.filter(
                  (g) => g.recommended && p2.selectedGoalIds.includes(g.id)
                ).length;
                const hasTrapGoalSelected = PHASE2_GOAL_OPTIONS.some(
                  (g) => !g.recommended && p2.selectedGoalIds.includes(g.id)
                );
                const ready =
                  recommendedGoalCount >= 2 &&
                  allScopeClassified &&
                  p2.selectedMetricIds.length >= 3 &&
                  Boolean(p2.mcqAnswers.p2_mcq5?.isCorrectLatest) &&
                  Boolean(ans3?.isCorrectLatest);

                return (
                  <div className="space-y-4">
                    {/* Activity 1: Project Goals */}
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                      <p className="text-xs font-bold text-slate-900">
                        Activity 1 — Select Appropriate Project Goals (Pick realistic charter goals):
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {PHASE2_GOAL_OPTIONS.map((g) => {
                          const picked = p2.selectedGoalIds.includes(g.id);
                          return (
                            <button
                              key={g.id}
                              type="button"
                              onClick={() => p2.toggleGoal(g.id)}
                              className={`text-left p-2.5 rounded-lg border text-xs flex items-center justify-between gap-2 cursor-pointer ${
                                picked
                                  ? g.recommended
                                    ? 'bg-emerald-50 border-[#064E3B] text-[#064E3B] font-semibold'
                                    : 'bg-rose-50 border-rose-400 text-rose-900 font-semibold'
                                  : 'bg-white border-slate-200'
                              }`}
                            >
                              <span>{g.text}</span>
                              {picked && !g.recommended && (
                                <span className="px-1.5 py-0.5 rounded bg-rose-200 text-rose-900 text-[10px] font-bold shrink-0">
                                  Trap
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                      {hasTrapGoalSelected && (
                        <p className="text-[11px] font-medium text-rose-800">
                          Trap goal selected: replacing all analysts or bypassing compliance violates client trust and regulatory gates. Deselect trap goals and pick at least 2 recommended goals.
                        </p>
                      )}
                    </div>

                    {/* Activity 2: Scope Classification */}
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-bold text-slate-900">
                          Activity 2 — Proposed Scope Classification (Charter Boundaries Only)
                        </p>
                        <span className="text-[10px] text-slate-500">
                          Proposed scope for charter — not an approved production design
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        {PHASE2_SCOPE_ITEMS.map((item) => {
                          const val = p2.scopeClassifications[item.id];
                          const correct = val === item.expected;
                          return (
                            <div
                              key={item.id}
                              className="bg-white border border-slate-200 rounded-lg px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
                            >
                              <span className="font-medium text-slate-800">{item.label}</span>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => p2.classifyScopeItem(item.id, 'in_scope')}
                                  className={`px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                                    val === 'in_scope'
                                      ? correct
                                        ? 'bg-emerald-600 text-white'
                                        : 'bg-amber-500 text-white'
                                      : 'bg-slate-100 text-slate-700'
                                  }`}
                                >
                                  In Scope
                                </button>
                                <button
                                  type="button"
                                  onClick={() => p2.classifyScopeItem(item.id, 'out_of_scope')}
                                  className={`px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                                    val === 'out_of_scope'
                                      ? correct
                                        ? 'bg-emerald-600 text-white'
                                        : 'bg-amber-500 text-white'
                                      : 'bg-slate-100 text-slate-700'
                                  }`}
                                >
                                  Out of Scope
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Activity 3: Success Metrics */}
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                      <p className="text-xs font-bold text-slate-900">
                        Activity 3 — Select Measurable Success Indicators (Pick ≥3):
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {PHASE2_SUCCESS_METRICS.map((m) => {
                          const picked = p2.selectedMetricIds.includes(m.id);
                          return (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => p2.toggleMetric(m.id)}
                              className={`text-left p-2.5 rounded-lg border text-xs cursor-pointer ${
                                picked ? 'bg-emerald-50 border-[#064E3B] text-[#064E3B]' : 'bg-white border-slate-200'
                              }`}
                            >
                              <p className="font-bold">{m.metric}</p>
                              <p className="text-[11px] text-slate-600">{m.measurement}</p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <Phase2McqCard q={mcq5} />

                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                      <span className="text-[10px] font-mono font-bold uppercase text-[#0F766E]">
                        {dec3.title} · {dec3.points} pts
                      </span>
                      <p className="text-xs font-bold text-slate-900">{dec3.prompt}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {(['A', 'B', 'C', 'D'] as Phase2McqOptionKey[]).map((key) => (
                          <button
                            key={key}
                            type="button"
                            onClick={() => p2.submitDecision(dec3.id, key)}
                            className={`text-left p-2.5 rounded-lg border text-xs cursor-pointer ${
                              ans3?.latestAttempt === key
                                ? ans3.isCorrectLatest
                                  ? 'bg-emerald-50 border-[#064E3B] text-[#064E3B] font-semibold'
                                  : 'bg-amber-50 border-amber-400 text-amber-950 font-semibold'
                                : 'bg-white border-slate-200'
                            }`}
                          >
                            <strong>{key}.</strong> {dec3.options[key]}
                          </button>
                        ))}
                      </div>
                      {ans3 && (
                        <p className={`text-[11px] font-medium ${ans3.isCorrectLatest ? 'text-[#064E3B]' : 'text-amber-800'}`}>
                          {ans3.isCorrectLatest ? dec3.feedback : dec3.incorrectFeedback}
                        </p>
                      )}
                    </div>

                    <div className="flex justify-end pt-2 border-t border-slate-200">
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
                        Prepare Project Charter (Scene 06)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 06: PROJECT CHARTER BUILDER */}
              {p2.activeDrawer === 'charter_builder' && (() => {
                const c = p2.charter;
                const applySelections = () => {
                  const goalsText = PHASE2_GOAL_OPTIONS.filter(
                    (g) => g.recommended && p2.selectedGoalIds.includes(g.id)
                  )
                    .map((g) => g.text)
                    .join(' ');
                  const inScopeText = PHASE2_SCOPE_ITEMS.filter(
                    (it) => p2.scopeClassifications[it.id] === 'in_scope'
                  )
                    .map((it) => it.label)
                    .join(', ');
                  const outScopeText = PHASE2_SCOPE_ITEMS.filter(
                    (it) => p2.scopeClassifications[it.id] === 'out_of_scope'
                  )
                    .map((it) => it.label)
                    .join(', ');
                  const metricsText = PHASE2_SUCCESS_METRICS.filter((m) =>
                    p2.selectedMetricIds.includes(m.id)
                  )
                    .map((m) => `${m.metric} (${m.measurement})`)
                    .join('; ');
                  if (p2.customProblemDraft && !c.problemStatement) {
                    p2.updateCharterField('problemStatement', p2.customProblemDraft);
                  }
                  if (goalsText && !c.objectives) p2.updateCharterField('objectives', goalsText);
                  if (inScopeText && !c.inScope) p2.updateCharterField('inScope', inScopeText);
                  if (outScopeText && !c.outOfScope) p2.updateCharterField('outOfScope', outScopeText);
                  if (metricsText && !c.successMetrics) p2.updateCharterField('successMetrics', metricsText);
                  if (c.sponsorAndPm.includes('PM Learner') && learnerName !== 'PM Learner') {
                    p2.updateCharterField('sponsorAndPm', c.sponsorAndPm.replace('PM Learner', learnerName));
                  }
                  toast('Synced your Scene 04–05 selections');
                };

                return (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs">
                      <span>
                        Status: <strong className="text-[#064E3B]">{c.approvalStatus}</strong> · Deterministic Rubric: <strong>40 marks</strong>
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={applySelections}
                          className="px-3 py-1 rounded-lg bg-white border border-slate-300 font-semibold cursor-pointer"
                        >
                          Pull My Scene 04–05 Selections
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewCharter((v) => !v)}
                          className="px-3 py-1 rounded-lg bg-white border border-slate-300 font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          {previewCharter ? 'Edit Fields' : 'Preview Document'}
                        </button>
                      </div>
                    </div>

                    {previewCharter ? (
                      <div className="border border-slate-200 rounded-xl p-5 bg-slate-50/50 space-y-2.5 text-xs">
                        <h3 className="text-base font-bold text-[#064E3B]">{c.projectName}</h3>
                        <p><strong>Approval Status:</strong> {c.approvalStatus}</p>
                        <p><strong>Sponsor &amp; PM:</strong> {c.sponsorAndPm}</p>
                        <p><strong>Business Justification:</strong> {c.businessJustification || '—'}</p>
                        <p><strong>Problem Statement:</strong> {c.problemStatement || '—'}</p>
                        <p><strong>Project Objectives:</strong> {c.objectives || '—'}</p>
                        <p><strong>In-Scope:</strong> {c.inScope || '—'}</p>
                        <p><strong>Out-of-Scope:</strong> {c.outOfScope || '—'}</p>
                        <p><strong>Success Metrics:</strong> {c.successMetrics || '—'}</p>
                        <p><strong>Key Stakeholders:</strong> {c.keyStakeholders || '—'}</p>
                        <p><strong>High-Level Requirements:</strong> {c.highLevelRequirements || '—'}</p>
                        <p><strong>High-Level Risks:</strong> {c.highLevelRisks || '—'}</p>
                        <p><strong>Assumptions &amp; Constraints:</strong> {c.assumptionsConstraints || '—'}</p>
                        <p><strong>Timeline &amp; Milestones:</strong> {c.timelineMilestones || '—'}</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        <label className="space-y-1 md:col-span-2">
                          <span className="font-bold text-slate-700">1. Project Name</span>
                          <input
                            type="text"
                            value={c.projectName}
                            onChange={(e) => p2.updateCharterField('projectName', e.target.value)}
                            className="w-full rounded-lg border border-slate-200 p-2"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="font-bold text-slate-700">2. Business Justification (8 pts w/ Problem)</span>
                          <textarea
                            rows={2}
                            value={c.businessJustification}
                            onChange={(e) => p2.updateCharterField('businessJustification', e.target.value)}
                            placeholder="Why this project is needed before the 30-day contract renewal..."
                            className="w-full rounded-lg border border-slate-200 p-2"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="font-bold text-slate-700">3. Problem Statement</span>
                          <textarea
                            rows={2}
                            value={c.problemStatement}
                            onChange={(e) => p2.updateCharterField('problemStatement', e.target.value)}
                            placeholder="Core operational problem and desired outcome..."
                            className="w-full rounded-lg border border-slate-200 p-2"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="font-bold text-slate-700">4. Project Objectives (6 pts)</span>
                          <textarea
                            rows={2}
                            value={c.objectives}
                            onChange={(e) => p2.updateCharterField('objectives', e.target.value)}
                            placeholder="Efficiency, accuracy, and human oversight goals..."
                            className="w-full rounded-lg border border-slate-200 p-2"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="font-bold text-slate-700">5. Success Metrics (6 pts)</span>
                          <textarea
                            rows={2}
                            value={c.successMetrics}
                            onChange={(e) => p2.updateCharterField('successMetrics', e.target.value)}
                            placeholder="Processing time, cost per complaint, accuracy, compliance..."
                            className="w-full rounded-lg border border-slate-200 p-2"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="font-bold text-slate-700">6. In-Scope Activities (6 pts w/ Out-of-Scope)</span>
                          <textarea
                            rows={2}
                            value={c.inScope}
                            onChange={(e) => p2.updateCharterField('inScope', e.target.value)}
                            placeholder="Classification, transaction lookup, policy retrieval, draft replies, human approvals..."
                            className="w-full rounded-lg border border-slate-200 p-2"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="font-bold text-slate-700">7. Out-of-Scope Activities</span>
                          <textarea
                            rows={2}
                            value={c.outOfScope}
                            onChange={(e) => p2.updateCharterField('outOfScope', e.target.value)}
                            placeholder="No workforce replacement, no core banking rebuild, no fraud auto-approval..."
                            className="w-full rounded-lg border border-slate-200 p-2"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="font-bold text-slate-700">8. Key Stakeholders (4 pts)</span>
                          <textarea
                            rows={2}
                            value={c.keyStakeholders}
                            onChange={(e) => p2.updateCharterField('keyStakeholders', e.target.value)}
                            placeholder="Northstar Bank, Ravi Menon, Vikram Shah, Meera Iyer, Tech Lead, Compliance..."
                            className="w-full rounded-lg border border-slate-200 p-2"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="font-bold text-slate-700">9. Assumptions &amp; Constraints (5 pts w/ Risks)</span>
                          <textarea
                            rows={2}
                            value={c.assumptionsConstraints}
                            onChange={(e) => p2.updateCharterField('assumptionsConstraints', e.target.value)}
                            placeholder="30-day renewal constraint, regulatory SOPs fixed, RBAC data access..."
                            className="w-full rounded-lg border border-slate-200 p-2"
                          />
                        </label>
                        <div className="space-y-1 md:col-span-2">
                          <span className="font-bold text-slate-700">10. High-Level Requirements (Click to append)</span>
                          <div className="flex flex-wrap gap-1 mb-1">
                            {PHASE2_CHARTER_REQUIREMENT_PRESETS.map((req) => (
                              <button
                                key={req}
                                type="button"
                                onClick={() =>
                                  p2.updateCharterField(
                                    'highLevelRequirements',
                                    c.highLevelRequirements ? `${c.highLevelRequirements} ${req}` : req
                                  )
                                }
                                className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-[10px] text-[#064E3B] cursor-pointer"
                              >
                                + {req.slice(0, 42)}...
                              </button>
                            ))}
                          </div>
                          <textarea
                            rows={2}
                            value={c.highLevelRequirements}
                            onChange={(e) => p2.updateCharterField('highLevelRequirements', e.target.value)}
                            className="w-full rounded-lg border border-slate-200 p-2"
                          />
                        </div>
                        <div className="space-y-1 md:col-span-2">
                          <span className="font-bold text-slate-700">11. High-Level Risks (Click to append)</span>
                          <div className="flex flex-wrap gap-1 mb-1">
                            {PHASE2_CHARTER_RISK_PRESETS.map((rk) => (
                              <button
                                key={rk}
                                type="button"
                                onClick={() =>
                                  p2.updateCharterField(
                                    'highLevelRisks',
                                    c.highLevelRisks ? `${c.highLevelRisks} ${rk}` : rk
                                  )
                                }
                                className="px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-[10px] text-amber-900 cursor-pointer"
                              >
                                + {rk.slice(0, 42)}...
                              </button>
                            ))}
                          </div>
                          <textarea
                            rows={2}
                            value={c.highLevelRisks}
                            onChange={(e) => p2.updateCharterField('highLevelRisks', e.target.value)}
                            className="w-full rounded-lg border border-slate-200 p-2"
                          />
                        </div>
                        <label className="space-y-1">
                          <span className="font-bold text-slate-700">12. Timeline &amp; Milestones (5 pts w/ Reqs &amp; Auth)</span>
                          <input
                            type="text"
                            value={c.timelineMilestones}
                            onChange={(e) => p2.updateCharterField('timelineMilestones', e.target.value)}
                            placeholder="Wk1 Charter -> Wk2 Feasibility -> Wk3 Pilot Scope..."
                            className="w-full rounded-lg border border-slate-200 p-2"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="font-bold text-slate-700">13. Project Sponsor &amp; PM</span>
                          <input
                            type="text"
                            value={c.sponsorAndPm}
                            onChange={(e) => p2.updateCharterField('sponsorAndPm', e.target.value)}
                            className="w-full rounded-lg border border-slate-200 p-2"
                          />
                        </label>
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
                        onClick={() => {
                          p2.submitCharterForReview();
                          p2.openDrawer('ravi_approval');
                        }}
                        className="px-5 py-2 rounded-xl bg-[#FFD43B] text-slate-900 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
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
                          Ravi Menon: Charter Returned for Revision ({rubric.total}/40 pts)
                        </p>
                        <p>Please strengthen the following essential sections before approval:</p>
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
                            Ravi Menon — Project Charter Approved ({rubric.total}/40 pts)
                          </p>
                          <p className="text-slate-800 leading-relaxed">
                            “Your project charter has been approved. You have successfully initiated Northstar Bank’s AI transformation project. Your next responsibility will be to investigate technical feasibility and determine where AI can create measurable business value.”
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
                        Your project charter has been approved. Phase 3 remains locked until your instructor introduces the next assignment.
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
                      <span className="text-slate-500">MCQs</span>
                      <p className="font-bold text-base">{totals.mcqPoints} / 25</p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500">Stakeholders</span>
                      <p className="font-bold text-base">{totals.investigationPoints} / 20</p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500">Decisions</span>
                      <p className="font-bold text-base">{totals.decisionPoints} / 15</p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500">Project Charter</span>
                      <p className="font-bold text-base">{totals.charterPoints} / 40</p>
                    </div>
                  </div>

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
