import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Download,
  GitBranch,
  NotebookPen,
  PauseCircle,
  Plus,
  RotateCcw,
  Save,
  Send,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import {
  PHASE4_ACCEPTANCE_AREAS,
  PHASE4_AUTONOMY_ACTIVITIES,
  PHASE4_AUTONOMY_LEVELS,
  PHASE4_CERTIFICATIONS,
  PHASE4_ENGINEERING_CONCEPTS,
  PHASE4_MCQS,
  PHASE4_RACI_DELIVERABLES,
  PHASE4_RACI_ROLES,
  PHASE4_SEEDED_RISKS,
  PHASE4_SOP_STEPS,
  PHASE4_WBS_CATEGORIES,
  PHASE4_WBS_POOL,
  PHASE4_WORKFLOW_TOOLBOX,
  Phase4Mcq,
  Phase4McqOptionKey,
} from '../data/northstarPhase4Data';
import { PHASE1_PROCESS_MAP_ROWS } from '../data/northstarPhase1Data';
import { useNorthstarPhase1Store } from '../store/useNorthstarPhase1Store';
import { useNorthstarPhase2Store } from '../store/useNorthstarPhase2Store';
import { useNorthstarPhase3Store } from '../store/useNorthstarPhase3Store';
import {
  computeAutonomyScore,
  computePhase4Totals,
  computeRaciScore,
  computeToBeScore,
  computeWbsScore,
  useNorthstarPhase4Store,
  validateWorkflowGraph,
} from '../store/useNorthstarPhase4Store';
import { useNorthstarPhase5Store } from '../store/useNorthstarPhase5Store';
import { isCohortPhaseUnlocked, subscribeCohortState } from '../store/cohortSync';
import { useSimulationStore } from '../store/useSimulationStore';
import { downloadNorthstarPhase4Pdf } from '../utils/northstarPhase4Pdf';

const Phase4McqCard: React.FC<{ q: Phase4Mcq }> = ({ q }) => {
  const ans = useNorthstarPhase4Store((s) => s.mcqAnswers[q.id]);
  const submitMcq = useNorthstarPhase4Store((s) => s.submitMcq);
  const picked = ans?.latestAttempt ?? null;
  const ok = ans?.isCorrectLatest ?? false;
  const retryCredit = q.points > 1 ? Math.max(1, q.points - 1) : 1;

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
            {ok ? (ans.isCorrectFirstTry ? `+${q.points} pts` : `+${retryCredit} pts`) : 'Revise'}
          </span>
        )}
      </div>
      <p className="text-xs font-bold text-slate-900">
        {q.speaker}: “{q.prompt}”
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
        {(['A', 'B', 'C', 'D'] as Phase4McqOptionKey[]).map((key) => {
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

export const NorthstarPhase4Overlay: React.FC = () => {
  const activeProject = useSimulationStore((s) => s.activeProject);
  const learnerName =
    useSimulationStore((s) => s.playerCustomization.displayName) || 'PM Learner';
  const interactWithCharacter = useSimulationStore((s) => s.interactWithCharacter);
  const walkToPoint = useSimulationStore((s) => s.walkToPoint);

  const p1 = useNorthstarPhase1Store();
  const p2 = useNorthstarPhase2Store();
  const p3 = useNorthstarPhase3Store();
  const p4 = useNorthstarPhase4Store();
  const p5Active = useNorthstarPhase5Store((s) => s.phase5Active);
  const totals = computePhase4Totals(p4);
  const wfValidation = validateWorkflowGraph(p4.workflowNodes, p4.workflowEdges);

  const [savedToast, setSavedToast] = useState<string | null>(null);
  const [newNote, setNewNote] = useState('');
  const [refTab, setRefTab] = useState<'p4_notes' | 'p1_p3_ref'>('p4_notes');

  // Workflow edge builder local state
  const [edgeFrom, setEdgeFrom] = useState('');
  const [edgeTo, setEdgeTo] = useState('');
  const [edgeLabel, setEdgeLabel] = useState('next');
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);

  // WBS local custom item
  const [customWbsLabel, setCustomWbsLabel] = useState('');
  const [customWbsCat, setCustomWbsCat] =
    useState<(typeof PHASE4_WBS_CATEGORIES)[number]>('2. Workflow Development');

  // Timeline local add form
  const [tlTitle, setTlTitle] = useState('');
  const [tlOwner, setTlOwner] = useState('Ankit Rao');
  const [tlStart, setTlStart] = useState(1);
  const [tlDur, setTlDur] = useState(5);
  const [tlDep, setTlDep] = useState('');
  const [tlMilestone, setTlMilestone] = useState(false);

  // Risk local add
  const [customRiskName, setCustomRiskName] = useState('');
  const [cohortTick, setCohortTick] = useState(0);
  const [pillTopOffset, setPillTopOffset] = useState(124);

  useEffect(() => subscribeCohortState(() => setCohortTick((n) => n + 1)), []);

  useEffect(() => {
    if (typeof window === 'undefined' || activeProject !== 'northstar' || !p4.phase4Active || p5Active) return;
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
  }, [activeProject, p4.phase4Active, p5Active, p4.scene]);

  void cohortTick;
  const phase5CohortUnlocked = isCohortPhaseUnlocked(5);
  const p5StoreLocked = useNorthstarPhase5Store((s) => s.phase5Locked);
  const p5LockedByInstructor = p4.phase5Locked || p5StoreLocked || !phase5CohortUnlocked;
  const canEnterPhase5 = Boolean(p4.planRubric?.approved) && !p5LockedByInstructor;
  const phase5BlockReason = !p4.planRubric?.approved
    ? 'Complete and approve the Execution Plan (Scene 08–09) first.'
    : p5LockedByInstructor
      ? 'Phase 5 is locked by your instructor. Wait for your instructor to unlock it.'
      : 'Go to Phase 5';

  if (activeProject !== 'northstar' || !p4.phase4Active || p5Active) return null;

  const toast = (msg: string) => {
    setSavedToast(msg);
    setTimeout(() => setSavedToast(null), 2200);
  };

  const handleNextStep = () => {
    if (p4.scene === 1) {
      interactWithCharacter('ravi');
      p4.openDrawer('ravi_execution_handoff');
    } else if (p4.scene === 2) {
      interactWithCharacter('priya');
      p4.openDrawer('to_be_process_map');
    } else if (p4.scene === 3) {
      p4.openDrawer('autonomy_matrix');
    } else if (p4.scene === 4) {
      interactWithCharacter('karan');
      p4.openDrawer('workflow_builder');
    } else if (p4.scene === 5) {
      p4.openDrawer('sop_instructions');
    } else if (p4.scene === 6) {
      walkToPoint([-2.2, 0, 1.5], 'learner_desk');
      p4.openDrawer('wbs_builder');
    } else if (p4.scene === 7) {
      p4.openDrawer('raci_timeline');
    } else if (p4.scene === 8) {
      walkToPoint([-2.2, 0, 1.5], 'learner_desk');
      p4.openDrawer('risk_plan_builder');
    } else {
      p4.openDrawer('phase4_complete');
    }
  };

  const nextLabel =
    p4.scene === 1
      ? 'Meet Ravi Menon (Execution Handoff)'
      : p4.scene === 2
        ? 'Design To-Be Process Map'
        : p4.scene === 3
          ? 'Human–AI Responsibility Matrix'
          : p4.scene === 4
            ? 'Visual AI Workflow Builder'
            : p4.scene === 5
              ? 'From SOPs to AI Instructions'
              : p4.scene === 6
                ? 'Work Breakdown Structure (WBS)'
                : p4.scene === 7
                  ? 'RACI, Resources & Timeline'
                  : p4.scene === 8
                    ? 'Risks, Acceptance & Execution Plan'
                    : 'View Phase 4 Scorecard & PDF';

  return (
    <>
      {p4.phase4Paused && (
        <div className="fixed top-0 inset-x-0 z-50 bg-amber-400 text-slate-950 px-4 py-1.5 text-xs font-bold flex items-center justify-center gap-2 shadow">
          <PauseCircle className="w-4 h-4" />
          Phase 4 Paused by Instructor — Please wait for the facilitator to resume.
        </div>
      )}

      {/* Non-overlapping Top-Center Phase 4 Pill */}
      <div
        data-testid="phase4-action-pill"
        style={{ top: `${pillTopOffset}px` }}
        className="fixed left-1/2 -translate-x-1/2 z-30 w-[calc(100%-1.5rem)] max-w-4xl flex flex-wrap items-center justify-center gap-2 bg-white/95 backdrop-blur-md border border-[#064E3B]/20 shadow-lg rounded-2xl px-3 py-1.5"
      >
        <span className="px-2.5 py-1 rounded-lg bg-[#064E3B] text-[#FFD43B] text-[11px] font-bold">
          Phase 4 · Scene 0{p4.scene}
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
          onClick={() => p4.openDrawer('p4_notes_drawer')}
          className="px-3 py-1.5 rounded-xl border border-slate-200 hover:border-[#0F766E] text-slate-700 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
        >
          <NotebookPen className="w-3.5 h-3.5 text-[#0F766E]" />
          Notes &amp; P1–3 Ref ({p4.notes.length})
        </button>
        <button
          type="button"
          onClick={p4.exitToPhase3}
          className="px-2.5 py-1 rounded-lg border border-slate-200 hover:border-[#0F766E] text-slate-600 text-[11px] font-semibold cursor-pointer"
        >
          Phase 3
        </button>
        <button
          type="button"
          disabled={!canEnterPhase5}
          title={phase5BlockReason}
          onClick={() => {
            if (!canEnterPhase5) return;
            const res = useNorthstarPhase5Store.getState().enterPhase5(false);
            if (res.entered) p4.closeDrawer();
          }}
          className={`px-3 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 ${
            canEnterPhase5
              ? 'bg-[#064E3B] text-[#FFD43B] cursor-pointer'
              : 'bg-slate-200 text-slate-500 cursor-not-allowed'
          }`}
        >
          Go to Phase 5
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>

      {/* Modal Drawer */}
      {p4.activeDrawer && (
        <div className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-5xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="px-5 py-3.5 bg-[#064E3B] text-white flex items-center justify-between gap-3 shrink-0">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#FFD43B]">
                  Northstar Bank · Phase 4 — Workflow Design &amp; Execution Planning
                </span>
                <h2 className="text-base font-bold">
                  {p4.activeDrawer === 'ravi_execution_handoff' && 'Scene 01 · From Feasibility to Execution Planning'}
                  {p4.activeDrawer === 'to_be_process_map' && 'Scene 02 · Side-by-Side As-Is vs. To-Be Process Map'}
                  {p4.activeDrawer === 'autonomy_matrix' && 'Scene 03 · Human–AI Responsibility Matrix'}
                  {p4.activeDrawer === 'workflow_builder' && 'Scene 04 · Visual Drag-and-Connect AI Workflow Builder'}
                  {p4.activeDrawer === 'sop_instructions' && 'Scene 05 · From SOPs to AI Instructions & JSON Schema'}
                  {p4.activeDrawer === 'wbs_builder' && 'Scene 06 · Work Breakdown Structure (WBS) Builder'}
                  {p4.activeDrawer === 'raci_timeline' && 'Scene 07 · RACI Matrix, Timeline & Dependencies'}
                  {p4.activeDrawer === 'risk_plan_builder' && 'Scene 08 · Risk Register, Acceptance Criteria & Execution Plan'}
                  {p4.activeDrawer === 'execution_approval' && 'Scene 09 · Execution Plan Review (Ravi, Ankit & Sneha)'}
                  {p4.activeDrawer === 'phase4_complete' && 'Scene 09 · Phase 4 Complete & Execution Plan PDF'}
                  {p4.activeDrawer === 'p4_notes_drawer' && 'Phase 4 Notes & Phases 1–3 Continuity Reference'}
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
                  onClick={p4.closeDrawer}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-5 overflow-y-auto space-y-4 flex-1 text-slate-800">
              {/* SCENE 01 */}
              {p4.activeDrawer === 'ravi_execution_handoff' && (() => {
                const s1Mcqs = PHASE4_MCQS.filter((m) => m.scene === 1);
                const checkpoints = [
                  'Approved project objectives & success metrics (Phase 2)',
                  'Approved project scope & boundaries (no core banking rebuild)',
                  'AI opportunity assessment across 4 complaint stages (Phase 3)',
                  'Recommended technologies (API + LLM + Rules + Human Approval)',
                  'Technical dependencies (unconfirmed Transaction API access)',
                  'Mandatory human oversight for suspected fraud & financials',
                  'Proposed routine complaint pilot scope',
                ];
                const ready =
                  s1Mcqs.every((m) => Boolean(p4.mcqAnswers[m.id]?.isCorrectLatest)) &&
                  p4.confirmedCheckpoints.length >= 4;
                return (
                  <div className="space-y-4">
                    <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 text-xs space-y-1.5">
                      <p className="font-bold text-[#064E3B]">Ravi Menon · Delivery Head Cabin:</p>
                      <p>
                        “Your feasibility report has been approved. We now understand where AI can create value, where traditional automation is more reliable, and where human judgment remains essential. But recommending a solution and delivering a solution are two very different things. Translate your recommendation into a detailed workflow design and an execution plan that our technical and operations teams can follow.”
                      </p>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1.5 text-xs">
                      <p className="font-bold text-slate-900">
                        Review &amp; Confirm Continuity Checkpoints ({p4.confirmedCheckpoints.length}/7):
                      </p>
                      {checkpoints.map((cp) => {
                        const on = p4.confirmedCheckpoints.includes(cp);
                        return (
                          <button
                            key={cp}
                            type="button"
                            onClick={() => p4.toggleCheckpoint(cp)}
                            className={`w-full text-left p-2 rounded-lg border flex items-center gap-2 cursor-pointer ${
                              on ? 'bg-emerald-50 border-[#064E3B] text-[#064E3B] font-semibold' : 'bg-white border-slate-200'
                            }`}
                          >
                            <CheckCircle2 className={`w-4 h-4 shrink-0 ${on ? 'text-[#064E3B]' : 'text-slate-300'}`} />
                            <span>{cp}</span>
                          </button>
                        );
                      })}
                    </div>
                    {s1Mcqs.map((q) => <Phase4McqCard key={q.id} q={q} />)}
                    <div className="flex justify-end pt-2 border-t border-slate-200">
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => {
                          p4.unlockScene(2);
                          p4.openDrawer('to_be_process_map');
                        }}
                        className={`px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                          ready ? 'bg-[#FFD43B] text-slate-900 cursor-pointer' : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        Design To-Be Process Map (Scene 02)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 02: AS-IS VS TO-BE PROCESS MAP */}
              {p4.activeDrawer === 'to_be_process_map' && (() => {
                const s2Mcqs = PHASE4_MCQS.filter((m) => m.scene === 2);
                const toBeScore = computeToBeScore(p4.toBeStages);
                const ready =
                  p4.toBeStages.length >= 3 &&
                  toBeScore >= 4 &&
                  s2Mcqs.every((m) => Boolean(p4.mcqAnswers[m.id]?.isCorrectLatest));
                return (
                  <div className="space-y-4">
                    <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3.5 text-xs">
                      <strong className="text-[#064E3B]">Meera Iyer:</strong> “You have seen how we currently handle complaints. Now redesign this process into a To-Be map—respecting Northstar Bank’s policies and distinguishing routine vs. high-risk paths.”
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
                      {/* Read-only Phase 1 As-Is Reference */}
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
                        <p className="font-bold text-slate-900">Phase 1 As-Is Map (Read-Only)</p>
                        {PHASE1_PROCESS_MAP_ROWS.map((r) => (
                          <div key={r.key} className="bg-white border border-slate-200 rounded-lg p-2.5 space-y-0.5">
                            <p className="font-bold text-[#0F766E]">{r.label}</p>
                            <p><strong>Task:</strong> {p1.processMap[r.key].exactTask || r.answerKey.exactTask}</p>
                            <p><strong>Owner:</strong> {p1.processMap[r.key].owner || r.answerKey.owner}</p>
                            <p><strong>Bottleneck:</strong> {p1.processMap[r.key].bottlenecks || r.answerKey.bottlenecks}</p>
                          </div>
                        ))}
                      </div>

                      {/* Interactive To-Be Process Map Workspace */}
                      <div className="lg:col-span-2 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl p-3">
                          <span>
                            To-Be Stages: <strong>{p4.toBeStages.length}</strong> · Section Score: <strong>{toBeScore} / 8 pts</strong>
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              p4.addToBeStage({
                                id: `tb_${Date.now()}_${Math.random()}`,
                                actorType: 'AI',
                                pathType: 'Both',
                                input: '',
                                activity: '',
                                responsible: '',
                                requiredInfo: '',
                                output: '',
                                exceptionHandling: '',
                                humanApproval: '',
                              })
                            }
                            className="px-3 py-1.5 rounded-lg bg-[#064E3B] text-white font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Add To-Be Stage
                          </button>
                        </div>

                        {p4.toBeStages.length === 0 ? (
                          <div className="border border-dashed border-slate-300 rounded-xl p-6 text-center text-slate-500">
                            No To-Be stages created yet. Click <strong>Add To-Be Stage</strong> to redesign the workflow (recommended: 4–5 stages covering classification, txn API retrieval, SOP check, risk routing, and response delivery).
                          </div>
                        ) : (
                          <div className="space-y-2.5">
                            {p4.toBeStages.map((st, idx) => (
                              <div key={st.id} className="border border-slate-200 rounded-xl p-3 bg-white space-y-2">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex items-center gap-2">
                                    <span className="font-mono font-bold text-[#064E3B]">Stage {idx + 1}</span>
                                    <select
                                      value={st.actorType}
                                      onChange={(e) => p4.updateToBeStage(st.id, { actorType: e.target.value as typeof st.actorType })}
                                      className="rounded border border-slate-200 px-2 py-0.5 text-[11px] font-semibold"
                                    >
                                      <option value="AI">AI</option>
                                      <option value="Traditional Automation">Traditional Automation</option>
                                      <option value="Human">Human</option>
                                      <option value="Hybrid">Hybrid</option>
                                    </select>
                                    <select
                                      value={st.pathType}
                                      onChange={(e) => p4.updateToBeStage(st.id, { pathType: e.target.value as typeof st.pathType })}
                                      className="rounded border border-slate-200 px-2 py-0.5 text-[11px] font-semibold"
                                    >
                                      <option value="Both">Both Paths</option>
                                      <option value="Routine">Routine Path</option>
                                      <option value="High-Risk / Exception">High-Risk / Exception Path</option>
                                    </select>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <button type="button" onClick={() => p4.moveToBeStage(st.id, -1)} className="p-1 rounded hover:bg-slate-100 cursor-pointer"><ArrowUp className="w-3.5 h-3.5" /></button>
                                    <button type="button" onClick={() => p4.moveToBeStage(st.id, 1)} className="p-1 rounded hover:bg-slate-100 cursor-pointer"><ArrowDown className="w-3.5 h-3.5" /></button>
                                    <button type="button" onClick={() => p4.removeToBeStage(st.id)} className="p-1 rounded text-rose-600 hover:bg-rose-50 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                                  </div>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  <input placeholder="1. Input (e.g., Customer complaint)" value={st.input} onChange={(e) => p4.updateToBeStage(st.id, { input: e.target.value })} className="rounded border border-slate-200 px-2 py-1" />
                                  <input placeholder="2. Activity (e.g., AI-assisted classification)" value={st.activity} onChange={(e) => p4.updateToBeStage(st.id, { activity: e.target.value })} className="rounded border border-slate-200 px-2 py-1" />
                                  <input placeholder="3. Responsible (Human or System)" value={st.responsible} onChange={(e) => p4.updateToBeStage(st.id, { responsible: e.target.value })} className="rounded border border-slate-200 px-2 py-1" />
                                  <input placeholder="4. Required Information" value={st.requiredInfo} onChange={(e) => p4.updateToBeStage(st.id, { requiredInfo: e.target.value })} className="rounded border border-slate-200 px-2 py-1" />
                                  <input placeholder="5. Output" value={st.output} onChange={(e) => p4.updateToBeStage(st.id, { output: e.target.value })} className="rounded border border-slate-200 px-2 py-1" />
                                  <input placeholder="6. Exception Handling" value={st.exceptionHandling} onChange={(e) => p4.updateToBeStage(st.id, { exceptionHandling: e.target.value })} className="rounded border border-slate-200 px-2 py-1" />
                                  <input placeholder="7. Human Approval Requirement" value={st.humanApproval} onChange={(e) => p4.updateToBeStage(st.id, { humanApproval: e.target.value })} className="rounded border border-slate-200 px-2 py-1 sm:col-span-2" />
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      {s2Mcqs.map((q) => <Phase4McqCard key={q.id} q={q} />)}
                    </div>

                    <div className="flex justify-end pt-2 border-t border-slate-200">
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => {
                          p4.unlockScene(3);
                          p4.openDrawer('autonomy_matrix');
                        }}
                        className={`px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                          ready ? 'bg-[#FFD43B] text-slate-900 cursor-pointer' : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        Human–AI Responsibility Matrix (Scene 03)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 03: AUTONOMY MATRIX */}
              {p4.activeDrawer === 'autonomy_matrix' && (() => {
                const s3Mcqs = PHASE4_MCQS.filter((m) => m.scene === 3);
                const autoScore = computeAutonomyScore(p4.autonomyChoices);
                const allPicked = PHASE4_AUTONOMY_ACTIVITIES.every((a) => Boolean(p4.autonomyChoices[a.id]));
                const ready =
                  allPicked && s3Mcqs.every((m) => Boolean(p4.mcqAnswers[m.id]?.isCorrectLatest));
                return (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
                      {PHASE4_AUTONOMY_LEVELS.map((l) => (
                        <div key={l.level} className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                          <p className="font-bold text-[#064E3B]">{l.level}</p>
                          <p className="text-[11px] text-slate-600 mt-1">{l.meaning}</p>
                        </div>
                      ))}
                    </div>

                    <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2 text-xs">
                      <div className="flex justify-between font-bold">
                        <span>Assign Autonomy Level by Task Risk &amp; Authorization:</span>
                        <span className="text-[#064E3B]">Matrix Score: {autoScore} / 8 pts</span>
                      </div>
                      {PHASE4_AUTONOMY_ACTIVITIES.map((act) => (
                        <div key={act.id} className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-center bg-slate-50 rounded-lg p-2.5">
                          <span className="font-semibold">{act.label}</span>
                          <select
                            value={p4.autonomyChoices[act.id] ?? ''}
                            onChange={(e) => p4.setAutonomyChoice(act.id, e.target.value)}
                            className="rounded-lg border border-slate-200 bg-white p-1.5"
                          >
                            <option value="">Select Autonomy Level...</option>
                            {PHASE4_AUTONOMY_LEVELS.map((l) => (
                              <option key={l.level} value={l.level}>{l.level}</option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-2.5">
                      {s3Mcqs.map((q) => <Phase4McqCard key={q.id} q={q} />)}
                    </div>

                    <div className="flex justify-end pt-2 border-t border-slate-200">
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => {
                          p4.unlockScene(4);
                          p4.openDrawer('workflow_builder');
                        }}
                        className={`px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                          ready ? 'bg-[#FFD43B] text-slate-900 cursor-pointer' : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        Visual AI Workflow Builder (Scene 04)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 04: VISUAL AI WORKFLOW BUILDER */}
              {p4.activeDrawer === 'workflow_builder' && (() => {
                const s4Mcqs = PHASE4_MCQS.filter((m) => m.scene === 4);
                const ready =
                  wfValidation.valid &&
                  s4Mcqs.every((m) => Boolean(p4.mcqAnswers[m.id]?.isCorrectLatest));
                return (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 text-xs">
                      {/* Toolbox */}
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
                        <p className="font-bold text-[#064E3B]">13-Node Toolbox (Click to place)</p>
                        <div className="grid grid-cols-1 gap-1 max-h-72 overflow-y-auto pr-1">
                          {PHASE4_WORKFLOW_TOOLBOX.map((item) => (
                            <button
                              key={item.type}
                              type="button"
                              onClick={() => p4.addWorkflowNode(item.type)}
                              className="text-left px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#0F766E] flex items-center justify-between gap-2 cursor-pointer"
                            >
                              <div>
                                <span className="font-bold text-slate-900 block">{item.type}</span>
                                <span className="text-[10px] text-slate-500">{item.purpose}</span>
                              </div>
                              <Plus className="w-3.5 h-3.5 text-[#064E3B] shrink-0" />
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Interactive Drag-and-Connect Canvas */}
                      <div className="lg:col-span-2 space-y-2.5">
                        <div
                          className="relative h-72 bg-slate-100 border border-slate-300 rounded-xl overflow-auto select-none"
                          onMouseMove={(e) => {
                            if (!draggingNodeId) return;
                            const rect = e.currentTarget.getBoundingClientRect();
                            p4.moveWorkflowNode(
                              draggingNodeId,
                              Math.max(8, Math.round(e.clientX - rect.left - 70)),
                              Math.max(8, Math.round(e.clientY - rect.top - 18))
                            );
                          }}
                          onMouseUp={() => setDraggingNodeId(null)}
                        >
                          {p4.workflowNodes.length === 0 ? (
                            <div className="h-full flex items-center justify-center text-slate-500 p-6 text-center">
                              Canvas starts empty. Place nodes from the toolbox (e.g., Complaint Trigger, Data Validation, LLM Classification, API Request, Knowledge Retrieval, Conditional Branch, Human Approval, Error Handler, Audit Log) and connect them below.
                            </div>
                          ) : (
                            <>
                              <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ minWidth: 660, minHeight: 340 }}>
                                {p4.workflowEdges.map((edge) => {
                                  const from = p4.workflowNodes.find((n) => n.id === edge.fromId);
                                  const to = p4.workflowNodes.find((n) => n.id === edge.toId);
                                  if (!from || !to) return null;
                                  return (
                                    <line
                                      key={edge.id}
                                      x1={from.x + 80}
                                      y1={from.y + 20}
                                      x2={to.x + 80}
                                      y2={to.y + 20}
                                      stroke="#0F766E"
                                      strokeWidth={2}
                                      strokeDasharray="4 2"
                                    />
                                  );
                                })}
                              </svg>
                              {p4.workflowNodes.map((n) => (
                                <div
                                  key={n.id}
                                  onMouseDown={() => setDraggingNodeId(n.id)}
                                  style={{ left: n.x, top: n.y }}
                                  className="absolute w-40 bg-white border-2 border-[#064E3B]/40 rounded-xl px-2.5 py-1.5 shadow-sm cursor-grab active:cursor-grabbing flex items-center justify-between gap-1"
                                >
                                  <span className="font-bold text-[11px] text-[#064E3B] truncate">{n.type}</span>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      p4.removeWorkflowNode(n.id);
                                    }}
                                    className="text-slate-400 hover:text-rose-600 cursor-pointer"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                              ))}
                            </>
                          )}
                        </div>

                        {/* Connect Nodes Bar */}
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 flex flex-wrap items-center gap-2">
                          <select value={edgeFrom} onChange={(e) => setEdgeFrom(e.target.value)} className="rounded border border-slate-200 bg-white px-2 py-1">
                            <option value="">From Node...</option>
                            {p4.workflowNodes.map((n, i) => (
                              <option key={n.id} value={n.id}>{i + 1}. {n.type}</option>
                            ))}
                          </select>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                          <select value={edgeTo} onChange={(e) => setEdgeTo(e.target.value)} className="rounded border border-slate-200 bg-white px-2 py-1">
                            <option value="">To Node...</option>
                            {p4.workflowNodes.map((n, i) => (
                              <option key={n.id} value={n.id}>{i + 1}. {n.type}</option>
                            ))}
                          </select>
                          <input
                            type="text"
                            value={edgeLabel}
                            onChange={(e) => setEdgeLabel(e.target.value)}
                            placeholder="Condition (e.g. High Risk)"
                            className="rounded border border-slate-200 bg-white px-2 py-1 w-36"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              p4.addWorkflowEdge(edgeFrom, edgeTo, edgeLabel);
                              setEdgeFrom('');
                              setEdgeTo('');
                            }}
                            className="px-3 py-1 rounded-lg bg-[#064E3B] text-white font-bold cursor-pointer flex items-center gap-1"
                          >
                            <GitBranch className="w-3 h-3" />
                            Connect
                          </button>
                        </div>

                        {/* Edge Chips */}
                        {p4.workflowEdges.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {p4.workflowEdges.map((ed) => {
                              const f = p4.workflowNodes.find((n) => n.id === ed.fromId)?.type ?? '?';
                              const t = p4.workflowNodes.find((n) => n.id === ed.toId)?.type ?? '?';
                              return (
                                <span key={ed.id} className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-[10px]">
                                  {f} → {t} ({ed.conditionLabel || 'next'})
                                  <button type="button" onClick={() => p4.removeWorkflowEdge(ed.id)} className="text-rose-600 cursor-pointer">×</button>
                                </span>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Live Workflow Validation Panel */}
                    <div className={`border rounded-xl p-3.5 text-xs space-y-1.5 ${wfValidation.valid ? 'bg-emerald-50 border-emerald-200 text-[#064E3B]' : 'bg-amber-50 border-amber-200 text-amber-950'}`}>
                      <p className="font-bold">
                        Workflow Validation: {wfValidation.valid ? 'VALIDATED' : 'Incomplete / Safeguards Missing'} ({wfValidation.score} / 14 pts)
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px]">
                        {wfValidation.passedRules.map((r) => (
                          <p key={r} className="text-emerald-800">✓ {r}</p>
                        ))}
                        {wfValidation.failedRules.map((r) => (
                          <p key={r} className="text-amber-900">✗ {r}</p>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      {s4Mcqs.map((q) => <Phase4McqCard key={q.id} q={q} />)}
                    </div>

                    <div className="flex justify-end pt-2 border-t border-slate-200">
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => {
                          p4.unlockScene(5);
                          p4.openDrawer('sop_instructions');
                        }}
                        className={`px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                          ready ? 'bg-[#FFD43B] text-slate-900 cursor-pointer' : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        From SOPs to AI Instructions (Scene 05)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 05: SOPs TO AI INSTRUCTIONS */}
              {p4.activeDrawer === 'sop_instructions' && (() => {
                const s5Mcqs = PHASE4_MCQS.filter((m) => m.scene === 5);
                const ai = p4.aiInstruction;
                const ready =
                  ai.role.trim().length >= 5 &&
                  ai.instructions.trim().length >= 10 &&
                  ai.missingInfoFallback.trim().length >= 8 &&
                  s5Mcqs.every((m) => Boolean(p4.mcqAnswers[m.id]?.isCorrectLatest));

                return (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                      {PHASE4_ENGINEERING_CONCEPTS.map((c) => (
                        <div key={c.term} className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                          <p className="font-bold text-[#064E3B]">{c.term}</p>
                          <p className="text-[11px] text-slate-600 mt-0.5">{c.meaning}</p>
                        </div>
                      ))}
                    </div>

                    <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3 text-xs">
                      <p className="font-bold text-amber-950 mb-1">Northstar Bank Duplicate-Transaction SOP:</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px]">
                        {PHASE4_SOP_STEPS.map((s) => <p key={s}>{s}</p>)}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                      {(
                        [
                          ['role', 'Role'],
                          ['objective', 'Objective'],
                          ['task', 'Task'],
                          ['instructions', 'Instructions (SOP steps)'],
                          ['requiredContext', 'Required Context'],
                          ['availableTools', 'Available Tools (API / SOP KB)'],
                          ['businessRules', 'Business Rules'],
                          ['constraints', 'Constraints & Guardrails'],
                          ['expectedOutput', 'Expected Output'],
                          ['escalationConditions', 'Escalation Conditions'],
                          ['validationRequirements', 'Validation Requirements'],
                        ] as const
                      ).map(([field, label]) => (
                        <label key={field} className="space-y-1">
                          <span className="font-bold text-slate-700">{label}</span>
                          <input
                            type="text"
                            value={ai[field]}
                            onChange={(e) => p4.updateAiInstruction({ [field]: e.target.value })}
                            className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5"
                          />
                        </label>
                      ))}
                      <label className="space-y-1">
                        <span className="font-bold text-slate-700">Missing-Info / Low-Confidence Fallback</span>
                        <input
                          type="text"
                          placeholder="e.g., Route to manual verification queue; do not guess."
                          value={ai.missingInfoFallback}
                          onChange={(e) => p4.updateAiInstruction({ missingInfoFallback: e.target.value })}
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5"
                        />
                      </label>
                    </div>

                    <div className="bg-slate-900 text-emerald-100 rounded-xl p-3.5 text-[11px] font-mono space-y-1">
                      <p className="text-[#FFD43B] font-bold">
                        Expected JSON Recommendation Record (Not Financial Execution Authority):
                      </p>
                      <pre className="overflow-x-auto">{JSON.stringify(ai.jsonSchemaSample, null, 2)}</pre>
                    </div>

                    <div className="space-y-2.5">
                      {s5Mcqs.map((q) => <Phase4McqCard key={q.id} q={q} />)}
                    </div>

                    <div className="flex justify-end pt-2 border-t border-slate-200">
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => {
                          p4.unlockScene(6);
                          p4.openDrawer('wbs_builder');
                        }}
                        className={`px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                          ready ? 'bg-[#FFD43B] text-slate-900 cursor-pointer' : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        Work Breakdown Structure (Scene 06)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 06: WBS BUILDER */}
              {p4.activeDrawer === 'wbs_builder' && (() => {
                const s6Mcqs = PHASE4_MCQS.filter((m) => m.scene === 6);
                const wbsScore = computeWbsScore(p4.wbsItems);
                const ready =
                  p4.wbsItems.length >= 5 &&
                  wbsScore >= 5 &&
                  s6Mcqs.every((m) => Boolean(p4.mcqAnswers[m.id]?.isCorrectLatest));
                return (
                  <div className="space-y-4">
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs flex justify-between items-center">
                      <span>Build the WBS Hierarchy across the 5 project categories (avoid out-of-scope traps).</span>
                      <strong className="text-[#064E3B]">WBS Score: {wbsScore} / 10 pts</strong>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs">
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
                        <p className="font-bold text-slate-900">Work Package Pool (Pick Category &amp; Add):</p>
                        <select
                          value={customWbsCat}
                          onChange={(e) => setCustomWbsCat(e.target.value as typeof customWbsCat)}
                          className="w-full rounded-lg border border-slate-200 bg-white p-1.5 font-semibold"
                        >
                          {PHASE4_WBS_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                        <div className="max-h-60 overflow-y-auto space-y-1">
                          {PHASE4_WBS_POOL.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => p4.addWbsItem(item.label, customWbsCat, item.id)}
                              className="w-full text-left px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#0F766E] flex justify-between items-center cursor-pointer"
                            >
                              <span>{item.label}</span>
                              <Plus className="w-3.5 h-3.5 text-[#064E3B]" />
                            </button>
                          ))}
                        </div>
                        <div className="flex gap-1.5 pt-1">
                          <input
                            type="text"
                            value={customWbsLabel}
                            onChange={(e) => setCustomWbsLabel(e.target.value)}
                            placeholder="Custom work package..."
                            className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (!customWbsLabel.trim()) return;
                              p4.addWbsItem(customWbsLabel.trim(), customWbsCat);
                              setCustomWbsLabel('');
                            }}
                            className="px-3 py-1 rounded-lg bg-[#064E3B] text-white font-bold cursor-pointer"
                          >
                            Add
                          </button>
                        </div>
                      </div>

                      <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2 max-h-80 overflow-y-auto">
                        <p className="font-bold text-[#064E3B]">Northstar Bank AI Transformation WBS ({p4.wbsItems.length})</p>
                        {PHASE4_WBS_CATEGORIES.map((cat) => {
                          const items = p4.wbsItems.filter((w) => w.category === cat);
                          return (
                            <div key={cat} className="bg-slate-50 border border-slate-200 rounded-lg p-2 space-y-1">
                              <p className="font-bold text-slate-900">{cat}</p>
                              {items.length === 0 ? (
                                <p className="text-[11px] text-slate-400">No items added yet</p>
                              ) : (
                                items.map((w) => (
                                  <div key={w.id} className={`flex justify-between items-center px-2 py-1 rounded ${w.isTrap ? 'bg-rose-50 text-rose-800' : 'bg-white'}`}>
                                    <span>{w.label} {w.isTrap && '(Out of Scope Trap!)'}</span>
                                    <button type="button" onClick={() => p4.removeWbsItem(w.id)} className="text-rose-600 cursor-pointer">×</button>
                                  </div>
                                ))
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      {s6Mcqs.map((q) => <Phase4McqCard key={q.id} q={q} />)}
                    </div>

                    <div className="flex justify-end pt-2 border-t border-slate-200">
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => {
                          p4.unlockScene(7);
                          p4.openDrawer('raci_timeline');
                        }}
                        className={`px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                          ready ? 'bg-[#FFD43B] text-slate-900 cursor-pointer' : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        RACI, Resources &amp; Timeline (Scene 07)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 07: RACI, TIMELINE & DEPENDENCIES */}
              {p4.activeDrawer === 'raci_timeline' && (() => {
                const s7Mcqs = PHASE4_MCQS.filter((m) => m.scene === 7);
                const raciScore = computeRaciScore(p4.raciMatrix);
                const everyHasA = PHASE4_RACI_DELIVERABLES.every((deliv) =>
                  Object.values(p4.raciMatrix[deliv] ?? {}).includes('A')
                );
                const ready =
                  everyHasA &&
                  p4.timelineTasks.length >= 2 &&
                  s7Mcqs.every((m) => Boolean(p4.mcqAnswers[m.id]?.isCorrectLatest));

                return (
                  <div className="space-y-4">
                    <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2 text-xs">
                      <div className="flex justify-between font-bold">
                        <span>RACI Matrix (Each deliverable requires 1 Accountable “A” owner):</span>
                        <span className="text-[#064E3B]">RACI Score: {raciScore} / 10 pts</span>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left min-w-[600px]">
                          <thead className="bg-slate-50 text-[10px] uppercase text-slate-500">
                            <tr>
                              <th className="p-2">Deliverable</th>
                              {PHASE4_RACI_ROLES.map((r) => <th key={r} className="p-2">{r}</th>)}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200">
                            {PHASE4_RACI_DELIVERABLES.map((deliv) => (
                              <tr key={deliv}>
                                <td className="p-2 font-semibold">{deliv}</td>
                                {PHASE4_RACI_ROLES.map((role) => (
                                  <td key={role} className="p-1.5">
                                    <select
                                      value={p4.raciMatrix[deliv]?.[role] ?? ''}
                                      onChange={(e) =>
                                        p4.setRaciCell(deliv, role, e.target.value as 'R' | 'A' | 'C' | 'I' | '')
                                      }
                                      className="rounded border border-slate-200 px-1.5 py-1 text-xs font-bold"
                                    >
                                      <option value="">-</option>
                                      <option value="R">R</option>
                                      <option value="A">A</option>
                                      <option value="C">C</option>
                                      <option value="I">I</option>
                                    </select>
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Interactive Gantt Timeline Builder */}
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2.5 text-xs">
                      <div className="flex flex-wrap justify-between items-center gap-2">
                        <span className="font-bold text-slate-900 flex items-center gap-1.5">
                          <Calendar className="w-4 h-4 text-[#0F766E]" />
                          Gantt Timeline &amp; Dependencies (30-Day Contract Renewal Constraint)
                        </span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                        <input placeholder="Task / Work Package" value={tlTitle} onChange={(e) => setTlTitle(e.target.value)} className="sm:col-span-2 rounded border border-slate-200 bg-white px-2 py-1" />
                        <input placeholder="Owner" value={tlOwner} onChange={(e) => setTlOwner(e.target.value)} className="rounded border border-slate-200 bg-white px-2 py-1" />
                        <input type="number" min={1} max={60} value={tlStart} onChange={(e) => setTlStart(Math.max(1, Number(e.target.value) || 1))} placeholder="Start Day" className="rounded border border-slate-200 bg-white px-2 py-1" />
                        <input type="number" min={1} max={60} value={tlDur} onChange={(e) => setTlDur(Math.max(1, Number(e.target.value) || 1))} placeholder="Days" className="rounded border border-slate-200 bg-white px-2 py-1" />
                        <button
                          type="button"
                          onClick={() => {
                            if (!tlTitle.trim()) return;
                            p4.addTimelineTask({
                              id: `tl_${Date.now()}`,
                              title: tlTitle.trim(),
                              owner: tlOwner,
                              startDay: tlStart,
                              durationDays: tlDur,
                              dependsOnId: tlDep,
                              isMilestone: tlMilestone,
                            });
                            setTlTitle('');
                          }}
                          className="rounded-lg bg-[#064E3B] text-white font-bold cursor-pointer"
                        >
                          + Add Task
                        </button>
                      </div>
                      <div className="flex items-center gap-4 text-[11px]">
                        <label className="inline-flex items-center gap-1 cursor-pointer">
                          <input type="checkbox" checked={tlMilestone} onChange={(e) => setTlMilestone(e.target.checked)} />
                          Mark as Milestone
                        </label>
                        {p4.timelineTasks.length > 0 && (
                          <select value={tlDep} onChange={(e) => setTlDep(e.target.value)} className="rounded border border-slate-200 bg-white px-2 py-0.5">
                            <option value="">No dependency</option>
                            {p4.timelineTasks.map((t) => <option key={t.id} value={t.id}>After: {t.title}</option>)}
                          </select>
                        )}
                      </div>

                      {p4.timelineTasks.map((t) => {
                        const exceeds30 = t.startDay + t.durationDays - 1 > 30;
                        return (
                          <div key={t.id} className="bg-white border border-slate-200 rounded-lg p-2 space-y-1">
                            <div className="flex justify-between">
                              <span className="font-bold">
                                {t.title} ({t.owner}) · Day {t.startDay}–{t.startDay + t.durationDays - 1} {t.isMilestone && '★ Milestone'}
                              </span>
                              <button type="button" onClick={() => p4.removeTimelineTask(t.id)} className="text-rose-600 cursor-pointer">×</button>
                            </div>
                            <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden relative">
                              <div
                                className={`h-full rounded-full ${exceeds30 ? 'bg-amber-500' : 'bg-[#0F766E]'}`}
                                style={{
                                  marginLeft: `${Math.min(90, (t.startDay - 1) * 2)}%`,
                                  width: `${Math.min(100, t.durationDays * 2.5)}%`,
                                }}
                              />
                            </div>
                            {exceeds30 && (
                              <p className="text-[10px] text-amber-800">
                                Extends beyond 30-day renewal window (suitable for post-renewal pilot rollout).
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div className="space-y-2.5">
                      {s7Mcqs.map((q) => <Phase4McqCard key={q.id} q={q} />)}
                    </div>

                    <div className="flex justify-end pt-2 border-t border-slate-200">
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => {
                          p4.unlockScene(8);
                          p4.openDrawer('risk_plan_builder');
                        }}
                        className={`px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                          ready ? 'bg-[#FFD43B] text-slate-900 cursor-pointer' : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        Risks, Acceptance &amp; Execution Plan (Scene 08)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 08: RISKS, ACCEPTANCE CRITERIA & 18-SECTION EXECUTION PLAN */}
              {p4.activeDrawer === 'risk_plan_builder' && (() => {
                const ep = p4.executionPlan;
                const importAll = () => {
                  p4.updateExecutionPlan({
                    projectBackground:
                      ep.projectBackground ||
                      'Sahyadri Tech operates Northstar Bank’s 59-person card-complaint contract ($4.96M, 6-month T&M) and is planning an AI-native pilot.',
                    charterReference: ep.charterReference || `${p2.charter.projectName}: ${p2.charter.objectives}`,
                    feasibilityReference:
                      ep.feasibilityReference || `${p3.report.recommendedTechnology || 'API + LLM + Rules + Human Approval'}`,
                    toBeProcessSummary:
                      ep.toBeProcessSummary ||
                      p4.toBeStages.map((s) => `[${s.actorType}] ${s.activity}`).join(' -> '),
                    autonomySummary:
                      ep.autonomySummary ||
                      Object.entries(p4.autonomyChoices).map(([k, v]) => `${k}: ${v}`).join('; '),
                    workflowArchitecture:
                      ep.workflowArchitecture ||
                      `${p4.workflowNodes.length} nodes connected with Human Approval & Audit Log.`,
                    aiInstructionsConstraints:
                      ep.aiInstructionsConstraints ||
                      `Role: ${p4.aiInstruction.role}; Fallback: ${p4.aiInstruction.missingInfoFallback}`,
                    wbsSummary:
                      ep.wbsSummary ||
                      `${p4.wbsItems.length} work packages across ${new Set(p4.wbsItems.map((w) => w.category)).size} categories.`,
                    raciSummary: ep.raciSummary || '6 deliverables assigned with single Accountable owners.',
                    projectTimeline:
                      ep.projectTimeline ||
                      p4.timelineTasks.map((t) => `${t.title} (D${t.startDay}–D${t.startDay + t.durationDays - 1})`).join('; '),
                    riskRegisterSummary:
                      ep.riskRegisterSummary ||
                      p4.riskRegister.map((r) => `${r.risk} [${r.probability}/${r.impact}]: ${r.mitigation}`).join('; '),
                    acceptanceCriteriaSummary:
                      ep.acceptanceCriteriaSummary ||
                      Object.entries(p4.acceptanceCriteria).map(([k, v]) => `${k}: ${v}`).join('; '),
                  });
                  toast('Imported Phase 1–4 artifacts');
                };

                return (
                  <div className="space-y-4 text-xs">
                    {/* Part A: Risk Register */}
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
                      <p className="font-bold text-[#064E3B]">Part A — Interactive Risk Register</p>
                      <div className="flex flex-wrap gap-1">
                        {PHASE4_SEEDED_RISKS.map((rk) => (
                          <button
                            key={rk}
                            type="button"
                            onClick={() => {
                              if (p4.riskRegister.some((x) => x.risk === rk)) return;
                              p4.addRiskRow({ id: `rk_${Date.now()}_${rk}`, risk: rk, probability: 'Medium', impact: 'High', mitigation: '', owner: 'PM' });
                            }}
                            className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[11px] cursor-pointer hover:border-[#0F766E]"
                          >
                            + {rk}
                          </button>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <input value={customRiskName} onChange={(e) => setCustomRiskName(e.target.value)} placeholder="Custom risk..." className="flex-1 rounded border border-slate-200 bg-white px-2.5 py-1" />
                        <button
                          type="button"
                          onClick={() => {
                            if (!customRiskName.trim()) return;
                            p4.addRiskRow({ id: `rk_${Date.now()}`, risk: customRiskName.trim(), probability: '', impact: '', mitigation: '', owner: '' });
                            setCustomRiskName('');
                          }}
                          className="px-3 py-1 rounded bg-[#064E3B] text-white font-bold cursor-pointer"
                        >
                          Add Risk
                        </button>
                      </div>
                      {p4.riskRegister.map((r) => (
                        <div key={r.id} className="grid grid-cols-1 sm:grid-cols-5 gap-1.5 bg-white border border-slate-200 rounded-lg p-2 items-center">
                          <span className="font-bold">{r.risk}</span>
                          <select value={r.probability} onChange={(e) => p4.updateRiskRow(r.id, { probability: e.target.value as typeof r.probability })} className="rounded border border-slate-200 p-1">
                            <option value="">Prob...</option><option value="Low">Low</option><option value="Medium">Medium</option><option value="High">High</option>
                          </select>
                          <select value={r.impact} onChange={(e) => p4.updateRiskRow(r.id, { impact: e.target.value as typeof r.impact })} className="rounded border border-slate-200 p-1">
                            <option value="">Impact...</option><option value="Low">Low</option><option value="Medium">Medium</option><option value="High">High</option>
                          </select>
                          <input placeholder="Mitigation..." value={r.mitigation} onChange={(e) => p4.updateRiskRow(r.id, { mitigation: e.target.value })} className="rounded border border-slate-200 px-2 py-1" />
                          <div className="flex gap-1">
                            <input placeholder="Owner" value={r.owner} onChange={(e) => p4.updateRiskRow(r.id, { owner: e.target.value })} className="w-full rounded border border-slate-200 px-2 py-1" />
                            <button type="button" onClick={() => p4.removeRiskRow(r.id)} className="text-rose-600 cursor-pointer">×</button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Part B: Acceptance Criteria */}
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
                      <p className="font-bold text-[#064E3B]">Part B — Observable Acceptance Criteria</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {PHASE4_ACCEPTANCE_AREAS.map((a) => (
                          <label key={a.id} className="space-y-0.5">
                            <span className="font-semibold text-slate-700">{a.label}</span>
                            <input
                              type="text"
                              placeholder={a.placeholder}
                              value={p4.acceptanceCriteria[a.id] ?? ''}
                              onChange={(e) => p4.setAcceptanceCriterion(a.id, e.target.value)}
                              className="w-full rounded border border-slate-200 bg-white px-2.5 py-1"
                            />
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Part C: 18-Section Execution Plan Builder */}
                    <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-3">
                      <div className="flex flex-wrap justify-between items-center gap-2">
                        <span className="font-bold text-slate-900">
                          Part C — Execution Plan Builder ({ep.approvalStatus})
                        </span>
                        <button type="button" onClick={importAll} className="px-3 py-1 rounded-lg bg-slate-100 border border-slate-300 font-bold cursor-pointer">
                          Import My Phase 1–4 Artifacts
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {(
                          [
                            ['projectBackground', '1. Project Background'],
                            ['charterReference', '2. Approved Project Charter Ref'],
                            ['feasibilityReference', '3. Approved Feasibility Ref'],
                            ['toBeProcessSummary', '4. To-Be Process Map Summary'],
                            ['autonomySummary', '5. Human–AI Responsibility Matrix'],
                            ['workflowArchitecture', '6. Workflow Architecture'],
                            ['aiInstructionsConstraints', '7. AI Instructions & Constraints'],
                            ['wbsSummary', '8. Work Breakdown Structure'],
                            ['raciSummary', '9. RACI Matrix'],
                            ['resourceAllocation', '10. Resource Allocation'],
                            ['projectTimeline', '11. Project Timeline'],
                            ['dependencies', '12. Dependencies'],
                            ['riskRegisterSummary', '13. Risk Register'],
                            ['acceptanceCriteriaSummary', '14. Acceptance Criteria'],
                            ['testingApproach', '15. Testing Approach'],
                            ['pilotScope', '16. Pilot Scope'],
                            ['communicationPlan', '17. Stakeholder Communication Plan'],
                          ] as const
                        ).map(([k, lbl]) => (
                          <label key={k} className="space-y-0.5">
                            <span className="font-bold text-slate-700">{lbl}</span>
                            <input
                              type="text"
                              value={ep[k]}
                              onChange={(e) => p4.updateExecutionPlan({ [k]: e.target.value })}
                              className="w-full rounded border border-slate-200 px-2.5 py-1"
                            />
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      {PHASE4_MCQS.filter((m) => m.scene === 8).map((q) => (
                        <Phase4McqCard key={q.id} q={q} />
                      ))}
                    </div>

                    <div className="flex flex-wrap justify-between items-center gap-2 pt-2 border-t border-slate-200">
                      <button
                        type="button"
                        onClick={() => {
                          p4.savePlanDraft();
                          toast('Execution Plan draft saved');
                        }}
                        className="px-4 py-2 rounded-xl border border-slate-300 bg-white font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" />
                        Save Draft
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          p4.submitExecutionPlan();
                          p4.openDrawer('execution_approval');
                        }}
                        className="px-5 py-2 rounded-xl bg-[#FFD43B] text-slate-900 font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        Present Execution Plan (Scene 09)
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 09: APPROVAL OR REVISION */}
              {p4.activeDrawer === 'execution_approval' && (() => {
                const rubric = p4.planRubric;
                if (!rubric) return null;
                return (
                  <div className="space-y-4">
                    {!rubric.approved ? (
                      <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 space-y-2 text-xs text-amber-950">
                        <p className="font-bold flex items-center gap-1.5 text-sm">
                          <AlertTriangle className="w-4 h-4 text-amber-700" />
                          Ravi, Ankit &amp; Sneha: Execution Plan Returned for Revision ({rubric.total}/20 pts)
                        </p>
                        <ul className="list-disc pl-5 space-y-1">
                          {rubric.missingFeedback.map((fb, idx) => <li key={idx}>{fb}</li>)}
                        </ul>
                        <button
                          type="button"
                          onClick={() => p4.openDrawer('risk_plan_builder')}
                          className="mt-2 px-4 py-2 rounded-xl bg-[#064E3B] text-white font-bold text-xs cursor-pointer"
                        >
                          Return to Execution Plan Builder
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 space-y-2 text-xs">
                          <p className="font-bold text-[#064E3B] text-sm flex items-center gap-2">
                            <ClipboardCheck className="w-5 h-5" />
                            Execution Plan Approved ({rubric.total}/20 pts)
                          </p>
                          <p className="text-slate-800 leading-relaxed">
                            “Your execution plan has been approved. You have successfully translated a business problem into a technically feasible solution and a structured implementation plan. Now it is time to build the solution, test it against real business scenarios, evaluate its performance and demonstrate its value.”
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => p4.openDrawer('phase4_complete')}
                          className="px-5 py-2.5 rounded-xl bg-[#FFD43B] text-slate-900 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                        >
                          Open Phase 4 Completion &amp; Deliverables
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* SCENE 09: PHASE 4 COMPLETE */}
              {p4.activeDrawer === 'phase4_complete' && (
                <div className="space-y-4">
                  <div className="bg-gradient-to-br from-[#064E3B] to-[#0F766E] text-white rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1 max-w-xl">
                      <div className="inline-flex items-center gap-1.5 text-[#FFD43B] text-xs font-bold">
                        <Award className="w-4 h-4" />
                        Phase 4 Complete · {learnerName}
                      </div>
                      <p className="text-sm font-medium text-emerald-50">
                        Approved AI Transformation Project Execution Plan ready for Phase 5 n8n implementation.
                      </p>
                    </div>
                    <div className="bg-white/10 rounded-xl px-4 py-2.5 text-center">
                      <p className="text-[10px] uppercase text-emerald-200">Phase 4 Score</p>
                      <p className="text-2xl font-extrabold text-[#FFD43B]">{totals.total} / 100</p>
                      <p className="text-[10px]">{totals.band}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500">Plan &amp; Eng (Q1–Q9)</span>
                      <p className="font-bold text-base">{totals.planningEngineeringPoints} / 20</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500">To-Be/Resp (Q10–Q18)</span>
                      <p className="font-bold text-base">{totals.toBeRespMcqPoints} / 20</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500">Decisions (Q19–Q24)</span>
                      <p className="font-bold text-base">{totals.decisionsMcqPoints} / 10</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500">WBS/RACI (Q25–Q30)</span>
                      <p className="font-bold text-base">{totals.wbsRaciMcqPoints} / 12</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500">Practicals Q31–Q33*</span>
                      <p className="font-bold text-base">{totals.practicalPoints} / 38</p>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    *Practical scores (Q31: {totals.q31Points}/10 · Q32: {totals.q32Points}/8 · Q33: {totals.q33Points}/20) are provisional pending instructor review.
                  </p>

                  {p4.planRubric && (
                    <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-3 text-xs flex items-start gap-2">
                      <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                      <span>
                        <strong>Instructor Qualitative Review:</strong>{' '}
                        {p4.planRubric.flaggedForInstructorReview.join(' & ')} are flagged for manual facilitator review.
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {PHASE4_CERTIFICATIONS.map((c) => (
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
                        const res = useNorthstarPhase5Store.getState().enterPhase5(false);
                        if (res.entered) p4.closeDrawer();
                      }}
                      className="px-4 py-2 rounded-xl bg-[#064E3B] text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <ArrowRight className="w-4 h-4 text-[#FFD43B]" />
                      Start Phase 5 — Build &amp; Testing (n8n)
                    </button>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => downloadNorthstarPhase4Pdf(p4, learnerName)}
                        className="px-4 py-2 rounded-xl bg-[#FFD43B] text-slate-900 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        Download Phase 4 Execution Plan PDF
                      </button>
                      <button
                        type="button"
                        onClick={p4.resetPhase4}
                        className="px-3 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reset Phase 4
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* NOTES & PHASES 1-3 REFERENCE */}
              {p4.activeDrawer === 'p4_notes_drawer' && (
                <div className="space-y-3">
                  <div className="flex gap-2 border-b border-slate-200 pb-2">
                    <button type="button" onClick={() => setRefTab('p4_notes')} className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${refTab === 'p4_notes' ? 'bg-[#064E3B] text-white' : 'bg-slate-100 text-slate-700'}`}>
                      Phase 4 Notes ({p4.notes.length})
                    </button>
                    <button type="button" onClick={() => setRefTab('p1_p3_ref')} className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${refTab === 'p1_p3_ref' ? 'bg-[#064E3B] text-white' : 'bg-slate-100 text-slate-700'}`}>
                      <BookOpen className="w-3.5 h-3.5" />
                      Phases 1–3 Deliverables Reference
                    </button>
                  </div>
                  {refTab === 'p4_notes' ? (
                    <div className="space-y-2 text-xs">
                      <div className="flex gap-2">
                        <input value={newNote} onChange={(e) => setNewNote(e.target.value)} placeholder="Add Phase 4 planning note..." className="flex-1 rounded-xl border border-slate-200 px-3 py-2" />
                        <button type="button" onClick={() => { if (!newNote.trim()) return; p4.addNote('PM Planning Note', newNote.trim()); setNewNote(''); }} className="px-4 py-2 rounded-xl bg-[#064E3B] text-white font-bold cursor-pointer">Add</button>
                      </div>
                      {p4.notes.map((n) => (
                        <div key={n.id} className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 flex justify-between">
                          <div><span className="text-[10px] font-mono font-bold text-[#0F766E]">{n.source}</span><p>{n.text}</p></div>
                          <button type="button" onClick={() => p4.removeNote(n.id)} className="text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-2 text-xs">
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                        <p className="font-bold text-[#064E3B]">Phase 1 As-Is Process Map</p>
                        {PHASE1_PROCESS_MAP_ROWS.map((r) => <p key={r.key}>• {r.label}: {p1.processMap[r.key].exactTask || '—'}</p>)}
                      </div>
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                        <p className="font-bold text-[#064E3B]">Phase 2 Charter ({p2.charter.approvalStatus})</p>
                        <p>{p2.charter.problemStatement || '—'}</p>
                      </div>
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                        <p className="font-bold text-[#064E3B]">Phase 3 Feasibility ({p3.report.approvalStatus})</p>
                        <p>{p3.report.recommendedTechnology || '—'}</p>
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
