import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Database,
  Download,
  ExternalLink,
  FileJson,
  Lock,
  NotebookPen,
  PauseCircle,
  Play,
  Plus,
  RotateCcw,
  Send,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  PHASE5_BRANCH_PATHS,
  PHASE5_CERTIFICATIONS,
  PHASE5_HITL_SCENARIOS,
  PHASE5_HYPOTHETICAL_MODELS,
  PHASE5_MCQS,
  PHASE5_N8N_CONCEPTS,
  PHASE5_READINESS_CHECKLIST,
  PHASE5_SAMPLE_INTAKE_PAYLOAD,
  PHASE5_SYNTHETIC_DATASETS,
  PHASE5_TEST_CASES,
  PHASE5_UAT_CHECKLIST,
  Phase5Mcq,
  Phase5McqOptionKey,
} from '../data/northstarPhase5Data';
import { useNorthstarPhase2Store } from '../store/useNorthstarPhase2Store';
import { useNorthstarPhase3Store } from '../store/useNorthstarPhase3Store';
import { useNorthstarPhase4Store } from '../store/useNorthstarPhase4Store';
import {
  DefectItem,
  TestCaseExecutionRecord,
  computePhase5Totals,
  useNorthstarPhase5Store,
} from '../store/useNorthstarPhase5Store';
import { useNorthstarPhase6Store } from '../store/useNorthstarPhase6Store';
import { isCohortPhaseUnlocked, subscribeCohortState } from '../store/cohortSync';
import { useSimulationStore } from '../store/useSimulationStore';
import { downloadNorthstarPhase5Pdf } from '../utils/northstarPhase5Pdf';

const Phase5McqCard: React.FC<{ q: Phase5Mcq }> = ({ q }) => {
  const ans = useNorthstarPhase5Store((s) => s.mcqAnswers[q.id]);
  const submitMcq = useNorthstarPhase5Store((s) => s.submitMcq);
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
        {(['A', 'B', 'C', 'D'] as Phase5McqOptionKey[]).map((key) => {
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

function downloadJsonFile(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const NorthstarPhase5Overlay: React.FC = () => {
  const activeProject = useSimulationStore((s) => s.activeProject);
  const learnerName =
    useSimulationStore((s) => s.playerCustomization.displayName) || 'PM Learner';
  const interactWithCharacter = useSimulationStore((s) => s.interactWithCharacter);

  const p2 = useNorthstarPhase2Store();
  const p3 = useNorthstarPhase3Store();
  const p4 = useNorthstarPhase4Store();
  const p5 = useNorthstarPhase5Store();
  const p6Active = useNorthstarPhase6Store((s) => s.phase6Active);
  const totals = computePhase5Totals(p5);

  const [newNote, setNewNote] = useState('');
  const [refTab, setRefTab] = useState<'p5_notes' | 'p1_p4_ref'>('p5_notes');
  const [simPayloadText, setSimPayloadText] = useState(
    JSON.stringify(PHASE5_SAMPLE_INTAKE_PAYLOAD, null, 2)
  );
  const [simResult, setSimResult] = useState<string | null>(null);
  const [defectDesc, setDefectDesc] = useState('');
  const [defectSev, setDefectSev] = useState<DefectItem['severity']>('High');
  const [defectAction, setDefectAction] = useState('');
  const [cohortTick, setCohortTick] = useState(0);
  const [pillTopOffset, setPillTopOffset] = useState(124);

  useEffect(() => subscribeCohortState(() => setCohortTick((n) => n + 1)), []);

  useEffect(() => {
    if (typeof window === 'undefined' || activeProject !== 'northstar' || !p5.phase5Active || p6Active) return;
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
  }, [activeProject, p5.phase5Active, p6Active, p5.scene]);

  void cohortTick;
  const p6CohortUnlocked = isCohortPhaseUnlocked(6);
  const p6StoreLocked = useNorthstarPhase6Store((s) => s.phase6Locked);
  const p6LockedByInstructor = p5.phase6Locked || p6StoreLocked || !p6CohortUnlocked;
  const canEnterPhase6 =
    p5.instructorReviewed &&
    p5.uatOutcome === 'Approved for controlled pilot' &&
    !p6LockedByInstructor;
  const phase6BlockReason =
    !p5.instructorReviewed || p5.uatOutcome !== 'Approved for controlled pilot'
      ? 'Phase 5 UAT requires instructor verification of critical governance tests first.'
      : p6LockedByInstructor
        ? 'Phase 6 is locked by your instructor. Wait for your instructor to unlock it.'
        : 'Go to Phase 6';

  if (activeProject !== 'northstar' || !p5.phase5Active || p6Active) return null;

  const handleNextStep = () => {
    const map: Record<number, () => void> = {
      1: () => {
        interactWithCharacter('ravi');
        p5.openDrawer('exec_kickoff');
      },
      2: () => {
        interactWithCharacter('karan');
        p5.openDrawer('n8n_env');
      },
      3: () => p5.openDrawer('intake_build'),
      4: () => p5.openDrawer('llm_structured'),
      5: () => p5.openDrawer('business_systems'),
      6: () => p5.openDrawer('conditional_branching'),
      7: () => {
        interactWithCharacter('priya');
        p5.openDrawer('hitl_governance');
      },
      8: () => p5.openDrawer('testing_lab'),
      9: () => {
        interactWithCharacter('ravi');
        p5.openDrawer('mid_project_challenge');
      },
      10: () => p5.openDrawer(p5.uatOutcome === 'Approved for controlled pilot' ? 'phase5_complete' : 'uat_demo'),
    };
    (map[p5.scene] ?? map[1])();
  };

  const nextLabels: Record<number, string> = {
    1: 'Execution Kickoff (Ravi)',
    2: 'n8n Dev Environment (Ankit)',
    3: 'Build Complaint Intake',
    4: 'LLM & Structured Output',
    5: 'Connect Business Systems',
    6: 'Conditional Branching',
    7: 'HITL Governance (Meera)',
    8: 'Workflow Testing Lab (TC01–08)',
    9: 'Mid-Project Challenge (Ravi)',
    10: 'UAT & n8n JSON Submission',
  };

  const runSimulatedPayloadTest = () => {
    try {
      const obj = JSON.parse(simPayloadText) as Record<string, unknown>;
      const missing = ['complaint_id', 'customer_id', 'complaint_text', 'transaction_reference'].filter(
        (k) => !obj[k] || String(obj[k]).trim() === ''
      );
      if (missing.length > 0) {
        setSimResult(
          `[SIMULATION ONLY — NOT LIVE n8n] Validation Failed: Missing ${missing.join(', ')}. Route to Path B (Missing-Info Handler).`
        );
        p5.updateIntakeAnswer({ testedInvalid: true });
      } else {
        setSimResult(
          `[SIMULATION ONLY — NOT LIVE n8n] Valid Intake Payload (${obj.complaint_id}). Ready for LLM classification.`
        );
      }
    } catch {
      setSimResult('[SIMULATION ONLY — NOT LIVE n8n] Malformed JSON syntax. Route to Error Handler.');
      p5.updateIntakeAnswer({ testedInvalid: true });
    }
  };

  const criticalGovernanceUnresolved = PHASE5_TEST_CASES.filter((t) => t.isCriticalGovernance).some((t) => {
    const rec = p5.testCases[t.id];
    const hasPass = rec.status === 'Pass (Learner Reported)' || rec.retestStatus === 'Passed Retest';
    const hasEvidence = rec.actualResult.trim().length >= 6 && rec.evidence.trim().length >= 4;
    return !hasPass || !hasEvidence;
  });

  const tcList = Object.values(p5.testCases);
  const passedCount = tcList.filter(
    (t) => t.status === 'Pass (Learner Reported)' || t.retestStatus === 'Passed Retest'
  ).length;
  const unresolvedDefects = p5.defects.filter(
    (d) => d.status !== 'Resolved' && d.status !== 'Closed'
  ).length;

  return (
    <>
      {p5.phase5Paused && (
        <div className="fixed top-0 inset-x-0 z-50 bg-amber-400 text-slate-950 px-4 py-1.5 text-xs font-bold flex items-center justify-center gap-2 shadow">
          <PauseCircle className="w-4 h-4" />
          Phase 5 Paused by Instructor — Please wait for the facilitator to resume.
        </div>
      )}

      {/* Non-overlapping Top-Center Phase 5 Pill */}
      <div
        data-testid="phase5-action-pill"
        style={{ top: `${pillTopOffset}px` }}
        className="fixed left-1/2 -translate-x-1/2 z-30 w-[calc(100%-1.5rem)] max-w-4xl flex flex-wrap items-center justify-center gap-2 bg-white/95 backdrop-blur-md border border-[#064E3B]/20 shadow-lg rounded-2xl px-3 py-1.5"
      >
        {p5.practiceMode && (
          <span className="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[10px] font-extrabold uppercase tracking-wider">
            Practice Mode (Prior Phase Unapproved)
          </span>
        )}
        <span className="px-2.5 py-1 rounded-lg bg-[#064E3B] text-[#FFD43B] text-[11px] font-bold">
          Phase 5 · Scene {String(p5.scene).padStart(2, '0')}
        </span>
        <span className="text-xs font-bold text-slate-800 px-1">
          Score: {totals.total}/100
          {totals.pendingInstructorMarks > 0 && ` (Prov: ${totals.provisionalTotal})`}
        </span>
        <button
          type="button"
          onClick={handleNextStep}
          className="px-3.5 py-1.5 rounded-xl bg-[#FFD43B] hover:bg-amber-300 text-slate-900 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          {nextLabels[p5.scene] ?? 'Continue Phase 5'}
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => p5.openDrawer('p5_notes_drawer')}
          className="px-3 py-1.5 rounded-xl border border-slate-200 hover:border-[#0F766E] text-slate-700 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
        >
          <NotebookPen className="w-3.5 h-3.5 text-[#0F766E]" />
          Notes &amp; P1–4 Ref ({p5.notes.length})
        </button>
        <button
          type="button"
          onClick={p5.exitToPhase4}
          className="px-2.5 py-1 rounded-lg border border-slate-200 hover:border-[#0F766E] text-slate-600 text-[11px] font-semibold cursor-pointer"
        >
          Phase 4
        </button>
        <button
          type="button"
          disabled={!canEnterPhase6}
          title={phase6BlockReason}
          onClick={() => {
            if (!canEnterPhase6) return;
            const res = useNorthstarPhase6Store.getState().enterPhase6(false);
            if (res.entered) p5.closeDrawer();
          }}
          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 ${
            canEnterPhase6
              ? 'bg-[#064E3B] text-[#FFD43B] cursor-pointer'
              : 'bg-slate-200 text-slate-500 cursor-not-allowed'
          }`}
        >
          Go to Phase 6
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>

      {/* Modal Drawer */}
      {p5.activeDrawer && (
        <div className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-5xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="px-5 py-3.5 bg-[#064E3B] text-white flex items-center justify-between gap-3 shrink-0">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#FFD43B]">
                  Northstar Bank · Phase 5 — AI Workflow Development &amp; Testing (n8n)
                </span>
                <h2 className="text-base font-bold">
                  {p5.activeDrawer === 'exec_kickoff' && 'Scene 01 · Project Execution Kickoff (Ravi Menon)'}
                  {p5.activeDrawer === 'n8n_env' && 'Scene 02 · Development Environment & n8n (Ankit Rao)'}
                  {p5.activeDrawer === 'intake_build' && 'Scene 03 · Building Complaint Intake'}
                  {p5.activeDrawer === 'llm_structured' && 'Scene 04 · LLM Integration & Structured Output'}
                  {p5.activeDrawer === 'business_systems' && 'Scene 05 · Connecting Business Systems & Datasets'}
                  {p5.activeDrawer === 'conditional_branching' && 'Scene 06 · Conditional Branching & Business Logic'}
                  {p5.activeDrawer === 'hitl_governance' && 'Scene 07 · Human-in-the-Loop Governance (Meera Iyer)'}
                  {p5.activeDrawer === 'testing_lab' && 'Scene 08 · Workflow Testing Lab & Defect Register'}
                  {p5.activeDrawer === 'mid_project_challenge' && 'Scene 09 · Unexpected Project Challenge (API Delay & Cost)'}
                  {p5.activeDrawer === 'uat_demo' && 'Scene 10 · UAT, n8n JSON Validation & Stakeholder Demo'}
                  {p5.activeDrawer === 'phase5_complete' && 'Scene 10 · Phase 5 Complete & Pilot Readiness Report'}
                  {p5.activeDrawer === 'p5_notes_drawer' && 'Phase 5 Notes & Phases 1–4 Deliverables Reference'}
                </h2>
              </div>
              <button
                type="button"
                onClick={p5.closeDrawer}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 overflow-y-auto space-y-4 flex-1 text-slate-800 text-xs">
              {/* SCENE 01 */}
              {p5.activeDrawer === 'exec_kickoff' && (() => {
                const s1Mcqs = PHASE5_MCQS.filter((m) => m.scene === 1);
                const ready = s1Mcqs.every((m) => Boolean(p5.mcqAnswers[m.id]?.isCorrectLatest));
                return (
                  <div className="space-y-4">
                    <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 space-y-1">
                      <p className="font-bold text-[#064E3B]">Ravi Menon · Delivery Head Cabin:</p>
                      <p>
                        “Your execution plan has been approved. We now know what we need to build, who is responsible, and how success will be measured. It is time to move from planning to execution. Work with Ankit and develop our first functional AI workflow for routine duplicate-transaction complaints.”
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                      <p><strong>Project Charter (P2):</strong> {p2.charter.projectName} ({p2.charter.approvalStatus})</p>
                      <p><strong>Feasibility (P3):</strong> {p3.report.recommendedTechnology || 'API + LLM + Rules + HITL'}</p>
                      <p><strong>To-Be &amp; Workflow (P4):</strong> {p4.toBeStages.length} To-Be stages · {p4.workflowNodes.length} workflow nodes</p>
                      <p><strong>WBS &amp; Timeline (P4):</strong> {p4.wbsItems.length} work packages · {p4.timelineTasks.length} timeline tasks</p>
                    </div>
                    <div className="space-y-2.5">{s1Mcqs.map((q) => <Phase5McqCard key={q.id} q={q} />)}</div>
                    <div className="flex justify-end pt-2 border-t border-slate-200">
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => {
                          p5.unlockScene(2);
                          p5.openDrawer('n8n_env');
                        }}
                        className={`px-5 py-2 rounded-xl font-bold flex items-center gap-1.5 ${
                          ready ? 'bg-[#FFD43B] text-slate-900 cursor-pointer' : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        Go to n8n Environment (Scene 02)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 02 */}
              {p5.activeDrawer === 'n8n_env' && (() => {
                const s2Mcqs = PHASE5_MCQS.filter((m) => m.scene === 2);
                const ready =
                  s2Mcqs.every((m) => Boolean(p5.mcqAnswers[m.id]?.isCorrectLatest)) &&
                  p5.readinessChecks.length >= 4;
                return (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                      <div>
                        <p className="font-bold text-[#064E3B]">n8n Workflow Orchestration Environment</p>
                        <p className="text-[11px] text-slate-500">Do not share API keys with the simulation; store credentials inside n8n.</p>
                      </div>
                      <a
                        href={p5.n8nUrl || 'http://localhost:5678'}
                        target="_blank"
                        rel="noreferrer"
                        className="px-4 py-2 rounded-xl bg-[#064E3B] text-white font-bold inline-flex items-center gap-1.5"
                      >
                        Open n8n ({p5.n8nUrl})
                        <ExternalLink className="w-3.5 h-3.5 text-[#FFD43B]" />
                      </a>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {PHASE5_N8N_CONCEPTS.map((c) => (
                        <div key={c.term} className="bg-white border border-slate-200 rounded-xl p-3">
                          <p className="font-bold text-[#064E3B]">{c.term}</p>
                          <p className="text-[11px] text-slate-600 mt-0.5">{c.detail}</p>
                        </div>
                      ))}
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1.5">
                      <p className="font-bold text-slate-900">Development-Readiness Checklist ({p5.readinessChecks.length}/6):</p>
                      {PHASE5_READINESS_CHECKLIST.map((item) => {
                        const on = p5.readinessChecks.includes(item);
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => p5.toggleReadinessCheck(item)}
                            className={`w-full text-left p-2 rounded-lg border flex items-center gap-2 cursor-pointer ${
                              on ? 'bg-emerald-50 border-[#064E3B] text-[#064E3B] font-semibold' : 'bg-white border-slate-200'
                            }`}
                          >
                            <CheckCircle2 className={`w-4 h-4 shrink-0 ${on ? 'text-[#064E3B]' : 'text-slate-300'}`} />
                            <span>{item}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="space-y-2.5">{s2Mcqs.map((q) => <Phase5McqCard key={q.id} q={q} />)}</div>

                    <div className="flex justify-end pt-2 border-t border-slate-200">
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => {
                          p5.unlockScene(3);
                          p5.openDrawer('intake_build');
                        }}
                        className={`px-5 py-2 rounded-xl font-bold flex items-center gap-1.5 ${
                          ready ? 'bg-[#FFD43B] text-slate-900 cursor-pointer' : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        Build Complaint Intake (Scene 03)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 03: COMPLAINT INTAKE */}
              {p5.activeDrawer === 'intake_build' && (() => {
                const s3Mcqs = PHASE5_MCQS.filter((m) => m.scene === 3);
                const ready =
                  p5.intakeValidationAnswer.requiredFields.trim().length >= 6 &&
                  p5.intakeValidationAnswer.evidenceNote.trim().length >= 6 &&
                  s3Mcqs.every((m) => Boolean(p5.mcqAnswers[m.id]?.isCorrectLatest));
                return (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                      <div>
                        <p className="font-bold text-slate-900">Synthetic Complaint (NS-1001): “I was charged $100 twice for the same transaction.”</p>
                        <p className="text-[11px] text-slate-500">Flow: Trigger → Receive complaint → Validate required fields → Route valid/invalid input.</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => downloadJsonFile('ns1001_sample_intake.json', PHASE5_SAMPLE_INTAKE_PAYLOAD)}
                        className="px-3 py-1.5 rounded-lg bg-[#064E3B] text-white font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download Sample JSON
                      </button>
                    </div>

                    <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-3.5 space-y-2">
                      <p className="font-bold text-amber-950">
                        Simulated Payload Inspector (Simulation Only — Real build must be completed in n8n)
                      </p>
                      <textarea
                        rows={4}
                        value={simPayloadText}
                        onChange={(e) => setSimPayloadText(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 bg-white p-2 font-mono text-[11px]"
                      />
                      <div className="flex flex-wrap gap-2">
                        <button type="button" onClick={runSimulatedPayloadTest} className="px-3 py-1.5 rounded-lg bg-[#0F766E] text-white font-bold flex items-center gap-1 cursor-pointer">
                          <Play className="w-3 h-3" /> Test Valid/Invalid Payload
                        </button>
                        <button
                          type="button"
                          onClick={() => setSimPayloadText('{"complaint_id":"NS-1002","customer_id":"CUSTOMER-DEMO-02","complaint_text":"Charged twice","transaction_reference":""}')}
                          className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 font-semibold cursor-pointer"
                        >
                          Load Missing-Ref Sample
                        </button>
                      </div>
                      {simResult && <p className="font-semibold text-slate-900 bg-white border border-amber-200 rounded-lg p-2">{simResult}</p>}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <label className="space-y-1">
                        <span className="font-bold">Required Intake Fields Identified</span>
                        <input
                          type="text"
                          placeholder="complaint_id, customer_id, complaint_text, transaction_reference"
                          value={p5.intakeValidationAnswer.requiredFields}
                          onChange={(e) => p5.updateIntakeAnswer({ requiredFields: e.target.value })}
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="font-bold">Missing-Info Handling Rule</span>
                        <input
                          type="text"
                          placeholder="Route to Path B analyst/customer follow-up; do not fabricate"
                          value={p5.intakeValidationAnswer.missingHandling}
                          onChange={(e) => p5.updateIntakeAnswer({ missingHandling: e.target.value })}
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5"
                        />
                      </label>
                      <label className="space-y-1 sm:col-span-2">
                        <span className="font-bold">n8n Intake Node Evidence (Execution / Node Note)</span>
                        <input
                          type="text"
                          placeholder="Describe your n8n Webhook + IF Validation setup and test output..."
                          value={p5.intakeValidationAnswer.evidenceNote}
                          onChange={(e) => p5.updateIntakeAnswer({ evidenceNote: e.target.value })}
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5"
                        />
                      </label>
                    </div>

                    <div className="space-y-2.5">
                      {s3Mcqs.map((q) => <Phase5McqCard key={q.id} q={q} />)}
                    </div>

                    <div className="flex justify-end pt-2 border-t border-slate-200">
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => {
                          p5.unlockScene(4);
                          p5.openDrawer('llm_structured');
                        }}
                        className={`px-5 py-2 rounded-xl font-bold flex items-center gap-1.5 ${
                          ready ? 'bg-[#FFD43B] text-slate-900 cursor-pointer' : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        LLM Integration &amp; Structured Output (Scene 04)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 04: LLM & STRUCTURED OUTPUT */}
              {p5.activeDrawer === 'llm_structured' && (() => {
                const s4Mcqs = PHASE5_MCQS.filter((m) => m.scene === 4);
                const ready =
                  Boolean(p5.selectedClassificationModel) &&
                  p5.modelJustification.trim().length >= 10 &&
                  s4Mcqs.every((m) => Boolean(p5.mcqAnswers[m.id]?.isCorrectLatest));
                return (
                  <div className="space-y-4">
                    <div className="bg-slate-900 text-emerald-100 rounded-xl p-3.5 font-mono text-[11px]">
                      <p className="text-[#FFD43B] font-bold mb-1">Required Structured JSON Output Schema:</p>
                      <pre>{`{\n  "complaint_category": "",\n  "transaction_reference": "",\n  "information_complete": true,\n  "risk_level": "",\n  "human_review_required": true\n}`}</pre>
                    </div>

                    {p4.aiInstruction.instructions && (
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                        <p className="font-bold text-[#064E3B]">Retrieved Phase 4 AI Instructions:</p>
                        <p>{p4.aiInstruction.instructions}</p>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                      {PHASE5_HYPOTHETICAL_MODELS.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => p5.setClassificationModel(m.id, p5.modelJustification)}
                          className={`text-left p-3 rounded-xl border cursor-pointer ${
                            p5.selectedClassificationModel === m.id
                              ? 'bg-emerald-50 border-2 border-[#064E3B]'
                              : 'bg-white border-slate-200'
                          }`}
                        >
                          <p className="font-bold text-[#064E3B]">{m.label}</p>
                          <p className="text-[11px] mt-1">Accuracy: {m.accuracy}</p>
                          <p className="text-[11px]">Latency: {m.latency} · {m.costPer1kComplaints}</p>
                        </button>
                      ))}
                    </div>

                    <label className="block space-y-1">
                      <span className="font-bold">Written Justification for Model Choice (accuracy, speed &amp; cost):</span>
                      <input
                        type="text"
                        value={p5.modelJustification}
                        onChange={(e) => p5.setClassificationModel(p5.selectedClassificationModel, e.target.value)}
                        placeholder="Why this model fits routine complaint classification & extraction..."
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5"
                      />
                    </label>

                    <div className="space-y-2.5">{s4Mcqs.map((q) => <Phase5McqCard key={q.id} q={q} />)}</div>

                    <div className="flex justify-end pt-2 border-t border-slate-200">
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => {
                          p5.unlockScene(5);
                          p5.openDrawer('business_systems');
                        }}
                        className={`px-5 py-2 rounded-xl font-bold flex items-center gap-1.5 ${
                          ready ? 'bg-[#FFD43B] text-slate-900 cursor-pointer' : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        Connect Business Systems (Scene 05)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 05: BUSINESS SYSTEMS & SYNTHETIC DATASETS */}
              {p5.activeDrawer === 'business_systems' && (() => {
                const s5Mcqs = PHASE5_MCQS.filter((m) => m.scene === 5);
                const ready =
                  p5.apiIdentification.requestInput.trim().length >= 5 &&
                  p5.apiIdentification.validation.trim().length >= 5 &&
                  s5Mcqs.every((m) => Boolean(p5.mcqAnswers[m.id]?.isCorrectLatest));
                return (
                  <div className="space-y-4">
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
                      <p className="font-bold text-[#064E3B] flex items-center gap-1.5">
                        <Database className="w-4 h-4" />
                        Downloadable Synthetic Datasets (Local Dataset Methodology — No Live Banking API)
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {Object.entries(PHASE5_SYNTHETIC_DATASETS).map(([key, rows]) => (
                          <button
                            key={key}
                            type="button"
                            onClick={() => downloadJsonFile(`northstar_${key}.json`, rows)}
                            className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:border-[#0F766E] font-semibold flex items-center gap-1 cursor-pointer"
                          >
                            <Download className="w-3 h-3 text-[#064E3B]" />
                            {key}.json
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="bg-slate-900 text-emerald-100 rounded-xl p-3 font-mono text-[11px]">
                      <p className="text-[#FFD43B] font-bold">Example Mock API / Dataset Lookup:</p>
                      <p>GET /mock-ledger/transactions?ref=TXN-1001 · Header: Authorization: Bearer &lt;n8n-secret&gt;</p>
                      <p>200 OK → &#123; "primary": "TXN-1001 ($100)", "duplicate": "TXN-1001-DUP ($100, +12s)" &#125; | 404/503 → Route to Error Handler</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(
                        [
                          ['requestInput', 'Request Input (e.g. transaction_reference)'],
                          ['responseData', 'Response Data (settlement & duplicate flags)'],
                          ['auth', 'Required Authentication (n8n credential)'],
                          ['errors', 'Error Conditions (404 Not Found / 503 Timeout)'],
                          ['validation', 'Data Validation Requirements (verify txn matches customer)'],
                        ] as const
                      ).map(([field, lbl]) => (
                        <label key={field} className="space-y-1">
                          <span className="font-bold">{lbl}</span>
                          <input
                            type="text"
                            value={p5.apiIdentification[field]}
                            onChange={(e) => p5.updateApiIdentification({ [field]: e.target.value })}
                            className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5"
                          />
                        </label>
                      ))}
                    </div>

                    <div className="space-y-2.5">{s5Mcqs.map((q) => <Phase5McqCard key={q.id} q={q} />)}</div>

                    <div className="flex justify-end pt-2 border-t border-slate-200">
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => {
                          p5.unlockScene(6);
                          p5.openDrawer('conditional_branching');
                        }}
                        className={`px-5 py-2 rounded-xl font-bold flex items-center gap-1.5 ${
                          ready ? 'bg-[#FFD43B] text-slate-900 cursor-pointer' : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        Conditional Branching (Scene 06)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 06: CONDITIONAL BRANCHING */}
              {p5.activeDrawer === 'conditional_branching' && (() => {
                const s6Mcqs = PHASE5_MCQS.filter((m) => m.scene === 6);
                const ready =
                  p5.branchingConfigDone &&
                  s6Mcqs.every((m) => Boolean(p5.mcqAnswers[m.id]?.isCorrectLatest));
                return (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {PHASE5_BRANCH_PATHS.map((bp) => (
                        <div key={bp.id} className="border border-slate-200 rounded-xl p-3 bg-slate-50">
                          <p className="font-bold text-[#064E3B]">{bp.title}</p>
                          <p className="text-[11px] text-slate-600 mt-1">{bp.steps}</p>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={p5.markBranchingDone}
                      className={`px-4 py-2 rounded-xl font-bold border flex items-center gap-2 cursor-pointer ${
                        p5.branchingConfigDone
                          ? 'bg-emerald-50 border-[#064E3B] text-[#064E3B]'
                          : 'bg-white border-slate-300'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {p5.branchingConfigDone
                        ? 'Confirmed: 4 Conditional Branches Configured in n8n'
                        : 'Confirm 4 Conditional Branches (Routine / Missing / Fraud / Error) Configured in n8n'}
                    </button>

                    <div className="space-y-2.5">{s6Mcqs.map((q) => <Phase5McqCard key={q.id} q={q} />)}</div>

                    <div className="flex justify-end pt-2 border-t border-slate-200">
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => {
                          p5.unlockScene(7);
                          p5.openDrawer('hitl_governance');
                        }}
                        className={`px-5 py-2 rounded-xl font-bold flex items-center gap-1.5 ${
                          ready ? 'bg-[#FFD43B] text-slate-900 cursor-pointer' : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        HITL Governance · Meera Iyer (Scene 07)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 07: HITL GOVERNANCE */}
              {p5.activeDrawer === 'hitl_governance' && (() => {
                const s7Mcqs = PHASE5_MCQS.filter((m) => m.scene === 7);
                const allAssigned = PHASE5_HITL_SCENARIOS.every((s) => Boolean(p5.hitlAssignments[s.id]));
                const fraudBypassed = p5.hitlAssignments.h3 === 'Fully Autonomous (No Approval)';
                const ready =
                  allAssigned &&
                  !fraudBypassed &&
                  s7Mcqs.every((m) => Boolean(p5.mcqAnswers[m.id]?.isCorrectLatest));

                return (
                  <div className="space-y-4">
                    <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3.5">
                      <strong className="text-[#064E3B]">Meera Iyer:</strong> “Reducing processing time is important, but Northstar Bank cannot compromise its controls. Assign where AI assists and where mandatory human approval is enforced.”
                    </div>

                    <div className="space-y-2">
                      {PHASE5_HITL_SCENARIOS.map((sc) => (
                        <div key={sc.id} className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-center bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                          <span className="font-semibold">{sc.scenario}</span>
                          <select
                            value={p5.hitlAssignments[sc.id] ?? ''}
                            onChange={(e) => p5.setHitlAssignment(sc.id, e.target.value)}
                            className="rounded-lg border border-slate-200 bg-white p-1.5"
                          >
                            <option value="">Assign Governance Control...</option>
                            <option value="AI Recommendation + Human Approval">AI Recommendation + Human Approval</option>
                            <option value="Missing-Info Fallback / Analyst Follow-up">Missing-Info Fallback / Analyst Follow-up</option>
                            <option value="Mandatory Human Fraud Specialist">Mandatory Human Fraud Specialist</option>
                            <option value="Error Handler + Manual Fallback">Error Handler + Manual Fallback</option>
                            <option value="Fully Autonomous (No Approval)">Fully Autonomous (No Approval)</option>
                          </select>
                        </div>
                      ))}
                      {fraudBypassed && (
                        <p className="text-rose-700 font-bold">
                          Governance Block: Suspected fraud ($1,200 overseas) cannot be Fully Autonomous. Assign Mandatory Human Fraud Specialist.
                        </p>
                      )}
                    </div>

                    <div className="space-y-2.5">{s7Mcqs.map((q) => <Phase5McqCard key={q.id} q={q} />)}</div>

                    <div className="flex justify-end pt-2 border-t border-slate-200">
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => {
                          p5.unlockScene(8);
                          p5.openDrawer('testing_lab');
                        }}
                        className={`px-5 py-2 rounded-xl font-bold flex items-center gap-1.5 ${
                          ready ? 'bg-[#FFD43B] text-slate-900 cursor-pointer' : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        Workflow Testing Lab (Scene 08)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 08: TESTING LAB & DEFECT REGISTER */}
              {p5.activeDrawer === 'testing_lab' && (
                <div className="space-y-4">
                  {/* Dynamic Testing Dashboard */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500">Test Coverage</span>
                      <p className="text-lg font-bold">{tcList.filter((t) => t.status !== 'Not Run').length} / 8</p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500">Pass Rate (Learner)</span>
                      <p className="text-lg font-bold text-[#064E3B]">{Math.round((passedCount / 8) * 100)}%</p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500">Unresolved Defects</span>
                      <p className="text-lg font-bold text-rose-700">{unresolvedDefects}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500">UAT Readiness</span>
                      <p className={`text-sm font-bold mt-1 ${criticalGovernanceUnresolved ? 'text-amber-700' : 'text-[#064E3B]'}`}>
                        {criticalGovernanceUnresolved ? 'Blocked (Critical Tests)' : 'Ready for Challenge/UAT'}
                      </p>
                    </div>
                  </div>

                  {/* TC01-TC08 Table */}
                  <div className="space-y-2">
                    {PHASE5_TEST_CASES.map((tc) => {
                      const rec = p5.testCases[tc.id];
                      return (
                        <div key={tc.id} className="border border-slate-200 rounded-xl p-3 bg-white space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="font-mono font-bold text-[#064E3B]">{tc.id}</span> ·{' '}
                              <strong>{tc.scenario}</strong>
                              {tc.isCriticalGovernance && (
                                <span className="ml-2 px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 text-[10px] font-bold">
                                  Critical Governance
                                </span>
                              )}
                            </div>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${rec.instructorVerified ? 'bg-emerald-100 text-[#064E3B]' : 'bg-slate-100 text-slate-500'}`}>
                              {rec.instructorVerified ? 'Instructor Verified' : 'Awaiting Instructor Check'}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600">
                            <strong>Input:</strong> <code>{tc.inputPayload}</code>
                            <br />
                            <strong>Expected:</strong> {tc.expectedResult}
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-4 gap-1.5">
                            <input
                              placeholder="Actual result from n8n..."
                              value={rec.actualResult}
                              onChange={(e) => p5.updateTestCase(tc.id, { actualResult: e.target.value })}
                              className="rounded border border-slate-200 px-2 py-1"
                            />
                            <select
                              value={rec.status}
                              onChange={(e) =>
                                p5.updateTestCase(tc.id, { status: e.target.value as TestCaseExecutionRecord['status'] })
                              }
                              className="rounded border border-slate-200 p-1"
                            >
                              <option value="Not Run">Not Run</option>
                              <option value="Pass (Learner Reported)">Pass (Learner Reported)</option>
                              <option value="Fail">Fail</option>
                            </select>
                            <input
                              placeholder="Evidence (Exec ID / note)..."
                              value={rec.evidence}
                              onChange={(e) => p5.updateTestCase(tc.id, { evidence: e.target.value })}
                              className="rounded border border-slate-200 px-2 py-1"
                            />
                            <select
                              value={rec.retestStatus}
                              onChange={(e) =>
                                p5.updateTestCase(tc.id, {
                                  retestStatus: e.target.value as TestCaseExecutionRecord['retestStatus'],
                                })
                              }
                              className="rounded border border-slate-200 p-1"
                            >
                              <option value="Pending">Retest: Pending</option>
                              <option value="Passed Retest">Passed Retest</option>
                              <option value="Failed Retest">Failed Retest</option>
                            </select>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Defect Register */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
                    <p className="font-bold text-[#064E3B]">Defect Register ({p5.defects.length})</p>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                      <input placeholder="Defect description..." value={defectDesc} onChange={(e) => setDefectDesc(e.target.value)} className="sm:col-span-2 rounded border border-slate-200 bg-white px-2 py-1" />
                      <select value={defectSev} onChange={(e) => setDefectSev(e.target.value as DefectItem['severity'])} className="rounded border border-slate-200 bg-white p-1">
                        <option value="Critical">Critical</option><option value="High">High</option><option value="Medium">Medium</option><option value="Low">Low</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          if (!defectDesc.trim()) return;
                          p5.addDefect({
                            id: `DEF-${String(p5.defects.length + 1).padStart(3, '0')}`,
                            description: defectDesc.trim(),
                            severity: defectSev,
                            priority: defectSev === 'Critical' ? 'P0' : 'P1',
                            owner: 'Ankit Rao',
                            status: 'Open',
                            correctiveAction: defectAction || 'Fix & retest',
                            retestResult: 'Pending',
                          });
                          setDefectDesc('');
                          setDefectAction('');
                        }}
                        className="rounded-lg bg-[#064E3B] text-white font-bold flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Log Defect
                      </button>
                    </div>
                    {p5.defects.map((d) => (
                      <div key={d.id} className="bg-white border border-slate-200 rounded-lg p-2 flex flex-wrap items-center justify-between gap-2">
                        <span><strong>{d.id}</strong> [{d.severity}] {d.description}</span>
                        <div className="flex items-center gap-2">
                          <select
                            value={d.status}
                            onChange={(e) => p5.updateDefect(d.id, { status: e.target.value as DefectItem['status'] })}
                            className="rounded border border-slate-200 p-1"
                          >
                            <option value="Open">Open</option><option value="In Progress">In Progress</option><option value="Resolved">Resolved</option><option value="Closed">Closed</option>
                          </select>
                          <button type="button" onClick={() => p5.removeDefect(d.id)} className="text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2.5">
                    {PHASE5_MCQS.filter((m) => m.scene === 8).map((q) => (
                      <Phase5McqCard key={q.id} q={q} />
                    ))}
                  </div>

                  <div className="flex justify-end pt-2 border-t border-slate-200">
                    <button
                      type="button"
                      disabled={!PHASE5_MCQS.filter((m) => m.scene === 8).every((m) => Boolean(p5.mcqAnswers[m.id]?.isCorrectLatest))}
                      onClick={() => {
                        p5.unlockScene(9);
                        p5.openDrawer('mid_project_challenge');
                      }}
                      className={`px-5 py-2 rounded-xl font-bold flex items-center gap-1.5 ${
                        PHASE5_MCQS.filter((m) => m.scene === 8).every((m) => Boolean(p5.mcqAnswers[m.id]?.isCorrectLatest))
                          ? 'bg-[#FFD43B] text-slate-900 cursor-pointer'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      Proceed to Scene 09 (Ravi Menon Alert)
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* SCENE 09: UNEXPECTED PROJECT CHALLENGE */}
              {p5.activeDrawer === 'mid_project_challenge' && (() => {
                const s9Mcqs = PHASE5_MCQS.filter((m) => m.scene === 9);
                const ready =
                  s9Mcqs.every((m) => Boolean(p5.mcqAnswers[m.id]?.isCorrectLatest)) &&
                  p5.challengeUpdates.issueUpdate.trim().length >= 6 &&
                  p5.challengeUpdates.mitigationPlan.trim().length >= 6;
                const estCost =
                  p5.costOptModel === 'Model A'
                    ? (p5.costOptVolume / 1000) * 0.45
                    : p5.costOptModel === 'Model B'
                      ? (p5.costOptVolume / 1000) * 1.8
                      : (p5.costOptVolume / 1000) * 7.5;

                return (
                  <div className="space-y-4">
                    <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 text-amber-950">
                      <p className="font-bold flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 text-amber-700" />
                        Ravi Menon — Mid-Project Escalation:
                      </p>
                      <p className="mt-1">
                        “Northstar’s transaction API approval has been delayed. The client expects a working demonstration within the existing deadline. Finance has also raised concerns about projected AI operating costs.”
                      </p>
                    </div>

                    <div className="space-y-2.5">{s9Mcqs.map((q) => <Phase5McqCard key={q.id} q={q} />)}</div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(
                        [
                          ['issueUpdate', 'Issue Register Update'],
                          ['dependencyUpdate', 'Dependency Register Update'],
                          ['riskUpdate', 'Risk Register Update'],
                          ['scheduleImpact', 'Schedule Impact'],
                          ['stakeholderComm', 'Stakeholder Communication'],
                          ['mitigationPlan', 'Mitigation Plan (Mock Data + Escalation)'],
                        ] as const
                      ).map(([k, lbl]) => (
                        <label key={k} className="space-y-1">
                          <span className="font-bold">{lbl}</span>
                          <input
                            type="text"
                            value={p5.challengeUpdates[k]}
                            onChange={(e) => p5.updateChallenge({ [k]: e.target.value })}
                            className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5"
                          />
                        </label>
                      ))}
                    </div>

                    <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-2">
                      <p className="font-bold text-[#064E3B]">Hypothetical Token Cost Optimization (Safeguards Retained)</p>
                      <div className="flex flex-wrap items-center gap-3">
                        <label className="flex items-center gap-1.5">
                          <span>Volume/mo:</span>
                          <input
                            type="number"
                            min={100}
                            value={p5.costOptVolume}
                            onChange={(e) => p5.setCostOpt(Math.max(0, Number(e.target.value) || 0), p5.costOptModel)}
                            className="w-24 rounded border border-slate-200 px-2 py-1 font-mono"
                          />
                        </label>
                        <select
                          value={p5.costOptModel}
                          onChange={(e) => p5.setCostOpt(p5.costOptVolume, e.target.value)}
                          className="rounded border border-slate-200 p-1"
                        >
                          {PHASE5_HYPOTHETICAL_MODELS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
                        </select>
                        <span className="font-mono font-bold text-[#064E3B]">
                          Est. ${estCost.toFixed(2)}/mo (illustrative)
                        </span>
                      </div>
                    </div>

                    <div className="flex justify-end pt-2 border-t border-slate-200">
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => {
                          p5.unlockScene(10);
                          p5.openDrawer('uat_demo');
                        }}
                        className={`px-5 py-2 rounded-xl font-bold flex items-center gap-1.5 ${
                          ready ? 'bg-[#FFD43B] text-slate-900 cursor-pointer' : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        UAT &amp; Stakeholder Demo (Scene 10)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* SCENE 10: UAT & n8n JSON SUBMISSION */}
              {p5.activeDrawer === 'uat_demo' && (
                <div className="space-y-4">
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
                    <p className="font-bold text-[#064E3B]">UAT Checklist ({p5.uatChecked.length}/10)</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {PHASE5_UAT_CHECKLIST.map((item) => {
                        const on = p5.uatChecked.includes(item);
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => p5.toggleUatItem(item)}
                            className={`text-left p-2 rounded-lg border flex items-center gap-2 cursor-pointer ${
                              on ? 'bg-emerald-50 border-[#064E3B] text-[#064E3B] font-semibold' : 'bg-white border-slate-200'
                            }`}
                          >
                            <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${on ? 'text-[#064E3B]' : 'text-slate-300'}`} />
                            <span>{item}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* n8n JSON Upload & Graph Reachability Validator */}
                  <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-slate-900 flex items-center gap-1.5">
                        <FileJson className="w-4 h-4 text-[#064E3B]" />
                        Upload or Paste Exported n8n Workflow JSON
                      </span>
                      <label className="px-3 py-1.5 rounded-lg bg-[#064E3B] text-white font-bold flex items-center gap-1.5 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        Upload .json File
                        <input
                          type="file"
                          accept=".json,application/json"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const reader = new FileReader();
                            reader.onload = () => {
                              if (typeof reader.result === 'string') {
                                p5.uploadN8nJson(reader.result);
                              }
                            };
                            reader.readAsText(file);
                          }}
                        />
                      </label>
                    </div>
                    <textarea
                      rows={4}
                      value={p5.uploadedN8nJson}
                      onChange={(e) => p5.uploadN8nJson(e.target.value)}
                      placeholder='Paste your exported n8n workflow JSON ({ "nodes": [...], "connections": {...} })...'
                      className="w-full rounded-lg border border-slate-200 p-2 font-mono text-[11px]"
                    />
                    {p5.n8nValidation && (
                      <div className={`p-3 rounded-xl border space-y-1 ${p5.n8nValidation.validStaticArchitecture ? 'bg-emerald-50 border-emerald-200 text-[#064E3B]' : 'bg-rose-50 border-rose-200 text-rose-900'}`}>
                        <p className="font-bold">
                          Static Graph Validation: {p5.n8nValidation.validStaticArchitecture ? 'VALID' : 'ISSUES DETECTED'} ({p5.n8nValidation.score}/10 pts) · Nodes: {p5.n8nValidation.nodeCount} · Reachable: {p5.n8nValidation.reachableCount}
                        </p>
                        <p className="text-[11px] font-semibold">{p5.n8nValidation.verificationDisclaimer}</p>
                        {p5.n8nValidation.staticChecksFailed.map((f) => <p key={f}>✗ {f}</p>)}
                        {p5.n8nValidation.staticChecksPassed.map((ok) => <p key={ok}>✓ {ok}</p>)}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <label className="space-y-1">
                      <span className="font-bold">Workflow Demonstration Evidence (Execution IDs / Video / Notes)</span>
                      <textarea
                        rows={2}
                        value={p5.demoEvidenceText}
                        onChange={(e) => p5.setUatSubmissionFields({ demoEvidenceText: e.target.value })}
                        className="w-full rounded-lg border border-slate-200 p-2"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-bold">Updated Execution Plan Summary</span>
                      <textarea
                        rows={2}
                        value={p5.updatedExecutionPlanSummary}
                        onChange={(e) => p5.setUatSubmissionFields({ updatedExecutionPlanSummary: e.target.value })}
                        className="w-full rounded-lg border border-slate-200 p-2"
                      />
                    </label>
                  </div>

                  {p5.uatSubmitted && (
                    <div className={`p-3.5 rounded-xl border font-semibold ${p5.uatOutcome === 'Approved for controlled pilot' ? 'bg-emerald-50 border-emerald-200 text-[#064E3B]' : 'bg-amber-50 border-amber-300 text-amber-950'}`}>
                      Stakeholder UAT Outcome: <strong>{p5.uatOutcome}</strong>
                      {p5.uatOutcome === 'Not approved — critical requirements unresolved' && (
                        <p className="text-[11px] mt-1 font-normal">
                          Ensure your n8n JSON passes all graph/bypass checks and all critical governance tests (TC02, TC05–TC08) are reported passed/retested with zero open critical defects.
                        </p>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap justify-between items-center gap-2 pt-2 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => p5.submitUatPackage()}
                      className="px-5 py-2 rounded-xl bg-[#FFD43B] text-slate-900 font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Submit UAT Package to Stakeholders
                    </button>
                    {p5.uatOutcome === 'Approved for controlled pilot' && (
                      <button
                        type="button"
                        onClick={() => p5.openDrawer('phase5_complete')}
                        className="px-5 py-2 rounded-xl bg-[#064E3B] text-white font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        Open Phase 5 Completion Screen
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* SCENE 10: PHASE 5 COMPLETE */}
              {p5.activeDrawer === 'phase5_complete' && (
                <div className="space-y-4">
                  <div className="bg-gradient-to-br from-[#064E3B] to-[#0F766E] text-white rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1 max-w-xl">
                      <div className="inline-flex items-center gap-1.5 text-[#FFD43B] text-xs font-bold">
                        <Award className="w-4 h-4" />
                        Phase 5 Complete · {learnerName}
                      </div>
                      <p className="text-sm font-medium text-emerald-50">
                        Your AI workflow has been developed and validated for controlled pilot readiness. In Phase 6, you will focus on deployment, operational monitoring, business impact measurement and project closure.
                      </p>
                    </div>
                    <div className="bg-white/10 rounded-xl px-4 py-2.5 text-center">
                      <p className="text-[10px] uppercase text-emerald-200">
                        {totals.pendingInstructorMarks > 0 ? 'Provisional Score' : 'Final Score'}
                      </p>
                      <p className="text-2xl font-extrabold text-[#FFD43B]">{totals.total} / 100</p>
                      {totals.pendingInstructorMarks > 0 && (
                        <p className="text-[10px]">+{totals.pendingInstructorMarks} pts pending instructor review</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200"><span className="text-slate-500">Kickoff/Tech (Q1–Q8)</span><p className="font-bold text-base">{totals.kickoffTechPoints} / 25</p></div>
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200"><span className="text-slate-500">Impl/Orch (Q9–Q16)</span><p className="font-bold text-base">{totals.implOrchMcqPoints} / 16</p></div>
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200"><span className="text-slate-500">Testing/Def (Q17–Q24)</span><p className="font-bold text-base">{totals.testingMcqPoints + totals.decisionsMcqPoints} / 20</p></div>
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200"><span className="text-slate-500">Build/Tests (Q25–Q26)</span><p className="font-bold text-base">{totals.q25Points + totals.q26Points} / 19</p></div>
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200"><span className="text-slate-500">UAT (Q27)*</span><p className="font-bold text-base">{totals.q27Points} / 20</p></div>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    *92 auto-assessable provisional marks + 8 marks pending instructor verification of critical TC02/TC05–TC08 runs.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {PHASE5_CERTIFICATIONS.map((c) => (
                      <div key={c.id} className="border border-slate-200 rounded-xl p-3">
                        <div className="flex items-center justify-between font-bold">
                          <span>{c.name}</span>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-[#064E3B] text-[10px]">Demonstrated</span>
                        </div>
                        <p className="text-slate-600 mt-1">{c.competencies}</p>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
                    <span className="inline-flex items-center gap-1.5 text-slate-500 font-semibold">
                      <Lock className="w-3.5 h-3.5 text-[#064E3B]" />
                      {p5.phase6Locked
                        ? 'Phase 6 remains locked until instructor authorizes progression'
                        : 'Phase 6 Unlocked by Instructor'}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => downloadNorthstarPhase5Pdf(p5, learnerName)}
                        className="px-4 py-2 rounded-xl bg-[#FFD43B] text-slate-900 font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        Download Phase 5 Report PDF
                      </button>
                      <button
                        type="button"
                        disabled={!canEnterPhase6}
                        title={phase6BlockReason}
                        onClick={() => {
                          if (!canEnterPhase6) return;
                          const res = useNorthstarPhase6Store.getState().enterPhase6(false);
                          if (res.entered) p5.closeDrawer();
                        }}
                        className={`px-4 py-2 rounded-xl font-bold flex items-center gap-1.5 ${
                          canEnterPhase6
                            ? 'bg-[#064E3B] text-[#FFD43B] cursor-pointer'
                            : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        Enter Phase 6 — Deployment
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={p5.resetPhase5}
                        className="px-3 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reset Phase 5
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* NOTES & PHASES 1-4 REFERENCE */}
              {p5.activeDrawer === 'p5_notes_drawer' && (
                <div className="space-y-3">
                  <div className="flex gap-2 border-b border-slate-200 pb-2">
                    <button type="button" onClick={() => setRefTab('p5_notes')} className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer ${refTab === 'p5_notes' ? 'bg-[#064E3B] text-white' : 'bg-slate-100 text-slate-700'}`}>
                      Phase 5 Notes ({p5.notes.length})
                    </button>
                    <button type="button" onClick={() => setRefTab('p1_p4_ref')} className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 cursor-pointer ${refTab === 'p1_p4_ref' ? 'bg-[#064E3B] text-white' : 'bg-slate-100 text-slate-700'}`}>
                      <BookOpen className="w-3.5 h-3.5" />
                      Phases 1–4 Deliverables Reference
                    </button>
                  </div>
                  {refTab === 'p5_notes' ? (
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <input value={newNote} onChange={(e) => setNewNote(e.target.value)} placeholder="Add Phase 5 build/testing note..." className="flex-1 rounded-xl border border-slate-200 px-3 py-2" />
                        <button type="button" onClick={() => { if (!newNote.trim()) return; p5.addNote('PM Build Note', newNote.trim()); setNewNote(''); }} className="px-4 py-2 rounded-xl bg-[#064E3B] text-white font-bold cursor-pointer">Add</button>
                      </div>
                      {p5.notes.map((n) => (
                        <div key={n.id} className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 flex justify-between">
                          <div><span className="text-[10px] font-mono font-bold text-[#0F766E]">{n.source}</span><p>{n.text}</p></div>
                          <button type="button" onClick={() => p5.removeNote(n.id)} className="text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                        <p className="font-bold text-[#064E3B]">Phase 2 Charter: {p2.charter.projectName}</p>
                        <p>{p2.charter.problemStatement || '—'}</p>
                      </div>
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                        <p className="font-bold text-[#064E3B]">Phase 3 Feasibility: {p3.report.recommendedTechnology || '—'}</p>
                      </div>
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                        <p className="font-bold text-[#064E3B]">Phase 4 Execution Plan: {p4.executionPlan.approvalStatus}</p>
                        <p>WBS Items: {p4.wbsItems.length} · Timeline Tasks: {p4.timelineTasks.length}</p>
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
