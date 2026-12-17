import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  KeyRound,
  Lock,
  Plus,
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

const INSTRUCTOR_PASSCODE = 'AIVALYTICS2026';

export const InstructorScreen: React.FC<{ onExit: () => void }> = ({ onExit }) => {
  const [unlocked, setUnlocked] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const [cohort, setCohort] = useState<CohortSharedState>(() => getCohortState());
  const [feedbackText, setFeedbackText] = useState('');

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
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to Simulation
          </button>
        </div>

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
      </div>
    </div>
  );
};
