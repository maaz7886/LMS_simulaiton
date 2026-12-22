import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  Calculator,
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
  PHASE3_TECHNOLOGY_OPTIONS,
  Phase3Mcq,
  Phase3McqOptionKey,
} from '../data/northstarPhase3Data';
import { PHASE1_PROCESS_MAP_ROWS } from '../data/northstarPhase1Data';
import { useNorthstarPhase1Store } from '../store/useNorthstarPhase1Store';
import { useNorthstarPhase2Store } from '../store/useNorthstarPhase2Store';
import {
  computePhase3Costs,
  computePhase3Totals,
  useNorthstarPhase3Store,
} from '../store/useNorthstarPhase3Store';
import { useNorthstarPhase4Store } from '../store/useNorthstarPhase4Store';
import { useNorthstarPhase5Store } from '../store/useNorthstarPhase5Store';
import { useSimulationStore } from '../store/useSimulationStore';
import { downloadNorthstarPhase3Pdf } from '../utils/northstarPhase3Pdf';

const Phase3McqCard: React.FC<{ q: Phase3Mcq }> = ({ q }) => {
  const ans = useNorthstarPhase3Store((s) => s.mcqAnswers[q.id]);
  const submitMcq = useNorthstarPhase3Store((s) => s.submitMcq);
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
        {(['A', 'B', 'C', 'D'] as Phase3McqOptionKey[]).map((key) => {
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

export const NorthstarPhase3Overlay: React.FC = () => {
  const activeProject = useSimulationStore((s) => s.activeProject);
  const learnerName =
    useSimulationStore((s) => s.playerCustomization.displayName) || 'PM Learner';
  const interactWithCharacter = useSimulationStore((s) => s.interactWithCharacter);
  const walkToPoint = useWalkToSafe();

  const p1 = useNorthstarPhase1Store();
  const p2 = useNorthstarPhase2Store();
  const p3 = useNorthstarPhase3Store();
  const p4Active = useNorthstarPhase4Store((s) => s.phase4Active);
  const p4Locked = useNorthstarPhase4Store((s) => s.phase4Locked);
  const p5Active = useNorthstarPhase5Store((s) => s.phase5Active);
  const totals = computePhase3Totals(p3);
  const costs = computePhase3Costs(p3.costCalc);

  const [savedToast, setSavedToast] = useState<string | null>(null);
  const [newNote, setNewNote] = useState('');
  const [refTab, setRefTab] = useState<'p3_notes' | 'p1_p2_ref'>('p3_notes');
  const [showRefRecommendations, setShowRefRecommendations] = useState(false);
  const [previewReport, setPreviewReport] = useState(false);

  if (activeProject !== 'northstar' || !p3.phase3Active || p4Active || p5Active) return null;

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
      ? 'Meet Ravi Menon (Discovery Handoff)'
      : p3.scene === 2
        ? 'Meet Ankit Rao (AI Lab Concepts)'
        : p3.scene === 3
          ? 'AI Opportunity Assessment Matrix'
          : p3.scene === 4
            ? 'Model Selection & AI Cost Calculator'
            : p3.scene === 5
              ? 'AI Workflow vs. Agent Architecture'
              : p3.scene === 6
                ? 'Feasibility, Risk & Prioritization'
                : p3.scene === 7
                  ? 'Build AI Feasibility Report (PM Desk)'
                  : 'View Phase 3 Scorecard & PDF';

  return (
    <>
      {p3.phase3Paused && (
        <div className="fixed top-14 inset-x-0 z-40 bg-amber-400 text-slate-950 px-4 py-1.5 text-xs font-bold flex items-center justify-center gap-2 shadow">
          <PauseCircle className="w-4 h-4" />
          Phase 3 Paused by Instructor — Please wait for the facilitator to resume.
        </div>
      )}

      {/* Non-overlapping Top-Center Phase 3 Pill */}
      <div className="fixed top-16 sm:top-[68px] left-1/2 -translate-x-1/2 z-30 w-[calc(100%-1.5rem)] max-w-3xl flex flex-wrap items-center justify-center gap-2 bg-white/95 backdrop-blur-md border border-[#064E3B]/20 shadow-lg rounded-2xl px-3 py-1.5">
        <span className="px-2.5 py-1 rounded-lg bg-[#064E3B] text-[#FFD43B] text-[11px] font-bold">
          Phase 3 · Scene 0{p3.scene}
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
          onClick={() => p3.openDrawer('p3_notes_drawer')}
          className="px-3 py-1.5 rounded-xl border border-slate-200 hover:border-[#0F766E] text-slate-700 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
        >
          <NotebookPen className="w-3.5 h-3.5 text-[#0F766E]" />
          Notes &amp; P1–2 Ref ({p3.notes.length})
        </button>
        <button
          type="button"
          onClick={p3.exitToPhase2}
          className="px-2.5 py-1 rounded-lg border border-slate-200 hover:border-[#0F766E] text-slate-600 text-[11px] font-semibold cursor-pointer"
          title="Return to Phase 2 view (preserves all progress)"
        >
          Phase 2
        </button>
        {!p4Locked && (
          <button
            type="button"
            onClick={() => {
              p3.closeDrawer();
              useNorthstarPhase4Store.getState().enterPhase4();
            }}
            className="px-3 py-1 rounded-lg bg-[#064E3B] text-[#FFD43B] text-[11px] font-bold flex items-center gap-1 cursor-pointer"
          >
            Go to Phase 4
            <ArrowRight className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* Interactive Modal Drawer */}
      {p3.activeDrawer && (
        <div className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full max-h-[88vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="px-5 py-3.5 bg-[#064E3B] text-white flex items-center justify-between gap-3 shrink-0">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#FFD43B]">
                  Northstar Bank · Phase 3 — AI Feasibility &amp; Solution Discovery
                </span>
                <h2 className="text-base font-bold">
                  {p3.activeDrawer === 'ravi_charter_handoff' && 'Scene 01 · From Project Charter to Technical Discovery'}
                  {p3.activeDrawer === 'ankit_concepts' && 'Scene 02 · AI Lab — Meet Ankit Rao (Tech Concepts)'}
                  {p3.activeDrawer === 'opportunity_matrix' && 'Scene 03 · AI Opportunity Assessment Matrix (30 pts)'}
                  {p3.activeDrawer === 'model_economics' && 'Scene 04 · AI Model Selection & Cost Calculator'}
                  {p3.activeDrawer === 'architecture_choice' && 'Scene 05 · AI Workflow vs. AI Agent Architecture'}
                  {p3.activeDrawer === 'feasibility_prioritization' && 'Scene 06 · Constraints, Risk & Prioritization Matrix'}
                  {p3.activeDrawer === 'feasibility_report' && 'Scene 07 · AI Feasibility & Solution Recommendation Builder'}
                  {p3.activeDrawer === 'ravi_ankit_presentation' && 'Scene 08 · Present Recommendation to Ravi & Ankit'}
                  {p3.activeDrawer === 'phase3_complete' && 'Scene 08 · Phase 3 Complete & Deliverables'}
                  {p3.activeDrawer === 'p3_notes_drawer' && 'Phase 3 Notes & Phase 1–2 Continuity Reference'}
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
                  onClick={p3.closeDrawer}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-5 overflow-y-auto space-y-4 flex-1 text-slate-800">
              {/* SCENE 01 */}
              {p3.activeDrawer === 'ravi_charter_handoff' && (() => {
                const mcq1 = PHASE3_MCQS.find((m) => m.id === 'p3_mcq1')!;
                const checks = [
                  { id: 'obj', label: 'Business objectives: Reduce manual effort & wait times while preserving quality' },
                  { id: 'bot', label: 'Operational bottlenecks: 165m waiting vs 17m active work in routine complaints' },
                  { id: 'scp', label: 'Proposed scope: Classification, txn lookup, SOP retrieval, draft replies, human approvals' },
                  { id: 'cmp', label: 'Compliance constraints: Mandatory human fraud judgment (SOP-FRD-901) & PII protection' },
                  { id: 'out', label: 'Expected outcomes: Measurable turnaround, cost, accuracy & compliance metrics' },
                ];
                const ready = Boolean(p3.mcqAnswers.p3_mcq1?.isCorrectLatest) && p3.charterReviewChecks.length >= 3;
                return (
                  <div className="space-y-4">
                    <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 text-xs space-y-1.5">
                      <p className="font-bold text-[#064E3B]">Ravi Menon · Delivery Head Cabin:</p>
                      <p>
                        “Your project charter has been approved. However, we still haven’t answered the most important technical question: where exactly should we use AI? Work with Ankit Rao, our Technical Lead, and investigate how technology can improve the complaint-handling process. Remember, Northstar is not paying us to use AI—they are paying us to solve a business problem.”
                      </p>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2 text-xs">
                      <p className="font-bold text-slate-900">
                        Review Your Approved Project Charter &amp; Confirm Key Inputs ({p3.charterReviewChecks.length}/5):
                      </p>
                      {checks.map((c) => {
                        const checked = p3.charterReviewChecks.includes(c.id);
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => p3.toggleCharterCheck(c.id)}
                            className={`w-full text-left p-2.5 rounded-lg border flex items-center gap-2 cursor-pointer ${
                              checked ? 'bg-emerald-50 border-[#064E3B] text-[#064E3B] font-semibold' : 'bg-white border-slate-200'
                            }`}
                          >
                            <CheckCircle2 className={`w-4 h-4 shrink-0 ${checked ? 'text-[#064E3B]' : 'text-slate-300'}`} />
                            <span>{c.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <Phase3McqCard q={mcq1} />

                    <div className="flex justify-end pt-2 border-t border-slate-200">
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => {
                          p3.unlockScene(2);
                          interactWithCharacter('karan');
                          p3.openDrawer('ankit_concepts');
                        }}
                        className={`px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                          ready ? 'bg-[#FFD43B] text-slate-900 cursor-pointer' : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        Walk to Ankit Rao · AI Lab (Scene 02)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 02 */}
              {p3.activeDrawer === 'ankit_concepts' && (() => {
                const mcq2 = PHASE3_MCQS.find((m) => m.id === 'p3_mcq2')!;
                const ready = Boolean(p3.mcqAnswers.p3_mcq2?.isCorrectLatest);
                return (
                  <div className="space-y-4">
                    <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 text-xs space-y-1">
                      <p className="font-bold text-[#064E3B]">Ankit Rao · Technical Lead (AI Lab):</p>
                      <p>
                        “Before we decide what to build, we need to understand the capabilities of the technologies available to us. Not every business problem requires an AI agent. Some problems are better solved using APIs, rules or traditional automation.”
                      </p>
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs font-bold text-slate-900">
                        Core AI &amp; Systems Concepts (Click cards to review: {p3.viewedConcepts.length}/9)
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
                                viewed ? 'bg-emerald-50/60 border-[#064E3B]/40' : 'bg-white border-slate-200 hover:border-[#0F766E]'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-[#064E3B]">{card.term}</span>
                                {viewed && <CheckCircle2 className="w-3.5 h-3.5 text-[#064E3B]" />}
                              </div>
                              <p className="text-[11px] text-slate-600 mt-1">{card.explanation}</p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <Phase3McqCard q={mcq2} />

                    <div className="flex justify-end pt-2 border-t border-slate-200">
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => {
                          p3.unlockScene(3);
                          p3.openDrawer('opportunity_matrix');
                        }}
                        className={`px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                          ready ? 'bg-[#FFD43B] text-slate-900 cursor-pointer' : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        Assess AI Opportunities (Scene 03)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 03: OPPORTUNITY ASSESSMENT MATRIX */}
              {p3.activeDrawer === 'opportunity_matrix' && (() => {
                const ready = PHASE3_OPPORTUNITY_ACTIVITIES.every((a) => {
                  const r = p3.opportunityMatrix[a.id];
                  return r.technologies.length > 0 && Boolean(r.humanInvolvement);
                });
                return (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs">
                      <span>
                        Matrix Score: <strong className="text-[#064E3B]">{totals.matrixPoints} / 30 pts</strong> (Alternative defensible combinations accepted)
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowRefRecommendations((v) => !v)}
                        className="px-3 py-1 rounded-lg bg-white border border-slate-300 font-semibold cursor-pointer"
                      >
                        {showRefRecommendations ? 'Hide Reference Guide' : 'View Reference Guide'}
                      </button>
                    </div>

                    {showRefRecommendations && (
                      <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3 text-xs space-y-1">
                        <p className="font-bold text-[#064E3B]">Reference Recommendations (not the only valid answers):</p>
                        {PHASE3_OPPORTUNITY_ACTIVITIES.map((a) => (
                          <p key={a.id}>
                            • <strong>{a.activity}:</strong> {a.referenceRecommendation}
                          </p>
                        ))}
                      </div>
                    )}

                    <div className="space-y-3">
                      {PHASE3_OPPORTUNITY_ACTIVITIES.map((act) => {
                        const row = p3.opportunityMatrix[act.id];
                        return (
                          <div key={act.id} className="border border-slate-200 rounded-xl p-3.5 space-y-2.5 text-xs bg-slate-50/50">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-bold text-slate-900 text-sm">{act.activity}</span>
                              <div className="flex flex-wrap gap-2 text-[11px]">
                                {(
                                  [
                                    ['repetitive', 'Repetitive'],
                                    ['requiresReasoning', 'Reasoning'],
                                    ['dataAvailable', 'Data Ready'],
                                    ['predefinedRules', 'Rules'],
                                    ['humanJudgmentNeeded', 'Human Judgment'],
                                  ] as const
                                ).map(([key, lbl]) => (
                                  <label key={key} className="inline-flex items-center gap-1 cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={Boolean(row[key])}
                                      onChange={(e) => p3.updateOpportunityRow(act.id, { [key]: e.target.checked })}
                                    />
                                    <span>{lbl}</span>
                                  </label>
                                ))}
                              </div>
                            </div>

                            <div>
                              <span className="text-[11px] font-semibold text-slate-600 block mb-1">
                                Technology Approach (Select one or combine):
                              </span>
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
                                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                                        active
                                          ? 'bg-[#064E3B] border-[#064E3B] text-white'
                                          : 'bg-white border-slate-200 text-slate-700'
                                      }`}
                                    >
                                      {tech}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                              <label className="space-y-1 sm:col-span-2">
                                <span className="text-[11px] font-semibold text-slate-600">Data Required</span>
                                <input
                                  type="text"
                                  value={row.dataRequired}
                                  onChange={(e) => p3.updateOpportunityRow(act.id, { dataRequired: e.target.value })}
                                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                                />
                              </label>
                              <label className="space-y-1">
                                <span className="text-[11px] font-semibold text-slate-600">Human Involvement</span>
                                <select
                                  value={row.humanInvolvement}
                                  onChange={(e) =>
                                    p3.updateOpportunityRow(act.id, {
                                      humanInvolvement: e.target.value as typeof row.humanInvolvement,
                                    })
                                  }
                                  className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5"
                                >
                                  <option value="">Select...</option>
                                  <option value="Minimal (Exception Only)">Minimal (Exception Only)</option>
                                  <option value="Co-Pilot / Review">Co-Pilot / Review</option>
                                  <option value="Mandatory Specialist Oversight">Mandatory Specialist Oversight</option>
                                </select>
                              </label>
                              <div className="grid grid-cols-2 gap-1.5">
                                <label className="space-y-1">
                                  <span className="text-[11px] font-semibold text-slate-600">Feas. (1–5)</span>
                                  <input
                                    type="number"
                                    min={1}
                                    max={5}
                                    value={row.feasibility}
                                    onChange={(e) =>
                                      p3.updateOpportunityRow(act.id, {
                                        feasibility: Math.min(5, Math.max(1, Number(e.target.value) || 1)),
                                      })
                                    }
                                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5"
                                  />
                                </label>
                                <label className="space-y-1">
                                  <span className="text-[11px] font-semibold text-slate-600">Value (1–5)</span>
                                  <input
                                    type="number"
                                    min={1}
                                    max={5}
                                    value={row.businessValue}
                                    onChange={(e) =>
                                      p3.updateOpportunityRow(act.id, {
                                        businessValue: Math.min(5, Math.max(1, Number(e.target.value) || 1)),
                                      })
                                    }
                                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5"
                                  />
                                </label>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex justify-end pt-2 border-t border-slate-200">
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => {
                          p3.unlockScene(4);
                          p3.openDrawer('model_economics');
                        }}
                        className={`px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                          ready ? 'bg-[#FFD43B] text-slate-900 cursor-pointer' : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        Model Selection &amp; Cost Calculator (Scene 04)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 04: MODEL SELECTION & AI COST CALCULATOR */}
              {p3.activeDrawer === 'model_economics' && (() => {
                const mcq3 = PHASE3_MCQS.find((m) => m.id === 'p3_mcq3')!;
                const allSelected = PHASE3_MODEL_TASKS.every((t) => Boolean(p3.modelSelections[t.id]));
                const ready = allSelected && Boolean(p3.mcqAnswers.p3_mcq3?.isCorrectLatest);
                return (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                      {PHASE3_ILLUSTRATIVE_MODELS.map((m) => (
                        <div key={m.id} className="border border-slate-200 rounded-xl p-3 bg-slate-50 space-y-1">
                          <span className="font-bold text-[#064E3B]">{m.name}</span>
                          <p className="text-slate-600">{m.strength}</p>
                          <p className="text-[11px] font-mono text-[#0F766E]">
                            Speed: {m.relativeSpeed} · Cost: {m.relativeCost}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            Illustrative: ${m.illustrativeInputPer1M}/1M in · ${m.illustrativeOutputPer1M}/1M out
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5 text-xs">
                      <p className="font-bold text-slate-900">
                        Select &amp; Justify the Right Illustrative Model for Each Task:
                      </p>
                      {PHASE3_MODEL_TASKS.map((task) => (
                        <div key={task.id} className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center bg-white border border-slate-200 rounded-lg p-2.5">
                          <span className="font-semibold">{task.label}</span>
                          <select
                            value={p3.modelSelections[task.id] ?? ''}
                            onChange={(e) => p3.setModelSelection(task.id, e.target.value)}
                            className="rounded-lg border border-slate-200 p-1.5"
                          >
                            <option value="">Pick Model...</option>
                            <option value="Model A">Model A (Fast / Low Cost)</option>
                            <option value="Model B">Model B (Balanced)</option>
                            <option value="Model C">Model C (Complex Reasoning)</option>
                          </select>
                          <input
                            type="text"
                            placeholder="Brief rationale (risk, latency, cost)..."
                            value={p3.modelJustifications[task.id] ?? ''}
                            onChange={(e) => p3.setModelJustification(task.id, e.target.value)}
                            className="rounded-lg border border-slate-200 px-2.5 py-1.5"
                          />
                        </div>
                      ))}
                    </div>

                    {/* Interactive AI Cost Calculator */}
                    <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900 flex items-center gap-1.5">
                          <Calculator className="w-4 h-4 text-[#064E3B]" />
                          Interactive AI Cost Calculator (Illustrative API Estimates Only)
                        </span>
                      </div>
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
                            <span className="text-[11px] font-semibold text-slate-600">{label}</span>
                            <input
                              type="number"
                              min={0}
                              step={step}
                              value={p3.costCalc[field]}
                              onChange={(e) => {
                                const v = Number(e.target.value);
                                p3.updateCostCalc({ [field]: Number.isFinite(v) && v >= 0 ? v : 0 });
                              }}
                              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono"
                            />
                          </label>
                        ))}
                      </div>
                      <div className="grid grid-cols-3 gap-2.5 text-center pt-1">
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                          <span className="text-[10px] text-slate-500">AI Cost / Model Call</span>
                          <p className="text-base font-bold font-mono text-slate-900">${costs.costPerCall.toFixed(5)}</p>
                        </div>
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                          <span className="text-[10px] text-slate-500">AI Cost / Complaint</span>
                          <p className="text-base font-bold font-mono text-slate-900">${costs.costPerComplaint.toFixed(4)}</p>
                        </div>
                        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5">
                          <span className="text-[10px] text-[#064E3B]">Est. Monthly AI API Cost</span>
                          <p className="text-base font-bold font-mono text-[#064E3B]">${costs.monthlyApiCost.toFixed(2)}</p>
                        </div>
                      </div>
                      <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
                        Note: Illustrative API token cost is only one component of total solution cost. API integration, infrastructure, human review, and maintenance must also be considered.
                      </p>
                    </div>

                    <Phase3McqCard q={mcq3} />

                    <div className="flex justify-end pt-2 border-t border-slate-200">
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => {
                          p3.unlockScene(5);
                          p3.openDrawer('architecture_choice');
                        }}
                        className={`px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                          ready ? 'bg-[#FFD43B] text-slate-900 cursor-pointer' : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        Architecture: AI Workflow vs. Agent (Scene 05)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 05: AI WORKFLOW VS AI AGENT */}
              {p3.activeDrawer === 'architecture_choice' && (() => {
                const mcq4 = PHASE3_MCQS.find((m) => m.id === 'p3_mcq4')!;
                const dec1 = PHASE3_DECISIONS.find((d) => d.id === 'p3_dec1')!;
                const ans1 = p3.decisionAnswers[dec1.id];
                const ready =
                  Boolean(p3.mcqAnswers.p3_mcq4?.isCorrectLatest) &&
                  Boolean(ans1?.isCorrectLatest);

                return (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                      <div className="border border-slate-200 rounded-xl p-3 bg-slate-50">
                        <p className="font-bold text-slate-900">Option 1 · Traditional Automation</p>
                        <p className="text-slate-600 mt-1">Fixed rules, structured inputs, and predetermined actions.</p>
                      </div>
                      <div className="border-2 border-[#064E3B] rounded-xl p-3 bg-emerald-50/40">
                        <p className="font-bold text-[#064E3B] flex items-center gap-1">
                          <GitBranch className="w-3.5 h-3.5" />
                          Option 2 · Structured AI Workflow
                        </p>
                        <p className="text-[11px] text-slate-700 mt-1">
                          Complaint → AI Classify → Retrieve Txn → Retrieve SOP → Risk Decision → Human Review → Draft Response
                        </p>
                      </div>
                      <div className="border border-slate-200 rounded-xl p-3 bg-slate-50">
                        <p className="font-bold text-slate-900 flex items-center gap-1">
                          <Cpu className="w-3.5 h-3.5" />
                          Option 3 · AI Agent
                        </p>
                        <p className="text-slate-600 mt-1">Selects approved tools and actions dynamically within constraints.</p>
                      </div>
                    </div>

                    {/* Conceptual Input -> Logic -> Output Builder */}
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
                      <p className="font-bold text-slate-900">
                        Conceptual Architecture Exercise (Organize components into Input → Logic → Output — no code/n8n yet):
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                        {(
                          [
                            ['archInputs', '1. Input Layer'],
                            ['archLogic', '2. Logic & Governance Layer'],
                            ['archOutputs', '3. Output & Action Layer'],
                          ] as const
                        ).map(([lane, title]) => (
                          <div key={lane} className="bg-white border border-slate-200 rounded-xl p-3 space-y-1.5">
                            <p className="font-bold text-[#064E3B]">{title}</p>
                            <div className="flex flex-wrap gap-1">
                              {PHASE3_ARCH_COMPONENTS.map((comp) => {
                                const on = p3[lane].includes(comp);
                                return (
                                  <button
                                    key={comp}
                                    type="button"
                                    onClick={() => p3.toggleArchComponent(lane, comp)}
                                    className={`px-2 py-0.5 rounded text-[10px] font-semibold border cursor-pointer ${
                                      on ? 'bg-[#064E3B] border-[#064E3B] text-white' : 'bg-slate-50 border-slate-200 text-slate-600'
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

                    <Phase3McqCard q={mcq4} />

                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                      <span className="text-[10px] font-mono font-bold uppercase text-[#0F766E]">
                        {dec1.title} · {dec1.points} pts
                      </span>
                      <p className="text-xs font-bold text-slate-900">{dec1.prompt}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {(['A', 'B', 'C', 'D'] as Phase3McqOptionKey[]).map((key) => (
                          <button
                            key={key}
                            type="button"
                            onClick={() => p3.submitDecision(dec1.id, key)}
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
                          p3.unlockScene(6);
                          p3.openDrawer('feasibility_prioritization');
                        }}
                        className={`px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                          ready ? 'bg-[#FFD43B] text-slate-900 cursor-pointer' : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        Constraints &amp; Prioritization Matrix (Scene 06)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 06: FEASIBILITY, RISK & PRIORITIZATION */}
              {p3.activeDrawer === 'feasibility_prioritization' && (() => {
                const mcq5 = PHASE3_MCQS.find((m) => m.id === 'p3_mcq5')!;
                const dec2 = PHASE3_DECISIONS.find((d) => d.id === 'p3_dec2')!;
                const dec3 = PHASE3_DECISIONS.find((d) => d.id === 'p3_dec3')!;
                const ans2 = p3.decisionAnswers[dec2.id];
                const ans3 = p3.decisionAnswers[dec3.id];
                const ready =
                  Boolean(p3.mcqAnswers.p3_mcq5?.isCorrectLatest) &&
                  Boolean(ans2?.isCorrectLatest) &&
                  Boolean(ans3?.isCorrectLatest);

                return (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                      <div className="border border-slate-200 rounded-xl p-3 bg-slate-50">
                        <p className="font-bold text-[#064E3B]">Technical Constraints (Ankit)</p>
                        <ul className="list-disc pl-4 mt-1 space-y-0.5 text-slate-600">
                          {PHASE3_CONSTRAINTS.technical.map((c) => <li key={c}>{c}</li>)}
                        </ul>
                      </div>
                      <div className="border border-slate-200 rounded-xl p-3 bg-slate-50">
                        <p className="font-bold text-[#0F766E]">Business Constraints (Vikram)</p>
                        <ul className="list-disc pl-4 mt-1 space-y-0.5 text-slate-600">
                          {PHASE3_CONSTRAINTS.business.map((c) => <li key={c}>{c}</li>)}
                        </ul>
                      </div>
                      <div className="border border-rose-200 rounded-xl p-3 bg-rose-50/50">
                        <p className="font-bold text-rose-900">Governance Constraints (Sneha)</p>
                        <ul className="list-disc pl-4 mt-1 space-y-0.5 text-rose-900/80">
                          {PHASE3_CONSTRAINTS.governance.map((c) => <li key={c}>{c}</li>)}
                        </ul>
                      </div>
                    </div>

                    {/* Interactive Prioritization Matrix */}
                    <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
                      <p className="font-bold text-slate-900">
                        Score Each Opportunity (1–5) — Business Value vs. Technical Feasibility (Estimates Only)
                      </p>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left min-w-[600px]">
                          <thead className="bg-slate-50 text-[10px] uppercase text-slate-500">
                            <tr>
                              <th className="p-2">Activity</th>
                              <th className="p-2">Value (1–5)</th>
                              <th className="p-2">Feasibility (1–5)</th>
                              <th className="p-2">Complexity (1–5)</th>
                              <th className="p-2">Risk (1–5)</th>
                              <th className="p-2">Data Ready (1–5)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200">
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
                                        className="w-14 rounded border border-slate-200 px-2 py-1 text-center font-mono"
                                      />
                                    </td>
                                  ))}
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      {/* Business Value vs Technical Feasibility Summary */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                        {PHASE3_OPPORTUNITY_ACTIVITIES.map((act) => {
                          const sc = p3.prioritization[act.id];
                          const quad =
                            sc.businessValue >= 4 && sc.technicalFeasibility >= 4
                              ? 'Quick Win / High Priority'
                              : sc.businessValue >= 4
                                ? 'Strategic (Validate Deps)'
                                : 'Lower Priority';
                          return (
                            <div key={act.id} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px]">
                              <p className="font-bold text-[#064E3B]">{act.activity.split('. ')[1]}</p>
                              <p className="font-mono text-[10px]">V:{sc.businessValue} · F:{sc.technicalFeasibility} · R:{sc.risk}</p>
                              <p className="text-[#0F766E] font-semibold mt-0.5">{quad}</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {[dec2, dec3].map((dec) => {
                      const ans = p3.decisionAnswers[dec.id];
                      return (
                        <div key={dec.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                          <span className="text-[10px] font-mono font-bold uppercase text-[#0F766E]">
                            {dec.title} · {dec.points} pts
                          </span>
                          <p className="text-xs font-bold text-slate-900">{dec.prompt}</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                            {(['A', 'B', 'C', 'D'] as Phase3McqOptionKey[]).map((key) => (
                              <button
                                key={key}
                                type="button"
                                onClick={() => p3.submitDecision(dec.id, key)}
                                className={`text-left p-2.5 rounded-lg border text-xs cursor-pointer ${
                                  ans?.latestAttempt === key
                                    ? ans.isCorrectLatest
                                      ? 'bg-emerald-50 border-[#064E3B] text-[#064E3B] font-semibold'
                                      : 'bg-amber-50 border-amber-400 text-amber-950 font-semibold'
                                    : 'bg-white border-slate-200'
                                }`}
                              >
                                <strong>{key}.</strong> {dec.options[key]}
                              </button>
                            ))}
                          </div>
                          {ans && (
                            <p className={`text-[11px] font-medium ${ans.isCorrectLatest ? 'text-[#064E3B]' : 'text-amber-800'}`}>
                              {ans.isCorrectLatest ? dec.feedback : dec.incorrectFeedback}
                            </p>
                          )}
                        </div>
                      );
                    })}

                    <Phase3McqCard q={mcq5} />

                    <div className="flex justify-end pt-2 border-t border-slate-200">
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => {
                          p3.unlockScene(7);
                          walkToPoint([-2.2, 0, 1.5], 'learner_desk');
                          p3.openDrawer('feasibility_report');
                        }}
                        className={`px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                          ready ? 'bg-[#FFD43B] text-slate-900 cursor-pointer' : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        Prepare AI Feasibility Report (Scene 07)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 07: 16-SECTION AI FEASIBILITY REPORT BUILDER */}
              {p3.activeDrawer === 'feasibility_report' && (() => {
                const r = p3.report;
                const pullFromPhases = () => {
                  const techSummary = PHASE3_OPPORTUNITY_ACTIVITIES.map(
                    (a) => `${a.activity}: ${p3.opportunityMatrix[a.id].technologies.join(' + ') || 'Unselected'} (${p3.opportunityMatrix[a.id].humanInvolvement || 'Review'})`
                  ).join('; ');
                  const modelSummary = PHASE3_MODEL_TASKS.map(
                    (t) => `${t.label} -> ${p3.modelSelections[t.id] || 'TBD'}`
                  ).join('; ');
                  p3.updateReportField(
                    'projectBackground',
                    r.projectBackground ||
                      'Sahyadri Tech operates Northstar Bank’s 59-person complaint team ($4.96M, 6-month T&M contract) and is evaluating AI feasibility before renewal.'
                  );
                  p3.updateReportField(
                    'charterReference',
                    r.charterReference ||
                      `${p2.charter.projectName}: ${p2.charter.objectives || 'Improve turnaround & cost while preserving compliance and human oversight.'}`
                  );
                  p3.updateReportField(
                    'existingProcessSummary',
                    r.existingProcessSummary ||
                      '4-stage As-Is Process Map (Read -> Retrieve Txn -> Check Policies -> Respond), with 17m active vs 165m waiting.'
                  );
                  p3.updateReportField(
                    'identifiedOpportunities',
                    r.identifiedOpportunities ||
                      'Automated intake classification, verified API ledger retrieval, SOP lookup support, and AI-assisted response drafting.'
                  );
                  p3.updateReportField('recommendedTechnology', r.recommendedTechnology || techSummary);
                  p3.updateReportField(
                    'conceptualArchitecture',
                    r.conceptualArchitecture ||
                      `Input (${p3.archInputs.join(', ')}) -> Logic (${p3.archLogic.join(', ')}) -> Output (${p3.archOutputs.join(', ')})`
                  );
                  p3.updateReportField('modelSelectionRationale', r.modelSelectionRationale || modelSummary);
                  p3.updateReportField(
                    'estimatedOperatingCosts',
                    r.estimatedOperatingCosts ||
                      `Est. $${costs.monthlyApiCost.toFixed(2)}/mo API cost ($${costs.costPerComplaint.toFixed(4)}/complaint) plus integration, infra, and human review.`
                  );
                  toast('Pulled Phase 1–3 evidence into report');
                };

                const reportFields: [keyof typeof r, string, string][] = [
                  ['projectBackground', '1. Project Background', 'Sahyadri Tech & Northstar context...'],
                  ['charterReference', '2. Reference to Approved Charter', 'Objectives & scope boundaries...'],
                  ['existingProcessSummary', '3. Existing Process Summary', '4-stage Phase 1 workflow & wait times...'],
                  ['identifiedOpportunities', '4. Identified Automation Opportunities', 'Repetitive classification, lookups, drafts...'],
                  ['recommendedTechnology', '5. Recommended Technology per Activity', 'API vs LLM vs Hybrid...'],
                  ['conceptualArchitecture', '6. Proposed Conceptual Architecture', 'Structured AI workflow Input -> Logic -> Output...'],
                  ['modelSelectionRationale', '7. Model Selection Rationale', 'Why Model A/B/C per task...'],
                  ['estimatedOperatingCosts', '8. Estimated AI Operating Costs (TCO)', 'API estimate + integration/review costs...'],
                  ['technicalRequirements', '9. High-Level Technical Requirements', 'RBAC API, versioned SOPs, audit logs...'],
                  ['businessValueAssessment', '10. Business Value Assessment', 'Cycle-time & manual effort reduction...'],
                  ['technicalDependencies', '11. Technical Dependencies', 'Unconfirmed txn API access, SOP versions...'],
                  ['risksAndMitigation', '12. Risks & Mitigation Measures', 'Hallucination, PII, T&M revenue impact...'],
                  ['humanInTheLoop', '13. Human-in-the-Loop Requirements', 'Mandatory human approval for suspected fraud & financials...'],
                  ['assumptionsToValidate', '14. Assumptions Requiring Validation', 'API latency, real token counts, pilot accuracy...'],
                  ['recommendedPilotScope', '15. Recommended Pilot Scope', 'Routine duplicate/refund pilot with human review...'],
                  ['nextSteps', '16. Next Steps', 'Proceed to Phase 4 detailed workflow & execution plan...'],
                ];

                return (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs">
                      <span>
                        Status: <strong className="text-[#064E3B]">{r.approvalStatus}</strong> · Transparent Rubric: <strong>30 marks</strong>
                      </span>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={pullFromPhases}
                          className="px-3 py-1 rounded-lg bg-white border border-slate-300 font-semibold cursor-pointer"
                        >
                          Pull Phase 1–3 Selections &amp; Notes
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewReport((v) => !v)}
                          className="px-3 py-1 rounded-lg bg-white border border-slate-300 font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          {previewReport ? 'Edit Sections' : 'Preview Report'}
                        </button>
                      </div>
                    </div>

                    {previewReport ? (
                      <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-2 text-xs">
                        {reportFields.map(([k, lbl]) => (
                          <p key={k}>
                            <strong>{lbl}:</strong> {(r[k] as string) || '—'}
                          </p>
                        ))}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        {reportFields.map(([key, label, ph]) => (
                          <label key={key} className="space-y-1">
                            <span className="font-bold text-slate-700">{label}</span>
                            <textarea
                              rows={2}
                              value={r[key] as string}
                              onChange={(e) => p3.updateReportField(key, e.target.value)}
                              placeholder={ph}
                              className="w-full rounded-lg border border-slate-200 p-2"
                            />
                          </label>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
                      <button
                        type="button"
                        onClick={() => {
                          p3.saveReportDraft();
                          toast('Feasibility report draft saved');
                        }}
                        className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" />
                        Save Draft
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          p3.submitReportForReview();
                          p3.openDrawer('ravi_ankit_presentation');
                        }}
                        className="px-5 py-2 rounded-xl bg-[#FFD43B] text-slate-900 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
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
                      <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 space-y-2 text-xs text-amber-950">
                        <p className="font-bold flex items-center gap-1.5 text-sm">
                          <AlertTriangle className="w-4 h-4 text-amber-700" />
                          Ravi &amp; Ankit: Recommendation Returned for Revision ({rubric.total}/30 pts)
                        </p>
                        <ul className="list-disc pl-5 space-y-1">
                          {rubric.missingFeedback.map((fb, idx) => <li key={idx}>{fb}</li>)}
                        </ul>
                        <button
                          type="button"
                          onClick={() => p3.openDrawer('feasibility_report')}
                          className="mt-2 px-4 py-2 rounded-xl bg-[#064E3B] text-white font-bold text-xs cursor-pointer"
                        >
                          Return to Feasibility Report Builder
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 space-y-2 text-xs">
                          <p className="font-bold text-[#064E3B] text-sm flex items-center gap-2">
                            <ClipboardCheck className="w-5 h-5" />
                            Ravi Menon &amp; Ankit Rao — Solution Recommendation Approved ({rubric.total}/30 pts)
                          </p>
                          <p className="text-slate-800 leading-relaxed">
                            “You have identified where AI can create business value and where traditional automation or human judgment remains necessary. Your recommendation has been approved for the next stage of project planning. We will now translate this conceptual solution into detailed workflows, responsibilities and execution plans.”
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => p3.openDrawer('phase3_complete')}
                          className="px-5 py-2.5 rounded-xl bg-[#FFD43B] text-slate-900 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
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
                  <div className="bg-gradient-to-br from-[#064E3B] to-[#0F766E] text-white rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1 max-w-xl">
                      <div className="inline-flex items-center gap-1.5 text-[#FFD43B] text-xs font-bold">
                        <Award className="w-4 h-4" />
                        Phase 3 Complete · {learnerName}
                      </div>
                      <p className="text-sm font-medium text-emerald-50">
                        Your AI Feasibility &amp; Solution Recommendation Report is approved. Phase 4 remains locked until your instructor introduces the next assignment.
                      </p>
                    </div>
                    <div className="bg-white/10 rounded-xl px-4 py-2.5 text-center">
                      <p className="text-[10px] uppercase text-emerald-200">Phase 3 Score</p>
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
                      <span className="text-slate-500">Opportunity Matrix</span>
                      <p className="font-bold text-base">{totals.matrixPoints} / 30</p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500">Decisions</span>
                      <p className="font-bold text-base">{totals.decisionPoints} / 15</p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500">Feasibility Report</span>
                      <p className="font-bold text-base">{totals.reportPoints} / 30</p>
                    </div>
                  </div>

                  {p3.reportRubric && (
                    <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-3 text-xs flex items-start gap-2">
                      <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                      <span>
                        <strong>Qualitative Review Note:</strong>{' '}
                        {p3.reportRubric.flaggedForInstructorReview.join(' & ')} are preserved for instructor walkthrough review.
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {PHASE3_CERTIFICATIONS.map((c) => (
                      <div key={c.id} className="border border-slate-200 rounded-xl p-3 text-xs">
                        <div className="flex items-center justify-between font-bold">
                          <span>{c.name}</span>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-[#064E3B] text-[10px]">
                            Demonstrated
                          </span>
                        </div>
                        <p className="text-slate-600 mt-1">{c.competencies}</p>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => {
                        p3.closeDrawer();
                        useNorthstarPhase4Store.getState().enterPhase4();
                      }}
                      className="px-4 py-2 rounded-xl bg-[#064E3B] text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <ArrowRight className="w-4 h-4 text-[#FFD43B]" />
                      Start Phase 4 — Workflow Design &amp; Execution
                    </button>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => downloadNorthstarPhase3Pdf(p3, learnerName)}
                        className="px-4 py-2 rounded-xl bg-[#FFD43B] text-slate-900 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        Download Feasibility Report PDF
                      </button>
                      <button
                        type="button"
                        onClick={p3.resetPhase3}
                        className="px-3 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold flex items-center gap-1 cursor-pointer"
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
                  <div className="flex gap-2 border-b border-slate-200 pb-2">
                    <button
                      type="button"
                      onClick={() => setRefTab('p3_notes')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                        refTab === 'p3_notes' ? 'bg-[#064E3B] text-white' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      Phase 3 Notes ({p3.notes.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setRefTab('p1_p2_ref')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                        refTab === 'p1_p2_ref' ? 'bg-[#064E3B] text-white' : 'bg-slate-100 text-slate-700'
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
                          className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!newNote.trim()) return;
                            p3.addNote('PM Feasibility Note', newNote.trim());
                            setNewNote('');
                          }}
                          className="px-4 py-2 rounded-xl bg-[#064E3B] text-white text-xs font-bold cursor-pointer"
                        >
                          Add
                        </button>
                      </div>
                      {p3.notes.length === 0 ? (
                        <p className="text-xs text-slate-500">No Phase 3 notes saved yet.</p>
                      ) : (
                        p3.notes.map((n) => (
                          <div key={n.id} className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs flex items-start justify-between gap-2">
                            <div>
                              <span className="text-[10px] font-mono font-bold text-[#0F766E]">{n.source}</span>
                              <p className="text-slate-800 mt-0.5">{n.text}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => p3.removeNote(n.id)}
                              className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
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
                        <p className="font-bold text-[#064E3B]">Phase 1 As-Is Process Map</p>
                        {PHASE1_PROCESS_MAP_ROWS.map((r) => (
                          <p key={r.key}>
                            <strong>{r.label}:</strong> {p1.processMap[r.key].exactTask || 'Not mapped'}
                          </p>
                        ))}
                      </div>
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-1">
                        <p className="font-bold text-[#064E3B]">
                          Phase 2 Approved Project Charter ({p2.charter.approvalStatus})
                        </p>
                        <p><strong>Problem Statement:</strong> {p2.charter.problemStatement || '—'}</p>
                        <p><strong>Objectives:</strong> {p2.charter.objectives || '—'}</p>
                        <p><strong>In-Scope:</strong> {p2.charter.inScope || '—'}</p>
                        <p><strong>Out-of-Scope:</strong> {p2.charter.outOfScope || '—'}</p>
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

function useWalkToSafe() {
  return useSimulationStore((s) => s.walkToPoint);
}
