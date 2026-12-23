import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  NotebookPen,
  PauseCircle,
  Play,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import {
  PHASE6_ASIS_VS_TOBE_ROLES,
  PHASE6_DEPLOYMENT_OPTIONS,
  PHASE6_ENVIRONMENTS,
  PHASE6_MCQS,
  PHASE6_PERSONAS,
  PHASE6_READINESS_ITEMS,
  PHASE6_TRAINING_SCENARIO,
  Phase6McqOptionKey,
} from '../data/northstarPhase6Data';
import {
  ReadinessStatus,
  computePhase6Totals,
  computeReadinessSummary,
  useNorthstarPhase6Store,
} from '../store/useNorthstarPhase6Store';
import { useNorthstarPhase5Store } from '../store/useNorthstarPhase5Store';
import { useNorthstarPhase7Store } from '../store/useNorthstarPhase7Store';
import { useNorthstarPhase4Store } from '../store/useNorthstarPhase4Store';
import { useNorthstarPhase2Store } from '../store/useNorthstarPhase2Store';
import { isCohortPhaseUnlocked, subscribeCohortState } from '../store/cohortSync';
import { useSimulationStore } from '../store/useSimulationStore';
import { downloadNorthstarPhase6Pdf } from '../utils/northstarPhase6Pdf';

const McqBlock: React.FC<{ q: (typeof PHASE6_MCQS)[number] }> = ({ q }) => {
  const ans = useNorthstarPhase6Store((s) => s.mcqAnswers[q.id]);
  const submitMcq = useNorthstarPhase6Store((s) => s.submitMcq);
  const picked = ans?.selected;
  const ok = ans?.isCorrectLatest;
  const retryCredit = q.points > 1 ? Math.max(1, q.points - 1) : 1;

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0F766E]">
          {q.title} · {q.certification} · {q.points} pts
        </span>
        {ans && (
          <span
            className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
              ok ? 'bg-emerald-100 text-[#064E3B]' : 'bg-amber-100 text-amber-900'
            }`}
          >
            {ok ? `+${ans.isCorrectFirstTry ? q.points : retryCredit} pts` : 'Revise'}
          </span>
        )}
      </div>
      <p className="text-xs font-bold text-slate-900">
        {q.speaker}: “{q.prompt}”
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
        {(['A', 'B', 'C', 'D'] as Phase6McqOptionKey[]).map((key) => {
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

export const NorthstarPhase6Overlay: React.FC = () => {
  const activeProject = useSimulationStore((s) => s.activeProject);
  const learnerName = useSimulationStore((s) => s.playerCustomization.displayName) || 'PM Learner';
  const interactWithCharacter = useSimulationStore((s) => s.interactWithCharacter);

  const p2 = useNorthstarPhase2Store();
  const p4 = useNorthstarPhase4Store();
  const p5 = useNorthstarPhase5Store();
  const p6 = useNorthstarPhase6Store();
  const p7Active = useNorthstarPhase7Store((s) => s.phase7Active);
  const totals = computePhase6Totals(p6);
  const readiness = computeReadinessSummary(p6.readinessStates);

  const [newNote, setNewNote] = useState('');
  const [cohortTick, setCohortTick] = useState(0);
  const [pillTopOffset, setPillTopOffset] = useState(124);

  useEffect(() => subscribeCohortState(() => setCohortTick((n) => n + 1)), []);

  useEffect(() => {
    if (typeof window === 'undefined' || activeProject !== 'northstar' || !p6.phase6Active || p7Active) return;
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
  }, [activeProject, p6.phase6Active, p7Active, p6.scene]);

  void cohortTick;
  const p7CohortUnlocked = isCohortPhaseUnlocked(7);
  const p7StoreLocked = useNorthstarPhase7Store((s) => s.phase7Locked);
  const p7LockedByInstructor = p6.phase7Locked || p7StoreLocked || !p7CohortUnlocked;
  const canEnterPhase7 =
    p6.instructorReviewed &&
    p6.phase6Outcome === 'Approved for controlled pilot' &&
    !p7LockedByInstructor;
  const phase7BlockReason =
    !p6.instructorReviewed || p6.phase6Outcome !== 'Approved for controlled pilot'
      ? 'Phase 6 requires instructor pilot authorization first.'
      : p7LockedByInstructor
        ? 'Phase 7 is locked by your instructor. Wait for your instructor to unlock it.'
        : 'Go to Phase 7';

  if (activeProject !== 'northstar' || !p6.phase6Active || p7Active) return null;

  const handleNextStep = () => {
    const map: Record<number, () => void> = {
      1: () => {
        interactWithCharacter('ravi');
        p6.openDrawer('deploy_kickoff');
      },
      2: () => {
        interactWithCharacter('karan');
        p6.openDrawer('deploy_strategy');
      },
      3: () => {
        interactWithCharacter('neha');
        p6.openDrawer('readiness_review');
      },
      4: () => {
        interactWithCharacter('priya');
        p6.openDrawer('change_mgmt');
      },
      5: () => p6.openDrawer('training_sop'),
      6: () => p6.openDrawer('pilot_planner'),
      7: () => {
        interactWithCharacter('rahul');
        p6.openDrawer('incident_response');
      },
      8: () => p6.openDrawer(p6.phase6Outcome === 'Approved for controlled pilot' ? 'phase6_complete' : 'pilot_scorecard'),
    };
    (map[p6.scene] ?? map[1])();
  };

  const nextLabels: Record<number, string> = {
    1: 'Deployment Kickoff (Ravi)',
    2: 'Deployment Strategy',
    3: 'Operational Readiness Review',
    4: 'Change Management (Meera)',
    5: 'Training & SOP Transformation',
    6: 'Pilot Rollout Planner',
    7: 'Incident Response & Rollback',
    8: 'Pilot Authorization & Scorecard',
  };

  const drawerTitles: Record<Exclude<typeof p6.activeDrawer, null>, string> = {
    deploy_kickoff: 'Scene 01 · Deployment Kickoff (Ravi Menon)',
    deploy_strategy: 'Scene 02 · Deployment Strategy & Environments',
    readiness_review: 'Scene 03 · Operational Readiness Review',
    change_mgmt: 'Scene 04 · Organizational Change Management (Meera)',
    training_sop: 'Scene 05 · Training & SOP Transformation',
    pilot_planner: 'Scene 06 · Interactive Pilot Rollout Planner',
    incident_response: 'Scene 07 · Incident Response & Rollback',
    pilot_scorecard: 'Scene 08 · Pilot Authorization & Scorecard',
    phase6_complete: 'Phase 6 Complete · Ready for Performance Monitoring',
    p6_notes_drawer: 'Phase 6 Notes & Prior Phase Deliverables',
  };

  const s1Mcqs = PHASE6_MCQS.filter((m) => m.scene === 1);
  const s2Mcqs = PHASE6_MCQS.filter((m) => m.scene === 2);
  const s3Mcqs = PHASE6_MCQS.filter((m) => m.scene === 3);
  const s4Mcqs = PHASE6_MCQS.filter((m) => m.scene === 4);
  const s5Mcqs = PHASE6_MCQS.filter((m) => m.scene === 5);
  const s6Mcqs = PHASE6_MCQS.filter((m) => m.scene === 6);
  const s7Mcqs = PHASE6_MCQS.filter((m) => m.scene === 7);
  const allMcqsDone = (list: typeof PHASE6_MCQS) =>
    list.every((m) => Boolean(p6.mcqAnswers[m.id]?.isCorrectLatest));

  return (
    <>
      {p6.phase6Paused && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 text-center space-y-3 shadow-2xl border border-slate-200">
            <PauseCircle className="w-10 h-10 text-amber-500 mx-auto" />
            <h3 className="text-lg font-extrabold text-slate-900">Phase 6 Paused by Instructor</h3>
            <p className="text-xs text-slate-600">
              Deployment &amp; Change Management debrief is paused. Resume when your instructor unlocks discussion.
            </p>
          </div>
        </div>
      )}

      {/* Top-Center Phase 6 Pill */}
      <div
        data-testid="phase6-action-pill"
        style={{ top: `${pillTopOffset}px` }}
        className="fixed left-1/2 -translate-x-1/2 z-30 w-[calc(100%-1.5rem)] max-w-4xl flex flex-wrap items-center justify-center gap-2 bg-white/95 backdrop-blur-md border border-[#064E3B]/20 shadow-lg rounded-2xl px-3 py-1.5"
      >
        {p6.practiceMode && (
          <span className="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[10px] font-extrabold uppercase tracking-wider">
            Practice Mode (Prior Phase Unapproved)
          </span>
        )}
        <span className="px-2.5 py-1 rounded-lg bg-[#064E3B] text-[#FFD43B] text-[11px] font-bold">
          Phase 6 · Scene {String(p6.scene).padStart(2, '0')}/08
        </span>
        <span className="text-xs font-bold text-slate-800 px-1">
          Score: {totals.total}/100
        </span>
        <button
          type="button"
          onClick={handleNextStep}
          className="px-3.5 py-1.5 rounded-xl bg-[#FFD43B] hover:bg-amber-300 text-slate-900 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          {nextLabels[p6.scene] ?? 'Continue Phase 6'}
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => p6.openDrawer('p6_notes_drawer')}
          className="px-3 py-1.5 rounded-xl border border-slate-200 hover:border-[#0F766E] text-slate-700 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
        >
          <NotebookPen className="w-3.5 h-3.5 text-[#0F766E]" />
          Notes &amp; P1–5 Ref ({p6.notes.length})
        </button>
        <button
          type="button"
          onClick={p6.exitToPhase5}
          className="px-2.5 py-1 rounded-lg border border-slate-200 hover:border-[#0F766E] text-slate-600 text-[11px] font-semibold cursor-pointer"
        >
          Phase 5
        </button>
        <button
          type="button"
          disabled={!canEnterPhase7}
          title={phase7BlockReason}
          onClick={() => {
            if (!canEnterPhase7) return;
            const res = useNorthstarPhase7Store.getState().enterPhase7(false);
            if (res.entered) p6.closeDrawer();
          }}
          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 ${
            canEnterPhase7
              ? 'bg-[#064E3B] text-[#FFD43B] cursor-pointer'
              : 'bg-slate-200 text-slate-500 cursor-not-allowed'
          }`}
        >
          Go to Phase 7
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>

      {/* Modal Drawer */}
      {p6.activeDrawer && (
        <div className="fixed inset-0 z-40 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
          <div className="bg-white w-full max-w-5xl max-h-[90vh] rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
            <div className="px-5 py-3.5 bg-gradient-to-r from-[#064E3B] to-[#0F766E] text-white flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-emerald-200 font-bold">
                  Northstar Bank × Sahyadri Tech · Phase 6: Deployment &amp; Change Management
                </p>
                <h2 className="text-base font-extrabold">{drawerTitles[p6.activeDrawer]}</h2>
              </div>
              <button
                type="button"
                onClick={p6.closeDrawer}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs text-slate-700">
              {/* SCENE 01: DEPLOYMENT KICKOFF */}
              {p6.activeDrawer === 'deploy_kickoff' && (
                <div className="space-y-4">
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                    <p className="font-bold text-[#064E3B] text-sm">Ravi Menon (Delivery Head):</p>
                    <p className="italic mt-1">
                      “Your workflow has completed development and testing. But building a solution and successfully introducing it into a real organization are different challenges. We now need to prepare our teams and introduce this solution without disrupting Northstar&apos;s operations.”
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                      <p className="font-bold text-[#064E3B]">Retrieved Approved Artifacts</p>
                      <p><strong>Charter Objective:</strong> {p2.charter.objectives || 'Reduce safe complaint TAT <=4h & cost <=$5/complaint'}</p>
                      <p><strong>Pilot Scope:</strong> {p4.executionPlan.pilotScope || p2.charter.inScope || 'Routine duplicate-transaction complaints'}</p>
                      <p><strong>Acceptance Criteria:</strong> {p4.executionPlan.acceptanceCriteriaSummary || '100% fraud HITL, JSON schema, audit trail'}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                      <p className="font-bold text-[#064E3B]">Phase 5 UAT &amp; Defect Status</p>
                      <p><strong>Workflow Validation:</strong> {p5.n8nValidation?.validStaticArchitecture ? 'Static Architecture Valid (10/10)' : 'Pending'}</p>
                      <p><strong>UAT Outcome:</strong> {p5.uatOutcome}</p>
                      <p><strong>Unresolved Non-Critical Defects:</strong> {p5.defects.filter((d) => d.status !== 'Resolved' && d.status !== 'Closed').length}</p>
                    </div>
                  </div>
                  <div className="space-y-2.5">{s1Mcqs.map((q) => <McqBlock key={q.id} q={q} />)}</div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={!allMcqsDone(s1Mcqs)}
                      onClick={() => {
                        p6.unlockScene(2);
                        p6.openDrawer('deploy_strategy');
                      }}
                      className={`px-5 py-2 rounded-xl font-bold flex items-center gap-1.5 ${
                        allMcqsDone(s1Mcqs)
                          ? 'bg-[#FFD43B] text-slate-900 cursor-pointer'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      Proceed to Deployment Strategy (Scene 02)
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* SCENE 02: DEPLOYMENT STRATEGY */}
              {p6.activeDrawer === 'deploy_strategy' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {PHASE6_ENVIRONMENTS.map((e) => (
                      <div key={e.term} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                        <p className="font-bold text-[#064E3B]">{e.term}</p>
                        <p className="text-[11px] text-slate-600 mt-0.5">{e.detail}</p>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2">
                    <p className="font-bold text-[#064E3B]">Select Deployment Approach</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {PHASE6_DEPLOYMENT_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => p6.setDeployOption(opt.id, p6.deployJustification)}
                          className={`text-left p-3 rounded-xl border cursor-pointer ${
                            p6.selectedDeployOption === opt.id
                              ? 'bg-emerald-50 border-[#064E3B] text-[#064E3B]'
                              : 'bg-white border-slate-200 hover:border-[#0F766E]'
                          }`}
                        >
                          <p className="font-bold">{opt.label}</p>
                          <p className="text-[11px] mt-0.5">{opt.summary}</p>
                          <p className="text-[10px] text-slate-500 mt-1">Risk: {opt.risk}</p>
                        </button>
                      ))}
                    </div>
                    <textarea
                      rows={2}
                      placeholder="Justify your chosen deployment strategy (min 15 chars)..."
                      value={p6.deployJustification}
                      onChange={(e) => p6.setDeployOption(p6.selectedDeployOption, e.target.value)}
                      className="w-full rounded-lg border border-slate-200 p-2"
                    />
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
                    <p className="font-bold text-[#064E3B]">Deployment Strategy Builder (All 9 measurable entries required)</p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {(
                        [
                          ['pilotScope', 'Pilot Scope'],
                          ['eligibleCategories', 'Eligible Complaint Categories'],
                          ['participatingAnalysts', 'Participating Analysts'],
                          ['pilotDuration', 'Pilot Duration'],
                          ['comparisonMethod', 'Comparison Methodology'],
                          ['expansionCriteria', 'Expansion Criteria'],
                          ['stopConditions', 'Stop Conditions'],
                          ['rollbackTriggers', 'Rollback Triggers'],
                          ['responsibleStakeholders', 'Responsible Stakeholders'],
                        ] as const
                      ).map(([k, label]) => (
                        <div key={k}>
                          <label className="font-semibold text-[11px]">{label}</label>
                          <input
                            value={p6.deployStrategy[k]}
                            onChange={(e) => p6.updateDeployStrategy({ [k]: e.target.value })}
                            placeholder={`Define ${label.toLowerCase()}...`}
                            className="w-full mt-0.5 rounded border border-slate-200 bg-white px-2 py-1"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2.5">{s2Mcqs.map((q) => <McqBlock key={q.id} q={q} />)}</div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={totals.q25Points < 6 || !allMcqsDone(s2Mcqs)}
                      onClick={() => {
                        p6.unlockScene(3);
                        p6.openDrawer('readiness_review');
                      }}
                      className={`px-5 py-2 rounded-xl font-bold flex items-center gap-1.5 ${
                        totals.q25Points >= 6 && allMcqsDone(s2Mcqs)
                          ? 'bg-[#FFD43B] text-slate-900 cursor-pointer'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      Operational Readiness Review (Scene 03)
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* SCENE 03: OPERATIONAL READINESS REVIEW */}
              {p6.activeDrawer === 'readiness_review' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <div>
                      <span className="text-slate-500">Overall Readiness State:</span>
                      <p className={`text-sm font-extrabold ${readiness.label === 'Ready for Controlled Pilot' ? 'text-[#064E3B]' : readiness.label === 'Conditionally Ready' ? 'text-amber-700' : 'text-rose-700'}`}>
                        {readiness.label} ({readiness.assessedCount}/{PHASE6_READINESS_ITEMS.length} assessed)
                      </p>
                    </div>
                    <p className="text-[11px] text-slate-600 max-w-md">
                      Critical requirements marked Pending or Blocked will block pilot authorization in Scene 08.
                    </p>
                  </div>

                  <div className="space-y-2">
                    {PHASE6_READINESS_ITEMS.map((item) => {
                      const st = p6.readinessStates[item.id];
                      return (
                        <div key={item.id} className="p-2.5 rounded-xl border border-slate-200 bg-white grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                          <div className="sm:col-span-5 font-semibold text-slate-800">
                            {item.label}{' '}
                            {item.critical && (
                              <span className="ml-1 px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 text-[10px] font-bold">
                                Critical
                              </span>
                            )}
                          </div>
                          <div className="sm:col-span-3">
                            <select
                              value={st?.status ?? ''}
                              onChange={(e) => p6.setReadinessItem(item.id, e.target.value as ReadinessStatus)}
                              className="w-full rounded border border-slate-200 p-1"
                            >
                              <option value="">Select status...</option>
                              <option value="Verified">Verified</option>
                              <option value="Pending">Pending</option>
                              <option value="Blocked">Blocked</option>
                              <option value="Not Applicable">Not Applicable (Justify)</option>
                            </select>
                          </div>
                          <div className="sm:col-span-4">
                            <input
                              value={st?.note ?? ''}
                              onChange={(e) => p6.setReadinessItem(item.id, st?.status ?? '', e.target.value)}
                              placeholder="Evidence / justification..."
                              className="w-full rounded border border-slate-200 px-2 py-1"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="space-y-2.5">{s3Mcqs.map((q) => <McqBlock key={q.id} q={q} />)}</div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={readiness.assessedCount < PHASE6_READINESS_ITEMS.length || !allMcqsDone(s3Mcqs)}
                      onClick={() => {
                        p6.unlockScene(4);
                        p6.openDrawer('change_mgmt');
                      }}
                      className={`px-5 py-2 rounded-xl font-bold flex items-center gap-1.5 ${
                        readiness.assessedCount >= PHASE6_READINESS_ITEMS.length && allMcqsDone(s3Mcqs)
                          ? 'bg-[#FFD43B] text-slate-900 cursor-pointer'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      Change Management (Scene 04)
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* SCENE 04: ORGANIZATIONAL CHANGE MANAGEMENT */}
              {p6.activeDrawer === 'change_mgmt' && (
                <div className="space-y-4">
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                    <p className="font-bold text-[#064E3B] text-sm">Meera Iyer (Operations Floor):</p>
                    <p className="italic mt-1">
                      “Some complaint analysts believe this technology will replace their jobs. Others are concerned that they will be held responsible for mistakes made by AI. How do you plan to introduce this change?”
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {PHASE6_PERSONAS.map((per) => (
                      <div key={per.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                        <p className="font-bold text-[#064E3B] flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5" /> {per.name}
                        </p>
                        <p className="text-[11px] text-slate-500">{per.role}</p>
                        <p><strong>Concern:</strong> {per.concern}</p>
                        <p className="text-[#064E3B]"><strong>PM Action:</strong> {per.neededAction}</p>
                      </div>
                    ))}
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
                    <p className="font-bold text-[#064E3B]">Change Management Plan (7 required sections)</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(
                        [
                          ['stakeholderConcerns', 'Stakeholder Concerns'],
                          ['communicationStrategy', 'Communication Strategy'],
                          ['trainingRequirements', 'Training Requirements'],
                          ['revisedResponsibilities', 'Revised Responsibilities'],
                          ['adoptionSupport', 'Adoption Support'],
                          ['feedbackMechanisms', 'Feedback Mechanisms'],
                          ['escalationProcedures', 'Escalation Procedures'],
                        ] as const
                      ).map(([k, label]) => (
                        <div key={k}>
                          <label className="font-semibold text-[11px]">{label}</label>
                          <input
                            value={p6.changePlan[k]}
                            onChange={(e) => p6.updateChangePlan({ [k]: e.target.value })}
                            placeholder={`Define ${label.toLowerCase()}...`}
                            className="w-full mt-0.5 rounded border border-slate-200 bg-white px-2 py-1"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2.5">{s4Mcqs.map((q) => <McqBlock key={q.id} q={q} />)}</div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={
                        Object.values(p6.changePlan).some((v) => v.trim().length < 8) ||
                        !allMcqsDone(s4Mcqs)
                      }
                      onClick={() => {
                        p6.unlockScene(5);
                        p6.openDrawer('training_sop');
                      }}
                      className={`px-5 py-2 rounded-xl font-bold flex items-center gap-1.5 ${
                        Object.values(p6.changePlan).every((v) => v.trim().length >= 8) &&
                        allMcqsDone(s4Mcqs)
                          ? 'bg-[#FFD43B] text-slate-900 cursor-pointer'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      Training &amp; SOP Transformation (Scene 05)
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* SCENE 05: TRAINING & SOP TRANSFORMATION */}
              {p6.activeDrawer === 'training_sop' && (
                <div className="space-y-4">
                  <div className="overflow-x-auto border border-slate-200 rounded-xl">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-slate-50 text-[#064E3B]">
                        <tr>
                          <th className="p-2.5 border-b border-slate-200">Dimension</th>
                          <th className="p-2.5 border-b border-slate-200">Traditional Analyst (As-Is)</th>
                          <th className="p-2.5 border-b border-slate-200">AI-Native Analyst (To-Be)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {PHASE6_ASIS_VS_TOBE_ROLES.map((r) => (
                          <tr key={r.dimension} className="border-b border-slate-100">
                            <td className="p-2.5 font-bold">{r.dimension}</td>
                            <td className="p-2.5 text-slate-600">{r.asis}</td>
                            <td className="p-2.5 text-[#064E3B] font-medium">{r.tobe}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
                    <p className="font-bold text-[#064E3B]">Operational Training Plan (6 required fields)</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(
                        [
                          ['learningObjectives', 'Learning Objectives'],
                          ['participants', 'Participants'],
                          ['trainingActivities', 'Training Activities'],
                          ['sopDocumentation', 'SOP Documentation'],
                          ['competencyAssessment', 'Competency Assessment'],
                          ['supportChannels', 'Support Channels'],
                        ] as const
                      ).map(([k, label]) => (
                        <div key={k}>
                          <label className="font-semibold text-[11px]">{label}</label>
                          <input
                            value={p6.trainingPlan[k]}
                            onChange={(e) => p6.updateTrainingPlan({ [k]: e.target.value })}
                            placeholder={`Specify ${label.toLowerCase()}...`}
                            className="w-full mt-0.5 rounded border border-slate-200 bg-white px-2 py-1"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
                    <p className="font-bold text-[#064E3B]">Scenario-Based Employee Training Assessment</p>
                    <p>{PHASE6_TRAINING_SCENARIO.prompt}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {(['A', 'B', 'C', 'D'] as Phase6McqOptionKey[]).map((key) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => p6.setTrainingScenarioChoice(key)}
                          className={`text-left p-2 rounded-lg border cursor-pointer ${
                            p6.trainingScenarioChoice === key
                              ? key === PHASE6_TRAINING_SCENARIO.correct
                                ? 'bg-emerald-50 border-[#064E3B] text-[#064E3B] font-bold'
                                : 'bg-amber-50 border-amber-400 text-amber-900 font-bold'
                              : 'bg-white border-slate-200'
                          }`}
                        >
                          <strong>{key}.</strong> {PHASE6_TRAINING_SCENARIO.options[key]}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2.5">{s5Mcqs.map((q) => <McqBlock key={q.id} q={q} />)}</div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={
                        Object.values(p6.trainingPlan).some((v) => v.trim().length < 8) ||
                        !allMcqsDone(s5Mcqs)
                      }
                      onClick={() => {
                        p6.unlockScene(6);
                        p6.openDrawer('pilot_planner');
                      }}
                      className={`px-5 py-2 rounded-xl font-bold flex items-center gap-1.5 ${
                        Object.values(p6.trainingPlan).every((v) => v.trim().length >= 8) &&
                        allMcqsDone(s5Mcqs)
                          ? 'bg-[#FFD43B] text-slate-900 cursor-pointer'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      Pilot Rollout Planner (Scene 06)
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* SCENE 06: PILOT ROLLOUT PLAN */}
              {p6.activeDrawer === 'pilot_planner' && (
                <div className="space-y-4">
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                    <p className="font-bold text-amber-950">
                      Illustrative Classroom Assumptions (Recommended: 10 analysts · 500 routine complaints · 2 weeks)
                    </p>
                    <p className="text-[11px] text-amber-900 mt-0.5">
                      These are fictional classroom assumptions, not previous contractual facts. Simulated pilot progress unlocks only after Scene 03 Readiness is &ldquo;Ready for Controlled Pilot&rdquo;.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label className="font-semibold">Authorized Analysts (2–20)</label>
                      <input
                        type="number"
                        min={2}
                        max={20}
                        value={p6.pilotConfig.analystCount}
                        onChange={(e) => p6.updatePilotConfig({ analystCount: Math.max(2, Math.min(20, Number(e.target.value) || 10)) })}
                        className="w-full mt-1 rounded border border-slate-200 px-2 py-1"
                      />
                    </div>
                    <div>
                      <label className="font-semibold">Eligible Routine Complaints (100–1000)</label>
                      <input
                        type="number"
                        min={100}
                        max={1000}
                        value={p6.pilotConfig.complaintVolume}
                        onChange={(e) => p6.updatePilotConfig({ complaintVolume: Math.max(100, Math.min(1000, Number(e.target.value) || 500)) })}
                        className="w-full mt-1 rounded border border-slate-200 px-2 py-1"
                      />
                    </div>
                    <div>
                      <label className="font-semibold">Observation Period (1–4 weeks)</label>
                      <input
                        type="number"
                        min={1}
                        max={4}
                        value={p6.pilotConfig.durationWeeks}
                        onChange={(e) => p6.updatePilotConfig({ durationWeeks: Math.max(1, Math.min(4, Number(e.target.value) || 2)) })}
                        className="w-full mt-1 rounded border border-slate-200 px-2 py-1"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(
                      [
                        ['rationale', 'Parameter Choice Rationale'],
                        ['baselineComparison', 'Baseline Comparison Method'],
                        ['complaintEligibility', 'Complaint Eligibility Scope'],
                        ['humanApprovalReq', 'Human Approval Requirements'],
                        ['monitoringFrequency', 'Monitoring Frequency'],
                        ['reportingResp', 'Reporting Responsibilities'],
                        ['dailyReview', 'Daily Review Cadence'],
                        ['escalationThresholds', 'Escalation Thresholds'],
                        ['stopConditions', 'Stop Conditions'],
                      ] as const
                    ).map(([k, label]) => (
                      <div key={k}>
                        <label className="font-semibold text-[11px]">{label}</label>
                        <input
                          value={p6.pilotConfig[k]}
                          onChange={(e) => p6.updatePilotConfig({ [k]: e.target.value })}
                          placeholder={`Specify ${label.toLowerCase()}...`}
                          className="w-full mt-0.5 rounded border border-slate-200 px-2 py-1"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-bold text-[#064E3B]">
                        Readiness Gate: {readiness.label}
                      </p>
                      {p6.simulatedPilotRun && (
                        <p className="text-[11px] text-[#064E3B] font-semibold mt-0.5">
                          [SIMULATED PILOT LAUNCHED] {p6.pilotConfig.analystCount} analysts · {p6.pilotConfig.complaintVolume} eligible routine complaints · {p6.pilotConfig.durationWeeks}-week observation active.
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={readiness.label !== 'Ready for Controlled Pilot'}
                      onClick={p6.runSimulatedPilot}
                      className={`px-4 py-2 rounded-xl font-bold flex items-center gap-1.5 ${
                        readiness.label === 'Ready for Controlled Pilot'
                          ? 'bg-[#064E3B] text-white cursor-pointer'
                          : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      <Play className="w-3.5 h-3.5" />
                      {p6.simulatedPilotRun ? 'Simulated Pilot Active' : 'Run Simulated Pilot'}
                    </button>
                  </div>

                  <div className="space-y-2.5">{s6Mcqs.map((q) => <McqBlock key={q.id} q={q} />)}</div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={!p6.simulatedPilotRun || !allMcqsDone(s6Mcqs)}
                      onClick={() => {
                        p6.unlockScene(7);
                        p6.openDrawer('incident_response');
                      }}
                      className={`px-5 py-2 rounded-xl font-bold flex items-center gap-1.5 ${
                        p6.simulatedPilotRun && allMcqsDone(s6Mcqs)
                          ? 'bg-[#FFD43B] text-slate-900 cursor-pointer'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      Incident Response &amp; Rollback (Scene 07)
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* SCENE 07: INCIDENT RESPONSE & ROLLBACK */}
              {p6.activeDrawer === 'incident_response' && (
                <div className="space-y-4">
                  <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 space-y-1">
                    <p className="font-bold text-rose-900 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4" /> Simulated Pilot Incident — Outdated Policy Retrieval
                    </p>
                    <p>
                      During the pilot, the AI system retrieved an outdated policy and generated an incorrect recommendation. Human review detected the error before any financial action occurred.
                    </p>
                  </div>

                  <div className="space-y-2.5">{s7Mcqs.map((q) => <McqBlock key={q.id} q={q} />)}</div>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
                    <p className="font-bold text-[#064E3B]">Incident Report (All 9 fields + Operational Action required)</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(
                        [
                          ['description', 'Incident Description'],
                          ['detectionMethod', 'Detection Method'],
                          ['businessImpact', 'Potential Business Impact'],
                          ['immediateContainment', 'Immediate Containment'],
                          ['investigationOwner', 'Investigation Owner'],
                          ['correctiveAction', 'Corrective Action'],
                          ['retestRequirements', 'Retest Requirements'],
                          ['preventionMeasures', 'Prevention Measures'],
                        ] as const
                      ).map(([k, label]) => (
                        <div key={k}>
                          <label className="font-semibold text-[11px]">{label}</label>
                          <input
                            value={p6.incidentReport[k]}
                            onChange={(e) => p6.updateIncidentReport({ [k]: e.target.value })}
                            placeholder={`Enter ${label.toLowerCase()}...`}
                            className="w-full mt-0.5 rounded border border-slate-200 bg-white px-2 py-1"
                          />
                        </div>
                      ))}
                      <div>
                        <label className="font-semibold text-[11px]">Severity</label>
                        <select
                          value={p6.incidentReport.severity}
                          onChange={(e) => p6.updateIncidentReport({ severity: e.target.value as typeof p6.incidentReport.severity })}
                          className="w-full mt-0.5 rounded border border-slate-200 bg-white p-1"
                        >
                          <option value="">Select severity...</option>
                          <option value="Critical">Critical</option>
                          <option value="High">High</option>
                          <option value="Medium">Medium</option>
                          <option value="Low">Low</option>
                        </select>
                      </div>
                      <div>
                        <label className="font-semibold text-[11px]">Operational Decision</label>
                        <select
                          value={p6.incidentReport.operationalAction}
                          onChange={(e) => p6.updateIncidentReport({ operationalAction: e.target.value as typeof p6.incidentReport.operationalAction })}
                          className="w-full mt-0.5 rounded border border-slate-200 bg-white p-1"
                        >
                          <option value="">Choose pause/rollback posture...</option>
                          <option value="Pause affected path">Pause affected path &amp; retest</option>
                          <option value="Full rollback to manual SOP">Full rollback to manual SOP</option>
                          <option value="Continue unaffected paths only">Continue unaffected paths only</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={totals.q27Points < 5 || !allMcqsDone(s7Mcqs)}
                      onClick={() => {
                        p6.unlockScene(8);
                        p6.openDrawer('pilot_scorecard');
                      }}
                      className={`px-5 py-2 rounded-xl font-bold flex items-center gap-1.5 ${
                        totals.q27Points >= 5 && allMcqsDone(s7Mcqs)
                          ? 'bg-[#FFD43B] text-slate-900 cursor-pointer'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      Pilot Authorization &amp; Scorecard (Scene 08)
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* SCENE 08: PILOT AUTHORIZATION & SCORECARD */}
              {p6.activeDrawer === 'pilot_scorecard' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500">Deploy (Q1–Q5)</span>
                      <p className="font-bold text-sm">{totals.deployJudgmentPoints}/20</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500">Strategy (Q6–Q10)</span>
                      <p className="font-bold text-sm">{totals.deployStrategyMcqPoints}/10</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500">Ready (Q11–Q15)</span>
                      <p className="font-bold text-sm">{totals.readinessMcqPoints}/10</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500">Change (Q16–Q20)</span>
                      <p className="font-bold text-sm">{totals.changeTrainingMcqPoints}/10</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500">Incident (Q21–Q24)</span>
                      <p className="font-bold text-sm">{totals.incidentMcqPoints}/12</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500">Practicals Q25–27*</span>
                      <p className="font-bold text-sm">{totals.q25Points + totals.q26Points + totals.q27Points}/38</p>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    *Practicals (Q25 Planner: {totals.q25Points}/20 · Q26 Change/Train: {totals.q26Points}/10 · Q27 Incident: {totals.q27Points}/8) are provisional pending instructor review.
                  </p>

                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <p className="font-bold text-[#064E3B] flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4" /> Stakeholder Authorization Status: {p6.phase6Outcome}
                    </p>
                    <p>Readiness Gate: <strong>{readiness.label}</strong> · Simulated Pilot: <strong>{p6.simulatedPilotRun ? 'Active' : 'Not Run'}</strong></p>
                    {p6.instructorFeedback && (
                      <p className="text-[#064E3B]"><strong>Instructor Feedback:</strong> {p6.instructorFeedback}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => downloadNorthstarPhase6Pdf(learnerName, p6)}
                      className="px-4 py-2 rounded-xl border border-slate-200 hover:border-[#0F766E] font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-4 h-4 text-[#0F766E]" />
                      Download Deployment &amp; Change Plan PDF
                    </button>
                    <button
                      type="button"
                      onClick={() => p6.submitPilotScorecard()}
                      className="px-5 py-2 rounded-xl bg-[#064E3B] text-white font-bold cursor-pointer"
                    >
                      Submit for Pilot Authorization
                    </button>
                  </div>
                </div>
              )}

              {/* PHASE 6 COMPLETE */}
              {p6.activeDrawer === 'phase6_complete' && (
                <div className="space-y-4">
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 space-y-1">
                    <p className="font-extrabold text-[#064E3B] text-sm flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" /> Phase 6 Approved for Controlled Pilot ({totals.total}/100)
                    </p>
                    <p>
                      Operational readiness, change management, SOP training, and incident containment are approved. In Phase 7, you will evaluate pilot KPIs, AI observability, 30-case evaluation datasets, and unit economics.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => downloadNorthstarPhase6Pdf(learnerName, p6)}
                      className="px-4 py-2 rounded-xl border border-slate-200 font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-4 h-4 text-[#0F766E]" />
                      Download Deployment &amp; Change Plan PDF
                    </button>
                    <button
                      type="button"
                      disabled={!canEnterPhase7}
                      title={phase7BlockReason}
                      onClick={() => {
                        if (!canEnterPhase7) return;
                        const res = useNorthstarPhase7Store.getState().enterPhase7(false);
                        if (res.entered) p6.closeDrawer();
                      }}
                      className={`px-4 py-2 rounded-xl font-bold flex items-center gap-1.5 ${
                        canEnterPhase7
                          ? 'bg-[#064E3B] text-[#FFD43B] cursor-pointer'
                          : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      Enter Phase 7 — Monitoring
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* NOTES DRAWER */}
              {p6.activeDrawer === 'p6_notes_drawer' && (
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <input
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      placeholder="Add Phase 6 deployment/change note..."
                      className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newNote.trim()) return;
                        p6.addNote(`Scene ${p6.scene}`, newNote.trim());
                        setNewNote('');
                      }}
                      className="px-4 py-1.5 rounded-lg bg-[#064E3B] text-white font-bold cursor-pointer"
                    >
                      Save Note
                    </button>
                  </div>
                  {p6.notes.map((n) => (
                    <div key={n.id} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex justify-between gap-2">
                      <span><strong>[{n.source}]</strong> {n.text}</span>
                      <button type="button" onClick={() => p6.removeNote(n.id)} className="text-rose-600 cursor-pointer">Delete</button>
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
