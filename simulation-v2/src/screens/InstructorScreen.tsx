import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Compass,
  Download,
  FileText,
  KeyRound,
  Lock,
  Play,
  Plus,
  RotateCcw,
  Send,
  ShieldCheck,
  Unlock,
  Users,
} from 'lucide-react';
import {
  CohortSharedState,
  LiveMcqOptionKey,
  SEEDED_MCQS,
  addCustomMcq,
  closeLiveMcq,
  getCohortState,
  pushLiveMcq,
  revealLiveMcq,
  sendMentorFeedback,
  setCohortPhaseLock,
  subscribeCohortState,
} from '../store/cohortSync';
import { useSimulationStore } from '../store/useSimulationStore';
import {
  Phase1DrawerMode,
  Phase1Scene,
  computePhase1Totals,
  useNorthstarPhase1Store,
} from '../store/useNorthstarPhase1Store';
import {
  PHASE1_DECISIONS,
  PHASE1_MCQS,
  PHASE1_PROCESS_MAP_ROWS,
} from '../data/northstarPhase1Data';

const INSTRUCTOR_PASSCODE = 'AIVALYTICS2026';

const PHASE1_SCENES: {
  scene: Phase1Scene;
  code: string;
  title: string;
  subtitle: string;
  drawer: Phase1DrawerMode;
}[] = [
  { scene: 1, code: 'Scene 01', title: 'Assignment Brief', subtitle: 'Kickoff & Role', drawer: null },
  { scene: 2, code: 'Scene 02', title: 'Ravi Menon’s Cabin', subtitle: 'Docs & MCQs 1–2', drawer: 'ravi_docs' },
  { scene: 3, code: 'Scene 03', title: 'Vikram Shah · Finance', subtitle: 'Economics & MCQs 3–4', drawer: 'vikram_finance' },
  { scene: 4, code: 'Scene 04', title: 'Meera Iyer · Ops Floor', subtitle: 'Tickets & MCQ 5', drawer: 'meera_floor' },
  { scene: 5, code: 'Scene 05', title: 'PM Workstation', subtitle: '4×4 Process Map', drawer: 'pm_workstation' },
  { scene: 6, code: 'Scene 06', title: 'Ravi Menon Debrief', subtitle: '3 Executive Decisions', drawer: 'ravi_debrief' },
  { scene: 7, code: 'Scene 07', title: 'Phase 1 Complete', subtitle: 'Scorecard & PDF', drawer: 'phase1_complete' },
];

export const InstructorScreen: React.FC<{ onExit: () => void }> = ({ onExit }) => {
  const [unlocked, setUnlocked] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'northstar_p1' | 'cohort'>(() =>
    useSimulationStore.getState().activeProject === 'northstar' ? 'northstar_p1' : 'cohort'
  );
  const [cohort, setCohort] = useState<CohortSharedState>(() => getCohortState());
  const [feedbackText, setFeedbackText] = useState('');

  const p1 = useNorthstarPhase1Store();

  // Custom MCQ form
  const [qText, setQText] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [optimal, setOptimal] = useState<LiveMcqOptionKey>('B');
  const [explanation, setExplanation] = useState('');

  useEffect(() => subscribeCohortState(setCohort), []);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode.trim().toUpperCase() === INSTRUCTOR_PASSCODE) {
      setUnlocked(true);
      setError('');
    } else {
      setError('Invalid instructor passcode (use AIVALYTICS2026).');
    }
  };

  if (!unlocked) {
    return (
      <div className="w-full h-full bg-[#F5F7F6] text-[#17211C] flex items-center justify-center p-6">
        <form
          onSubmit={handleUnlock}
          className="max-w-md w-full bg-white rounded-2xl border border-[#064E3B]/15 shadow-xl p-6 space-y-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#064E3B] text-[#FFD43B] flex items-center justify-center">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-[#064E3B]">Instructor Control Room</h1>
              <p className="text-xs text-[#17211C]/70">
                Instructor / Admin role required (Passcode: AIVALYTICS2026)
              </p>
            </div>
          </div>

          <input
            type="password"
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            placeholder="Enter instructor passcode"
            className="w-full px-3 py-2 rounded-xl border border-[#064E3B]/20 text-sm focus:outline-none focus:border-[#0F766E]"
          />
          {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

          <div className="flex items-center justify-between gap-2 pt-2">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#064E3B]/20 text-xs font-semibold cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Simulation
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#FFD43B] hover:bg-[#fcc419] text-[#17211C] text-xs font-bold cursor-pointer"
            >
              Unlock Instructor Mode
            </button>
          </div>
        </form>
      </div>
    );
  }

  const learners = Object.values(cohort.learners).sort((a, b) => b.updatedAt - a.updatedAt);
  const allMcqs = [...SEEDED_MCQS, ...cohort.customMcqs];
  const splitEntries = Object.entries(cohort.decisionSplits);
  const p1Totals = computePhase1Totals(p1);

  const handleJumpToScene = (sc: Phase1Scene, drawer: Phase1DrawerMode) => {
    p1.unlockScene(sc);
    p1.openDrawer(drawer);
    onExit();
  };

  const handleExportPhase1Json = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      project: 'northstar-phase-1',
      totals: p1Totals,
      state: {
        scene: p1.scene,
        unlockedScenes: p1.unlockedScenes,
        assignmentAccepted: p1.assignmentAccepted,
        senderProfileViewed: p1.senderProfileViewed,
        reviewedDocs: p1.reviewedDocs,
        reviewedFinance: p1.reviewedFinance,
        calculatorHours: p1.calculatorHours,
        investigatedTickets: p1.investigatedTickets,
        askedQuestions: p1.askedQuestions,
        notes: p1.notes,
        mcqAnswers: p1.mcqAnswers,
        decisionAnswers: p1.decisionAnswers,
        processMap: p1.processMap,
        processMapSubmitted: p1.processMapSubmitted,
        processMapScore: p1.processMapScore,
        processMapFlaggedAmbiguous: p1.processMapFlaggedAmbiguous,
        recommendations: p1.recommendations,
        skippedShadowingPenaltyApplied: p1.skippedShadowingPenaltyApplied,
        phase2Locked: p1.phase2Locked,
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `northstar-phase1-submission-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full h-full bg-[#F5F7F6] text-[#17211C] overflow-y-auto p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-[#064E3B] text-white rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-md">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#FFD43B]">
              AIValytics Live Class Controls · Project 01 (Sahyadri Tech · Northstar)
            </p>
            <h1 className="text-xl font-bold">Instructor Control Room</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-white/10 p-1">
              <button
                type="button"
                onClick={() => setActiveTab('northstar_p1')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  activeTab === 'northstar_p1'
                    ? 'bg-[#FFD43B] text-[#17211C]'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                Northstar Phase 1 Inspector
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('cohort')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  activeTab === 'cohort'
                    ? 'bg-[#FFD43B] text-[#17211C]'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                Cohort Sync Live Class Controls
              </button>
            </div>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Return to Simulation
            </button>
          </div>
        </div>

        {activeTab === 'northstar_p1' ? (
          <div className="space-y-6">
            {/* 1. Scene 01-07 Preview & Jump */}
            <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-[#064E3B] flex items-center gap-2">
                  <Compass className="w-4 h-4 text-[#0F766E]" />
                  Scene 01–07 Preview &amp; Jump
                </h2>
                <span className="text-[11px] font-mono text-[#17211C]/65">
                  Current Scene: 0{p1.scene} · Unlocked: {p1.unlockedScenes.join(', ')}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {PHASE1_SCENES.map((item) => {
                  const isCurrent = p1.scene === item.scene;
                  const isUnlocked = p1.unlockedScenes.includes(item.scene);
                  return (
                    <button
                      key={item.scene}
                      type="button"
                      onClick={() => handleJumpToScene(item.scene, item.drawer)}
                      className={`text-left p-3 rounded-xl border transition-colors cursor-pointer flex items-start justify-between gap-2 ${
                        isCurrent
                          ? 'bg-emerald-50 border-[#064E3B] text-[#064E3B]'
                          : 'bg-[#F5F7F6] hover:bg-emerald-50/60 border-[#064E3B]/15 text-[#17211C]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-[#064E3B] text-[#FFD43B]">
                            {item.code}
                          </span>
                          {isUnlocked && (
                            <span className="text-[10px] font-semibold text-emerald-700">Unlocked</span>
                          )}
                        </div>
                        <p className="text-xs font-bold mt-1.5 truncate">{item.title}</p>
                        <p className="text-[11px] text-[#17211C]/65 truncate">{item.subtitle}</p>
                      </div>
                      <Play className="w-3.5 h-3.5 text-[#064E3B] shrink-0 mt-1" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Live Learner Submission Inspector */}
            <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-bold text-[#064E3B] flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-[#0F766E]" />
                    Live Learner Submission Inspector
                  </h2>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      p1.phase2Locked
                        ? 'bg-amber-100 text-amber-900 border border-amber-300'
                        : 'bg-emerald-100 text-[#064E3B] border border-emerald-300'
                    }`}
                  >
                    {p1.phase2Locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                    {p1.phase2Locked ? 'Phase 2 Locked' : 'Phase 2 Unlocked'}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      p1.skippedShadowingPenaltyApplied
                        ? 'bg-red-100 text-red-800 border border-red-300'
                        : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    }`}
                  >
                    {p1.skippedShadowingPenaltyApplied
                      ? 'Skip-Shadowing Penalty Applied'
                      : 'No Skip-Shadowing Penalty'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExportPhase1Json}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#064E3B] hover:bg-[#053d2e] text-white text-xs font-bold cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export JSON
                  </button>
                  <button
                    type="button"
                    onClick={() => p1.resetPhase1()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Phase 1
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
                <div className="p-3 rounded-xl bg-[#F5F7F6] border border-[#064E3B]/10">
                  <p className="text-[11px] text-[#17211C]/65">MCQs</p>
                  <p className="text-base font-mono font-bold text-[#064E3B]">{p1Totals.mcqPoints} / 25</p>
                </div>
                <div className="p-3 rounded-xl bg-[#F5F7F6] border border-[#064E3B]/10">
                  <p className="text-[11px] text-[#17211C]/65">Investigation</p>
                  <p className="text-base font-mono font-bold text-[#064E3B]">{p1Totals.invPoints} / 15</p>
                </div>
                <div className="p-3 rounded-xl bg-[#F5F7F6] border border-[#064E3B]/10">
                  <p className="text-[11px] text-[#17211C]/65">Process Map</p>
                  <p className="text-base font-mono font-bold text-[#064E3B]">{p1Totals.processPoints} / 40</p>
                </div>
                <div className="p-3 rounded-xl bg-[#F5F7F6] border border-[#064E3B]/10">
                  <p className="text-[11px] text-[#17211C]/65">Decisions</p>
                  <p className="text-base font-mono font-bold text-[#064E3B]">{p1Totals.decisionPoints} / 20</p>
                </div>
                <div className="p-3 rounded-xl bg-[#064E3B] text-white">
                  <p className="text-[11px] text-[#FFD43B]">Total Score</p>
                  <p className="text-base font-mono font-bold">{p1Totals.total} / 100</p>
                </div>
                <div className="p-3 rounded-xl bg-[#F5F7F6] border border-[#064E3B]/10">
                  <p className="text-[11px] text-[#17211C]/65">Docs / Notes</p>
                  <p className="text-base font-mono font-bold text-[#064E3B]">
                    {p1.reviewedDocs.length}/3 · {p1.notes.length}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-emerald-50/70 border border-[#064E3B]/15 text-xs">
                <span className="font-semibold text-[#064E3B]">Performance Band: {p1Totals.band}</span>
                <span className="font-mono text-[11px] text-[#17211C]/70">
                  Reviewed Docs: {p1.reviewedDocs.length} · Notes Captured: {p1.notes.length} · Process Map Submitted:{' '}
                  {p1.processMapSubmitted ? 'Yes' : 'No'}
                </span>
              </div>
            </div>

            {/* 2. Hidden Answer Keys & Explanations */}
            <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-5">
              <h2 className="text-sm font-bold text-[#064E3B] flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#0F766E]" />
                Hidden Answer Keys &amp; Explanations
              </h2>

              {/* 5 MCQs */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                  Phase 1 MCQs ({PHASE1_MCQS.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {PHASE1_MCQS.map((q) => (
                    <div
                      key={q.id}
                      className="p-3.5 rounded-xl bg-[#F5F7F6] border border-[#064E3B]/10 space-y-1.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#064E3B]">{q.title}</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-100 text-[#064E3B] font-bold">
                          Key: {q.correct} ({q.points} pts)
                        </span>
                      </div>
                      <p className="text-[#17211C] font-medium">{q.prompt}</p>
                      <p className="text-emerald-800 font-semibold flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>
                          {q.correct}. {q.options[q.correct]}
                        </span>
                      </p>
                      <p className="text-[11px] text-[#17211C]/75">{q.correctFeedback}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* 4 Process Map Rows */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                  4×4 Process Map Answer Key ({PHASE1_PROCESS_MAP_ROWS.length} Rows)
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#064E3B]/15 text-[#17211C]/65">
                        <th className="py-2 pr-3">Stage</th>
                        <th className="py-2 pr-3">Exact Task</th>
                        <th className="py-2 pr-3">Required Info</th>
                        <th className="py-2 pr-3">Owner</th>
                        <th className="py-2">Bottleneck</th>
                      </tr>
                    </thead>
                    <tbody>
                      {PHASE1_PROCESS_MAP_ROWS.map((row) => (
                        <tr key={row.key} className="border-b border-[#064E3B]/10 align-top">
                          <td className="py-2 pr-3 font-bold text-[#064E3B] whitespace-nowrap">{row.label}</td>
                          <td className="py-2 pr-3">{row.answerKey.exactTask}</td>
                          <td className="py-2 pr-3">{row.answerKey.requiredInfo}</td>
                          <td className="py-2 pr-3 whitespace-nowrap">{row.answerKey.owner}</td>
                          <td className="py-2">{row.answerKey.bottlenecks}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 3 Decisions */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                  Executive Decisions ({PHASE1_DECISIONS.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {PHASE1_DECISIONS.map((dec) => (
                    <div
                      key={dec.id}
                      className="p-3.5 rounded-xl bg-[#F5F7F6] border border-[#064E3B]/10 space-y-1.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#064E3B]">{dec.title}</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-100 text-[#064E3B] font-bold">
                          Key: {dec.correct} ({dec.points} pts)
                        </span>
                      </div>
                      <p className="text-[#17211C] font-medium">{dec.prompt}</p>
                      <p className="text-emerald-800 font-semibold flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>
                          {dec.correct}. {dec.options[dec.correct]}
                        </span>
                      </p>
                      <p className="text-[11px] text-[#17211C]/75">{dec.feedback}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
        {/* (a) Phase Lock Controls */}
        <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {cohort.phaseLockEnabled ? (
                <Lock className="w-4 h-4 text-amber-600" />
              ) : (
                <Unlock className="w-4 h-4 text-[#064E3B]" />
              )}
              <h2 className="text-sm font-bold text-[#064E3B]">
                Cohort Phase Lock ({cohort.phaseLockEnabled ? `Unlocked up to Phase ${cohort.unlockedPhase}` : 'All Phases Open'})
              </h2>
            </div>
            <button
              type="button"
              onClick={() =>
                setCohortPhaseLock(!cohort.phaseLockEnabled, cohort.unlockedPhase)
              }
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                cohort.phaseLockEnabled
                  ? 'bg-amber-100 text-amber-900 border border-amber-300'
                  : 'bg-[#064E3B] text-white'
              }`}
            >
              {cohort.phaseLockEnabled ? 'Disable Phase Lock' : 'Enable Phase Lock'}
            </button>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {[1, 2, 3, 4, 5, 6].map((p) => {
              const isUnlocked = !cohort.phaseLockEnabled || p <= cohort.unlockedPhase;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setCohortPhaseLock(true, p)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                    isUnlocked
                      ? 'bg-emerald-50 border-[#064E3B] text-[#064E3B]'
                      : 'bg-[#F5F7F6] border-[#064E3B]/15 text-[#17211C]/60'
                  }`}
                >
                  Unlock Phase {p}
                </button>
              );
            })}
          </div>
        </div>

        {/* (c) Learner Dashboard */}
        <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#064E3B] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#0F766E]" />
              Live Learner Dashboard ({learners.length} active)
            </h2>
            <span className="text-[11px] text-red-700 font-semibold">
              Red highlight = Danger (Trust &lt; 50%, Morale &lt; 50%, or Wrong Fraud &gt; 0)
            </span>
          </div>

          {learners.length === 0 ? (
            <p className="text-xs text-[#17211C]/60">
              No learners active yet. Open the simulation in another tab to see live updates.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#064E3B]/15 text-[#17211C]/60">
                    <th className="py-2 pr-3">Learner</th>
                    <th className="py-2 pr-3">Run</th>
                    <th className="py-2 pr-3">Phase</th>
                    <th className="py-2 pr-3">Res. Time</th>
                    <th className="py-2 pr-3">Price</th>
                    <th className="py-2 pr-3">Margin</th>
                    <th className="py-2 pr-3">Budget</th>
                    <th className="py-2 pr-3">Days</th>
                    <th className="py-2 pr-3">Trust</th>
                    <th className="py-2 pr-3">Morale</th>
                    <th className="py-2">Fraud Err</th>
                  </tr>
                </thead>
                <tbody>
                  {learners.map((l) => {
                    const inDanger =
                      l.trust < 50 || l.morale < 50 || (l.wrongFraudDecisions ?? 0) > 0;
                    return (
                      <tr
                        key={l.id}
                        className={`border-b border-[#064E3B]/10 ${
                          inDanger ? 'bg-red-50 text-red-900' : ''
                        }`}
                      >
                        <td className="py-2 pr-3 font-bold">
                          <div className="flex items-center gap-1.5">
                            {inDanger && <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0" />}
                            <span>{l.name} ({l.team})</span>
                          </div>
                        </td>
                        <td className="py-2 pr-3">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                              l.runMode === 'practice'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-[#064E3B]'
                            }`}
                          >
                            {l.runMode ?? 'graded'}
                          </span>
                        </td>
                        <td className="py-2 pr-3">{l.phaseLabel}</td>
                        <td className="py-2 pr-3 font-mono">{l.researchTime}h</td>
                        <td className="py-2 pr-3 font-mono">${l.costPerComplaint ?? 12}</td>
                        <td className="py-2 pr-3 font-mono">{l.deliveryMargin ?? 22}%</td>
                        <td className="py-2 pr-3 font-mono">${l.budget.toLocaleString('en-US')}</td>
                        <td className="py-2 pr-3 font-mono">{l.daysRemaining ?? 30}d</td>
                        <td className="py-2 pr-3 font-mono font-bold">{l.trust}%</td>
                        <td className="py-2 pr-3 font-mono font-bold">{l.morale}%</td>
                        <td className="py-2 font-mono font-bold">{l.wrongFraudDecisions ?? 0}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* (b) Class Split View */}
        <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-3">
          <h2 className="text-sm font-bold text-[#064E3B] flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#0F766E]" />
            Live Class Split View (% of Cohort per Decision)
          </h2>
          {splitEntries.length === 0 ? (
            <p className="text-xs text-[#17211C]/60">
              Decision splits appear here in real time as learners answer in the simulation.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {splitEntries.map(([nodeId, choices]) => {
                const list = Object.entries(choices);
                const total = list.reduce((acc, [, v]) => acc + v.count, 0) || 1;
                return (
                  <div key={nodeId} className="p-3 rounded-xl bg-[#F5F7F6] border border-[#064E3B]/10 space-y-2 text-xs">
                    <p className="font-mono font-bold text-[#064E3B]">{nodeId}</p>
                    {list.map(([cid, info]) => {
                      const pct = Math.round((info.count / total) * 100);
                      return (
                        <div key={cid} className="space-y-1">
                          <div className="flex justify-between gap-2 text-[11px]">
                            <span className="truncate">{info.label}</span>
                            <span className="font-mono font-bold shrink-0">{pct}% ({info.count})</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-white overflow-hidden">
                            <div className="h-full bg-[#0F766E]" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Live Feedback & MCQs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-3 text-xs">
            <h2 className="text-sm font-bold text-[#064E3B]">Broadcast Mentor Feedback</h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                placeholder="Send live Zoom feedback to all learners..."
                className="flex-1 px-3 py-2 rounded-xl border border-[#064E3B]/20"
              />
              <button
                type="button"
                onClick={() => {
                  sendMentorFeedback(feedbackText);
                  setFeedbackText('');
                }}
                className="px-3.5 py-2 rounded-xl bg-[#064E3B] text-white font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                Send
              </button>
            </div>
            <div className="space-y-2 pt-2 border-t border-[#064E3B]/10">
              <p className="font-bold text-[#064E3B]">Push Live MCQ</p>
              {allMcqs.map((m) => (
                <div key={m.id} className="flex items-center justify-between gap-2 p-2 rounded-lg bg-[#F5F7F6]">
                  <span className="truncate font-medium">{m.question}</span>
                  <button
                    type="button"
                    onClick={() => pushLiveMcq(m)}
                    className="px-2.5 py-1 rounded bg-[#FFD43B] text-[#17211C] font-bold shrink-0 cursor-pointer"
                  >
                    Push
                  </button>
                </div>
              ))}
              {cohort.activeMcq && (
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={revealLiveMcq}
                    className="px-3 py-1.5 rounded-lg bg-[#0F766E] text-white font-bold cursor-pointer"
                  >
                    Reveal Answer ({cohort.responses.length} replies)
                  </button>
                  <button
                    type="button"
                    onClick={closeLiveMcq}
                    className="px-3 py-1.5 rounded-lg border border-[#064E3B]/20 font-semibold cursor-pointer"
                  >
                    Close MCQ
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-2.5 text-xs">
            <h2 className="text-sm font-bold text-[#064E3B] flex items-center gap-1.5">
              <Plus className="w-4 h-4" />
              Create Custom Live MCQ
            </h2>
            <input
              type="text"
              value={qText}
              onChange={(e) => setQText(e.target.value)}
              placeholder="Question..."
              className="w-full px-3 py-1.5 rounded-lg border border-[#064E3B]/20"
            />
            <div className="grid grid-cols-2 gap-2">
              <input value={optA} onChange={(e) => setOptA(e.target.value)} placeholder="Option A" className="px-2.5 py-1.5 rounded-lg border border-[#064E3B]/20" />
              <input value={optB} onChange={(e) => setOptB(e.target.value)} placeholder="Option B" className="px-2.5 py-1.5 rounded-lg border border-[#064E3B]/20" />
              <input value={optC} onChange={(e) => setOptC(e.target.value)} placeholder="Option C" className="px-2.5 py-1.5 rounded-lg border border-[#064E3B]/20" />
              <input value={optD} onChange={(e) => setOptD(e.target.value)} placeholder="Option D" className="px-2.5 py-1.5 rounded-lg border border-[#064E3B]/20" />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-semibold">Optimal:</span>
              {(['A', 'B', 'C', 'D'] as LiveMcqOptionKey[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setOptimal(k)}
                  className={`px-2 py-1 rounded font-bold cursor-pointer ${
                    optimal === k ? 'bg-[#064E3B] text-white' : 'bg-[#F5F7F6]'
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="Debrief explanation..."
              className="w-full px-3 py-1.5 rounded-lg border border-[#064E3B]/20"
            />
            <button
              type="button"
              onClick={() => {
                if (!qText.trim() || !optA.trim() || !optB.trim()) return;
                const mcq = {
                  id: `custom-${Date.now()}`,
                  question: qText.trim(),
                  options: { A: optA, B: optB, C: optC || 'N/A', D: optD || 'N/A' },
                  optimal,
                  explanation: explanation || 'Mentor debrief.',
                };
                addCustomMcq(mcq);
                pushLiveMcq(mcq);
                setQText('');
                setOptA('');
                setOptB('');
                setOptC('');
                setOptD('');
                setExplanation('');
              }}
              className="w-full py-2 rounded-xl bg-[#FFD43B] hover:bg-[#fcc419] text-[#17211C] font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4" />
              Save & Push Custom MCQ Live
            </button>
          </div>
        </div>
          </>
        )}
      </div>
    </div>
  );
};
