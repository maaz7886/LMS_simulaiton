'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Eye,
  EyeOff,
  GitBranch,
  Lock,
  RotateCcw,
  Sliders,
  Unlock,
  Users,
} from 'lucide-react';
import { useWisprWorkspace } from '@/context/WisprWorkspaceContext';
import { WORKSPACE_STAGES } from '@/data/wisprWorkspaceSeed';
import { DEFAULT_CERTIFICATION_CRITERIA } from '@/data/wisprSimulationSeed';
import { TeamNumber } from '@/types/situationRoom';
import { WorkspaceStageId } from '@/types/wisprWorkspace';
import { VerdictStatus } from '@/types/wisprSimulation';

const TEAMS: TeamNumber[] = [
  'Team 1',
  'Team 2',
  'Team 3',
  'Team 4',
  'Team 5',
  'Team 6',
];

export const WisprWorkspaceAdminPanel: React.FC<{ darkMode: boolean }> = ({
  darkMode,
}) => {
  const {
    sessionState,
    teamBuilds,
    pollResponses,
    assessments,
    setActiveStage,
    releaseMidProjectStaleConstraint,
    openPrivatePoll,
    lockPrivatePoll,
    toggleAnonymousPollSummary,
    overrideTeamProgression,
    updateWeights,
    setLearnerAssessment,
    resetWorkspace,
  } = useWisprWorkspace();

  const [tab, setTab] = useState<'controls' | 'teams' | 'verdicts'>('controls');
  const [overrideTeam, setOverrideTeam] = useState<TeamNumber>('Team 1');
  const [overrideStage, setOverrideStage] =
    useState<WorkspaceStageId>('build_v2');
  const [overrideReason, setOverrideReason] = useState('');
  const [selectedLearner, setSelectedLearner] = useState('');

  const cardCls = `rounded-[var(--radius-card)] border p-5 ${
    darkMode
      ? 'bg-brand-dark-soft/85 border-brand-dark-border text-brand-dark-ink'
      : 'bg-surface border-rule text-ink'
  }`;
  const subCls = `rounded-[var(--radius-control)] border p-3.5 ${
    darkMode
      ? 'bg-brand-dark border-brand-dark-border text-brand-dark-ink'
      : 'bg-paper-2 border-rule text-ink'
  }`;

  const learners = useMemo(() => {
    const map = new Map<string, { name: string; email: string; team: string }>();
    for (const p of pollResponses) {
      if (!map.has(p.learnerEmail)) {
        map.set(p.learnerEmail, {
          name: p.learnerName,
          email: p.learnerEmail,
          team: p.team,
        });
      }
    }
    return Array.from(map.values());
  }, [pollResponses]);

  const activeEmail = selectedLearner || learners[0]?.email || '';
  const activeAssessment = activeEmail ? assessments[activeEmail] : undefined;

  return (
    <div className="space-y-5">
      {/* Stage & Cohort Progression Bar */}
      <section className={`${cardCls} space-y-4`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-brand-mint-text">
              Wispr Flow · 10-Stage Workspace Control
            </span>
            <h2 className="text-lg font-bold">
              Active Stage:{' '}
              {WORKSPACE_STAGES.find((s) => s.id === sessionState.activeStage)
                ?.title || sessionState.activeStage}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={sessionState.activeStage}
              onChange={(e) =>
                setActiveStage(e.target.value as WorkspaceStageId)
              }
              className="h-9 px-3 text-xs font-semibold rounded-[var(--radius-control)] border border-rule bg-surface text-ink"
            >
              {WORKSPACE_STAGES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title} ({s.session})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={releaseMidProjectStaleConstraint}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-[var(--radius-control)] text-xs font-semibold bg-amber-500 text-zinc-950 cursor-pointer"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              Release Stale-Date Constraint
            </button>

            <button
              type="button"
              onClick={resetWorkspace}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-[var(--radius-control)] text-xs font-medium border border-rule hover:bg-paper-3 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Workspace
            </button>
          </div>
        </div>

        {/* Private Poll Controls */}
        <div className="pt-3 border-t border-rule/50 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => openPrivatePoll()}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold bg-brand-mint text-brand-dark cursor-pointer"
          >
            <Unlock className="w-3.5 h-3.5" />
            Open Private Decision
          </button>
          <button
            type="button"
            onClick={lockPrivatePoll}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold border border-rule hover:bg-paper-3 cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
            Lock Responses
          </button>
          <button
            type="button"
            onClick={() =>
              toggleAnonymousPollSummary(!sessionState.showAnonymousPollSummary)
            }
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold border border-rule hover:bg-paper-3 cursor-pointer"
          >
            {sessionState.showAnonymousPollSummary ? (
              <EyeOff className="w-3.5 h-3.5" />
            ) : (
              <Eye className="w-3.5 h-3.5" />
            )}
            {sessionState.showAnonymousPollSummary
              ? 'Hide Anonymous Summary'
              : 'Share Anonymous Summary'}
          </button>
        </div>
      </section>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('controls')}
          className={`px-3.5 py-2 rounded-[var(--radius-control)] text-xs font-semibold cursor-pointer ${
            tab === 'controls'
              ? 'bg-brand-mint text-brand-dark'
              : 'border border-rule bg-surface'
          }`}
        >
          <Users className="w-3.5 h-3.5 inline mr-1.5" />
          Named Private Responses ({pollResponses.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('teams')}
          className={`px-3.5 py-2 rounded-[var(--radius-control)] text-xs font-semibold cursor-pointer ${
            tab === 'teams'
              ? 'bg-brand-mint text-brand-dark'
              : 'border border-rule bg-surface'
          }`}
        >
          <GitBranch className="w-3.5 h-3.5 inline mr-1.5" />
          Teams, Artifacts &amp; Overrides
        </button>
        <button
          type="button"
          onClick={() => setTab('verdicts')}
          className={`px-3.5 py-2 rounded-[var(--radius-control)] text-xs font-semibold cursor-pointer ${
            tab === 'verdicts'
              ? 'bg-brand-mint text-brand-dark'
              : 'border border-rule bg-surface'
          }`}
        >
          <Award className="w-3.5 h-3.5 inline mr-1.5" />
          4-Part Certification Verdicts
        </button>
      </div>

      {tab === 'controls' && (
        <section className={`${cardCls} space-y-3`}>
          <h3 className="text-sm font-semibold">
            Live Named Private Decisions
          </h3>
          {pollResponses.length === 0 ? (
            <p className="text-xs text-muted py-4">
              No private poll responses submitted yet.
            </p>
          ) : (
            <div className="space-y-2">
              {pollResponses.map((p) => (
                <div key={p.id} className={`${subCls} text-xs space-y-1`}>
                  <div className="flex justify-between">
                    <span className="font-semibold">
                      {p.learnerName} · {p.team} · {p.track}
                    </span>
                    <span className="font-mono text-muted">
                      {new Date(p.submittedAt).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="font-medium">{p.choice}</p>
                  <p className="text-muted">Reason: {p.reason}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === 'teams' && (
        <section className="space-y-4">
          <div className={`${cardCls} space-y-3`}>
            <h3 className="text-sm font-semibold">
              Override Team Progression (with Recorded Reason)
            </h3>
            <div className="flex flex-wrap gap-2">
              <select
                value={overrideTeam}
                onChange={(e) => setOverrideTeam(e.target.value as TeamNumber)}
                className="h-9 px-3 text-xs rounded-lg border border-rule bg-surface"
              >
                {TEAMS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <select
                value={overrideStage}
                onChange={(e) =>
                  setOverrideStage(e.target.value as WorkspaceStageId)
                }
                className="h-9 px-3 text-xs rounded-lg border border-rule bg-surface"
              >
                {WORKSPACE_STAGES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Reason for progression override..."
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                className="flex-1 min-w-[200px] h-9 px-3 text-xs rounded-lg border border-rule bg-surface"
              />
              <button
                type="button"
                onClick={() => {
                  if (!overrideReason.trim()) return;
                  overrideTeamProgression(
                    overrideTeam,
                    overrideStage,
                    overrideReason
                  );
                  setOverrideReason('');
                }}
                className="h-9 px-4 rounded-lg bg-brand-mint text-brand-dark text-xs font-semibold cursor-pointer"
              >
                Apply Override
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {TEAMS.map((t) => {
              const b = teamBuilds[t];
              return (
                <div key={t} className={`${cardCls} text-xs space-y-1.5`}>
                  <p className="text-sm font-bold text-brand-mint-text">{t}</p>
                  <p>
                    <span className="text-muted">Problem:</span>{' '}
                    {b.problemStatement || '—'}
                  </p>
                  <p>
                    <span className="text-muted">V1 Gate:</span>{' '}
                    {b.v1ReviewDecision || 'Pending'} (Carried:{' '}
                    {b.v1CarriedForwardReq || '—'})
                  </p>
                  <p>
                    <span className="text-muted">V2 Gate:</span>{' '}
                    {b.v2ReviewDecision || 'Pending'} (V3 Fixes:{' '}
                    {b.v2AgreedV3Fixes || '—'})
                  </p>
                  <p>
                    <span className="text-muted">Final Decision:</span>{' '}
                    {b.finalDecision || 'Pending'}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {tab === 'verdicts' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className={`lg:col-span-5 ${cardCls} space-y-3`}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-brand-mint-text" />
                Project Weights
              </h3>
              <button
                type="button"
                onClick={() =>
                  updateWeights(
                    sessionState.criterionWeights,
                    !sessionState.weightsApproved
                  )
                }
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                  sessionState.weightsApproved
                    ? 'bg-brand-mint text-brand-dark'
                    : 'border border-amber-500/40 bg-amber-500/15 text-amber-600'
                }`}
              >
                {sessionState.weightsApproved
                  ? 'Weights Approved'
                  : 'Approve Weights'}
              </button>
            </div>
            {DEFAULT_CERTIFICATION_CRITERIA.map((c) => (
              <div key={c.key} className={`${subCls} flex items-center justify-between text-xs`}>
                <span className="font-semibold">{c.label}</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={sessionState.criterionWeights[c.key] ?? c.weight}
                  onChange={(e) =>
                    updateWeights(
                      {
                        ...sessionState.criterionWeights,
                        [c.key]: Number(e.target.value),
                      },
                      sessionState.weightsApproved
                    )
                  }
                  className="w-16 h-7 px-2 rounded border border-rule bg-surface text-right font-mono"
                />
              </div>
            ))}
          </div>

          <div className={`lg:col-span-7 ${cardCls} space-y-3`}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">
                Learner Evidence &amp; Credit Earned
              </h3>
              <select
                value={activeEmail}
                onChange={(e) => setSelectedLearner(e.target.value)}
                className="h-8 px-2.5 text-xs rounded-lg border border-rule bg-surface"
              >
                {learners.length === 0 ? (
                  <option value="">No learners yet</option>
                ) : (
                  learners.map((l) => (
                    <option key={l.email} value={l.email}>
                      {l.name} ({l.team})
                    </option>
                  ))
                )}
              </select>
            </div>

            {activeEmail &&
              DEFAULT_CERTIFICATION_CRITERIA.map((c) => {
                const rec = activeAssessment?.criteria[c.key];
                return (
                  <div key={c.key} className={`${subCls} space-y-2 text-xs`}>
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">{c.label}</span>
                      <select
                        value={rec?.creditEarned || 'Awaiting evidence'}
                        onChange={(e) =>
                          setLearnerAssessment(activeEmail, c.key, {
                            creditEarned: e.target.value as VerdictStatus,
                          })
                        }
                        className="h-7 px-2 rounded border border-rule bg-surface"
                      >
                        <option value="Awaiting evidence">Awaiting evidence</option>
                        <option value="Demonstrated">Demonstrated</option>
                        <option value="Needs revision">Needs revision</option>
                      </select>
                    </div>
                    <input
                      type="text"
                      placeholder="Evidence reviewed note..."
                      value={rec?.evidenceReviewed || ''}
                      onChange={(e) =>
                        setLearnerAssessment(activeEmail, c.key, {
                          evidenceReviewed: e.target.value,
                        })
                      }
                      className="w-full h-8 px-2.5 rounded border border-rule bg-surface text-xs"
                    />
                  </div>
                );
              })}
          </div>
        </section>
      )}
    </div>
  );
};
