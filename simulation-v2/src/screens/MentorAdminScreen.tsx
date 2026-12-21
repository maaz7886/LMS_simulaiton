import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  Lock,
  Megaphone,
  PlusCircle,
  Radio,
  Send,
  ShieldCheck,
  Unlock,
  Users,
  XCircle,
} from 'lucide-react';
import { useSimulationStore } from '../store/useSimulationStore';
import { useNorthstarPhase1Store } from '../store/useNorthstarPhase1Store';
import { useNorthstarPhase2Store } from '../store/useNorthstarPhase2Store';
import {
  addCustomMcq,
  closeLiveMcq,
  CohortLearnerRecord,
  CohortSharedState,
  getCohortState,
  LiveMcqOptionKey,
  LiveMcqQuestion,
  pushLiveMcq,
  revealLiveMcq,
  SEEDED_MCQS,
  sendMentorFeedback,
  subscribeCohortState,
} from '../store/cohortSync';

interface MentorAdminScreenProps {
  onExit: () => void;
}

const PASSCODE = 'AIVALYTICS2026';
const MENTOR_EMAIL = 'admin@aivalytics.com';
const SESSION_UNLOCK_KEY = 'aivalytics-sim-v2-mentor-unlocked';
const OPTION_KEYS: LiveMcqOptionKey[] = ['A', 'B', 'C', 'D'];

export const MentorAdminScreen: React.FC<MentorAdminScreenProps> = ({ onExit }) => {
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.sessionStorage.getItem(SESSION_UNLOCK_KEY) === '1';
  });
  const [mentorId, setMentorId] = useState('');
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const [cohortState, setCohortState] = useState<CohortSharedState>(() => getCohortState());
  const p1Locked = useNorthstarPhase1Store((s) => s.phase2Locked);
  const p2Active = useNorthstarPhase2Store((s) => s.phase2Active);
  const [expandedLearnerIds, setExpandedLearnerIds] = useState<Record<string, boolean>>({});
  const [teamFilter, setTeamFilter] = useState<string>('ALL');

  const [feedbackDraft, setFeedbackDraft] = useState('');
  const [feedbackSavedNotice, setFeedbackSavedNotice] = useState(false);

  // Custom MCQ Creator state
  const [customQuestion, setCustomQuestion] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [optimal, setOptimal] = useState<LiveMcqOptionKey>('A');
  const [explanation, setExplanation] = useState('');
  const [customError, setCustomError] = useState<string | null>(null);

  useEffect(() => {
    setCohortState(getCohortState());
    return subscribeCohortState(setCohortState);
  }, []);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedId = mentorId.trim().toLowerCase();
    const trimmedPass = passcode.trim();
    const idValid = trimmedId === '' || trimmedId === MENTOR_EMAIL;
    if (idValid && trimmedPass === PASSCODE) {
      setAuthError(null);
      setUnlocked(true);
      try {
        window.sessionStorage.setItem(SESSION_UNLOCK_KEY, '1');
      } catch {
        // Ignore sessionStorage errors
      }
      return;
    }
    setAuthError(
      'Invalid credentials. Enter passcode AIVALYTICS2026 (optional Mentor ID: admin@aivalytics.com).'
    );
  };

  const handleLock = () => {
    setUnlocked(false);
    setPasscode('');
    try {
      window.sessionStorage.removeItem(SESSION_UNLOCK_KEY);
    } catch {
      // Ignore sessionStorage errors
    }
  };

  const learnersList = useMemo<CohortLearnerRecord[]>(() => {
    const all = Object.values(cohortState.learners);
    const filtered =
      teamFilter === 'ALL' ? all : all.filter((l) => l.team === teamFilter);
    return filtered.sort((a, b) => b.updatedAt - a.updatedAt);
  }, [cohortState.learners, teamFilter]);

  const teamsAvailable = useMemo(() => {
    const set = new Set<string>();
    Object.values(cohortState.learners).forEach((l) => set.add(l.team));
    return ['ALL', ...Array.from(set).sort()];
  }, [cohortState.learners]);

  const cohortStats = useMemo(() => {
    const all = Object.values(cohortState.learners);
    if (all.length === 0) {
      return { count: 0, avgProgress: 0, avgResearchTime: 40, avgTrust: 50 };
    }
    const sum = all.reduce(
      (acc, l) => ({
        progress: acc.progress + l.progress,
        researchTime: acc.researchTime + l.researchTime,
        trust: acc.trust + l.trust,
      }),
      { progress: 0, researchTime: 0, trust: 0 }
    );
    return {
      count: all.length,
      avgProgress: Math.round(sum.progress / all.length),
      avgResearchTime: Math.round(sum.researchTime / all.length),
      avgTrust: Math.round(sum.trust / all.length),
    };
  }, [cohortState.learners]);

  const allMcqs = useMemo<LiveMcqQuestion[]>(
    () => [...SEEDED_MCQS, ...cohortState.customMcqs],
    [cohortState.customMcqs]
  );

  const responseBreakdown = useMemo(() => {
    const counts: Record<LiveMcqOptionKey, number> = { A: 0, B: 0, C: 0, D: 0 };
    cohortState.responses.forEach((r) => {
      if (counts[r.option] !== undefined) {
        counts[r.option] += 1;
      }
    });
    const total = cohortState.responses.length;
    return { counts, total };
  }, [cohortState.responses]);

  const toggleLearnerExpand = (id: string) => {
    setExpandedLearnerIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleBroadcastFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    sendMentorFeedback(feedbackDraft);
    setFeedbackSavedNotice(true);
    setTimeout(() => setFeedbackSavedNotice(false), 2200);
  };

  const handleCreateAndPushMcq = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !customQuestion.trim() ||
      !optA.trim() ||
      !optB.trim() ||
      !optC.trim() ||
      !optD.trim() ||
      !explanation.trim()
    ) {
      setCustomError('Please complete the question, all 4 options (A–D), and the explanation.');
      return;
    }
    setCustomError(null);
    const newMcq: LiveMcqQuestion = {
      id: `custom-mcq-${Date.now().toString(36)}`,
      question: customQuestion.trim(),
      options: {
        A: optA.trim(),
        B: optB.trim(),
        C: optC.trim(),
        D: optD.trim(),
      },
      optimal,
      explanation: explanation.trim(),
      isCustom: true,
    };
    addCustomMcq(newMcq);
    pushLiveMcq(newMcq);
    setCustomQuestion('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setOptimal('A');
    setExplanation('');
  };

  if (!unlocked) {
    return (
      <div className="w-full h-full bg-[#F5F7F6] text-[#17211C] flex items-center justify-center p-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-white rounded-2xl border border-[#064E3B]/15 shadow-xl overflow-hidden"
        >
          <div className="bg-[#064E3B] text-white p-6 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FFD43B] text-[#17211C] flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] font-mono uppercase tracking-wider text-[#FFD43B]">
                  AIValytics Cohort Control
                </p>
                <h1 className="text-lg font-bold">Mentor / Admin Portal</h1>
              </div>
            </div>
          </div>

          <form onSubmit={handleUnlock} className="p-6 space-y-4">
            <div>
              <label
                htmlFor="mentor-id-input"
                className="block text-xs font-semibold text-[#064E3B] mb-1"
              >
                Mentor ID (optional)
              </label>
              <input
                id="mentor-id-input"
                type="email"
                value={mentorId}
                onChange={(e) => setMentorId(e.target.value)}
                placeholder="admin@aivalytics.com"
                className="w-full px-3 py-2 rounded-lg border border-[#064E3B]/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
              />
            </div>

            <div>
              <label
                htmlFor="mentor-passcode-input"
                className="block text-xs font-semibold text-[#064E3B] mb-1"
              >
                Cohort Passcode
              </label>
              <input
                id="mentor-passcode-input"
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter passcode"
                autoFocus
                className="w-full px-3 py-2 rounded-lg border border-[#064E3B]/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
              />
            </div>

            {authError && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {authError}
              </p>
            )}

            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={onExit}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#064E3B]/20 text-xs font-semibold text-[#064E3B] hover:bg-[#F5F7F6] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Simulation
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FFD43B] hover:bg-[#fcc419] text-[#17211C] font-bold text-xs shadow-sm cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                Unlock Portal
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-[#F5F7F6] text-[#17211C] overflow-y-auto">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-[#064E3B] text-white border-b border-white/10 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#FFD43B] text-[#17211C] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#FFD43B]">
                Live Cohort Facilitator Console
              </span>
              <h1 className="text-lg font-bold leading-tight">
                AIValytics Simulation V2 — Mentor Admin
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleLock}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium cursor-pointer"
            >
              Lock Portal
            </button>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#FFD43B] hover:bg-[#fcc419] text-[#17211C] text-xs font-bold cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Simulation
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Northstar Bank Phase 2 Unlock & Control */}
        <section className="bg-white rounded-2xl border-2 border-[#064E3B]/20 p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-[#0F766E]">
                Project 01 · Northstar Bank Progression
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  !p1Locked || p2Active
                    ? 'bg-emerald-100 text-[#064E3B]'
                    : 'bg-amber-100 text-amber-900'
                }`}
              >
                {!p1Locked || p2Active ? 'Phase 2 Unlocked' : 'Phase 2 Locked'}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-semibold inline-flex items-center gap-1">
                <Lock className="w-3 h-3" />
                Phase 3 Locked
              </span>
            </div>
            <h2 className="text-sm font-bold text-[#064E3B]">
              Phase 2 — Project Initiation (Mentor / Admin Gate)
            </h2>
            <p className="text-xs text-[#17211C]/70">
              Unlock Phase 2 for learners after completing Phase 1, or launch directly into Phase 2.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                useNorthstarPhase1Store.setState({ phase2Locked: false });
                useNorthstarPhase2Store.getState().enterPhase2();
                useSimulationStore.getState().selectProject('northstar');
                useSimulationStore.getState().enterOffice();
                onExit();
              }}
              className="px-4 py-2 rounded-xl bg-[#FFD43B] hover:bg-[#fcc419] text-[#17211C] text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Unlock className="w-3.5 h-3.5" />
              Unlock &amp; Launch Phase 2
            </button>
            <button
              type="button"
              onClick={() => useNorthstarPhase1Store.setState({ phase2Locked: false })}
              className="px-3.5 py-2 rounded-xl bg-[#064E3B] text-white text-xs font-bold cursor-pointer"
            >
              Unlock Phase 2 Only
            </button>
            <button
              type="button"
              onClick={() => {
                useNorthstarPhase1Store.setState({ phase2Locked: true });
                useNorthstarPhase2Store.getState().exitToPhase1();
              }}
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              Lock Phase 2
            </button>
            <button
              type="button"
              onClick={() => useNorthstarPhase2Store.getState().resetPhase2()}
              className="px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-800 text-xs font-semibold cursor-pointer"
            >
              Reset Phase 2
            </button>
          </div>
        </section>

        {/* Cohort KPI Strip */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border border-[#064E3B]/15 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#064E3B]/70">
              Active Learners
            </p>
            <p className="text-2xl font-bold text-[#064E3B] mt-1">{cohortStats.count}</p>
          </div>
          <div className="bg-white rounded-xl border border-[#064E3B]/15 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#064E3B]/70">
              Avg Progress
            </p>
            <p className="text-2xl font-bold text-[#0F766E] mt-1">{cohortStats.avgProgress}%</p>
          </div>
          <div className="bg-white rounded-xl border border-[#064E3B]/15 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#064E3B]/70">
              Avg Prep Time
            </p>
            <p className="text-2xl font-bold text-[#064E3B] mt-1">{cohortStats.avgResearchTime}m</p>
          </div>
          <div className="bg-white rounded-xl border border-[#064E3B]/15 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#064E3B]/70">
              Avg Trust
            </p>
            <p className="text-2xl font-bold text-[#0F766E] mt-1">{cohortStats.avgTrust}%</p>
          </div>
        </section>

        {/* Broadcast Mentor Feedback */}
        <section className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-[#0F766E]" />
              <h2 className="text-sm font-bold text-[#064E3B]">
                Broadcast Mentor Feedback to All Active Learners
              </h2>
            </div>
            {cohortState.mentorFeedback && (
              <button
                type="button"
                onClick={() => {
                  sendMentorFeedback('');
                  setFeedbackDraft('');
                }}
                className="text-xs text-red-700 hover:underline cursor-pointer"
              >
                Clear Active Broadcast
              </button>
            )}
          </div>

          <form onSubmit={handleBroadcastFeedback} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={feedbackDraft}
              onChange={(e) => setFeedbackDraft(e.target.value)}
              placeholder="e.g., Great job prioritizing Account A! Watch your token budget in Phase 2."
              className="flex-1 px-3.5 py-2 rounded-xl border border-[#064E3B]/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#064E3B] hover:bg-[#0F766E] text-white text-xs font-bold cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              Broadcast
            </button>
          </form>

          {cohortState.mentorFeedback && (
            <div className="text-xs bg-[#064E3B]/5 border border-[#064E3B]/15 rounded-lg px-3 py-2 text-[#064E3B]">
              <span className="font-bold">Currently Live:</span> {cohortState.mentorFeedback}
            </div>
          )}
          {feedbackSavedNotice && (
            <p className="text-xs text-[#0F766E] font-medium">
              Broadcast updated across all simulation tabs.
            </p>
          )}
        </section>

        {/* Live Cohort Statistics & PM Decisions */}
        <section className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#0F766E]" />
              <h2 className="text-sm font-bold text-[#064E3B]">
                Live Cohort Statistics &amp; PM Decisions
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="team-filter" className="text-xs font-medium text-[#17211C]/70">
                Team:
              </label>
              <select
                id="team-filter"
                value={teamFilter}
                onChange={(e) => setTeamFilter(e.target.value)}
                className="px-2.5 py-1 rounded-lg border border-[#064E3B]/20 text-xs bg-white"
              >
                {teamsAvailable.map((t) => (
                  <option key={t} value={t}>
                    {t === 'ALL' ? 'All Teams' : t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {learnersList.length === 0 ? (
            <div className="rounded-xl bg-[#F5F7F6] border border-dashed border-[#064E3B]/20 p-6 text-center text-xs text-[#17211C]/70">
              No active learners synced yet. Open the simulation in another tab and click &ldquo;Enter Wispr Flow&rdquo; or make a PM decision to see live telemetry here.
            </div>
          ) : (
            <div className="space-y-2.5">
              {learnersList.map((learner) => {
                const isExpanded = Boolean(expandedLearnerIds[learner.id]);
                return (
                  <div
                    key={learner.id}
                    className="rounded-xl border border-[#064E3B]/15 bg-[#F5F7F6]/60 overflow-hidden"
                  >
                    <div className="p-3.5 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-9 gap-3 items-center text-xs">
                      <div className="col-span-2 sm:col-span-2 lg:col-span-2">
                        <p className="font-bold text-[#064E3B] truncate">{learner.name}</p>
                        <p className="text-[11px] text-[#17211C]/65">{learner.team}</p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase text-[#17211C]/55">Phase</p>
                        <p className="font-semibold truncate">{learner.phaseLabel}</p>
                      </div>
                      <div className="lg:col-span-2">
                        <p className="text-[10px] uppercase text-[#17211C]/55">Certification</p>
                        <p className="font-semibold truncate">{learner.certification}</p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase text-[#17211C]/55">Prep Time</p>
                        <p className="font-bold text-[#064E3B]">{learner.researchTime}m</p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase text-[#17211C]/55">Trust / Morale</p>
                        <p className="font-semibold">
                          {learner.trust}% / {learner.morale}%
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase text-[#17211C]/55">Progress</p>
                        <p className="font-bold text-[#0F766E]">{learner.progress}%</p>
                      </div>
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => toggleLearnerExpand(learner.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#064E3B]/20 text-[11px] font-semibold text-[#064E3B] hover:bg-[#F5F7F6] cursor-pointer"
                        >
                          Decisions ({learner.decisionCount})
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="border-t border-[#064E3B]/10 bg-white px-4 py-3 space-y-2">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#064E3B]/75">
                          Decision Log
                        </p>
                        {learner.decisions.length === 0 ? (
                          <p className="text-xs text-[#17211C]/60">
                            No decisions recorded yet (Latest: {learner.latestDecision}).
                          </p>
                        ) : (
                          <ul className="space-y-1.5">
                            {learner.decisions.map((d, idx) => (
                              <li
                                key={`${learner.id}-dec-${idx}`}
                                className="flex flex-wrap items-center justify-between gap-2 text-xs bg-[#F5F7F6] rounded-lg px-3 py-1.5"
                              >
                                <div>
                                  <span className="font-semibold text-[#064E3B]">
                                    {d.phase}
                                  </span>{' '}
                                  <span className="text-[#17211C]/60">({d.certification})</span> —{' '}
                                  <span className="font-medium">{d.choiceLabel}</span>
                                </div>
                                <span className="text-[11px] font-mono text-[#17211C]/55">
                                  {d.type} · {d.timestamp}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Live MCQ Control & Custom MCQ Creator */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Live MCQ Control + Response Split */}
          <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-[#0F766E]" />
                <h2 className="text-sm font-bold text-[#064E3B]">
                  Live MCQ Control &amp; Response Split
                </h2>
              </div>
              {cohortState.activeMcq && (
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-[#FFD43B] text-[#17211C] font-bold">
                  LIVE NOW
                </span>
              )}
            </div>

            {/* Active MCQ Panel */}
            {cohortState.activeMcq ? (
              <div className="rounded-xl border border-[#0F766E]/30 bg-[#F5F7F6] p-4 space-y-3">
                <p className="text-xs font-bold text-[#064E3B]">
                  {cohortState.activeMcq.question}
                </p>

                {/* A/B/C/D Bar Chart */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-[#17211C]/70">
                    <span className="inline-flex items-center gap-1">
                      <BarChart3 className="w-3.5 h-3.5" />
                      Response Split ({responseBreakdown.total} answers)
                    </span>
                    {cohortState.mcqRevealed && (
                      <span className="text-[#064E3B] font-bold">
                        Optimal: Option {cohortState.activeMcq.optimal}
                      </span>
                    )}
                  </div>

                  {OPTION_KEYS.map((key) => {
                    const count = responseBreakdown.counts[key];
                    const pct =
                      responseBreakdown.total > 0
                        ? Math.round((count / responseBreakdown.total) * 100)
                        : 0;
                    const isOptimal = cohortState.activeMcq?.optimal === key;
                    return (
                      <div key={key} className="space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="truncate pr-2">
                            <strong className="text-[#064E3B]">{key}.</strong>{' '}
                            {cohortState.activeMcq?.options[key]}
                          </span>
                          <span className="font-mono font-bold shrink-0">
                            {count} ({pct}%)
                          </span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-white border border-[#064E3B]/10 overflow-hidden">
                          <div
                            style={{ width: `${pct}%` }}
                            className={`h-full transition-all ${
                              cohortState.mcqRevealed && isOptimal
                                ? 'bg-[#064E3B]'
                                : 'bg-[#0F766E]/75'
                            }`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {cohortState.mcqRevealed && (
                  <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-2.5 text-xs text-emerald-950">
                    <span className="font-bold">Mentor Explanation:</span>{' '}
                    {cohortState.activeMcq.explanation}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={revealLiveMcq}
                    disabled={cohortState.mcqRevealed}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#064E3B] hover:bg-[#0F766E] disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    {cohortState.mcqRevealed ? 'Answer Revealed' : 'Reveal Answer & Feedback'}
                  </button>
                  <button
                    type="button"
                    onClick={closeLiveMcq}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-red-300 bg-white hover:bg-red-50 text-red-700 text-xs font-bold cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Close MCQ
                  </button>
                </div>

                {/* Individual Learner Answers */}
                {cohortState.responses.length > 0 && (
                  <div className="pt-2 border-t border-[#064E3B]/10 space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#064E3B]/75">
                      Learner Submissions
                    </p>
                    <div className="max-h-40 overflow-y-auto space-y-1.5">
                      {cohortState.responses.map((resp) => (
                        <div
                          key={resp.learnerId}
                          className="text-xs bg-white rounded-lg border border-[#064E3B]/10 px-2.5 py-1.5 flex items-start justify-between gap-2"
                        >
                          <div>
                            <span className="font-bold text-[#064E3B]">
                              {resp.learnerName}
                            </span>{' '}
                            <span className="text-[#17211C]/60">({resp.team})</span>
                            {resp.rationale && (
                              <p className="text-[11px] text-[#17211C]/80 mt-0.5">
                                &ldquo;{resp.rationale}&rdquo;
                              </p>
                            )}
                          </div>
                          <span className="shrink-0 font-mono font-bold px-2 py-0.5 rounded bg-[#064E3B]/10 text-[#064E3B]">
                            {resp.option}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-[#17211C]/70 bg-[#F5F7F6] rounded-xl p-3.5 border border-[#064E3B]/10">
                No MCQ is currently live. Select any seeded or custom MCQ below to push it to all active learners.
              </p>
            )}

            {/* Seeded & Custom MCQ Bank */}
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#064E3B]/75">
                Question Bank ({allMcqs.length})
              </p>
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {allMcqs.map((mcq) => {
                  const isActive = cohortState.activeMcq?.id === mcq.id;
                  return (
                    <div
                      key={mcq.id}
                      className={`rounded-xl border p-3 flex items-start justify-between gap-3 ${
                        isActive
                          ? 'border-[#0F766E] bg-[#0F766E]/5'
                          : 'border-[#064E3B]/15 bg-[#F5F7F6]/50'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#064E3B]/10 text-[#064E3B] font-semibold">
                            {mcq.isCustom ? 'Custom' : 'Seeded'}
                          </span>
                          <span className="text-[10px] font-mono text-[#17211C]/60">
                            Optimal: {mcq.optimal}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-[#17211C]">{mcq.question}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => pushLiveMcq(mcq)}
                        className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FFD43B] hover:bg-[#fcc419] text-[#17211C] text-xs font-bold cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {isActive ? 'Re-Push' : 'Push Live'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Create Custom MCQ */}
          <div className="bg-white rounded-2xl border border-[#064E3B]/15 p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <PlusCircle className="w-4 h-4 text-[#0F766E]" />
              <h2 className="text-sm font-bold text-[#064E3B]">
                Create Custom MCQ &amp; Push Live
              </h2>
            </div>

            <form onSubmit={handleCreateAndPushMcq} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#064E3B] mb-1">
                  Question Prompt
                </label>
                <textarea
                  rows={2}
                  value={customQuestion}
                  onChange={(e) => setCustomQuestion(e.target.value)}
                  placeholder="Ask the cohort a scenario question..."
                  className="w-full px-3 py-2 rounded-xl border border-[#064E3B]/20 text-xs focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-[#064E3B] mb-1">
                    Option A
                  </label>
                  <input
                    type="text"
                    value={optA}
                    onChange={(e) => setOptA(e.target.value)}
                    placeholder="Option A"
                    className="w-full px-3 py-1.5 rounded-lg border border-[#064E3B]/20 text-xs focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#064E3B] mb-1">
                    Option B
                  </label>
                  <input
                    type="text"
                    value={optB}
                    onChange={(e) => setOptB(e.target.value)}
                    placeholder="Option B"
                    className="w-full px-3 py-1.5 rounded-lg border border-[#064E3B]/20 text-xs focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#064E3B] mb-1">
                    Option C
                  </label>
                  <input
                    type="text"
                    value={optC}
                    onChange={(e) => setOptC(e.target.value)}
                    placeholder="Option C"
                    className="w-full px-3 py-1.5 rounded-lg border border-[#064E3B]/20 text-xs focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#064E3B] mb-1">
                    Option D
                  </label>
                  <input
                    type="text"
                    value={optD}
                    onChange={(e) => setOptD(e.target.value)}
                    placeholder="Option D"
                    className="w-full px-3 py-1.5 rounded-lg border border-[#064E3B]/20 text-xs focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-[#064E3B] mb-1">
                    Optimal Option
                  </label>
                  <select
                    value={optimal}
                    onChange={(e) => setOptimal(e.target.value as LiveMcqOptionKey)}
                    className="w-full px-3 py-1.5 rounded-lg border border-[#064E3B]/20 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                  >
                    {OPTION_KEYS.map((k) => (
                      <option key={k} value={k}>
                        Option {k}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-[#064E3B] mb-1">
                    Debrief Explanation
                  </label>
                  <input
                    type="text"
                    value={explanation}
                    onChange={(e) => setExplanation(e.target.value)}
                    placeholder="Why is this the optimal PM/AI choice?"
                    className="w-full px-3 py-1.5 rounded-lg border border-[#064E3B]/20 text-xs focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                  />
                </div>
              </div>

              {customError && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {customError}
                </p>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#064E3B] hover:bg-[#0F766E] text-white text-xs font-bold cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                Save &amp; Push Custom MCQ Live
              </button>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
};
