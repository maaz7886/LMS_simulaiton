import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Copy,
  Download,
  FileSpreadsheet,
  NotebookPen,
  PauseCircle,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  PHASE8_ACCEPTANCE_ITEMS,
  PHASE8_BENEFITS_OBJECTIVES,
  PHASE8_CERTIFICATION_AREAS,
  PHASE8_COMMERCIAL_MODELS,
  PHASE8_DEFENSE_QUESTIONS,
  PHASE8_EXEC_SLIDES,
  PHASE8_HANDOVER_ITEMS,
} from '../data/northstarPhase8Data';
import {
  AcceptanceStatus,
  BenefitStatus,
  computeNorthstarFinalAssessment,
  computePhase8Totals,
  useNorthstarPhase8Store,
} from '../store/useNorthstarPhase8Store';
import { useSimulationStore } from '../store/useSimulationStore';
import {
  downloadNorthstarCapstonePortfolioPdf,
  downloadNorthstarPhase8Pdf,
} from '../utils/northstarPhase8Pdf';

export const NorthstarPhase8Overlay: React.FC = () => {
  const activeProject = useSimulationStore((s) => s.activeProject);
  const learnerName = useSimulationStore((s) => s.playerCustomization.displayName) || 'Maaz Patel';
  const interactWithCharacter = useSimulationStore((s) => s.interactWithCharacter);

  const p8 = useNorthstarPhase8Store();
  const totals = computePhase8Totals(p8);
  const finalAssessment = computeNorthstarFinalAssessment(learnerName);

  const [newNote, setNewNote] = useState('');
  const [copiedLms, setCopiedLms] = useState(false);

  if (activeProject !== 'northstar' || !p8.phase8Active) return null;

  const handleNextStep = () => {
    const map: Record<number, () => void> = {
      1: () => {
        interactWithCharacter('ravi');
        p8.openDrawer('final_review');
      },
      2: () => p8.openDrawer('benefits_realization'),
      3: () => p8.openDrawer('project_acceptance'),
      4: () => p8.openDrawer('op_handover'),
      5: () => p8.openDrawer('retrospective'),
      6: () => {
        interactWithCharacter('arjun');
        p8.openDrawer('commercial_review');
      },
      7: () => p8.openDrawer('exec_presentation'),
      8: () => p8.openDrawer('competency_dashboard'),
      9: () => p8.openDrawer('final_completion'),
    };
    (map[p8.scene] ?? map[1])();
  };

  const nextLabels: Record<number, string> = {
    1: 'Final Client Review (Boardroom)',
    2: 'Benefits Realization',
    3: 'Final Project Acceptance',
    4: 'Operational Handover',
    5: 'Project Retrospective',
    6: 'Commercial & Contract Review',
    7: 'Executive Presentation Builder',
    8: 'Personal Competency Assessment',
    9: 'Final Project Completion & Capstone',
  };

  const drawerTitles: Record<Exclude<typeof p8.activeDrawer, null>, string> = {
    final_review: 'Scene 01 · Final Client Review (Boardroom)',
    benefits_realization: 'Scene 02 · Benefits Realization Dashboard',
    project_acceptance: 'Scene 03 · Final Project Acceptance Matrix',
    op_handover: 'Scene 04 · Operational Handover & Service Levels',
    retrospective: 'Scene 05 · Project Retrospective',
    commercial_review: 'Scene 06 · Commercial & Contract Review',
    exec_presentation: 'Scene 07 · Executive Presentation & Stakeholder Defense',
    competency_dashboard: 'Scene 08 · Personal Competency Assessment',
    final_completion: 'Scene 09 · Final Project Completion & Capstone Portfolio',
    p8_notes_drawer: 'Phase 8 Notes',
  };

  return (
    <>
      {p8.phase8Paused && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 text-center space-y-3 shadow-2xl border border-slate-200">
            <PauseCircle className="w-10 h-10 text-amber-500 mx-auto" />
            <h3 className="text-lg font-extrabold text-slate-900">Phase 8 Paused by Instructor</h3>
            <p className="text-xs text-slate-600">Project Closure &amp; Boardroom Presentation paused for debrief.</p>
          </div>
        </div>
      )}

      {/* Top-Center Phase 8 Pill */}
      <div className="fixed top-16 sm:top-[68px] left-1/2 -translate-x-1/2 z-30 w-[calc(100%-1.5rem)] max-w-4xl flex flex-wrap items-center justify-center gap-2 bg-white/95 backdrop-blur-md border border-[#064E3B]/20 shadow-lg rounded-2xl px-3 py-1.5">
        {p8.practiceMode && (
          <span className="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[10px] font-extrabold uppercase tracking-wider">
            Practice Mode (Not Graded Completion)
          </span>
        )}
        <span className="px-2.5 py-1 rounded-lg bg-[#064E3B] text-[#FFD43B] text-[11px] font-bold">
          Phase 8 · Scene {String(p8.scene).padStart(2, '0')}/09
        </span>
        <span className="text-xs font-bold text-slate-800 px-1">
          P8: {totals.total}/100 · Total: {finalAssessment.totalEarned}/800 ({finalAssessment.overallPct}%)
        </span>
        <button
          type="button"
          onClick={handleNextStep}
          className="px-3.5 py-1.5 rounded-xl bg-[#FFD43B] hover:bg-amber-300 text-slate-900 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
        >
          {nextLabels[p8.scene] ?? 'Continue Phase 8'}
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => p8.openDrawer('p8_notes_drawer')}
          className="px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
        >
          <NotebookPen className="w-3.5 h-3.5 text-[#0F766E]" />
          Notes ({p8.notes.length})
        </button>
        <button
          type="button"
          onClick={p8.exitToPhase7}
          className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-600 text-[11px] font-semibold cursor-pointer"
        >
          Phase 7
        </button>
      </div>

      {/* Modal Drawer */}
      {p8.activeDrawer && (
        <div className="fixed inset-0 z-40 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
          <div className="bg-white w-full max-w-5xl max-h-[90vh] rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
            <div className="px-5 py-3.5 bg-gradient-to-r from-[#064E3B] to-[#0F766E] text-white flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-emerald-200 font-bold">
                  Northstar Bank × Sahyadri Tech · Phase 8: Project Closure &amp; Client Handover
                </p>
                <h2 className="text-base font-extrabold">{drawerTitles[p8.activeDrawer]}</h2>
              </div>
              <button
                type="button"
                onClick={p8.closeDrawer}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs text-slate-700">
              {/* SCENE 01: FINAL CLIENT REVIEW */}
              {p8.activeDrawer === 'final_review' && (
                <div className="space-y-4">
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                    <p className="font-bold text-[#064E3B] text-sm">Ravi Menon (Boardroom):</p>
                    <p className="italic mt-1">
                      “We started this project by understanding how Northstar Bank handled complaints. We then identified opportunities, designed a solution, developed it, tested it and introduced it through a controlled pilot. Now we must demonstrate what has been achieved and determine whether the project is ready for closure.”
                    </p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[1, 2, 3, 4, 5, 6, 7].map((num) => (
                      <div key={num} className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                        <span className="text-slate-500">Phase {num}</span>
                        <p className="font-bold text-sm text-[#064E3B]">
                          {finalAssessment.phase_scores[`phase${num}` as keyof typeof finalAssessment.phase_scores]}/100
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        p8.unlockScene(2);
                        p8.openDrawer('benefits_realization');
                      }}
                      className="px-5 py-2 rounded-xl bg-[#FFD43B] text-slate-900 font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      Benefits Realization (Scene 02)
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* SCENE 02: BENEFITS REALIZATION */}
              {p8.activeDrawer === 'benefits_realization' && (
                <div className="space-y-4">
                  {PHASE8_BENEFITS_OBJECTIVES.map((b) => {
                    const r = p8.benefitRatings[b.id];
                    return (
                      <div key={b.id} className="p-3 rounded-xl border border-slate-200 bg-white space-y-2">
                        <p className="font-bold text-[#064E3B]">{b.objective}</p>
                        <p className="text-[11px] text-slate-600">
                          <strong>Baseline:</strong> {b.baseline} | <strong>Pilot/Validated:</strong> {b.pilotOrValidated}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <select
                            value={r?.status ?? ''}
                            onChange={(e) => p8.setBenefitRating(b.id, e.target.value as BenefitStatus)}
                            className="rounded border border-slate-200 p-1"
                          >
                            <option value="">Classify achievement...</option>
                            <option value="Achieved">Achieved</option>
                            <option value="Partially achieved">Partially achieved</option>
                            <option value="Not achieved">Not achieved</option>
                            <option value="Deferred for future evaluation">Deferred for future evaluation</option>
                          </select>
                          <input
                            value={r?.explanation ?? ''}
                            onChange={(e) => p8.setBenefitRating(b.id, r?.status ?? '', e.target.value)}
                            placeholder="Evidence / explanation (required if not fully achieved)..."
                            className="sm:col-span-2 rounded border border-slate-200 px-2 py-1"
                          />
                        </div>
                      </div>
                    );
                  })}
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={PHASE8_BENEFITS_OBJECTIVES.some((b) => !p8.benefitRatings[b.id]?.status)}
                      onClick={() => {
                        p8.unlockScene(3);
                        p8.openDrawer('project_acceptance');
                      }}
                      className={`px-5 py-2 rounded-xl font-bold flex items-center gap-1.5 ${
                        PHASE8_BENEFITS_OBJECTIVES.every((b) => p8.benefitRatings[b.id]?.status)
                          ? 'bg-[#FFD43B] text-slate-900 cursor-pointer'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      Final Project Acceptance (Scene 03)
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* SCENE 03: PROJECT ACCEPTANCE MATRIX */}
              {p8.activeDrawer === 'project_acceptance' && (
                <div className="space-y-3">
                  {PHASE8_ACCEPTANCE_ITEMS.map((item) => {
                    const m = p8.acceptanceMatrix[item.id];
                    return (
                      <div key={item.id} className="p-3 rounded-xl border border-slate-200 bg-white space-y-2">
                        <div className="flex flex-wrap justify-between gap-2">
                          <span className="font-bold text-[#064E3B]">{item.deliverable}</span>
                          <span className="text-[11px] text-slate-500">Stakeholder: {item.owner}</span>
                        </div>
                        <p className="text-[11px]">Criteria: {item.criteria}</p>
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                          <select
                            value={m?.status ?? ''}
                            onChange={(e) => p8.setAcceptanceItem(item.id, { status: e.target.value as AcceptanceStatus })}
                            className="rounded border border-slate-200 p-1"
                          >
                            <option value="">Sign-off status...</option>
                            <option value="Accepted">Accepted</option>
                            <option value="Conditional Acceptance">Conditional Acceptance</option>
                            <option value="Rejected">Rejected</option>
                          </select>
                          <input
                            value={m?.owner ?? ''}
                            onChange={(e) => p8.setAcceptanceItem(item.id, { owner: e.target.value })}
                            placeholder="Assigned owner..."
                            className="rounded border border-slate-200 px-2 py-1"
                          />
                          <input
                            value={m?.dueDate ?? ''}
                            onChange={(e) => p8.setAcceptanceItem(item.id, { dueDate: e.target.value })}
                            placeholder="Due date (if conditional)..."
                            className="rounded border border-slate-200 px-2 py-1"
                          />
                          <input
                            value={m?.note ?? ''}
                            onChange={(e) => p8.setAcceptanceItem(item.id, { note: e.target.value })}
                            placeholder="Evidence / condition note..."
                            className="rounded border border-slate-200 px-2 py-1"
                          />
                        </div>
                      </div>
                    );
                  })}
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={PHASE8_ACCEPTANCE_ITEMS.some((a) => !p8.acceptanceMatrix[a.id]?.status)}
                      onClick={() => {
                        p8.unlockScene(4);
                        p8.openDrawer('op_handover');
                      }}
                      className={`px-5 py-2 rounded-xl font-bold flex items-center gap-1.5 ${
                        PHASE8_ACCEPTANCE_ITEMS.every((a) => p8.acceptanceMatrix[a.id]?.status)
                          ? 'bg-[#FFD43B] text-slate-900 cursor-pointer'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      Operational Handover (Scene 04)
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* SCENE 04: OPERATIONAL HANDOVER */}
              {p8.activeDrawer === 'op_handover' && (
                <div className="space-y-3">
                  <p className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-[11px]">
                    Assign ongoing operational owners and service levels (never expose raw credentials or secrets).
                  </p>
                  <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
                    {PHASE8_HANDOVER_ITEMS.map((h) => {
                      const cur = p8.handoverOwners[h.id];
                      return (
                        <div key={h.id} className="p-2.5 rounded-xl border border-slate-200 bg-white grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                          <div className="sm:col-span-4">
                            <p className="font-bold text-[#064E3B]">{h.area}</p>
                            <p className="text-[10px] text-slate-500">SLA: {h.sla}</p>
                          </div>
                          <input
                            value={cur?.owner ?? ''}
                            onChange={(e) => p8.setHandoverItem(h.id, e.target.value, cur?.detail ?? '')}
                            placeholder="Assigned owner..."
                            className="sm:col-span-3 rounded border border-slate-200 px-2 py-1"
                          />
                          <input
                            value={cur?.detail ?? ''}
                            onChange={(e) => p8.setHandoverItem(h.id, cur?.owner ?? '', e.target.value)}
                            placeholder="Handover artifact / support scope..."
                            className="sm:col-span-5 rounded border border-slate-200 px-2 py-1"
                          />
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={totals.handoverPoints < 12}
                      onClick={() => {
                        p8.unlockScene(5);
                        p8.openDrawer('retrospective');
                      }}
                      className={`px-5 py-2 rounded-xl font-bold flex items-center gap-1.5 ${
                        totals.handoverPoints >= 12
                          ? 'bg-[#FFD43B] text-slate-900 cursor-pointer'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      Project Retrospective (Scene 05)
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* SCENE 05: PROJECT RETROSPECTIVE */}
              {p8.activeDrawer === 'retrospective' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {(
                      [
                        ['wentWell', 'What went well?'],
                        ['wentWrong', 'What went wrong?'],
                        ['couldImprove', 'What could have been improved?'],
                        ['inaccurateAssumptions', 'Which assumptions were inaccurate?'],
                        ['materializedRisks', 'Which risks became actual issues?'],
                        ['doDifferently', 'What would you do differently?'],
                        ['reuseNextTime', 'What should future AI projects reuse?'],
                      ] as const
                    ).map(([k, label]) => (
                      <div key={k}>
                        <label className="font-semibold text-[11px]">{label}</label>
                        <textarea
                          rows={2}
                          value={p8.retrospective[k]}
                          onChange={(e) => p8.updateRetrospective({ [k]: e.target.value })}
                          placeholder={`Reflect on ${label.toLowerCase()} (min 10 chars)...`}
                          className="w-full mt-0.5 rounded border border-slate-200 p-2"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={totals.retrospectivePoints < 10}
                      onClick={() => {
                        p8.unlockScene(6);
                        p8.openDrawer('commercial_review');
                      }}
                      className={`px-5 py-2 rounded-xl font-bold flex items-center gap-1.5 ${
                        totals.retrospectivePoints >= 10
                          ? 'bg-[#FFD43B] text-slate-900 cursor-pointer'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      Commercial &amp; Contract Review (Scene 06)
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* SCENE 06: COMMERCIAL & CONTRACT REVIEW */}
              {p8.activeDrawer === 'commercial_review' && (
                <div className="space-y-4">
                  <p className="bg-amber-50 border border-amber-200 rounded-xl p-2.5 text-[11px]">
                    <strong>Hypothetical Commercial Scenarios:</strong> Distinguish illustrative renewal pricing models below from the original $4.96M / 6-month T&amp;M contract.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {PHASE8_COMMERCIAL_MODELS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => p8.setCommercialRecommendation(m.id, p8.commercialJustification)}
                        className={`text-left p-3 rounded-xl border cursor-pointer ${
                          p8.recommendedCommercialModel === m.id
                            ? 'bg-emerald-50 border-[#064E3B]'
                            : 'bg-white border-slate-200'
                        }`}
                      >
                        <p className="font-bold text-[#064E3B]">{m.name}</p>
                        <p className="text-[11px] mt-1"><strong>Client Value:</strong> {m.clientValue}</p>
                        <p className="text-[11px]"><strong>Vendor Revenue / Margin:</strong> {m.vendorRevenue} · {m.margin}</p>
                        <p className="text-[11px]"><strong>Risk &amp; Alignment:</strong> {m.risk} ({m.alignment})</p>
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={2}
                    value={p8.commercialJustification}
                    onChange={(e) => p8.setCommercialRecommendation(p8.recommendedCommercialModel, e.target.value)}
                    placeholder="Justify your recommended commercial structure for Northstar Bank × Sahyadri Tech (min 15 chars)..."
                    className="w-full rounded-lg border border-slate-200 p-2"
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={totals.commercialPoints < 15}
                      onClick={() => {
                        p8.unlockScene(7);
                        p8.openDrawer('exec_presentation');
                      }}
                      className={`px-5 py-2 rounded-xl font-bold flex items-center gap-1.5 ${
                        totals.commercialPoints >= 15
                          ? 'bg-[#FFD43B] text-slate-900 cursor-pointer'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      Executive Presentation Builder (Scene 07)
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* SCENE 07: EXECUTIVE PRESENTATION & DEFENSE */}
              {p8.activeDrawer === 'exec_presentation' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {PHASE8_EXEC_SLIDES.map((slide) => (
                      <div key={slide}>
                        <label className="font-semibold text-[11px]">{slide}</label>
                        <input
                          value={p8.execSlides[slide] ?? ''}
                          onChange={(e) => p8.setExecSlide(slide, e.target.value)}
                          placeholder={`Key point for ${slide}...`}
                          className="w-full mt-0.5 rounded border border-slate-200 px-2 py-1"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
                    <p className="font-bold text-[#064E3B]">Stakeholder Defense Questions</p>
                    {PHASE8_DEFENSE_QUESTIONS.map((q) => (
                      <div key={q.id}>
                        <label className="font-semibold text-[11px]">{q.label}</label>
                        <input
                          value={p8.defenseAnswers[q.id] ?? ''}
                          onChange={(e) => p8.setDefenseAnswer(q.id, e.target.value)}
                          placeholder="Your evidence-based defense..."
                          className="w-full mt-0.5 rounded border border-slate-200 bg-white px-2 py-1"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={totals.presentationPoints < 14}
                      onClick={() => {
                        p8.unlockScene(8);
                        p8.openDrawer('competency_dashboard');
                      }}
                      className={`px-5 py-2 rounded-xl font-bold flex items-center gap-1.5 ${
                        totals.presentationPoints >= 14
                          ? 'bg-[#FFD43B] text-slate-900 cursor-pointer'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      Personal Competency Assessment (Scene 08)
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* SCENE 08: PERSONAL COMPETENCY ASSESSMENT */}
              {p8.activeDrawer === 'competency_dashboard' && (
                <div className="space-y-4">
                  <p className="text-[11px] bg-amber-50 border border-amber-200 rounded-xl p-2.5">
                    Competencies below are calculated strictly from completed deliverables and verified evidence across Phases 1–8. Formal program certifications are NOT awarded solely from a single project.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {PHASE8_CERTIFICATION_AREAS.map((area) => {
                      const pct =
                        finalAssessment.certification_competencies[
                          area.name as keyof typeof finalAssessment.certification_competencies
                        ] ?? 0;
                      return (
                        <div key={area.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-[#064E3B] flex items-center gap-1.5">
                              <Award className="w-4 h-4 text-[#0F766E]" /> {area.name}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-[#064E3B] font-bold">{pct}%</span>
                          </div>
                          <p className="text-[11px] text-slate-600">{area.skills.join(' · ')}</p>
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        p8.unlockScene(9);
                        p8.openDrawer('final_completion');
                      }}
                      className="px-5 py-2 rounded-xl bg-[#FFD43B] text-slate-900 font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      Final Project Completion &amp; Capstone (Scene 09)
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* SCENE 09: FINAL PROJECT COMPLETION & CAPSTONE */}
              {p8.activeDrawer === 'final_completion' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                      <span className="text-slate-600">Total Earned</span>
                      <p className="font-extrabold text-base text-[#064E3B]">
                        {finalAssessment.totalEarned} / 800 ({finalAssessment.overallPct}%)
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-600">Achievement Band</span>
                      <p className="font-bold text-sm">{finalAssessment.band}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-600">Verified vs Provisional</span>
                      <p className="font-bold text-sm">{finalAssessment.verified_marks} / {finalAssessment.provisional_marks}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-600">Closure Status</span>
                      <p className="font-bold text-sm">{p8.completionOutcome}</p>
                    </div>
                  </div>

                  {finalAssessment.pendingAssessments.length > 0 && (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                      <p className="font-bold text-amber-950">Outstanding / Pending Assessments:</p>
                      <p className="text-[11px]">{finalAssessment.pendingAssessments.join(' · ')}</p>
                    </div>
                  )}

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                    <p className="font-bold text-[#064E3B] flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4" /> Stakeholder Verdict &amp; LMS Integration Payload
                    </p>
                    {p8.completionOutcome === 'Project successfully completed' ? (
                      <p className="text-[#064E3B] flex items-center gap-1 font-semibold">
                        <CheckCircle2 className="w-4 h-4" /> Project successfully completed with all mandatory governance controls verified.
                      </p>
                    ) : (
                      <p className="text-slate-700">
                        Status: <strong>{p8.completionOutcome}</strong>. Complete all mandatory deliverables and instructor verifications for full graded completion.
                      </p>
                    )}
                    {p8.instructorFeedback && (
                      <p className="text-[#064E3B]"><strong>Instructor Feedback:</strong> {p8.instructorFeedback}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => downloadNorthstarPhase8Pdf(learnerName, p8)}
                        className="px-3.5 py-2 rounded-xl border border-slate-200 font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-4 h-4 text-[#0F766E]" />
                        Phase 8 Closure PDF
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadNorthstarCapstonePortfolioPdf(learnerName)}
                        className="px-3.5 py-2 rounded-xl bg-[#0F766E] text-white font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <FileSpreadsheet className="w-4 h-4" />
                        18-Section Capstone Portfolio PDF
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(JSON.stringify(finalAssessment.lmsPayload, null, 2));
                          setCopiedLms(true);
                          setTimeout(() => setCopiedLms(false), 2000);
                        }}
                        className="px-3.5 py-2 rounded-xl border border-slate-200 font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Copy className="w-4 h-4 text-slate-600" />
                        {copiedLms ? 'Copied LMS JSON!' : 'Copy LMS Result JSON'}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => p8.submitProjectClosure()}
                      className="px-5 py-2 rounded-xl bg-[#064E3B] text-white font-bold cursor-pointer"
                    >
                      Submit Project Closure
                    </button>
                  </div>
                </div>
              )}

              {/* NOTES DRAWER */}
              {p8.activeDrawer === 'p8_notes_drawer' && (
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <input
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      placeholder="Add Phase 8 closure/handover note..."
                      className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newNote.trim()) return;
                        p8.addNote(`Scene ${p8.scene}`, newNote.trim());
                        setNewNote('');
                      }}
                      className="px-4 py-1.5 rounded-lg bg-[#064E3B] text-white font-bold cursor-pointer"
                    >
                      Save Note
                    </button>
                  </div>
                  {p8.notes.map((n) => (
                    <div key={n.id} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex justify-between gap-2">
                      <span><strong>[{n.source}]</strong> {n.text}</span>
                      <button type="button" onClick={() => p8.removeNote(n.id)} className="text-rose-600 cursor-pointer">Delete</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
