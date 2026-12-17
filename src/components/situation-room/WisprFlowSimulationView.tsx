'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Clock,
  Download,
  FileText,
  GitBranch,
  Lock,
  MessageSquare,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Timer,
  UserCheck,
  Users,
} from 'lucide-react';
import { useSituationRoom } from '@/context/SituationRoomContext';
import { useWisprSimulation } from '@/context/WisprSimulationContext';
import { SituationRoomHeader } from '@/components/situation-room/SituationRoomHeader';
import { LearnerOnboardingModal } from '@/components/situation-room/LearnerOnboardingModal';
import {
  WisprFlowLogo,
  WisprFlowVoiceStrip,
} from '@/components/situation-room/WisprFlowBrand';
import { ConfettiBurst } from '@/components/situation-room/ConfettiBurst';
import {
  BUILD_MILESTONES,
  DEFAULT_CERTIFICATION_CRITERIA,
  FINAL_DECISION_BRANCHES,
  OPENING_ACCOUNTS,
  OPERATOR_BEHAVIOR_BRANCHES,
  ROUND_METADATA,
  RULE_BRANCHES,
  STAKEHOLDER_QUESTIONS,
  WISPR_CEO_BRIEF,
} from '@/data/wisprSimulationSeed';
import {
  AccountChoiceId,
  FinalDecisionId,
  OperatorBehaviorId,
  RoundNumber,
  RuleArchetypeId,
} from '@/types/wisprSimulation';
import { TeamNumber } from '@/types/situationRoom';

function formatCountdown(endsAt: string | null, nowMs: number) {
  if (!endsAt) return null;
  const diff = Math.max(0, Math.floor((new Date(endsAt).getTime() - nowMs) / 1000));
  const m = Math.floor(diff / 60);
  const s = diff % 60;
  return {
    text: `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`,
    secondsLeft: diff,
  };
}

export const WisprFlowSimulationView: React.FC = () => {
  const { learnerProfile, saveLearnerProfile } = useSituationRoom();
  const {
    sessionState,
    individualResponses,
    teamCommitments,
    projectVerdicts,
    submitIndividualResponse,
    submitReflection,
    savePreRevealReflection,
    revealInterviewQuestion,
    saveTeamCommitment,
  } = useWisprSimulation();

  const [darkMode, setDarkMode] = useState(false);
  const [isEmbed, setIsEmbed] = useState(false);
  const [activeTab, setActiveTab] = useState<'round' | 'record'>('round');
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [copiedRecord, setCopiedRecord] = useState(false);

  // Round 1 form state
  const [selectedAccount, setSelectedAccount] = useState<AccountChoiceId | null>(null);
  const [r1Evidence, setR1Evidence] = useState('');
  const [r1NeedToKnow, setR1NeedToKnow] = useState('');
  const [formError, setFormError] = useState('');

  // Reflection state (Step 5)
  const [callGoalChoice, setCallGoalChoice] = useState('');
  const [reflectAction, setReflectAction] = useState<'kept' | 'revised'>('kept');
  const [reflectChoice, setReflectChoice] = useState('');
  const [reflectReason, setReflectReason] = useState('');

  // Generic individual response state (Rounds 4 rerun & 6 final reflection)
  const [indivChoice, setIndivChoice] = useState('');
  const [indivEvidence, setIndivEvidence] = useState('');
  const [indivExtra, setIndivExtra] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsEmbed(new URLSearchParams(window.location.search).get('embed') === '1');
    }
  }, []);

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const currentRound = sessionState.currentRound;
  const roundPhase = sessionState.roundPhase;
  const roundMeta = ROUND_METADATA[currentRound];
  const countdown = formatCountdown(sessionState.timerEndsAt, nowMs);

  const myTeam: TeamNumber = learnerProfile?.team || 'Team 1';
  const myTeamCommitment = teamCommitments[myTeam] || {
    team: myTeam,
    updatedAt: '',
  };

  const myResponses = useMemo(() => {
    if (!learnerProfile) return [];
    return individualResponses
      .filter(
        (r) => r.learnerEmail.toLowerCase() === learnerProfile.email.toLowerCase()
      )
      .sort((a, b) => a.round - b.round);
  }, [individualResponses, learnerProfile]);

  const myRoundResponse = useMemo(
    () => myResponses.find((r) => r.round === currentRound) || null,
    [currentRound, myResponses]
  );

  const myRound1Response = useMemo(
    () => myResponses.find((r) => r.round === 1) || null,
    [myResponses]
  );

  const myProjectVerdict = learnerProfile
    ? projectVerdicts[learnerProfile.email.toLowerCase()]
    : undefined;

  // Anonymous split for current round
  const roundResponses = useMemo(
    () => individualResponses.filter((r) => r.round === currentRound),
    [currentRound, individualResponses]
  );

  const anonymousSplit = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const r of roundResponses) {
      counts[r.initialChoice] = (counts[r.initialChoice] || 0) + 1;
    }
    const total = roundResponses.length;
    return Object.entries(counts).map(([choice, count]) => ({
      choice,
      count,
      pct: total > 0 ? Math.round((count / total) * 100) : 0,
    }));
  }, [roundResponses]);

  const cardBg = darkMode
    ? 'bg-brand-dark-soft/85 border-brand-dark-border text-brand-dark-ink'
    : 'bg-surface border-rule text-ink';
  const subCardBg = darkMode
    ? 'bg-brand-dark border-brand-dark-border text-brand-dark-ink'
    : 'bg-paper-2 border-rule text-ink';
  const inputCls = `w-full px-3.5 py-2.5 text-sm rounded-[var(--radius-control)] border outline-none transition-colors field-input ${
    darkMode
      ? 'bg-brand-dark border-brand-dark-border text-brand-dark-ink focus:border-brand-mint'
      : 'bg-surface border-rule-2 text-ink focus:border-brand-mint-text'
  }`;

  const handleR1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAccount) {
      setFormError('Select an account card first.');
      return;
    }
    if (!r1Evidence.trim()) {
      setFormError('Name the strongest piece of evidence.');
      return;
    }
    setFormError('');
    const acctName =
      OPENING_ACCOUNTS.find((a) => a.id === selectedAccount)?.name ||
      selectedAccount;
    const res = submitIndividualResponse({
      round: 1,
      initialChoice: acctName,
      initialEvidence: r1Evidence,
      needToKnow: r1NeedToKnow,
    });
    if (!res.ok) setFormError(res.error || 'Unable to submit.');
  };

  const handleReflectionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reflectReason.trim()) {
      setFormError('Explain why you kept or revised your decision.');
      return;
    }
    setFormError('');
    const res = submitReflection({
      round: currentRound,
      action: reflectAction,
      callGoalChoice: callGoalChoice || undefined,
      revisedChoice: reflectAction === 'revised' ? reflectChoice : undefined,
      reflectionReason: reflectReason,
    });
    if (!res.ok) setFormError(res.error || 'Unable to save reflection.');
  };

  const handleGenericIndivSubmit = (e: React.FormEvent, round: RoundNumber) => {
    e.preventDefault();
    if (!indivChoice.trim() || !indivEvidence.trim()) {
      setFormError('Please complete all required fields.');
      return;
    }
    setFormError('');
    const res = submitIndividualResponse({
      round,
      initialChoice: indivChoice,
      initialEvidence: indivEvidence,
      needToKnow: indivExtra,
    });
    if (!res.ok) setFormError(res.error || 'Unable to submit.');
    else {
      setIndivChoice('');
      setIndivEvidence('');
      setIndivExtra('');
    }
  };

  const handleCopyRecord = async () => {
    if (!learnerProfile) return;
    const lines = [
      `AIValytics Situation Room — Wispr Flow Learner Record`,
      `Fellow: ${learnerProfile.fullName} (${learnerProfile.email})`,
      `Team: ${learnerProfile.team} | Track: ${learnerProfile.track}`,
      ``,
      `1. WHAT I BELIEVED AT THE START (Round 1)`,
      myRound1Response
        ? `Initial: ${myRound1Response.initialChoice} | Evidence: ${myRound1Response.initialEvidence}\nReflection: ${myRound1Response.reflectionAction || 'Pending'} -> ${myRound1Response.revisedChoice || myRound1Response.initialChoice} (${myRound1Response.reflectionReason || ''})`
        : 'Not yet recorded',
      ``,
      `2. TEAM BUILD & RULE (${myTeam})`,
      `Bottleneck: ${myTeamCommitment.bottleneck || 'N/A'}`,
      `Qualification Rule: ${myTeamCommitment.ruleArchetype || 'N/A'} ${myTeamCommitment.customRuleText ? `(${myTeamCommitment.customRuleText})` : ''}`,
      `Rule Checkpoint Outcome: ${myTeamCommitment.ruleWhatHappened || 'N/A'}`,
      ``,
      `3. OPERATOR TRIAL`,
      `Behavior: ${myTeamCommitment.operatorBehavior || 'N/A'} | Time: ${myTeamCommitment.operatorTimeSeconds || 'N/A'}`,
      `Follow-up: ${myTeamCommitment.operatorFollowUpAnswer || 'N/A'}`,
      ``,
      `4. FINAL CEO DECISION & PERSONAL STORY`,
      `Team Decision: ${myTeamCommitment.finalDecision || 'N/A'} (Owner: ${myTeamCommitment.finalNamedOwner || 'N/A'})`,
    ];
    await navigator.clipboard.writeText(lines.join('\n'));
    setCopiedRecord(true);
    setTimeout(() => setCopiedRecord(false), 2500);
  };

  const handleExportRecord = () => {
    if (!learnerProfile) return;
    const blob = new Blob(
      [
        JSON.stringify(
          {
            learner: learnerProfile,
            individualResponses: myResponses,
            teamCommitment: myTeamCommitment,
            projectVerdict: myProjectVerdict || null,
            exportedAt: new Date().toISOString(),
          },
          null,
          2
        ),
      ],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wispr-flow-learner-record-${learnerProfile.team.toLowerCase().replace(' ', '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const activeRuleBranch = RULE_BRANCHES.find(
    (b) => b.id === myTeamCommitment.ruleArchetype
  );
  const activeOperatorBranch = OPERATOR_BEHAVIOR_BRANCHES.find(
    (b) => b.id === myTeamCommitment.operatorBehavior
  );
  const activeFinalBranch = FINAL_DECISION_BRANCHES.find(
    (b) => b.id === myTeamCommitment.finalDecision
  );

  return (
    <div
      className={`min-h-dvh transition-colors ${
        darkMode ? 'bg-brand-dark sr-grid-bg text-brand-dark-ink' : 'bg-paper text-ink'
      }`}
    >
      <ConfettiBurst
        triggerKey={`${currentRound}-${roundPhase}`}
        active={roundPhase === 'REVEALED' && currentRound === 6}
      />
      <SituationRoomHeader
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        onOpenProfileModal={() => setProfileModalOpen(true)}
        isEmbed={isEmbed}
        title="Wispr Flow · Situation Room"
      />

      {/* Session & Round Progress Bar */}
      <div
        className={`border-b ${
          darkMode ? 'bg-zinc-900/60 border-zinc-800/80' : 'bg-surface border-rule'
        }`}
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-violet-500/15 text-violet-300 border border-violet-500/30">
              {roundMeta.session} Session
            </span>
            <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              Round {currentRound} / 6
            </span>
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${
                roundPhase === 'OPEN'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : roundPhase === 'LOCKED'
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                    : 'bg-indigo-500/15 border-indigo-500/40 text-indigo-300'
              }`}
            >
              {roundPhase === 'OPEN'
                ? 'Accepting Responses'
                : roundPhase === 'LOCKED'
                  ? 'Locked · Class Discussion'
                  : 'Consequence Revealed'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {countdown && (
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-mono font-bold ${
                  countdown.secondsLeft <= 30
                    ? 'bg-red-500/20 border-red-500/50 text-red-400 animate-pulse'
                    : 'bg-amber-500/15 border-amber-500/40 text-amber-400'
                }`}
              >
                <Timer className="w-3.5 h-3.5" />
                {countdown.text}
              </span>
            )}
            <div className="hidden sm:flex items-center gap-1">
              {([1, 2, 3, 4, 5, 6] as RoundNumber[]).map((r) => (
                <span
                  key={r}
                  className={`w-6 h-2 rounded-full transition-all ${
                    r < currentRound
                      ? 'bg-emerald-500'
                      : r === currentRound
                        ? 'bg-violet-400 animate-pulse'
                        : darkMode
                          ? 'bg-zinc-800'
                          : 'bg-rule'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: Wispr Flow Dossier & Team State */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="rounded-[var(--radius-card)] border border-brand-dark-border border-l-4 border-l-brand-mint p-5 forest-nano text-brand-dark-ink">
              <div className="flex items-center gap-3">
                <WisprFlowLogo size="lg" animated />
                <div>
                  <h1 className="text-xl font-bold tracking-tight text-brand-dark-ink">
                    Wispr Flow
                  </h1>
                  <p className="text-xs text-brand-dark-ink/75">
                    Internal Sales Prioritization Tool
                  </p>
                </div>
              </div>

              <WisprFlowVoiceStrip darkMode={true} />

              <div className="mt-4 p-3.5 rounded-[var(--radius-control)] frosted-glass-dark">
                <p className="text-[11px] font-mono font-semibold uppercase tracking-wider text-brand-mint mb-1">
                  Fictional CEO Brief
                </p>
                <p className="text-xs leading-relaxed italic text-brand-dark-ink/90">
                  &ldquo;{WISPR_CEO_BRIEF}&rdquo;
                </p>
              </div>
            </div>

            {/* Live Team Build Record */}
            <div className={`rounded-2xl border p-5 space-y-3 ${cardBg}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <GitBranch className="w-4 h-4 text-emerald-500" />
                  <h2 className="text-sm font-semibold">
                    {myTeam} Shared Build State
                  </h2>
                </div>
              </div>
              <div className={`p-3 rounded-xl border text-xs space-y-2 ${subCardBg}`}>
                <div>
                  <span className={darkMode ? 'text-zinc-500' : 'text-muted'}>
                    Bottleneck:
                  </span>{' '}
                  <span className="font-medium">
                    {myTeamCommitment.bottleneck || 'Pending Round 2'}
                  </span>
                </div>
                <div>
                  <span className={darkMode ? 'text-zinc-500' : 'text-muted'}>
                    Qualification Rule:
                  </span>{' '}
                  <span className="font-medium">
                    {activeRuleBranch?.label || 'Pending Round 2'}
                  </span>
                </div>
                <div>
                  <span className={darkMode ? 'text-zinc-500' : 'text-muted'}>
                    Operator Trial:
                  </span>{' '}
                  <span className="font-medium">
                    {activeOperatorBranch?.label || 'Pending Round 5'}
                  </span>
                </div>
                <div>
                  <span className={darkMode ? 'text-zinc-500' : 'text-muted'}>
                    CEO Verdict Path:
                  </span>{' '}
                  <span className="font-medium uppercase">
                    {myTeamCommitment.finalDecision || 'Pending Round 6'}
                  </span>
                </div>
              </div>
            </div>
          </aside>

          {/* RIGHT: Active Round or Learner Story Record */}
          <section className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                className={`inline-flex p-1 rounded-xl border ${
                  darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-surface border-rule'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActiveTab('round')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    activeTab === 'round'
                      ? 'bg-emerald-500 text-zinc-950'
                      : darkMode
                        ? 'text-zinc-400 hover:text-zinc-200'
                        : 'text-muted hover:text-ink'
                  }`}
                >
                  Active Round ({currentRound}/6)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('record')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    activeTab === 'record'
                      ? 'bg-emerald-500 text-zinc-950'
                      : darkMode
                        ? 'text-zinc-400 hover:text-zinc-200'
                        : 'text-muted hover:text-ink'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  My Story &amp; Verdicts
                </button>
              </div>

              {learnerProfile && (
                <div
                  className={`text-xs px-3 py-1.5 rounded-lg border ${
                    darkMode
                      ? 'bg-zinc-900 border-zinc-800 text-zinc-300'
                      : 'bg-surface border-rule text-ink-2'
                  }`}
                >
                  <UserCheck className="w-3.5 h-3.5 inline mr-1.5 text-emerald-500" />
                  {learnerProfile.fullName} · {learnerProfile.team} ·{' '}
                  {learnerProfile.track}
                </div>
              )}
            </div>

            {activeTab === 'round' ? (
              <div
                key={`round-${currentRound}-${roundPhase}`}
                className={`sr-animate-enter rounded-2xl border p-6 space-y-5 ${cardBg}`}
              >
                <div>
                  <p className="text-xs font-mono font-semibold uppercase tracking-wider text-emerald-500">
                    {roundMeta.subtitle}
                  </p>
                  <h2 className="text-xl font-bold tracking-tight mt-1">
                    {roundMeta.title}
                  </h2>
                  <p
                    className={`text-sm mt-1.5 ${
                      darkMode ? 'text-zinc-300' : 'text-ink-2'
                    }`}
                  >
                    {roundMeta.promptTitle}
                  </p>
                </div>

                {/* Anonymous Class Split (when Instructor enables it) */}
                {sessionState.showAnonymousSplit && roundResponses.length > 0 && (
                  <div className={`p-4 rounded-xl border space-y-2 ${subCardBg}`}>
                    <p className="text-xs font-semibold uppercase tracking-wider text-violet-400">
                      Anonymous Class Split ({roundResponses.length} responses)
                    </p>
                    <div className="space-y-2">
                      {anonymousSplit.map((item) => (
                        <div key={item.choice} className="space-y-1 text-xs">
                          <div className="flex justify-between">
                            <span className="font-medium">{item.choice}</span>
                            <span className="font-mono font-semibold">
                              {item.pct}% ({item.count})
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-zinc-800 overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-violet-500 to-emerald-400 transition-all duration-500"
                              style={{ width: `${item.pct}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {formError && (
                  <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    {formError}
                  </div>
                )}

                {/* ==================== ROUND 1: OPENING ACCOUNT ==================== */}
                {currentRound === 1 && (
                  <div className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {OPENING_ACCOUNTS.map((acct, i) => {
                        const isPicked =
                          selectedAccount === acct.id ||
                          myRoundResponse?.initialChoice === acct.name;
                        return (
                          <button
                            key={acct.id}
                            type="button"
                            disabled={roundPhase !== 'OPEN' || Boolean(myRoundResponse)}
                            onClick={() => setSelectedAccount(acct.id)}
                            style={{ animationDelay: `${i * 70}ms` }}
                            className={`sr-animate-enter text-left p-4 rounded-xl border transition-all flex flex-col justify-between gap-3 ${
                              isPicked
                                ? 'border-emerald-500 bg-emerald-500/15 ring-1 ring-emerald-500/40'
                                : `${subCardBg} hover:border-emerald-500/40`
                            } ${
                              roundPhase === 'OPEN' && !myRoundResponse
                                ? 'cursor-pointer hover:-translate-y-0.5'
                                : 'cursor-default'
                            }`}
                          >
                            <div>
                              <p className="text-sm font-bold mb-1.5">
                                {acct.name}
                              </p>
                              <p
                                className={`text-xs leading-relaxed ${
                                  darkMode ? 'text-zinc-300' : 'text-ink-2'
                                }`}
                              >
                                {acct.initialInfo}
                              </p>
                            </div>
                            {roundPhase === 'REVEALED' && (
                              <div className="pt-2.5 border-t border-zinc-800/70 text-xs">
                                <p className="font-semibold text-amber-400 mb-0.5">
                                  New Evidence Revealed:
                                </p>
                                <p className="text-zinc-300">
                                  {acct.facilitatorEvidence}
                                </p>
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {roundPhase === 'OPEN' && !myRoundResponse && (
                      <form onSubmit={handleR1Submit} className="space-y-3">
                        <div>
                          <label className="block text-xs font-medium mb-1">
                            What evidence made you choose this?
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="Name the strongest piece of evidence..."
                            value={r1Evidence}
                            onChange={(e) => setR1Evidence(e.target.value)}
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1">
                            One thing you still need to know
                          </label>
                          <input
                            type="text"
                            placeholder="e.g., Is there an active budget or team buyer?"
                            value={r1NeedToKnow}
                            onChange={(e) => setR1NeedToKnow(e.target.value)}
                            className={inputCls}
                          />
                        </div>
                        <button
                          type="submit"
                          className="h-10 px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm sr-shimmer-btn cursor-pointer"
                        >
                          Submit Private Baseline
                        </button>
                      </form>
                    )}

                    {myRoundResponse && roundPhase !== 'REVEALED' && (
                      <div className={`p-5 rounded-xl border space-y-4 ${subCardBg}`}>
                        <div>
                          <p className="text-xs font-semibold text-brand-mint-text mb-1">
                            {roundPhase === 'LOCKED'
                              ? 'Responses locked. Maaz is leading the class discussion.'
                              : 'Your answer is saved. Maaz will open the discussion once the class has voted.'}
                          </p>
                          <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                            <div className="p-2.5 rounded-lg border border-rule/50 bg-paper/5">
                              <span className="text-muted block mb-0.5">
                                Your Choice
                              </span>
                              <span className="font-semibold">
                                {myRoundResponse.initialChoice}
                              </span>
                            </div>
                            <div className="p-2.5 rounded-lg border border-rule/50 bg-paper/5">
                              <span className="text-muted block mb-0.5">
                                Strongest Evidence
                              </span>
                              <span className="font-medium">
                                {myRoundResponse.initialEvidence}
                              </span>
                            </div>
                            <div className="p-2.5 rounded-lg border border-rule/50 bg-paper/5">
                              <span className="text-muted block mb-0.5">
                                Still Need to Know
                              </span>
                              <span className="font-medium">
                                {myRoundResponse.needToKnow || 'None specified'}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="pt-3 border-t border-rule/40">
                          <label className="block text-xs font-semibold mb-1.5">
                            Private Reflection: What would make you change your mind?
                          </label>
                          <input
                            type="text"
                            placeholder="e.g., If the sales manager hasn't measured time lost or lacks pilot approval..."
                            value={myRoundResponse.preRevealChangeMind || ''}
                            onChange={(e) =>
                              savePreRevealReflection(1, e.target.value)
                            }
                            className={inputCls}
                          />
                        </div>
                      </div>
                    )}

                    {roundPhase === 'REVEALED' && myRoundResponse && (
                      <div className="sr-animate-pop space-y-4">
                        {(() => {
                          const acct = OPENING_ACCOUNTS.find(
                            (a) => a.name === myRoundResponse.initialChoice
                          );
                          return (
                            <>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div className={`p-4 rounded-xl border text-xs space-y-1.5 ${subCardBg}`}>
                                  <p className="font-semibold uppercase tracking-wider text-muted">
                                    Your Original Reasoning
                                  </p>
                                  <p>
                                    <span className="text-muted">Choice:</span>{' '}
                                    <strong>{myRoundResponse.initialChoice}</strong>
                                  </p>
                                  <p>
                                    <span className="text-muted">Evidence:</span>{' '}
                                    {myRoundResponse.initialEvidence}
                                  </p>
                                  <p>
                                    <span className="text-muted">Unanswered question:</span>{' '}
                                    {myRoundResponse.needToKnow || 'None specified'}
                                  </p>
                                  {myRoundResponse.preRevealChangeMind && (
                                    <p>
                                      <span className="text-muted">Would change mind if:</span>{' '}
                                      {myRoundResponse.preRevealChangeMind}
                                    </p>
                                  )}
                                </div>

                                <div className="p-4 rounded-xl border border-amber-500/40 bg-amber-500/10 text-xs space-y-1.5">
                                  <p className="font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-300">
                                    New Evidence Revealed ({myRoundResponse.initialChoice})
                                  </p>
                                  <p className="text-sm font-medium leading-relaxed">
                                    {acct?.followUpIntro}
                                  </p>
                                  <p className="leading-relaxed">
                                    {acct?.facilitatorEvidence}
                                  </p>
                                </div>
                              </div>

                              {!myRoundResponse.reflectionAction ? (
                                <form
                                  onSubmit={handleReflectionSubmit}
                                  className={`p-5 rounded-xl border space-y-4 ${subCardBg}`}
                                >
                                  {acct && (
                                    <div className="space-y-2">
                                      <p className="text-sm font-semibold">
                                        {acct.followUpQuestion}
                                      </p>
                                      <div className="space-y-1.5">
                                        {acct.callGoalOptions.map((opt) => {
                                          const label = `${opt.key}. ${opt.label}`;
                                          const picked = callGoalChoice === label;
                                          return (
                                            <button
                                              key={opt.key}
                                              type="button"
                                              onClick={() => setCallGoalChoice(label)}
                                              className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                                                picked
                                                  ? 'border-emerald-500 bg-emerald-500/15 font-semibold'
                                                  : 'border-rule/60 hover:border-emerald-500/40'
                                              }`}
                                            >
                                              {label}
                                            </button>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  )}

                                  <div className="pt-3 border-t border-rule/40 space-y-3">
                                    <p className="text-xs font-semibold uppercase tracking-wider text-brand-mint-text">
                                      Respond to the Consequence
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                      <button
                                        type="button"
                                        onClick={() => setReflectAction('kept')}
                                        className={`px-3.5 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                                          reflectAction === 'kept'
                                            ? 'bg-emerald-500 text-zinc-950 border-emerald-500'
                                            : 'border-rule/70 hover:border-emerald-500/40'
                                        }`}
                                      >
                                        Keep my decision ({myRoundResponse.initialChoice})
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setReflectAction('revised')}
                                        className={`px-3.5 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                                          reflectAction === 'revised'
                                            ? 'bg-emerald-500 text-zinc-950 border-emerald-500'
                                            : 'border-rule/70 hover:border-emerald-500/40'
                                        }`}
                                      >
                                        Change my decision
                                      </button>
                                    </div>
                                    {reflectAction === 'revised' && (
                                      <select
                                        required
                                        value={reflectChoice}
                                        onChange={(e) => setReflectChoice(e.target.value)}
                                        className={inputCls}
                                      >
                                        <option value="">Select revised account...</option>
                                        {OPENING_ACCOUNTS.map((a) => (
                                          <option key={a.id} value={a.name}>
                                            {a.name}
                                          </option>
                                        ))}
                                      </select>
                                    )}
                                    <input
                                      type="text"
                                      required
                                      placeholder="Explain in one sentence why you kept or changed your decision..."
                                      value={reflectReason}
                                      onChange={(e) => setReflectReason(e.target.value)}
                                      className={inputCls}
                                    />
                                    <button
                                      type="submit"
                                      className="h-9 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs cursor-pointer"
                                    >
                                      Save Response
                                    </button>
                                  </div>
                                </form>
                              ) : (
                                <div className="p-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-xs space-y-1">
                                  <p className="font-semibold text-emerald-500">
                                    Response Saved (
                                    {myRoundResponse.reflectionAction === 'kept'
                                      ? 'Kept my decision'
                                      : `Changed to ${myRoundResponse.revisedChoice}`}
                                    )
                                  </p>
                                  {myRoundResponse.callGoalChoice && (
                                    <p>
                                      <span className="font-semibold">Priya’s call goal:</span>{' '}
                                      {myRoundResponse.callGoalChoice}
                                    </p>
                                  )}
                                  <p>{myRoundResponse.reflectionReason}</p>
                                </div>
                              )}
                            </>
                          );
                        })()}
                      </div>
                    )}
                  </div>
                )}

                {/* ==================== ROUND 2: DISCOVERY & INTERVIEWS ==================== */}
                {currentRound === 2 && (
                  <div className="space-y-5">
                    <div className={`p-4 rounded-xl border space-y-2 ${subCardBg}`}>
                      <label className="block text-xs font-semibold text-emerald-400">
                        1. {myTeam} First Hypothesis (before interviews)
                      </label>
                      <input
                        type="text"
                        placeholder="What do you think is slowing Priya down?"
                        value={myTeamCommitment.firstHypothesis || ''}
                        onChange={(e) =>
                          saveTeamCommitment(myTeam, {
                            firstHypothesis: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                    </div>

                    <div className="space-y-2.5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-violet-400 flex items-center gap-1.5">
                        <MessageSquare className="w-3.5 h-3.5" />
                        2. Stakeholder Interviews (Click a question to reveal)
                      </p>
                      {STAKEHOLDER_QUESTIONS.map((q) => {
                        const revealed =
                          sessionState.revealedInterviewIds.includes(q.id);
                        return (
                          <div
                            key={q.id}
                            className={`p-4 rounded-xl border transition-all ${subCardBg}`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <span className="text-[11px] font-semibold text-emerald-400">
                                  {q.stakeholderName} · {q.stakeholderRole}
                                </span>
                                <p className="text-sm font-medium mt-0.5">
                                  &ldquo;{q.question}&rdquo;
                                </p>
                              </div>
                              {!revealed && (
                                <button
                                  type="button"
                                  onClick={() => revealInterviewQuestion(q.id)}
                                  className="px-3 py-1.5 rounded-lg bg-violet-500/20 hover:bg-violet-500/30 border border-violet-500/40 text-violet-300 text-xs font-semibold cursor-pointer"
                                >
                                  Ask Stakeholder
                                </button>
                              )}
                            </div>
                            {revealed && (
                              <div className="sr-animate-enter mt-3 pt-3 border-t border-zinc-800 text-xs text-emerald-300 leading-relaxed">
                                &ldquo;{q.reveal}&rdquo;
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div className={`p-4 rounded-xl border space-y-3 ${subCardBg}`}>
                      <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                        3. {myTeam} Commitment (Inputs to Round 3 Branch)
                      </p>
                      <input
                        type="text"
                        placeholder="Most important bottleneck..."
                        value={myTeamCommitment.bottleneck || ''}
                        onChange={(e) =>
                          saveTeamCommitment(myTeam, { bottleneck: e.target.value })
                        }
                        className={inputCls}
                      />
                      <input
                        type="text"
                        placeholder="Evidence behind that conclusion..."
                        value={myTeamCommitment.bottleneckEvidence || ''}
                        onChange={(e) =>
                          saveTeamCommitment(myTeam, {
                            bottleneckEvidence: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          What rule will your tool now follow?
                        </label>
                        <select
                          value={myTeamCommitment.ruleArchetype || ''}
                          onChange={(e) =>
                            saveTeamCommitment(myTeam, {
                              ruleArchetype: e.target.value as RuleArchetypeId,
                            })
                          }
                          className={inputCls}
                        >
                          <option value="">Select qualification rule...</option>
                          {RULE_BRANCHES.map((b) => (
                            <option key={b.id} value={b.id}>
                              {b.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      {myTeamCommitment.ruleArchetype === 'custom_defensible' && (
                        <input
                          type="text"
                          placeholder="Write your team's custom qualification rule..."
                          value={myTeamCommitment.customRuleText || ''}
                          onChange={(e) =>
                            saveTeamCommitment(myTeam, {
                              customRuleText: e.target.value,
                            })
                          }
                          className={inputCls}
                        />
                      )}
                    </div>
                  </div>
                )}

                {/* ==================== ROUND 3: RULE BRANCHING ==================== */}
                {currentRound === 3 && (
                  <div className="space-y-4">
                    {!activeRuleBranch ? (
                      <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/10 text-xs text-amber-300">
                        {myTeam} has not selected a qualification rule in Round 2 yet.
                      </div>
                    ) : (
                      <>
                        <div className={`p-4 rounded-xl border space-y-2 ${subCardBg}`}>
                          <p className="text-xs font-semibold text-emerald-400">
                            {myTeam} Active Rule
                          </p>
                          <p className="text-sm font-semibold">
                            {activeRuleBranch.label}
                          </p>
                          {myTeamCommitment.customRuleText && (
                            <p className="text-xs text-zinc-400">
                              Custom Rule: {myTeamCommitment.customRuleText}
                            </p>
                          )}
                        </div>

                        {roundPhase === 'REVEALED' ? (
                          <div className="sr-animate-pop p-4 rounded-xl border border-amber-500/40 bg-amber-500/10 space-y-2">
                            <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                              What Happened on 5 Sample Accounts
                            </p>
                            <p className="text-sm font-medium">
                              {myTeamCommitment.facilitatorCustomConsequence ||
                                activeRuleBranch.whatHappensNext}
                            </p>
                            <p className="text-xs text-zinc-300 pt-1">
                              <span className="font-semibold text-emerald-400">
                                Decision Required:{' '}
                              </span>
                              {activeRuleBranch.decisionRequired}
                            </p>
                          </div>
                        ) : (
                          <div className={`p-4 rounded-xl border text-xs ${subCardBg}`}>
                            <Lock className="w-4 h-4 inline mr-1.5 text-zinc-400" />
                            Priya is testing your rule on 5 sample accounts. Waiting
                            for instructor to reveal what breaks.
                          </div>
                        )}

                        <div className={`p-4 rounded-xl border space-y-3 ${subCardBg}`}>
                          <p className="text-xs font-semibold text-emerald-400">
                            {myTeam} Checkpoint Record
                          </p>
                          <input
                            type="text"
                            placeholder="What happened when Priya applied your rule?"
                            value={myTeamCommitment.ruleWhatHappened || ''}
                            onChange={(e) =>
                              saveTeamCommitment(myTeam, {
                                ruleWhatHappened: e.target.value,
                              })
                            }
                            className={inputCls}
                          />
                          <input
                            type="text"
                            placeholder="What did your team change or retain?"
                            value={myTeamCommitment.ruleChangedOrRetained || ''}
                            onChange={(e) =>
                              saveTeamCommitment(myTeam, {
                                ruleChangedOrRetained: e.target.value,
                              })
                            }
                            className={inputCls}
                          />
                          <input
                            type="text"
                            placeholder="Why?"
                            value={myTeamCommitment.ruleWhy || ''}
                            onChange={(e) =>
                              saveTeamCommitment(myTeam, { ruleWhy: e.target.value })
                            }
                            className={inputCls}
                          />
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* ==================== ROUND 4: V1, V2, V3 & RERUN ==================== */}
                {currentRound === 4 && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {BUILD_MILESTONES.map((m) => (
                        <div
                          key={m.id}
                          className={`p-4 rounded-xl border space-y-2 ${subCardBg}`}
                        >
                          <span className="text-[11px] font-mono font-semibold text-emerald-400">
                            {m.sessionLabel}
                          </span>
                          <p className="text-sm font-bold">{m.title}</p>
                          <p className="text-xs text-zinc-400 leading-relaxed">
                            {m.learnerTask}
                          </p>
                          <p className="text-[11px] text-violet-300 pt-1 border-t border-zinc-800">
                            Evidence: {m.evidenceRequired}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className={`p-4 rounded-xl border space-y-3 ${subCardBg}`}>
                      <p className="text-xs font-semibold text-emerald-400">
                        {myTeam} V1 / V2 / V3 Build Evidence
                      </p>
                      <input
                        type="text"
                        placeholder="V1 Scope & Prototype link/notes..."
                        value={myTeamCommitment.v1PrototypeLinkOrNotes || ''}
                        onChange={(e) =>
                          saveTeamCommitment(myTeam, {
                            v1PrototypeLinkOrNotes: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          placeholder="V2 Strong-fit result"
                          value={myTeamCommitment.v2TestStrongFitResult || ''}
                          onChange={(e) =>
                            saveTeamCommitment(myTeam, {
                              v2TestStrongFitResult: e.target.value,
                            })
                          }
                          className={inputCls}
                        />
                        <input
                          type="text"
                          placeholder="V2 Stale record result"
                          value={myTeamCommitment.v2TestStaleResult || ''}
                          onChange={(e) =>
                            saveTeamCommitment(myTeam, {
                              v2TestStaleResult: e.target.value,
                            })
                          }
                          className={inputCls}
                        />
                        <input
                          type="text"
                          placeholder="V2 Missing field result"
                          value={myTeamCommitment.v2TestMissingFieldResult || ''}
                          onChange={(e) =>
                            saveTeamCommitment(myTeam, {
                              v2TestMissingFieldResult: e.target.value,
                            })
                          }
                          className={inputCls}
                        />
                      </div>
                      <input
                        type="text"
                        placeholder="V3 Human approval & override flow notes..."
                        value={myTeamCommitment.v3ReviewFlowNotes || ''}
                        onChange={(e) =>
                          saveTeamCommitment(myTeam, {
                            v3ReviewFlowNotes: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                    </div>

                    {/* Rerun Saturday's Opening Accounts */}
                    <div className={`p-4 rounded-xl border space-y-3 ${subCardBg}`}>
                      <p className="text-xs font-semibold text-violet-300 flex items-center gap-1.5">
                        <RefreshCw className="w-3.5 h-3.5" />
                        Rerun Saturday’s Opening Accounts
                      </p>
                      <p className="text-xs text-zinc-400">
                        Your Round 1 Original Answer:{' '}
                        <span className="font-semibold text-zinc-200">
                          {myRound1Response?.initialChoice || 'Not recorded'}
                        </span>
                      </p>
                      {myRoundResponse ? (
                        <p className="text-xs text-emerald-400">
                          Saved: {myRoundResponse.initialChoice} —{' '}
                          {myRoundResponse.initialEvidence}
                        </p>
                      ) : (
                        <form
                          onSubmit={(e) => handleGenericIndivSubmit(e, 4)}
                          className="space-y-2"
                        >
                          <input
                            type="text"
                            required
                            placeholder="If your tool & Round 1 disagree, which do you trust now?"
                            value={indivChoice}
                            onChange={(e) => setIndivChoice(e.target.value)}
                            className={inputCls}
                          />
                          <input
                            type="text"
                            required
                            placeholder="What evidence settles it?"
                            value={indivEvidence}
                            onChange={(e) => setIndivEvidence(e.target.value)}
                            className={inputCls}
                          />
                          <button
                            type="submit"
                            className="h-9 px-4 rounded-lg bg-emerald-500 text-zinc-950 font-semibold text-xs cursor-pointer"
                          >
                            Save Rerun Comparison
                          </button>
                        </form>
                      )}
                    </div>
                  </div>
                )}

                {/* ==================== ROUND 5: OPERATOR TRIAL ==================== */}
                {currentRound === 5 && (
                  <div className="space-y-4">
                    <div className={`p-4 rounded-xl border space-y-3 ${subCardBg}`}>
                      <p className="text-xs font-semibold text-emerald-400">
                        Partner Team Live Observation ({myTeam})
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <select
                          value={myTeamCommitment.partnerTeam || ''}
                          onChange={(e) =>
                            saveTeamCommitment(myTeam, {
                              partnerTeam: e.target.value as TeamNumber,
                            })
                          }
                          className={inputCls}
                        >
                          <option value="">Select partner team...</option>
                          {(['Team 1', 'Team 2', 'Team 3', 'Team 4', 'Team 5', 'Team 6'] as TeamNumber[]).map(
                            (t) => (
                              <option key={t} value={t}>
                                Partner: {t}
                              </option>
                            )
                          )}
                        </select>
                        <input
                          type="text"
                          placeholder="Time taken (e.g., 2m 15s)"
                          value={myTeamCommitment.operatorTimeSeconds || ''}
                          onChange={(e) =>
                            saveTeamCommitment(myTeam, {
                              operatorTimeSeconds: e.target.value,
                            })
                          }
                          className={inputCls}
                        />
                      </div>
                      <input
                        type="text"
                        placeholder="Operator decision & evidence used..."
                        value={myTeamCommitment.operatorEvidenceUsed || ''}
                        onChange={(e) =>
                          saveTeamCommitment(myTeam, {
                            operatorEvidenceUsed: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                      <select
                        value={myTeamCommitment.operatorBehavior || ''}
                        onChange={(e) =>
                          saveTeamCommitment(myTeam, {
                            operatorBehavior: e.target.value as OperatorBehaviorId,
                          })
                        }
                        className={inputCls}
                      >
                        <option value="">
                          Select what the operator actually did...
                        </option>
                        {OPERATOR_BEHAVIOR_BRANCHES.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {activeOperatorBranch && (
                      <div className="sr-animate-pop p-4 rounded-xl border border-violet-500/40 bg-violet-500/10 space-y-2">
                        <p className="text-xs font-semibold uppercase tracking-wider text-violet-300">
                          Behavior-Driven Next Prompt
                        </p>
                        <p className="text-sm font-medium">
                          {activeOperatorBranch.generatedPrompt}
                        </p>
                        <input
                          type="text"
                          placeholder="Team response to operator behavior..."
                          value={myTeamCommitment.operatorFollowUpAnswer || ''}
                          onChange={(e) =>
                            saveTeamCommitment(myTeam, {
                              operatorFollowUpAnswer: e.target.value,
                            })
                          }
                          className={inputCls}
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* ==================== ROUND 6: FINAL CEO VERDICT ==================== */}
                {currentRound === 6 && (
                  <div className="space-y-4">
                    <div className={`p-4 rounded-xl border space-y-3 ${subCardBg}`}>
                      <p className="text-xs font-semibold text-emerald-400">
                        {myTeam} Recommendation to CEO
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {FINAL_DECISION_BRANCHES.map((b) => (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() =>
                              saveTeamCommitment(myTeam, {
                                finalDecision: b.id as FinalDecisionId,
                              })
                            }
                            className={`p-3 rounded-xl border text-xs font-semibold cursor-pointer ${
                              myTeamCommitment.finalDecision === b.id
                                ? 'bg-emerald-500 text-zinc-950 border-emerald-500'
                                : 'border-zinc-700 text-zinc-300 hover:border-emerald-500/40'
                            }`}
                          >
                            {b.label}
                          </button>
                        ))}
                      </div>
                      <input
                        type="text"
                        placeholder="1 observed result..."
                        value={myTeamCommitment.finalObservedResult || ''}
                        onChange={(e) =>
                          saveTeamCommitment(myTeam, {
                            finalObservedResult: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="1 unresolved risk..."
                          value={myTeamCommitment.finalUnresolvedRisk || ''}
                          onChange={(e) =>
                            saveTeamCommitment(myTeam, {
                              finalUnresolvedRisk: e.target.value,
                            })
                          }
                          className={inputCls}
                        />
                        <input
                          type="text"
                          placeholder="1 named owner..."
                          value={myTeamCommitment.finalNamedOwner || ''}
                          onChange={(e) =>
                            saveTeamCommitment(myTeam, {
                              finalNamedOwner: e.target.value,
                            })
                          }
                          className={inputCls}
                        />
                      </div>

                      {activeFinalBranch && (
                        <div className="p-3 rounded-xl border border-amber-500/40 bg-amber-500/10 space-y-2">
                          <p className="text-xs font-semibold text-amber-300">
                            CEO Follow-Up: {activeFinalBranch.ceoPrompt}
                          </p>
                          <input
                            type="text"
                            placeholder="Team's response to the CEO..."
                            value={myTeamCommitment.finalCeoResponse || ''}
                            onChange={(e) =>
                              saveTeamCommitment(myTeam, {
                                finalCeoResponse: e.target.value,
                              })
                            }
                            className={inputCls}
                          />
                        </div>
                      )}
                    </div>

                    <div className={`p-4 rounded-xl border space-y-3 ${subCardBg}`}>
                      <p className="text-xs font-semibold text-violet-300">
                        Individual Final Submission
                      </p>
                      {myRoundResponse ? (
                        <p className="text-xs text-emerald-400">
                          Submitted: {myRoundResponse.initialChoice} |{' '}
                          {myRoundResponse.initialEvidence}
                        </p>
                      ) : (
                        <form
                          onSubmit={(e) => handleGenericIndivSubmit(e, 6)}
                          className="space-y-2"
                        >
                          <input
                            type="text"
                            required
                            placeholder="What decision did you personally make?"
                            value={indivChoice}
                            onChange={(e) => setIndivChoice(e.target.value)}
                            className={inputCls}
                          />
                          <input
                            type="text"
                            required
                            placeholder="What consequence did you observe?"
                            value={indivEvidence}
                            onChange={(e) => setIndivEvidence(e.target.value)}
                            className={inputCls}
                          />
                          <input
                            type="text"
                            placeholder="What would you do differently next time?"
                            value={indivExtra}
                            onChange={(e) => setIndivExtra(e.target.value)}
                            className={inputCls}
                          />
                          <button
                            type="submit"
                            className="h-9 px-4 rounded-lg bg-emerald-500 text-zinc-950 font-semibold text-xs cursor-pointer"
                          >
                            Submit Final Reflection
                          </button>
                        </form>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* MY STORY & VERDICTS TAB */
              <div className={`rounded-2xl border p-6 space-y-5 ${cardBg}`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold">
                      Learner Record · My Story &amp; Verdicts
                    </h2>
                    <p className="text-xs text-zinc-400">
                      What I believed at the start, what I decided, what happened
                      when someone used our tool, and what I can now demonstrate.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleCopyRecord}
                      className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg border cursor-pointer ${subCardBg}`}
                    >
                      {copiedRecord ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <ClipboardCopy className="w-3.5 h-3.5" />
                      )}
                      {copiedRecord ? 'Copied' : 'Copy Story'}
                    </button>
                    <button
                      type="button"
                      onClick={handleExportRecord}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg bg-emerald-500 text-zinc-950 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Export JSON
                    </button>
                  </div>
                </div>

                {/* Decision Verdicts */}
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-brand-mint-text">
                    1. Decision Verdicts (Initial vs. Revealed vs. Revised)
                  </h3>
                  {myResponses.length === 0 ? (
                    <p className="text-xs text-muted">
                      No individual round submissions yet.
                    </p>
                  ) : (
                    myResponses.map((r) => (
                      <div
                        key={r.id}
                        className={`p-4 rounded-xl border text-xs space-y-1.5 ${subCardBg}`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-brand-mint-text">
                            Round {r.round}
                          </span>
                          {r.reasonableRetentionRewarded && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30">
                              Reasonable Retention Rewarded
                            </span>
                          )}
                        </div>
                        <p>
                          <span className="text-muted">Initial Choice:</span>{' '}
                          <strong>{r.initialChoice}</strong>
                        </p>
                        <p>
                          <span className="text-muted">Evidence Cited:</span>{' '}
                          {r.initialEvidence}
                        </p>
                        <p>
                          <span className="text-muted">Still Needed to Know:</span>{' '}
                          {r.needToKnow || 'None specified'}
                        </p>
                        {r.preRevealChangeMind && (
                          <p>
                            <span className="text-muted">Would Change Mind If:</span>{' '}
                            {r.preRevealChangeMind}
                          </p>
                        )}
                        {r.callGoalChoice && (
                          <p>
                            <span className="text-muted">Priya’s Call Goal:</span>{' '}
                            {r.callGoalChoice}
                          </p>
                        )}
                        {r.reflectionAction && (
                          <p>
                            <span className="text-muted">Response to Consequence:</span>{' '}
                            <strong>
                              {r.reflectionAction === 'kept'
                                ? 'Kept my decision'
                                : `Changed to ${r.revisedChoice}`}
                            </strong>{' '}
                            — {r.reflectionReason}
                          </p>
                        )}
                        {r.instructorNote && (
                          <p className="text-brand-mint-text font-medium">
                            Instructor Verdict: {r.instructorNote}
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>

                {/* Project Verdict */}
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-brand-mint-text flex items-center gap-1.5">
                    <Award className="w-4 h-4" />
                    2. Project Verdict (Weight · Evidence Reviewed · Credit Earned · Next Step)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {DEFAULT_CERTIFICATION_CRITERIA.map((c) => {
                      const status =
                        myProjectVerdict?.criteria[c.key] || 'Awaiting evidence';
                      const weight = sessionState.criterionWeights[c.key] ?? c.weight;
                      const evidenceSummary =
                        c.key === 'ai_foundation'
                          ? myRound1Response
                            ? `Baseline & reflection logged (${myRound1Response.initialChoice})`
                            : 'No baseline logged yet'
                          : c.key === 'ai_agents'
                            ? myTeamCommitment.v2TestStaleResult ||
                              myTeamCommitment.ruleWhatHappened ||
                              'No workflow test logged yet'
                            : c.key === 'ai_pm_project'
                              ? myTeamCommitment.finalNamedOwner
                                ? `Risk owner: ${myTeamCommitment.finalNamedOwner}`
                                : myTeamCommitment.ruleChangedOrRetained ||
                                  'No scope/capacity decision logged yet'
                              : myTeamCommitment.operatorFollowUpAnswer ||
                                myTeamCommitment.bottleneck ||
                                'No operator feedback logged yet';

                      return (
                        <div
                          key={c.key}
                          className={`p-4 rounded-xl border text-xs space-y-2 ${subCardBg}`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-sm">{c.label}</span>
                            <span
                              className={`px-2 py-0.5 rounded-full font-semibold ${
                                status === 'Demonstrated'
                                  ? 'bg-emerald-500/15 text-emerald-500'
                                  : status === 'Needs revision'
                                    ? 'bg-amber-500/15 text-amber-500'
                                    : 'bg-paper-3 text-muted'
                              }`}
                            >
                              {status}
                            </span>
                          </div>
                          <div className="space-y-1">
                            <p>
                              <span className="text-muted">Project Weight:</span>{' '}
                              <span className="font-medium">
                                {sessionState.weightsApproved
                                  ? `${weight}%`
                                  : 'Weight pending review'}
                              </span>
                            </p>
                            <p>
                              <span className="text-muted">Evidence Reviewed:</span>{' '}
                              {evidenceSummary}
                            </p>
                            <p>
                              <span className="text-muted">Credit Earned:</span>{' '}
                              <span className="font-semibold">{status}</span>
                            </p>
                          </div>
                          <div className="pt-2 border-t border-rule/40">
                            <span className="font-semibold text-brand-mint-text">
                              Next Step:{' '}
                            </span>
                            <span>{c.nextStepAction}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>

      <LearnerOnboardingModal
        isOpen={!learnerProfile || profileModalOpen}
        initialProfile={learnerProfile}
        darkMode={darkMode}
        requireCompletion={!learnerProfile}
        onClose={() => setProfileModalOpen(false)}
        onSave={saveLearnerProfile}
      />
    </div>
  );
};
