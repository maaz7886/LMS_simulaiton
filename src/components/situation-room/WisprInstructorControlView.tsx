'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  CheckCircle2,
  Eye,
  EyeOff,
  GitBranch,
  Lock,
  RotateCcw,
  Sliders,
  Timer,
  Unlock,
  Users,
} from 'lucide-react';
import { useWisprSimulation } from '@/context/WisprSimulationContext';
import {
  DEFAULT_CERTIFICATION_CRITERIA,
  ROUND_METADATA,
  RULE_BRANCHES,
} from '@/data/wisprSimulationSeed';
import {
  CertificationCriterionKey,
  RoundNumber,
  VerdictStatus,
} from '@/types/wisprSimulation';
import { TeamNumber } from '@/types/situationRoom';

const TEAMS: TeamNumber[] = [
  'Team 1',
  'Team 2',
  'Team 3',
  'Team 4',
  'Team 5',
  'Team 6',
];

const VERDICT_OPTIONS: VerdictStatus[] = [
  'Awaiting evidence',
  'Demonstrated',
  'Needs revision',
];

export const WisprInstructorControlView: React.FC<{ darkMode: boolean }> = ({
  darkMode,
}) => {
  const {
    sessionState,
    individualResponses,
    teamCommitments,
    projectVerdicts,
    openRound,
    lockResponses,
    toggleAnonymousSplit,
    revealConsequence,
    advanceToRound,
    startTimer,
    resetSimulation,
    updateCriterionWeights,
    setWeightsApproved,
    setDecisionVerdict,
    setProjectVerdict,
    saveTeamCommitment,
  } = useWisprSimulation();

  const [subTab, setSubTab] = useState<'feed' | 'teams' | 'verdicts'>('feed');
  const [selectedLearnerEmail, setSelectedLearnerEmail] = useState<string>('');

  const currentRound = sessionState.currentRound;
  const roundMeta = ROUND_METADATA[currentRound];
  const roundResponses = useMemo(
    () => individualResponses.filter((r) => r.round === currentRound),
    [currentRound, individualResponses]
  );

  const uniqueLearners = useMemo(() => {
    const map = new Map<string, { name: string; email: string; team: string }>();
    for (const r of individualResponses) {
      if (!map.has(r.learnerEmail)) {
        map.set(r.learnerEmail, {
          name: r.learnerName,
          email: r.learnerEmail,
          team: r.team,
        });
      }
    }
    return Array.from(map.values());
  }, [individualResponses]);

  const cardCls = `rounded-2xl border p-5 ${
    darkMode ? 'bg-zinc-900/70 border-zinc-800' : 'bg-surface border-rule'
  }`;
  const subCls = `rounded-xl border p-3.5 ${
    darkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-paper-2 border-rule'
  }`;

  const activeEmail = selectedLearnerEmail || uniqueLearners[0]?.email || '';
  const activeVerdict = activeEmail
    ? projectVerdicts[activeEmail.toLowerCase()]
    : undefined;

  return (
    <div className="space-y-6">
      {/* 7-Step Repeatable Session Controls */}
      <section className={`${cardCls} space-y-4`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-mono font-semibold uppercase tracking-wider text-emerald-500">
              {roundMeta.session} Session · Round {currentRound} of 6
            </p>
            <h2 className="text-lg font-bold">{roundMeta.title}</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={currentRound}
              onChange={(e) =>
                openRound(Number(e.target.value) as RoundNumber)
              }
              className={`h-9 px-3 text-xs font-semibold rounded-lg border ${
                darkMode
                  ? 'bg-zinc-950 border-zinc-800 text-zinc-100'
                  : 'bg-paper-2 border-rule text-ink'
              }`}
            >
              {([1, 2, 3, 4, 5, 6] as RoundNumber[]).map((r) => (
                <option key={r} value={r}>
                  {ROUND_METADATA[r].title}
                </option>
              ))}
            </select>

            {currentRound < 6 && (
              <button
                type="button"
                onClick={() =>
                  advanceToRound((currentRound + 1) as RoundNumber)
                }
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-zinc-950 cursor-pointer"
              >
                Advance Everyone to Round {currentRound + 1}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="pt-3 border-t border-zinc-800/80 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => openRound(currentRound)}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-zinc-950 cursor-pointer"
            >
              <Unlock className="w-3.5 h-3.5" />
              Open Round
            </button>
            <button
              type="button"
              onClick={() => startTimer(300)}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-zinc-950 cursor-pointer"
            >
              <Timer className="w-3.5 h-3.5" />
              Start 5-Min Timer
            </button>
            <button
              type="button"
              onClick={lockResponses}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-xs font-semibold bg-zinc-700 hover:bg-zinc-600 text-white cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              Lock Responses
            </button>
            <button
              type="button"
              onClick={() =>
                toggleAnonymousSplit(!sessionState.showAnonymousSplit)
              }
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-xs font-semibold border border-violet-500/40 bg-violet-500/15 text-violet-300 cursor-pointer"
            >
              {sessionState.showAnonymousSplit ? (
                <EyeOff className="w-3.5 h-3.5" />
              ) : (
                <Eye className="w-3.5 h-3.5" />
              )}
              {sessionState.showAnonymousSplit
                ? 'Hide Class Split'
                : 'Show Anonymous Split'}
            </button>
            <button
              type="button"
              onClick={revealConsequence}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg text-xs font-semibold bg-indigo-500 hover:bg-indigo-400 text-white cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Reveal Consequence
            </button>
            <button
              type="button"
              onClick={resetSimulation}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-xs font-medium border border-zinc-700 text-zinc-300 hover:bg-zinc-900 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Cohort
            </button>
          </div>

          <span className="text-xs font-mono font-semibold text-emerald-400">
            Phase: {sessionState.roundPhase}
          </span>
        </div>
      </section>

      {/* Sub-Tabs: Live Feed | Team Branches | Project Verdicts */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSubTab('feed')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
            subTab === 'feed'
              ? 'bg-emerald-500 text-zinc-950'
              : 'bg-zinc-900 border border-zinc-800 text-zinc-300'
          }`}
        >
          <Users className="w-3.5 h-3.5 inline mr-1.5" />
          Live Private Responses ({roundResponses.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('teams')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
            subTab === 'teams'
              ? 'bg-emerald-500 text-zinc-950'
              : 'bg-zinc-900 border border-zinc-800 text-zinc-300'
          }`}
        >
          <GitBranch className="w-3.5 h-3.5 inline mr-1.5" />
          Team Commitments &amp; Branches
        </button>
        <button
          type="button"
          onClick={() => setSubTab('verdicts')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
            subTab === 'verdicts'
              ? 'bg-emerald-500 text-zinc-950'
              : 'bg-zinc-900 border border-zinc-800 text-zinc-300'
          }`}
        >
          <Award className="w-3.5 h-3.5 inline mr-1.5" />
          Project Verdicts &amp; Weights
        </button>
      </div>

      {subTab === 'feed' && (
        <section className={`${cardCls} space-y-3`}>
          <h3 className="text-sm font-semibold flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-emerald-500" />
            Round {currentRound} Individual Answers &amp; Decision Verdicts
          </h3>
          {roundResponses.length === 0 ? (
            <p className="text-xs text-zinc-400 py-6 text-center">
              Waiting for learners to submit private answers for Round{' '}
              {currentRound}...
            </p>
          ) : (
            <div className="space-y-3">
              {roundResponses.map((r) => (
                <div key={r.id} className={`${subCls} space-y-2 text-xs`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-semibold">
                      {r.learnerName} ·{' '}
                      <span className="text-emerald-400">{r.team}</span> ·{' '}
                      {r.track}
                    </div>
                    <span className="font-mono text-zinc-400">
                      {new Date(r.submittedAt).toLocaleTimeString()}
                    </span>
                  </div>
                  <p>
                    <span className="text-zinc-400">Initial Choice:</span>{' '}
                    <strong>{r.initialChoice}</strong> — {r.initialEvidence}
                  </p>
                  {r.needToKnow && (
                    <p className="text-zinc-400">
                      Still needs to know: {r.needToKnow}
                    </p>
                  )}
                  {r.preRevealChangeMind && (
                    <p className="text-zinc-400">
                      Would change mind if: {r.preRevealChangeMind}
                    </p>
                  )}
                  {r.callGoalChoice && (
                    <p className="text-emerald-400">
                      Priya’s call goal: {r.callGoalChoice}
                    </p>
                  )}
                  {r.reflectionAction && (
                    <p className="text-violet-300">
                      Reflection ({r.reflectionAction === 'kept' ? 'Kept my decision' : 'Changed my decision'}):{' '}
                      {r.revisedChoice || r.initialChoice} — {r.reflectionReason}
                    </p>
                  )}
                  <div className="pt-2 border-t border-zinc-800 flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      placeholder="Instructor decision verdict note..."
                      value={r.instructorNote || ''}
                      onChange={(e) =>
                        setDecisionVerdict(
                          r.id,
                          e.target.value,
                          Boolean(r.reasonableRetentionRewarded)
                        )
                      }
                      className={`flex-1 min-w-[200px] h-8 px-2.5 rounded-lg border text-xs outline-none ${
                        darkMode
                          ? 'border-zinc-700 bg-zinc-900 text-zinc-100 placeholder:text-zinc-400'
                          : 'border-rule bg-surface text-ink placeholder:text-muted'
                      }`}
                    />
                    <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(r.reasonableRetentionRewarded)}
                        onChange={(e) =>
                          setDecisionVerdict(
                            r.id,
                            r.instructorNote || '',
                            e.target.checked
                          )
                        }
                      />
                      Reward Reasonable Retention
                    </label>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {subTab === 'teams' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {TEAMS.map((team) => {
            const t = teamCommitments[team];
            const rule = RULE_BRANCHES.find((b) => b.id === t?.ruleArchetype);
            return (
              <div key={team} className={`${cardCls} space-y-2 text-xs`}>
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-emerald-400">{team}</h3>
                  <span className="text-zinc-500">
                    {t?.finalDecision ? `Final: ${t.finalDecision}` : 'In progress'}
                  </span>
                </div>
                <p>
                  <span className="text-zinc-400">Bottleneck:</span>{' '}
                  {t?.bottleneck || '—'}
                </p>
                <p>
                  <span className="text-zinc-400">Rule:</span>{' '}
                  {rule?.label || '—'}
                </p>
                {t?.ruleArchetype === 'custom_defensible' && (
                  <input
                    type="text"
                    placeholder="Facilitator consequence for custom rule..."
                    value={t.facilitatorCustomConsequence || ''}
                    onChange={(e) =>
                      saveTeamCommitment(team, {
                        facilitatorCustomConsequence: e.target.value,
                      })
                    }
                    className="w-full h-8 px-2.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs"
                  />
                )}
                <p>
                  <span className="text-zinc-400">Rule Checkpoint:</span>{' '}
                  {t?.ruleWhatHappened || '—'}
                </p>
                <p>
                  <span className="text-zinc-400">Operator Trial:</span>{' '}
                  {t?.operatorBehavior || '—'} ({t?.operatorTimeSeconds || '—'})
                </p>
                <p>
                  <span className="text-zinc-400">CEO Defense:</span>{' '}
                  {t?.finalCeoResponse || '—'}
                </p>
              </div>
            );
          })}
        </section>
      )}

      {subTab === 'verdicts' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className={`lg:col-span-5 ${cardCls} space-y-3`}>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <Sliders className="w-4 h-4 text-emerald-500" />
                Configurable Certification Weights (%)
              </h3>
              <button
                type="button"
                onClick={() => setWeightsApproved(!sessionState.weightsApproved)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                  sessionState.weightsApproved
                    ? 'bg-emerald-500 text-zinc-950'
                    : 'border border-amber-500/40 bg-amber-500/15 text-amber-400'
                }`}
              >
                {sessionState.weightsApproved
                  ? 'Weights Approved'
                  : 'Approve Weights'}
              </button>
            </div>
            {DEFAULT_CERTIFICATION_CRITERIA.map((c) => (
              <div key={c.key} className={`${subCls} space-y-1 text-xs`}>
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{c.label}</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={sessionState.criterionWeights[c.key] ?? c.weight}
                    onChange={(e) =>
                      updateCriterionWeights({
                        ...sessionState.criterionWeights,
                        [c.key]: Number(e.target.value),
                      })
                    }
                    className="w-16 h-7 px-2 rounded border border-zinc-800 bg-zinc-900 text-right font-mono"
                  />
                </div>
                <p className="text-zinc-400">{c.observableRequirement}</p>
              </div>
            ))}
          </div>

          <div className={`lg:col-span-7 ${cardCls} space-y-4`}>
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold">
                Learner Project Verdict
              </h3>
              <select
                value={activeEmail}
                onChange={(e) => setSelectedLearnerEmail(e.target.value)}
                className="h-9 px-3 text-xs rounded-lg border border-zinc-800 bg-zinc-950"
              >
                {uniqueLearners.length === 0 ? (
                  <option value="">No learners submitted yet</option>
                ) : (
                  uniqueLearners.map((l) => (
                    <option key={l.email} value={l.email}>
                      {l.name} ({l.team})
                    </option>
                  ))
                )}
              </select>
            </div>

            {activeEmail && (
              <div className="space-y-3">
                {DEFAULT_CERTIFICATION_CRITERIA.map((c) => {
                  const currentVal =
                    activeVerdict?.criteria[c.key] || 'Awaiting evidence';
                  return (
                    <div
                      key={c.key}
                      className={`${subCls} flex flex-wrap items-center justify-between gap-2 text-xs`}
                    >
                      <span className="font-semibold">{c.label}</span>
                      <select
                        value={currentVal}
                        onChange={(e) => {
                          const nextCriteria: Record<
                            CertificationCriterionKey,
                            VerdictStatus
                          > = {
                            ai_foundation:
                              activeVerdict?.criteria.ai_foundation ||
                              'Awaiting evidence',
                            ai_agents:
                              activeVerdict?.criteria.ai_agents ||
                              'Awaiting evidence',
                            ai_pm_project:
                              activeVerdict?.criteria.ai_pm_project ||
                              'Awaiting evidence',
                            ai_pm_product:
                              activeVerdict?.criteria.ai_pm_product ||
                              'Awaiting evidence',
                            [c.key]: e.target.value as VerdictStatus,
                          };
                          setProjectVerdict(
                            activeEmail,
                            nextCriteria,
                            activeVerdict?.mentorSummary || ''
                          );
                        }}
                        className="h-8 px-2.5 rounded-lg border border-zinc-800 bg-zinc-900"
                      >
                        {VERDICT_OPTIONS.map((v) => (
                          <option key={v} value={v}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
