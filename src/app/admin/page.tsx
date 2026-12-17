'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Edit3,
  Filter,
  KeyRound,
  Lock,
  Plus,
  Presentation,
  RotateCcw,
  Timer,
  Unlock,
  Users,
} from 'lucide-react';
import { useSituationRoom } from '@/context/SituationRoomContext';
import { SITUATION_ROOM_ADMIN_PASSCODE } from '@/data/situationRoomSeed';
import { SituationRoomHeader } from '@/components/situation-room/SituationRoomHeader';
import { GateEditorModal } from '@/components/situation-room/GateEditorModal';
import { WisprInstructorControlView } from '@/components/situation-room/WisprInstructorControlView';
import { WisprWorkspaceAdminPanel } from '@/components/situation-room/WisprWorkspaceAdminPanel';
import {
  ExperienceTrack,
  OptionKey,
  SimulationGate,
  TeamNumber,
} from '@/types/situationRoom';

const ADMIN_AUTH_KEY = 'sr_admin_unlocked_v1';

function formatCountdown(endsAt: string | null, nowMs: number): string | null {
  if (!endsAt) return null;
  const diff = Math.max(0, Math.floor((new Date(endsAt).getTime() - nowMs) / 1000));
  const mins = Math.floor(diff / 60);
  const secs = diff % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function SituationRoomAdminPage() {
  const {
    projects,
    gates,
    submissions,
    unlockGate,
    startGateTimer,
    lockAndRevealConsequence,
    resetGate,
    upsertGate,
    toggleProjectStatus,
  } = useSituationRoom();

  const [darkMode, setDarkMode] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [passcodeError, setPasscodeError] = useState('');

  const [selectedSlug, setSelectedSlug] = useState('wispr-flow');
  const [selectedGateId, setSelectedGateId] = useState('wispr-flow-gate-1');
  const [teamFilter, setTeamFilter] = useState<TeamNumber | 'ALL'>('ALL');
  const [trackFilter, setTrackFilter] = useState<ExperienceTrack | 'ALL'>('ALL');
  const [optionFilter, setOptionFilter] = useState<OptionKey | 'ALL'>('ALL');

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingGate, setEditingGate] = useState<SimulationGate | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (sessionStorage.getItem(ADMIN_AUTH_KEY) === 'true') {
        setUnlocked(true);
      }
    }
  }, []);

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const selectedProject = useMemo(
    () => projects.find((p) => p.slug === selectedSlug) || projects[0],
    [projects, selectedSlug]
  );

  const projectGates = useMemo(
    () =>
      gates
        .filter((g) => g.projectSlug === selectedSlug)
        .sort((a, b) => a.gateNumber - b.gateNumber),
    [gates, selectedSlug]
  );

  useEffect(() => {
    if (projectGates.length > 0 && !projectGates.some((g) => g.id === selectedGateId)) {
      setSelectedGateId(projectGates[0].id);
    }
  }, [projectGates, selectedGateId]);

  const currentGate = useMemo(
    () => projectGates.find((g) => g.id === selectedGateId) || projectGates[0] || null,
    [projectGates, selectedGateId]
  );

  const gateSubmissions = useMemo(() => {
    if (!currentGate) return [];
    return submissions.filter((s) => s.gateId === currentGate.id);
  }, [currentGate, submissions]);

  const filteredSubmissions = useMemo(() => {
    return gateSubmissions.filter((s) => {
      if (teamFilter !== 'ALL' && s.team !== teamFilter) return false;
      if (trackFilter !== 'ALL' && s.track !== trackFilter) return false;
      if (optionFilter !== 'ALL' && s.selectedOption !== optionFilter) return false;
      return true;
    });
  }, [gateSubmissions, optionFilter, teamFilter, trackFilter]);

  const optionBreakdown = useMemo(() => {
    const total = gateSubmissions.length;
    return (['A', 'B', 'C', 'D'] as OptionKey[]).map((key) => {
      const count = gateSubmissions.filter((s) => s.selectedOption === key).length;
      const pct = total > 0 ? Math.round((count / total) * 100) : 0;
      return { key, count, pct };
    });
  }, [gateSubmissions]);

  const handleUnlockAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcodeInput.trim() === SITUATION_ROOM_ADMIN_PASSCODE) {
      setUnlocked(true);
      setPasscodeError('');
      if (typeof window !== 'undefined') {
        sessionStorage.setItem(ADMIN_AUTH_KEY, 'true');
      }
    } else {
      setPasscodeError('Incorrect passcode. Please try again.');
    }
  };

  if (!unlocked) {
    return (
      <div
        className={`min-h-dvh flex flex-col ${
          darkMode ? 'bg-zinc-950 text-zinc-100' : 'bg-paper text-ink'
        }`}
      >
        <SituationRoomHeader
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
          title="Instructor Admin Control Room"
        />
        <div className="flex-1 flex items-center justify-center p-4">
          <div
            className={`w-full max-w-sm rounded-2xl border p-6 shadow-xl ${
              darkMode
                ? 'bg-zinc-900 border-zinc-800'
                : 'bg-surface border-rule'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mb-4">
              <KeyRound className="w-5 h-5 text-emerald-500" />
            </div>
            <h1 className="text-lg font-bold tracking-tight">
              Instructor Passcode Gate
            </h1>
            <p
              className={`text-xs mt-1 mb-4 ${
                darkMode ? 'text-zinc-400' : 'text-muted'
              }`}
            >
              Enter the cohort facilitator passcode to control live gates and view
              the cold-call response feed.
            </p>
            {passcodeError && (
              <div className="mb-3 p-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
                {passcodeError}
              </div>
            )}
            <form onSubmit={handleUnlockAdmin} className="space-y-3">
              <input
                type="password"
                required
                placeholder="Enter passcode"
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                className={`w-full h-10 px-3 text-sm rounded-lg border outline-none ${
                  darkMode
                    ? 'bg-zinc-950 border-zinc-800 text-zinc-100 focus:border-emerald-500'
                    : 'bg-paper-2 border-rule-2 text-ink focus:border-emerald-600'
                }`}
              />
              <button
                type="submit"
                className="w-full h-10 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm cursor-pointer"
              >
                Unlock Control Room
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const countdown = currentGate
    ? formatCountdown(currentGate.timerEndsAt, nowMs)
    : null;

  return (
    <div
      className={`min-h-dvh transition-colors ${
        darkMode ? 'bg-brand-dark text-brand-dark-ink' : 'bg-paper text-ink'
      }`}
    >
      <SituationRoomHeader
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        title="Instructor Admin Control Room"
      />

      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6 space-y-6">
        <WisprWorkspaceAdminPanel darkMode={darkMode} />
        <WisprInstructorControlView darkMode={darkMode} />

        {/* Portfolio Company & Custom Gate Manager */}
        <section
          className={`rounded-2xl border p-5 space-y-4 ${
            darkMode
              ? 'bg-zinc-900/70 border-zinc-800'
              : 'bg-surface border-rule'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                  Portfolio Company
                </label>
                <div className="flex items-center gap-2">
                  <select
                    value={selectedSlug}
                    onChange={(e) => setSelectedSlug(e.target.value)}
                    className={`h-9 px-3 text-xs font-semibold rounded-lg border outline-none ${
                      darkMode
                        ? 'bg-zinc-950 border-zinc-800 text-zinc-100'
                        : 'bg-paper-2 border-rule text-ink'
                    }`}
                  >
                    {projects.map((p) => (
                      <option key={p.slug} value={p.slug}>
                        {p.name} ({p.status})
                      </option>
                    ))}
                  </select>
                  {selectedProject && (
                    <button
                      type="button"
                      onClick={() =>
                        toggleProjectStatus(
                          selectedProject.slug,
                          selectedProject.status === 'ACTIVE'
                            ? 'COMING_SOON'
                            : 'ACTIVE'
                        )
                      }
                      className={`h-9 px-3 rounded-lg text-xs font-medium border cursor-pointer ${
                        selectedProject.status === 'ACTIVE'
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                          : 'border-zinc-700 bg-zinc-950 text-zinc-300'
                      }`}
                    >
                      {selectedProject.status === 'ACTIVE'
                        ? 'Status: ACTIVE'
                        : 'Activate Company'}
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                  Decision Gate
                </label>
                <select
                  value={currentGate?.id || ''}
                  onChange={(e) => setSelectedGateId(e.target.value)}
                  className={`h-9 px-3 text-xs font-semibold rounded-lg border outline-none ${
                    darkMode
                      ? 'bg-zinc-950 border-zinc-800 text-zinc-100'
                      : 'bg-paper-2 border-rule text-ink'
                  }`}
                >
                  {projectGates.length === 0 ? (
                    <option value="">No gates yet</option>
                  ) : (
                    projectGates.map((g) => (
                      <option key={g.id} value={g.id}>
                        Gate {g.gateNumber}: {g.title}
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {currentGate && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingGate(currentGate);
                    setEditorOpen(true);
                  }}
                  className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-xs font-medium border cursor-pointer ${
                    darkMode
                      ? 'border-zinc-800 bg-zinc-950 hover:bg-zinc-900'
                      : 'border-rule bg-paper-2 hover:bg-paper-3'
                  }`}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit Gate
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setEditingGate(null);
                  setEditorOpen(true);
                }}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-zinc-950 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Gate
              </button>
            </div>
          </div>

          {currentGate && (
            <div
              className={`pt-4 border-t flex flex-wrap items-center justify-between gap-3 ${
                darkMode ? 'border-zinc-800' : 'border-rule'
              }`}
            >
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => unlockGate(currentGate.id)}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-zinc-950 cursor-pointer"
                >
                  <Unlock className="w-3.5 h-3.5" />
                  Unlock Gate
                </button>
                <button
                  type="button"
                  onClick={() => startGateTimer(currentGate.id, 180)}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-zinc-950 cursor-pointer"
                >
                  <Timer className="w-3.5 h-3.5" />
                  Start 3-Min Timer
                </button>
                <button
                  type="button"
                  onClick={() => lockAndRevealConsequence(currentGate.id)}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg text-xs font-semibold bg-indigo-500 hover:bg-indigo-400 text-white cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" />
                  Lock Submissions &amp; Reveal Consequence
                </button>
                <button
                  type="button"
                  onClick={() => resetGate(currentGate.id)}
                  className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg text-xs font-medium border cursor-pointer ${
                    darkMode
                      ? 'border-zinc-700 text-zinc-300 hover:bg-zinc-900'
                      : 'border-rule text-ink-2 hover:bg-paper-3'
                  }`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Gate
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs">
                {countdown !== null && (
                  <span className="px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-400 font-mono font-semibold">
                    {countdown}
                  </span>
                )}
                <span
                  className={`px-2.5 py-1 rounded-full font-semibold border ${
                    currentGate.isLockedForDebrief
                      ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-300'
                      : currentGate.isUnlocked
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                        : 'bg-zinc-800 border-zinc-700 text-zinc-400'
                  }`}
                >
                  {currentGate.isLockedForDebrief
                    ? 'Debrief Revealed'
                    : currentGate.isUnlocked
                      ? 'Live & Accepting Decisions'
                      : 'Gate Locked'}
                </span>
              </div>
            </div>
          )}
        </section>

        {currentGate && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Real-Time Response Heatmap */}
            <section
              className={`lg:col-span-5 rounded-2xl border p-5 space-y-4 ${
                darkMode
                  ? 'bg-zinc-900/70 border-zinc-800'
                  : 'bg-surface border-rule'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-emerald-500" />
                  <h2 className="text-sm font-semibold">
                    Real-Time Response Heatmap
                  </h2>
                </div>
                <span className="text-xs font-semibold text-emerald-500">
                  {gateSubmissions.length} Submissions
                </span>
              </div>

              <div className="space-y-3">
                {optionBreakdown.map(({ key, count, pct }) => {
                  const opt = currentGate.options.find((o) => o.key === key);
                  const isOptimal = key === currentGate.optimalOption;
                  return (
                    <div key={key} className="space-y-1">
                      <div className="flex items-center justify-between text-xs gap-2">
                        <span className="font-medium truncate">
                          <span className="font-bold mr-1.5">{key})</span>
                          {opt?.label || ''}
                        </span>
                        <span className="font-mono font-semibold shrink-0">
                          {pct}% ({count})
                        </span>
                      </div>
                      <div
                        className={`h-3 rounded-full overflow-hidden ${
                          darkMode ? 'bg-zinc-950' : 'bg-paper-3'
                        }`}
                      >
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            currentGate.isLockedForDebrief && isOptimal
                              ? 'bg-emerald-500'
                              : 'bg-emerald-400/80'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Debrief & Consequence Presenter Card */}
            <section
              className={`lg:col-span-7 rounded-2xl border p-5 space-y-4 ${
                darkMode
                  ? 'bg-zinc-900/70 border-zinc-800'
                  : 'bg-surface border-rule'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Presentation className="w-4 h-4 text-emerald-500" />
                  <h2 className="text-sm font-semibold">
                    Debrief &amp; Consequence Presenter Card
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Optimal: Option {currentGate.optimalOption}
                </span>
              </div>

              <p className="text-sm font-medium leading-relaxed">
                {currentGate.debriefSummary}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentGate.options.map((opt) => (
                  <div
                    key={opt.key}
                    className={`p-3 rounded-xl border text-xs space-y-1 ${
                      opt.key === currentGate.optimalOption
                        ? 'border-emerald-500/50 bg-emerald-500/10'
                        : darkMode
                          ? 'border-zinc-800 bg-zinc-950'
                          : 'border-rule bg-paper-2'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-bold">
                        Option {opt.key} · {opt.rating}
                      </span>
                    </div>
                    <p
                      className={
                        opt.key === currentGate.optimalOption
                          ? 'text-emerald-400'
                          : darkMode
                            ? 'text-zinc-400'
                            : 'text-muted'
                      }
                    >
                      {opt.key === currentGate.optimalOption
                        ? opt.whyItWorks
                        : opt.whatBreaksNext}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* Real-Time Cold-Call Table */}
        <section
          className={`rounded-2xl border p-5 space-y-4 ${
            darkMode
              ? 'bg-zinc-900/70 border-zinc-800'
              : 'bg-surface border-rule'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-500" />
              <h2 className="text-sm font-semibold">
                Live Cold-Call Table ({filteredSubmissions.length})
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Filter className="w-3.5 h-3.5 text-zinc-400" />
              <select
                value={teamFilter}
                onChange={(e) =>
                  setTeamFilter(e.target.value as TeamNumber | 'ALL')
                }
                className={`h-8 px-2.5 rounded-lg border ${
                  darkMode
                    ? 'bg-zinc-950 border-zinc-800 text-zinc-200'
                    : 'bg-paper-2 border-rule text-ink'
                }`}
              >
                <option value="ALL">All Teams</option>
                {(['Team 1', 'Team 2', 'Team 3', 'Team 4', 'Team 5', 'Team 6'] as TeamNumber[]).map(
                  (t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  )
                )}
              </select>

              <select
                value={trackFilter}
                onChange={(e) =>
                  setTrackFilter(e.target.value as ExperienceTrack | 'ALL')
                }
                className={`h-8 px-2.5 rounded-lg border ${
                  darkMode
                    ? 'bg-zinc-950 border-zinc-800 text-zinc-200'
                    : 'bg-paper-2 border-rule text-ink'
                }`}
              >
                <option value="ALL">All Tracks</option>
                <option value="Explore">Explore</option>
                <option value="Grow">Grow</option>
                <option value="Lead">Lead</option>
              </select>

              <select
                value={optionFilter}
                onChange={(e) =>
                  setOptionFilter(e.target.value as OptionKey | 'ALL')
                }
                className={`h-8 px-2.5 rounded-lg border ${
                  darkMode
                    ? 'bg-zinc-950 border-zinc-800 text-zinc-200'
                    : 'bg-paper-2 border-rule text-ink'
                }`}
              >
                <option value="ALL">All Options</option>
                {(['A', 'B', 'C', 'D'] as OptionKey[]).map((o) => (
                  <option key={o} value={o}>
                    Option {o}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr
                  className={`border-b ${
                    darkMode
                      ? 'border-zinc-800 text-zinc-400'
                      : 'border-rule text-muted'
                  }`}
                >
                  <th className="py-2.5 pr-4 font-semibold">Name</th>
                  <th className="py-2.5 pr-4 font-semibold">Team</th>
                  <th className="py-2.5 pr-4 font-semibold">Track</th>
                  <th className="py-2.5 pr-4 font-semibold">Selected</th>
                  <th className="py-2.5 pr-4 font-semibold">1-Line Rationale</th>
                  <th className="py-2.5 font-semibold">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/40">
                {filteredSubmissions.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className={`py-8 text-center ${
                        darkMode ? 'text-zinc-500' : 'text-muted'
                      }`}
                    >
                      Waiting for fellows to lock their decisions...
                    </td>
                  </tr>
                ) : (
                  filteredSubmissions.map((s) => (
                    <tr key={s.id}>
                      <td className="py-3 pr-4 font-semibold">{s.learnerName}</td>
                      <td className="py-3 pr-4">{s.team}</td>
                      <td className="py-3 pr-4">{s.track}</td>
                      <td className="py-3 pr-4">
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-emerald-500/15 text-emerald-400 font-bold border border-emerald-500/30">
                          {s.selectedOption}
                        </span>
                      </td>
                      <td
                        className={`py-3 pr-4 max-w-md ${
                          darkMode ? 'text-zinc-300' : 'text-ink-2'
                        }`}
                      >
                        {s.rationale || '—'}
                      </td>
                      <td
                        className={`py-3 font-mono ${
                          darkMode ? 'text-zinc-400' : 'text-muted'
                        }`}
                      >
                        {new Date(s.submittedAt).toLocaleTimeString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <GateEditorModal
        isOpen={editorOpen}
        darkMode={darkMode}
        projects={projects}
        initialGate={editingGate}
        defaultProjectSlug={selectedSlug}
        nextGateNumber={projectGates.length + 1}
        onClose={() => setEditorOpen(false)}
        onSave={upsertGate}
      />
    </div>
  );
}
