import React, { useEffect, useState } from 'react';
import {
  Laptop,
  Timer,
  Play,
  Pause,
  Save,
  Send,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Award,
  Download,
  FileText,
  Lock,
  RotateCcw,
  Eye,
  Compass,
} from 'lucide-react';
import {
  PROCESS_MAP_ROWS,
  MANAGERIAL_DECISIONS,
  McqOptionKey,
} from '../data/assessments';
import { CERTIFICATIONS } from '../data/certifications';
import { CHARACTERS } from '../data/characters';
import { usePhase1Store, computePhase1Score } from '../store/usePhase1Store';
import { downloadPhase1DeliverablePdf } from '../utils/pdfDeliverable';

export const Scenes5To7: React.FC = () => {
  const state = usePhase1Store();
  const {
    currentScene,
    learnerName,
    processMap,
    processMapSubmitted,
    processMapScore,
    processMapFlaggedAmbiguous,
    learnerRecommendations,
    investigationNotes,
    workstationTimerSeconds,
    workstationTimerRunning,
    decisionAnswers,
    consequenceMessages,
    phase2Locked,
  } = state;

  const [showShadowWarningModal, setShowShadowWarningModal] = useState(false);
  const [draftSavedMsg, setDraftSavedMsg] = useState<string | null>(null);
  const [justifications, setJustifications] = useState<Record<string, string>>({
    dec1: decisionAnswers.dec1?.justification ?? '',
    dec2: decisionAnswers.dec2?.justification ?? '',
    dec3: decisionAnswers.dec3?.justification ?? '',
  });
  const [showFeedbackDrawer, setShowFeedbackDrawer] = useState(false);

  // Tick suggested 5-minute timer in Scene 5 (no auto-lock)
  useEffect(() => {
    if (currentScene !== 5 || !workstationTimerRunning) return;
    const id = window.setInterval(() => {
      state.tickWorkstationTimer();
    }, 1000);
    return () => window.clearInterval(id);
  }, [currentScene, workstationTimerRunning]);

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (currentScene === 5) {
    const allCellsFilled = PROCESS_MAP_ROWS.every((r) => {
      const c = processMap[r.key];
      return Boolean(c.exactTask && c.requiredInfo && c.owner && c.bottlenecks);
    });

    const handleSubmitMap = (confirmSkip = false) => {
      const res = state.submitProcessMap(confirmSkip);
      if (res.needsShadowWarning) {
        setShowShadowWarningModal(true);
      } else {
        setShowShadowWarningModal(false);
      }
    };

    return (
      <div className="space-y-5">
        {/* Workstation Header + Suggested Timer */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#064E3B] text-[#FFD43B] flex items-center justify-center shrink-0">
              <Laptop className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#0F766E] font-bold">
                Scene 05 · Your PM Workstation
              </span>
              <h2 className="text-lg font-bold text-slate-900">
                As-Is Card Complaint Process Map (4 × 4 Matrix)
              </h2>
              <p className="text-xs text-slate-500">
                Synthesize your investigation into the 4 workflow stages before meeting Ravi for debrief.
              </p>
            </div>
          </div>

          {/* Suggested 5-min timer (no auto-lock) */}
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
            <Timer className="w-4 h-4 text-[#0F766E]" />
            <div className="text-xs">
              <span className="text-[10px] text-slate-400 block leading-none">
                Suggested Focus Timer
              </span>
              <span className="font-mono font-bold text-slate-900">
                {formatTimer(workstationTimerSeconds)}
              </span>
            </div>
            <button
              type="button"
              onClick={state.toggleWorkstationTimer}
              className="p-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#0F766E] text-slate-700 cursor-pointer"
              title={workstationTimerRunning ? 'Pause timer' : 'Start timer'}
            >
              {workstationTimerRunning ? (
                <Pause className="w-3.5 h-3.5" />
              ) : (
                <Play className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Consequence banner if shadowing was skipped */}
        {consequenceMessages.length > 0 && (
          <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-950">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold">Operational Consequence Triggered</p>
              {consequenceMessages.map((m, i) => (
                <p key={i}>{m}</p>
              ))}
            </div>
          </div>
        )}

        {/* 4x4 Structured Process Map Table */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="p-3.5 w-44">Process Stage</th>
                  <th className="p-3.5">Exact Task</th>
                  <th className="p-3.5">Required Information</th>
                  <th className="p-3.5">Responsible Owner</th>
                  <th className="p-3.5">Delays &amp; Bottlenecks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {PROCESS_MAP_ROWS.map((row) => {
                  const cell = processMap[row.key];
                  return (
                    <tr key={row.key} className="align-top hover:bg-slate-50/50">
                      <td className="p-3.5 font-bold text-slate-900 bg-slate-50/40">
                        <p>{row.label}</p>
                        {investigationNotes.length > 0 && (
                          <select
                            value={cell.evidenceRef ?? ''}
                            onChange={(e) =>
                              state.updateProcessMapCell(row.key, 'evidenceRef', e.target.value)
                            }
                            className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10px] text-slate-600"
                          >
                            <option value="">Link saved note (optional)</option>
                            {investigationNotes.map((n) => (
                              <option key={n.id} value={`${n.source}: ${n.text}`}>
                                {n.source}: {n.text.slice(0, 34)}...
                              </option>
                            ))}
                          </select>
                        )}
                      </td>
                      <td className="p-3">
                        <select
                          value={cell.exactTask}
                          onChange={(e) =>
                            state.updateProcessMapCell(row.key, 'exactTask', e.target.value)
                          }
                          className="w-full rounded-xl border border-slate-200 bg-white p-2 text-xs text-slate-800 focus:outline-none focus:border-[#0F766E]"
                        >
                          <option value="">Select exact task...</option>
                          {row.exactTaskOptions.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-3">
                        <select
                          value={cell.requiredInfo}
                          onChange={(e) =>
                            state.updateProcessMapCell(row.key, 'requiredInfo', e.target.value)
                          }
                          className="w-full rounded-xl border border-slate-200 bg-white p-2 text-xs text-slate-800 focus:outline-none focus:border-[#0F766E]"
                        >
                          <option value="">Select required info...</option>
                          {row.requiredInfoOptions.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-3">
                        <select
                          value={cell.owner}
                          onChange={(e) =>
                            state.updateProcessMapCell(row.key, 'owner', e.target.value)
                          }
                          className="w-full rounded-xl border border-slate-200 bg-white p-2 text-xs text-slate-800 focus:outline-none focus:border-[#0F766E]"
                        >
                          <option value="">Select owner...</option>
                          {row.ownerOptions.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-3">
                        <select
                          value={cell.bottlenecks}
                          onChange={(e) =>
                            state.updateProcessMapCell(row.key, 'bottlenecks', e.target.value)
                          }
                          className="w-full rounded-xl border border-slate-200 bg-white p-2 text-xs text-slate-800 focus:outline-none focus:border-[#0F766E]"
                        >
                          <option value="">Select bottleneck...</option>
                          {row.bottleneckOptions.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          placeholder="Optional row note..."
                          value={cell.notes ?? ''}
                          onChange={(e) =>
                            state.updateProcessMapCell(row.key, 'notes', e.target.value)
                          }
                          className="mt-1.5 w-full rounded-lg border border-slate-200 px-2 py-1 text-[11px] text-slate-700"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="p-4 border-t border-slate-200 bg-slate-50/70 space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Initial Current-State Observations &amp; Notes (Included in PDF Deliverable)
              </label>
              <textarea
                rows={2}
                value={learnerRecommendations}
                onChange={(e) => state.setLearnerRecommendations(e.target.value)}
                placeholder="Summarize what you observed about wait times, SOP checks, and fraud exceptions..."
                className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs text-slate-800 focus:outline-none focus:border-[#0F766E]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    state.saveProcessMapDraft();
                    setDraftSavedMsg('Draft saved locally');
                    setTimeout(() => setDraftSavedMsg(null), 2000);
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  Save Draft
                </button>
                {draftSavedMsg && (
                  <span className="text-xs font-semibold text-[#064E3B]">{draftSavedMsg}</span>
                )}
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={!allCellsFilled}
                  onClick={() => handleSubmitMap(false)}
                  className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-colors ${
                    allCellsFilled
                      ? 'bg-[#064E3B] hover:bg-[#053e2f] text-white cursor-pointer'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <Send className="w-3.5 h-3.5 text-[#FFD43B]" />
                  {processMapSubmitted ? 'Re-Submit Process Map' : 'Submit Process Map'}
                </button>

                {processMapSubmitted && (
                  <button
                    type="button"
                    onClick={() => state.goToScene(6, 'delivery_cabin')}
                    className="px-5 py-2.5 rounded-xl bg-[#FFD43B] hover:bg-amber-300 text-slate-900 font-bold text-xs flex items-center gap-2 cursor-pointer"
                  >
                    Meet Ravi for Debrief
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {processMapSubmitted && (
              <div
                className={`p-3.5 rounded-xl border text-xs flex flex-wrap items-center justify-between gap-2 ${
                  processMapScore >= 32
                    ? 'bg-emerald-50 border-emerald-200 text-[#064E3B]'
                    : 'bg-amber-50 border-amber-200 text-amber-950'
                }`}
              >
                <div>
                  <p className="font-bold">
                    Process Map Evaluated: {processMapScore} / 40 pts
                  </p>
                  {processMapFlaggedAmbiguous && (
                    <p className="mt-0.5">
                      Some cells look ambiguous or mismatched with Meera&apos;s workflow. You may
                      refine your selections or proceed to Ravi&apos;s debrief.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Skip-Shadowing Warning Modal */}
        {showShadowWarningModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
              <div className="flex items-center gap-2.5 text-amber-700">
                <AlertTriangle className="w-6 h-6 shrink-0" />
                <h3 className="text-base font-bold text-slate-900">
                  Wait — You Skipped Complaint Shadowing
                </h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                You have not inspected at least 3 workflow steps with Meera on the Complaint Delivery
                Floor. Submitting an As-Is Process Map without shadowing frontline analysts risks
                rework: <strong>-5 timeline days</strong> and <strong>-10% client trust</strong>.
              </p>
              <div className="flex flex-wrap justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowShadowWarningModal(false);
                    state.goToScene(4, 'delivery_floor');
                  }}
                  className="px-4 py-2 rounded-xl bg-[#064E3B] text-white text-xs font-semibold cursor-pointer"
                >
                  Return to Shadow Meera
                </button>
                <button
                  type="button"
                  onClick={() => handleSubmitMap(true)}
                  className="px-4 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-semibold cursor-pointer"
                >
                  Submit Anyway (-5d / -10% Trust)
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (currentScene === 6) {
    const ravi = CHARACTERS.ravi;
    const allDecisionsAnswered = MANAGERIAL_DECISIONS.every((d) => Boolean(decisionAnswers[d.id]));

    return (
      <div className="space-y-5">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0"
              style={{ backgroundColor: ravi.avatarBg }}
            >
              {ravi.initials}
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#0F766E] font-bold">
                Scene 06 · Delivery Head Debrief
              </span>
              <h2 className="text-lg font-bold text-slate-900">
                {ravi.name} — Managerial Decisions &amp; Readiness Check
              </h2>
              <p className="text-xs text-slate-500">
                Make your 3 executive calls based on what you observed in Finance and Card Operations.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {MANAGERIAL_DECISIONS.map((dec) => {
            const ans = decisionAnswers[dec.id];
            return (
              <div
                key={dec.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#0F766E] font-bold">
                      {dec.title} · {dec.points} pts
                    </span>
                    <p className="text-xs text-slate-500">{dec.competencyLabel}</p>
                  </div>
                  {ans && (
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        ans.isCorrectLatest
                          ? 'bg-emerald-100 text-[#064E3B]'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {ans.isCorrectLatest ? `+${dec.points} pts · Aligned` : 'Review rationale'}
                    </span>
                  )}
                </div>

                <p className="text-sm font-semibold text-slate-900">{dec.prompt}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(['A', 'B', 'C', 'D'] as McqOptionKey[]).map((key) => {
                    const picked = ans?.latestAttempt === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => state.submitDecision(dec.id, key, justifications[dec.id])}
                        className={`text-left p-3 rounded-xl border text-xs transition-all cursor-pointer flex items-start gap-2.5 ${
                          picked
                            ? ans?.isCorrectLatest
                              ? 'bg-emerald-50 border-[#064E3B] text-[#064E3B] font-semibold'
                              : 'bg-amber-50 border-amber-400 text-amber-950 font-semibold'
                            : 'bg-slate-50 border-slate-200 hover:border-[#0F766E] text-slate-800'
                        }`}
                      >
                        <span className="w-5 h-5 rounded-md bg-white border border-slate-200 text-[11px] font-bold flex items-center justify-center shrink-0">
                          {key}
                        </span>
                        <span>{dec.options[key]}</span>
                      </button>
                    );
                  })}
                </div>

                <div>
                  <input
                    type="text"
                    value={justifications[dec.id] ?? ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      setJustifications((prev) => ({ ...prev, [dec.id]: val }));
                      if (ans?.latestAttempt) {
                        state.submitDecision(dec.id, ans.latestAttempt, val);
                      }
                    }}
                    placeholder="Optional 1-line justification for your deliverable PDF..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700 focus:outline-none focus:border-[#0F766E]"
                  />
                </div>

                {ans && (
                  <div
                    className={`p-3 rounded-xl text-xs ${
                      ans.isCorrectLatest
                        ? 'bg-emerald-50 border border-emerald-200 text-[#064E3B]'
                        : 'bg-amber-50 border border-amber-200 text-amber-950'
                    }`}
                  >
                    {ans.isCorrectLatest ? dec.feedback : dec.incorrectFeedback}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <p className="text-xs text-slate-600">
            {allDecisionsAnswered
              ? 'All 3 managerial decisions recorded. Submit your Phase 1 current-state assessment.'
              : 'Complete all 3 managerial decisions to finalize Phase 1.'}
          </p>
          <button
            type="button"
            disabled={!allDecisionsAnswered}
            onClick={state.completePhase1}
            className={`px-6 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-colors ${
              allDecisionsAnswered
                ? 'bg-[#FFD43B] hover:bg-amber-300 text-slate-900 cursor-pointer'
                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            Complete Phase 1
          </button>
        </div>
      </div>
    );
  }

  // Scene 7 — Phase 1 Completed
  const score = computePhase1Score(state);

  return (
    <div className="space-y-5">
      {/* Completion Banner */}
      <div className="bg-gradient-to-br from-[#064E3B] to-[#0F766E] text-white rounded-2xl p-6 shadow-md space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-[#FFD43B] text-xs font-bold">
              <Award className="w-4 h-4" />
              Phase 1 Complete · {learnerName}
            </div>
            <h1 className="text-xl sm:text-2xl font-bold">
              Northstar Bank — Current-State Assessment Submitted
            </h1>
            <p className="text-sm text-emerald-50">
              Phase 1 complete. Your current-state assessment has been submitted. Please wait for
              your instructor to introduce the next assignment.
            </p>
          </div>

          <div className="bg-white/10 border border-white/20 rounded-2xl px-5 py-3.5 text-center shrink-0">
            <p className="text-[10px] uppercase tracking-wider text-emerald-200 font-semibold">
              Phase 1 Score
            </p>
            <p className="text-3xl font-extrabold text-[#FFD43B] mt-0.5">{score.total} / 100</p>
            <p className="text-xs font-semibold text-white mt-0.5">{score.band}</p>
          </div>
        </div>

        {/* Phase 2 Locked Pill */}
        {phase2Locked && (
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-950/30 border border-white/15 text-xs text-emerald-100">
            <Lock className="w-3.5 h-3.5 text-[#FFD43B]" />
            <span>
              <strong>Phase 2 Locked:</strong> Remains locked until your instructor introduces the
              next assignment.
            </span>
          </div>
        )}
      </div>

      {/* Score Breakdown */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <p className="text-[11px] text-slate-500 font-semibold">Conceptual MCQs</p>
          <p className="text-xl font-bold text-slate-900 mt-1">{score.mcqPoints} / 25</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <p className="text-[11px] text-slate-500 font-semibold">Investigation Depth</p>
          <p className="text-xl font-bold text-slate-900 mt-1">{score.invPoints} / 15</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <p className="text-[11px] text-slate-500 font-semibold">As-Is Process Map</p>
          <p className="text-xl font-bold text-slate-900 mt-1">{score.processPoints} / 40</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <p className="text-[11px] text-slate-500 font-semibold">Managerial Decisions</p>
          <p className="text-xl font-bold text-slate-900 mt-1">{score.decisionPoints} / 20</p>
        </div>
      </div>

      {/* 4 Official Certifications Status */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
        <h3 className="text-sm font-bold text-slate-900">
          Phase 1 Competency Alignment (4 Official Certifications)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {CERTIFICATIONS.map((cert) => {
            const demonstrated = score.total >= 60;
            return (
              <div
                key={cert.id}
                className="border border-slate-200 rounded-xl p-3.5 bg-slate-50/70 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900">{cert.name}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      demonstrated
                        ? 'bg-emerald-100 text-[#064E3B]'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {demonstrated ? 'Demonstrated' : 'Developing'}
                  </span>
                </div>
                <p className="text-xs text-slate-600">{cert.phase1Focus}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Deliverable Actions */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => downloadPhase1DeliverablePdf(state)}
          className="px-5 py-2.5 rounded-xl bg-[#FFD43B] hover:bg-amber-300 text-slate-900 font-bold text-xs flex items-center gap-2 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          Download as PDF
        </button>
        <button
          type="button"
          onClick={() => state.setActiveNav('deliverables')}
          className="px-4 py-2.5 rounded-xl bg-[#064E3B] hover:bg-[#053e2f] text-white font-semibold text-xs flex items-center gap-2 cursor-pointer"
        >
          <FileText className="w-4 h-4" />
          View Deliverable
        </button>
        <button
          type="button"
          onClick={() => setShowFeedbackDrawer((v) => !v)}
          className="px-4 py-2.5 rounded-xl border border-slate-200 hover:border-[#0F766E] text-slate-700 font-semibold text-xs flex items-center gap-2 cursor-pointer"
        >
          <Eye className="w-4 h-4" />
          {showFeedbackDrawer ? 'Hide Feedback' : 'Review Feedback'}
        </button>
        <button
          type="button"
          onClick={() => state.goToScene(4, 'delivery_floor')}
          className="px-4 py-2.5 rounded-xl border border-slate-200 hover:border-[#0F766E] text-slate-700 font-semibold text-xs flex items-center gap-2 cursor-pointer"
        >
          <Compass className="w-4 h-4" />
          Revisit Investigation
        </button>
        <button
          type="button"
          onClick={() => state.setActiveNav('my_office')}
          className="px-4 py-2.5 rounded-xl border border-slate-200 hover:border-[#0F766E] text-slate-700 font-semibold text-xs flex items-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Return to Dashboard
        </button>
      </div>

      {/* Expandable Feedback Review */}
      {showFeedbackDrawer && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-slate-900">Detailed Decision Feedback</h3>
          {MANAGERIAL_DECISIONS.map((dec) => {
            const ans = decisionAnswers[dec.id];
            return (
              <div key={dec.id} className="border border-slate-200 rounded-xl p-3 text-xs space-y-1">
                <p className="font-bold text-slate-900">{dec.title}</p>
                <p className="text-slate-600">
                  Your selection: <strong>{ans?.latestAttempt ?? 'None'}</strong> —{' '}
                  {ans?.isCorrectLatest ? dec.feedback : dec.incorrectFeedback}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
