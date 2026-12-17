'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  AlertTriangle,
  Award,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Clock,
  Crosshair,
  Download,
  FileText,
  Flame,
  Lock,
  ShieldAlert,
  Sparkles,
  Timer,
  TrendingUp,
  Trophy,
  UserCheck,
  Users,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { useSituationRoom } from '@/context/SituationRoomContext';
import { SituationRoomHeader } from '@/components/situation-room/SituationRoomHeader';
import { LearnerOnboardingModal } from '@/components/situation-room/LearnerOnboardingModal';
import { ConfettiBurst } from '@/components/situation-room/ConfettiBurst';
import { WisprFlowLogo, WisprFlowVoiceStrip } from '@/components/situation-room/WisprFlowBrand';
import { WisprFlowWorkspaceView } from '@/components/situation-room/WisprFlowWorkspaceView';
import { ConsequenceRating, OptionKey } from '@/types/situationRoom';
import { playSfx } from '@/lib/situationRoomSfx';

function formatCountdown(endsAt: string | null, nowMs: number): {
  text: string;
  secondsLeft: number;
} | null {
  if (!endsAt) return null;
  const diff = Math.max(0, Math.floor((new Date(endsAt).getTime() - nowMs) / 1000));
  const mins = Math.floor(diff / 60);
  const secs = diff % 60;
  return {
    text: `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`,
    secondsLeft: diff,
  };
}

function getRatingStyles(rating: ConsequenceRating, darkMode: boolean): string {
  if (rating === 'Optimal') {
    return darkMode
      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40'
      : 'bg-brand-mint-light text-brand-mint-text border-brand-mint/40';
  }
  if (rating === 'Partial Trade-off') {
    return darkMode
      ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
      : 'bg-warning-soft text-warning border-warning/30';
  }
  return darkMode
    ? 'bg-red-500/15 text-red-400 border-red-500/40'
    : 'bg-error-soft text-error border-error/30';
}

function getXpForRating(rating?: ConsequenceRating): number {
  if (rating === 'Optimal') return 250;
  if (rating === 'Partial Trade-off') return 100;
  if (rating === 'High-Risk Trap') return 25;
  return 0;
}

export default function ProjectSimulationPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || 'wispr-flow';
  const { projects } = useSituationRoom();
  const projectMatch = projects.find((p) => p.slug === slug);

  if (projectMatch && projectMatch.status !== 'ACTIVE') {
    return (
      <div className="min-h-dvh bg-paper text-ink flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-md rounded-[var(--radius-card)] border border-rule bg-surface p-8 space-y-3">
          <Lock className="w-8 h-8 text-muted mx-auto" />
          <h1 className="text-lg font-bold">Project Locked</h1>
          <p className="text-xs text-muted leading-relaxed">
            {projectMatch.name} is currently locked for your cohort. Complete
            the active Wispr Flow simulation or wait for your instructor to
            unlock this project.
          </p>
          <Link
            href="/projects"
            className="inline-flex items-center justify-center h-9 px-4 rounded-[var(--radius-control)] bg-brand-mint text-brand-dark text-xs font-semibold"
          >
            Back to Project Simulations
          </Link>
        </div>
      </div>
    );
  }

  if (slug === 'wispr-flow') {
    return <WisprFlowWorkspaceView />;
  }

  const {
    gates,
    submissions,
    learnerProfile,
    saveLearnerProfile,
    submitDecision,
  } = useSituationRoom();

  const [darkMode, setDarkMode] = useState(true);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [isEmbed, setIsEmbed] = useState(false);
  const [activeTab, setActiveTab] = useState<'gate' | 'log'>('gate');
  const [selectedGateId, setSelectedGateId] = useState<string>('');
  const [selectedOption, setSelectedOption] = useState<OptionKey | null>(null);
  const [rationale, setRationale] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [copiedLog, setCopiedLog] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [displayXp, setDisplayXp] = useState(0);
  const [celebrateKey, setCelebrateKey] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const search = new URLSearchParams(window.location.search);
      setIsEmbed(search.get('embed') === '1');
    }
  }, []);

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const project = useMemo(
    () => projects.find((p) => p.slug === slug),
    [projects, slug]
  );

  const projectGates = useMemo(
    () =>
      gates
        .filter((g) => g.projectSlug === slug)
        .sort((a, b) => a.gateNumber - b.gateNumber),
    [gates, slug]
  );

  useEffect(() => {
    if (projectGates.length === 0) return;
    if (!selectedGateId || !projectGates.some((g) => g.id === selectedGateId)) {
      const unlocked = projectGates.filter((g) => g.isUnlocked);
      const latestUnlocked =
        unlocked.length > 0 ? unlocked[unlocked.length - 1] : projectGates[0];
      setSelectedGateId(latestUnlocked.id);
    }
  }, [projectGates, selectedGateId]);

  const currentGate = useMemo(
    () => projectGates.find((g) => g.id === selectedGateId) || projectGates[0],
    [projectGates, selectedGateId]
  );

  const myGateSubmission = useMemo(() => {
    if (!currentGate || !learnerProfile) return null;
    return (
      submissions.find(
        (s) =>
          s.gateId === currentGate.id &&
          s.learnerEmail.toLowerCase() === learnerProfile.email.toLowerCase()
      ) || null
    );
  }, [currentGate, learnerProfile, submissions]);

  const myProjectSubmissions = useMemo(() => {
    if (!learnerProfile) return [];
    return submissions
      .filter(
        (s) =>
          s.projectSlug === slug &&
          s.learnerEmail.toLowerCase() === learnerProfile.email.toLowerCase()
      )
      .sort((a, b) => a.gateNumber - b.gateNumber);
  }, [learnerProfile, slug, submissions]);

  // Game Stats: XP, Optimal Streak, Rank
  const gameStats = useMemo(() => {
    let xp = 0;
    let optimalCount = 0;
    let streak = 0;
    for (const sub of myProjectSubmissions) {
      const gate = projectGates.find((g) => g.id === sub.gateId);
      if (gate?.isLockedForDebrief) {
        const opt = gate.options.find((o) => o.key === sub.selectedOption);
        const earned = getXpForRating(opt?.rating);
        xp += earned;
        if (opt?.rating === 'Optimal') {
          optimalCount += 1;
          streak += 1;
        } else {
          streak = 0;
        }
      } else {
        // +50 XP for locking in on time while awaiting debrief
        xp += 50;
      }
    }
    const rank =
      xp >= 750
        ? 'AI-Native Commander'
        : xp >= 400
          ? 'Tactical PM'
          : xp >= 100
            ? 'Field Strategist'
            : 'Cadet PM';
    return { xp, optimalCount, streak, rank };
  }, [myProjectSubmissions, projectGates]);

  // Smoothly animate XP counter
  useEffect(() => {
    if (displayXp === gameStats.xp) return;
    const step = Math.max(1, Math.ceil(Math.abs(gameStats.xp - displayXp) / 12));
    const timer = setTimeout(() => {
      setDisplayXp((prev) =>
        prev < gameStats.xp
          ? Math.min(gameStats.xp, prev + step)
          : Math.max(gameStats.xp, prev - step)
      );
    }, 24);
    return () => clearTimeout(timer);
  }, [displayXp, gameStats.xp]);

  // Trigger confetti & reveal sound when an Optimal outcome is revealed
  useEffect(() => {
    if (
      currentGate?.isLockedForDebrief &&
      myGateSubmission &&
      myGateSubmission.selectedOption === currentGate.optimalOption
    ) {
      const key = `${currentGate.id}-optimal`;
      if (celebrateKey !== key) {
        setCelebrateKey(key);
        playSfx('reveal_optimal', sfxEnabled);
      }
    }
  }, [celebrateKey, currentGate, myGateSubmission, sfxEnabled]);

  const countdown = currentGate
    ? formatCountdown(currentGate.timerEndsAt, nowMs)
    : null;

  // Keyboard shortcuts (A/B/C/D or 1/2/3/4) for selecting options
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        !currentGate ||
        !currentGate.isUnlocked ||
        currentGate.isLockedForDebrief ||
        myGateSubmission ||
        activeTab !== 'gate'
      ) {
        return;
      }
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      const map: Record<string, OptionKey> = {
        a: 'A',
        '1': 'A',
        b: 'B',
        '2': 'B',
        c: 'C',
        '3': 'C',
        d: 'D',
        '4': 'D',
      };
      const key = map[e.key.toLowerCase()];
      if (key) {
        setSelectedOption(key);
        playSfx('select', sfxEnabled);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, currentGate, myGateSubmission, sfxEnabled]);

  const handleLockDecision = async () => {
    if (!currentGate || !selectedOption) return;
    setSubmitError('');
    setSubmitting(true);
    const res = await submitDecision({
      projectSlug: slug,
      gateId: currentGate.id,
      gateNumber: currentGate.gateNumber,
      selectedOption,
      rationale,
    });
    setSubmitting(false);
    if (!res.ok) {
      setSubmitError(res.error || 'Could not lock decision.');
    } else {
      playSfx('lock', sfxEnabled);
      setSelectedOption(null);
      setRationale('');
    }
  };

  const handleCopyDecisionLog = async () => {
    if (!learnerProfile) return;
    const lines = [
      `AIValytics Situation Room — Personal Decision Log`,
      `Fellow: ${learnerProfile.fullName} (${learnerProfile.email})`,
      `Team: ${learnerProfile.team} | Track: ${learnerProfile.track}`,
      `Rank: ${gameStats.rank} | XP: ${gameStats.xp}`,
      `Project: ${project?.name || slug}`,
      ``,
      ...myProjectSubmissions.map((sub) => {
        const g = projectGates.find((gate) => gate.id === sub.gateId);
        const opt = g?.options.find((o) => o.key === sub.selectedOption);
        return `Gate ${sub.gateNumber} (${g?.title || ''}) — Option ${sub.selectedOption}: ${opt?.label || ''}\nRationale: ${sub.rationale || 'N/A'}`;
      }),
    ];
    await navigator.clipboard.writeText(lines.join('\n'));
    setCopiedLog(true);
    setTimeout(() => setCopiedLog(false), 2500);
  };

  const handleDownloadDecisionLog = () => {
    if (!learnerProfile) return;
    const payload = {
      fellow: learnerProfile,
      rank: gameStats.rank,
      xp: gameStats.xp,
      project: project?.name || slug,
      exportedAt: new Date().toISOString(),
      decisions: myProjectSubmissions.map((sub) => {
        const g = projectGates.find((gate) => gate.id === sub.gateId);
        const opt = g?.options.find((o) => o.key === sub.selectedOption);
        return {
          gateNumber: sub.gateNumber,
          gateTitle: g?.title,
          certificationBadge: g?.certificationBadge,
          selectedOption: sub.selectedOption,
          optionLabel: opt?.label,
          rating: g?.isLockedForDebrief ? opt?.rating : 'Pending Debrief',
          rationale: sub.rationale,
          submittedAt: sub.submittedAt,
        };
      }),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug}-decision-log.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!project) {
    return (
      <div className="min-h-dvh bg-zinc-950 text-zinc-100 flex flex-col items-center justify-center p-6">
        <p className="text-lg font-semibold mb-2">Simulation not found</p>
        <Link href="/projects" className="text-sm text-emerald-400 underline">
          Return to My Projects
        </Link>
      </div>
    );
  }

  return (
    <div
      className={`min-h-dvh transition-colors ${
        darkMode ? 'bg-zinc-950 sr-grid-bg text-zinc-100' : 'bg-paper text-ink'
      }`}
    >
      <ConfettiBurst
        triggerKey={celebrateKey || ''}
        active={Boolean(celebrateKey)}
      />
      <SituationRoomHeader
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        onOpenProfileModal={() => setProfileModalOpen(true)}
        isEmbed={isEmbed}
        title={`${project.name} · Situation Room`}
      />

      {/* GAME MISSION HUD */}
      <div
        className={`border-b ${
          darkMode
            ? 'bg-zinc-900/60 border-zinc-800/80'
            : 'bg-surface border-rule'
        }`}
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              <Trophy className="w-3.5 h-3.5" />
              {gameStats.rank}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-400 border border-amber-500/30 sr-animate-pop">
              <Zap className="w-3.5 h-3.5" />
              {displayXp} XP
            </span>
            {gameStats.streak > 0 && (
              <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg bg-orange-500/15 text-orange-400 border border-orange-500/30">
                <Flame className="w-3.5 h-3.5" />
                {gameStats.streak}x Optimal Streak
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-mono">
              <span className={darkMode ? 'text-zinc-400' : 'text-muted'}>
                CASE PROGRESS
              </span>
              <div className="flex items-center gap-1">
                {projectGates.map((g) => {
                  const done = myProjectSubmissions.some((s) => s.gateId === g.id);
                  return (
                    <span
                      key={g.id}
                      title={`Gate ${g.gateNumber}: ${g.title}`}
                      className={`w-6 h-2 rounded-full transition-all ${
                        done
                          ? 'bg-emerald-500'
                          : g.isUnlocked
                            ? 'bg-emerald-400/40 animate-pulse'
                            : darkMode
                              ? 'bg-zinc-800'
                              : 'bg-rule'
                      }`}
                    />
                  );
                })}
              </div>
              <span className="font-semibold text-emerald-500">
                {myProjectSubmissions.length}/{projectGates.length}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setSfxEnabled((s) => !s)}
              title={sfxEnabled ? 'Mute Tactical SFX' : 'Enable Tactical SFX'}
              className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                darkMode
                  ? 'border-zinc-800 bg-zinc-950 text-zinc-300 hover:bg-zinc-900'
                  : 'border-rule bg-paper-2 text-ink-2 hover:bg-paper-3'
              }`}
            >
              {sfxEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-emerald-500" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-zinc-500" />
              )}
              <span className="hidden md:inline">SFX</span>
            </button>
          </div>
        </div>
      </div>

      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT PANEL — Classified Mission Dossier */}
          <aside className="lg:col-span-4 space-y-4">
            <div
              className={`rounded-2xl border p-5 relative overflow-hidden ${
                darkMode
                  ? 'bg-zinc-900/70 border-zinc-800'
                  : 'bg-surface border-rule'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-wider text-emerald-500">
                  <Crosshair className="w-3.5 h-3.5" />
                  Company Dossier
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  LIVE
                </span>
              </div>

              <div className="flex items-center gap-3">
                {project.slug === 'wispr-flow' && (
                  <WisprFlowLogo size="lg" animated />
                )}
                <div>
                  <h1 className="text-2xl font-bold tracking-tight">
                    {project.name}
                  </h1>
                  <p
                    className={`text-xs mt-0.5 ${
                      darkMode ? 'text-zinc-400' : 'text-muted'
                    }`}
                  >
                    {project.tagline}
                  </p>
                </div>
              </div>

              {project.slug === 'wispr-flow' && (
                <WisprFlowVoiceStrip darkMode={darkMode} />
              )}

              <div className="grid grid-cols-2 gap-2 mt-4">
                {project.valuation && (
                  <div
                    className={`p-2.5 rounded-xl border text-xs ${
                      darkMode
                        ? 'bg-zinc-950 border-zinc-800'
                        : 'bg-paper-2 border-rule'
                    }`}
                  >
                    <p className={darkMode ? 'text-zinc-500' : 'text-muted'}>
                      Valuation
                    </p>
                    <p className="font-semibold mt-0.5">{project.valuation}</p>
                  </div>
                )}
                {project.employees && (
                  <div
                    className={`p-2.5 rounded-xl border text-xs ${
                      darkMode
                        ? 'bg-zinc-950 border-zinc-800'
                        : 'bg-paper-2 border-rule'
                    }`}
                  >
                    <p className={darkMode ? 'text-zinc-500' : 'text-muted'}>
                      Headcount
                    </p>
                    <p className="font-semibold mt-0.5">{project.employees}</p>
                  </div>
                )}
                {project.growth && (
                  <div
                    className={`p-2.5 rounded-xl border text-xs ${
                      darkMode
                        ? 'bg-zinc-950 border-zinc-800'
                        : 'bg-paper-2 border-rule'
                    }`}
                  >
                    <p className={darkMode ? 'text-zinc-500' : 'text-muted'}>
                      Velocity
                    </p>
                    <p className="font-semibold mt-0.5 text-emerald-500 flex items-center gap-1">
                      <TrendingUp className="w-3.5 h-3.5" />
                      {project.growth}
                    </p>
                  </div>
                )}
                {project.teamNote && (
                  <div
                    className={`p-2.5 rounded-xl border text-xs ${
                      darkMode
                        ? 'bg-zinc-950 border-zinc-800'
                        : 'bg-paper-2 border-rule'
                    }`}
                  >
                    <p className={darkMode ? 'text-zinc-500' : 'text-muted'}>
                      Go-To-Market
                    </p>
                    <p className="font-semibold mt-0.5">{project.teamNote}</p>
                  </div>
                )}
              </div>

              {project.ceoMandate && (
                <div
                  className={`mt-4 p-3.5 rounded-xl border ${
                    darkMode
                      ? 'bg-emerald-950/30 border-emerald-500/30'
                      : 'bg-brand-mint-light/70 border-brand-mint/40'
                  }`}
                >
                  <p className="text-[11px] font-mono font-semibold uppercase tracking-wider text-emerald-500 mb-1">
                    CEO Crisis Mandate
                  </p>
                  <p className="text-xs leading-relaxed font-medium italic">
                    &ldquo;{project.ceoMandate}&rdquo;
                  </p>
                </div>
              )}
            </div>

            {project.stakeholders.length > 0 && (
              <div
                className={`rounded-2xl border p-5 space-y-3 ${
                  darkMode
                    ? 'bg-zinc-900/70 border-zinc-800'
                    : 'bg-surface border-rule'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-emerald-500" />
                  <h2 className="text-sm font-semibold">
                    Stakeholder Constraints
                  </h2>
                </div>
                {project.stakeholders.map((s) => (
                  <div
                    key={s.id}
                    className={`p-3 rounded-xl border ${
                      darkMode
                        ? 'bg-zinc-950 border-zinc-800'
                        : 'bg-paper-2 border-rule'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <p className="text-xs font-semibold">
                        {s.name}{' '}
                        <span
                          className={`font-normal ${
                            darkMode ? 'text-zinc-400' : 'text-muted'
                          }`}
                        >
                          · {s.role}
                        </span>
                      </p>
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {s.tag}
                      </span>
                    </div>
                    <p
                      className={`text-xs leading-relaxed ${
                        darkMode ? 'text-zinc-400' : 'text-muted'
                      }`}
                    >
                      {s.summary}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </aside>

          {/* MAIN PANEL — Live Decision Gate & Personal Decision Log */}
          <section className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                className={`inline-flex p-1 rounded-xl border ${
                  darkMode
                    ? 'bg-zinc-900 border-zinc-800'
                    : 'bg-surface border-rule'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActiveTab('gate')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    activeTab === 'gate'
                      ? 'bg-emerald-500 text-zinc-950'
                      : darkMode
                        ? 'text-zinc-400 hover:text-zinc-200'
                        : 'text-muted hover:text-ink'
                  }`}
                >
                  Live Decision Gate
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('log')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    activeTab === 'log'
                      ? 'bg-emerald-500 text-zinc-950'
                      : darkMode
                        ? 'text-zinc-400 hover:text-zinc-200'
                        : 'text-muted hover:text-ink'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  Personal Decision Log ({myProjectSubmissions.length})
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

            {activeTab === 'gate' ? (
              <>
                {/* Gate Selector Nodes */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {projectGates.map((g) => {
                    const isSelected = currentGate?.id === g.id;
                    const done = submissions.some(
                      (s) =>
                        s.gateId === g.id &&
                        learnerProfile &&
                        s.learnerEmail.toLowerCase() ===
                          learnerProfile.email.toLowerCase()
                    );
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => {
                          setSelectedGateId(g.id);
                          setSelectedOption(null);
                          setRationale('');
                          setSubmitError('');
                        }}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'border-emerald-500 bg-emerald-500/15 shadow-md shadow-emerald-950/20'
                            : darkMode
                              ? 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-700'
                              : 'border-rule bg-surface hover:border-rule-2'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-500">
                            Gate {g.gateNumber}
                          </span>
                          {!g.isUnlocked ? (
                            <Lock className="w-3.5 h-3.5 text-zinc-500" />
                          ) : done ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <Sparkles className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                          )}
                        </div>
                        <p className="text-xs font-semibold truncate">
                          {g.title}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {currentGate && (
                  <div
                    key={currentGate.id}
                    className={`sr-animate-enter rounded-2xl border p-6 space-y-5 ${
                      currentGate.isUnlocked && !currentGate.isLockedForDebrief && !myGateSubmission
                        ? 'sr-glow-pulse'
                        : ''
                    } ${
                      darkMode
                        ? 'bg-zinc-900/75 border-zinc-800 backdrop-blur-sm'
                        : 'bg-surface border-rule'
                    }`}
                  >
                    {/* Gate Header + Synced Timer */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                          Gate {currentGate.gateNumber} of {projectGates.length}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${
                            darkMode
                              ? 'bg-zinc-950 border-zinc-800 text-zinc-300'
                              : 'bg-paper-3 border-rule text-ink-2'
                          }`}
                        >
                          <Award className="w-3.5 h-3.5 text-emerald-500" />
                          {currentGate.certificationBadge}
                        </span>
                      </div>

                      {countdown !== null && !currentGate.isLockedForDebrief && (
                        <div
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-mono font-bold ${
                            countdown.secondsLeft <= 30
                              ? 'bg-red-500/20 border-red-500/50 text-red-400 animate-pulse'
                              : 'bg-amber-500/15 border-amber-500/40 text-amber-400'
                          }`}
                        >
                          <Timer className="w-3.5 h-3.5" />
                          {countdown.text}
                        </div>
                      )}
                    </div>

                    {countdown !== null && !currentGate.isLockedForDebrief && (
                      <div className="h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
                        <div
                          className={`h-full transition-all duration-1000 ${
                            countdown.secondsLeft <= 30
                              ? 'bg-red-500'
                              : 'bg-amber-400'
                          }`}
                          style={{
                            width: `${Math.min(
                              100,
                              Math.round((countdown.secondsLeft / 180) * 100)
                            )}%`,
                          }}
                        />
                      </div>
                    )}

                    {!currentGate.isUnlocked ? (
                      <div
                        className={`py-12 text-center rounded-xl border border-dashed ${
                          darkMode
                            ? 'border-zinc-800 bg-zinc-950/60'
                            : 'border-rule bg-paper-2'
                        }`}
                      >
                        <Lock className="w-8 h-8 text-zinc-500 mx-auto mb-3" />
                        <p className="text-sm font-semibold">
                          Gate {currentGate.gateNumber} is Locked
                        </p>
                        <p
                          className={`text-xs mt-1 ${
                            darkMode ? 'text-zinc-400' : 'text-muted'
                          }`}
                        >
                          Stand by — your Instructor will unlock this mission gate
                          live.
                        </p>
                      </div>
                    ) : (
                      <>
                        {/* Scenario */}
                        <div>
                          <h2 className="text-lg font-semibold tracking-tight mb-2">
                            {currentGate.title}
                          </h2>
                          <p
                            className={`text-sm leading-relaxed ${
                              darkMode ? 'text-zinc-200' : 'text-ink-2'
                            }`}
                          >
                            {currentGate.scenario}
                          </p>
                        </div>

                        {/* Consequence Reveal State */}
                        {currentGate.isLockedForDebrief ? (
                          <div className="space-y-4">
                            {myGateSubmission ? (
                              (() => {
                                const chosen = currentGate.options.find(
                                  (o) => o.key === myGateSubmission.selectedOption
                                );
                                const xpEarned = getXpForRating(chosen?.rating);
                                return chosen ? (
                                  <div
                                    className={`sr-animate-pop p-4 rounded-xl border ${
                                      chosen.rating === 'Optimal'
                                        ? 'bg-emerald-500/10 border-emerald-500/40 sr-glow-pulse'
                                        : darkMode
                                          ? 'bg-zinc-950 border-zinc-800'
                                          : 'bg-paper-2 border-rule'
                                    }`}
                                  >
                                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                                      <p className="text-xs font-mono font-bold uppercase tracking-wider">
                                        Decision Outcome · Option {chosen.key}
                                      </p>
                                      <div className="flex items-center gap-2">
                                        <span className="text-xs font-mono font-bold text-amber-400">
                                          +{xpEarned} XP
                                        </span>
                                        <span
                                          className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${getRatingStyles(
                                            chosen.rating,
                                            darkMode
                                          )}`}
                                        >
                                          {chosen.rating}
                                        </span>
                                      </div>
                                    </div>
                                    <p className="text-sm font-medium">
                                      {chosen.label}
                                    </p>
                                    {myGateSubmission.rationale && (
                                      <p
                                        className={`text-xs mt-2 italic ${
                                          darkMode ? 'text-zinc-400' : 'text-muted'
                                        }`}
                                      >
                                        Your rationale: &ldquo;
                                        {myGateSubmission.rationale}&rdquo;
                                      </p>
                                    )}
                                  </div>
                                ) : null;
                              })()
                            ) : (
                              <div className="p-3 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-300 text-xs">
                                Submissions closed for debrief. Review the
                                downstream consequences below.
                              </div>
                            )}

                            <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10">
                              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1">
                                Instructor Debrief Summary · Optimal: Option{' '}
                                {currentGate.optimalOption}
                              </p>
                              <p className="text-sm leading-relaxed">
                                {currentGate.debriefSummary}
                              </p>
                            </div>

                            <div className="space-y-3">
                              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                                Downstream Execution Breakdown (All Options)
                              </h3>
                              {currentGate.options.map((opt) => (
                                <div
                                  key={opt.key}
                                  className={`p-4 rounded-xl border space-y-2 ${
                                    opt.key === currentGate.optimalOption
                                      ? 'border-emerald-500/50 bg-emerald-500/5'
                                      : darkMode
                                        ? 'border-zinc-800 bg-zinc-950/70'
                                        : 'border-rule bg-paper-2'
                                  }`}
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <p className="text-sm font-semibold">
                                      {opt.key}) {opt.label}
                                    </p>
                                    <span
                                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${getRatingStyles(
                                        opt.rating,
                                        darkMode
                                      )}`}
                                    >
                                      {opt.rating}
                                    </span>
                                  </div>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1 text-xs">
                                    <div>
                                      <p className="font-semibold text-emerald-500 mb-0.5">
                                        Why this works
                                      </p>
                                      <p
                                        className={
                                          darkMode
                                            ? 'text-zinc-300'
                                            : 'text-ink-2'
                                        }
                                      >
                                        {opt.whyItWorks}
                                      </p>
                                    </div>
                                    <div>
                                      <p className="font-semibold text-amber-400 mb-0.5">
                                        What breaks next in execution
                                      </p>
                                      <p
                                        className={
                                          darkMode
                                            ? 'text-zinc-300'
                                            : 'text-ink-2'
                                        }
                                      >
                                        {opt.whatBreaksNext}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : myGateSubmission ? (
                          <div
                            className={`p-6 rounded-xl border text-center space-y-3 ${
                              darkMode
                                ? 'bg-zinc-950 border-emerald-500/30'
                                : 'bg-paper-2 border-emerald-500/40'
                            }`}
                          >
                            <CheckCircle2 className="w-9 h-9 text-emerald-500 mx-auto" />
                            <div>
                              <p className="text-sm font-semibold">
                                Decision locked. Waiting for Instructor debrief...
                              </p>
                              <p
                                className={`text-xs mt-1 ${
                                  darkMode ? 'text-zinc-400' : 'text-muted'
                                }`}
                              >
                                Move{' '}
                                <span className="font-semibold text-emerald-500">
                                  Option {myGateSubmission.selectedOption}
                                </span>{' '}
                                recorded (+50 XP pending debrief)
                                {myGateSubmission.rationale
                                  ? ` — "${myGateSubmission.rationale}"`
                                  : ''}
                              </p>
                            </div>
                          </div>
                        ) : (
                          /* Tactical Move Cards */
                          <div className="space-y-4">
                            {submitError && (
                              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-medium flex items-center gap-2">
                                <AlertTriangle className="w-4 h-4 shrink-0" />
                                {submitError}
                              </div>
                            )}

                            <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
                              <span>SELECT YOUR DECISION</span>
                              <span className="hidden sm:inline">
                                Press keys A–D or 1–4 to select
                              </span>
                            </div>

                            <div className="space-y-2.5">
                              {currentGate.options.map((opt, idx) => {
                                const isSelected = selectedOption === opt.key;
                                return (
                                  <button
                                    key={opt.key}
                                    type="button"
                                    style={{ animationDelay: `${idx * 65}ms` }}
                                    onClick={() => {
                                      setSelectedOption(opt.key);
                                      playSfx('select', sfxEnabled);
                                    }}
                                    className={`sr-animate-enter w-full text-left p-4 rounded-xl border transition-all duration-200 flex items-start gap-3 cursor-pointer active:scale-[0.99] ${
                                      isSelected
                                        ? 'border-emerald-500 bg-emerald-500/15 ring-1 ring-emerald-500/40 -translate-y-0.5 shadow-lg shadow-emerald-950/30'
                                        : darkMode
                                          ? 'border-zinc-800 bg-zinc-950 hover:border-emerald-500/40 hover:bg-zinc-900/80 hover:-translate-y-0.5'
                                          : 'border-rule bg-paper-2 hover:border-emerald-600/40 hover:-translate-y-0.5'
                                    }`}
                                  >
                                    <span
                                      className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-mono font-bold shrink-0 ${
                                        isSelected
                                          ? 'bg-emerald-500 text-zinc-950'
                                          : darkMode
                                            ? 'bg-zinc-900 text-zinc-300 border border-zinc-800'
                                            : 'bg-paper-3 text-ink border border-rule'
                                      }`}
                                    >
                                      {opt.key}
                                    </span>
                                    <span className="text-sm font-medium leading-snug pt-0.5">
                                      {opt.label}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>

                            <div>
                              <label className="block text-xs font-medium mb-1.5">
                                1-Line Rationale (Optional — &ldquo;Why did you
                                choose this?&rdquo;)
                              </label>
                              <input
                                type="text"
                                maxLength={200}
                                placeholder="e.g., Fresh hiring + CTO voice post signal active budget & urgency."
                                value={rationale}
                                onChange={(e) => setRationale(e.target.value)}
                                className={`w-full h-10 px-3.5 text-sm rounded-xl border outline-none transition-colors ${
                                  darkMode
                                    ? 'bg-zinc-950 border-zinc-800 text-zinc-100 focus:border-emerald-500'
                                    : 'bg-paper-2 border-rule-2 text-ink focus:border-emerald-600'
                                }`}
                              />
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                              <p
                                className={`text-xs flex items-center gap-1.5 ${
                                  darkMode ? 'text-zinc-400' : 'text-muted'
                                }`}
                              >
                                <ShieldAlert className="w-3.5 h-3.5" />
                                Once locked, your move cannot be changed for this
                                gate.
                              </p>
                              <button
                                type="button"
                                disabled={!selectedOption || submitting}
                                onClick={handleLockDecision}
                                className={`h-10 px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-zinc-950 font-semibold text-sm transition-all shadow-lg shadow-emerald-500/20 cursor-pointer disabled:cursor-not-allowed ${
                                  selectedOption ? 'sr-shimmer-btn' : ''
                                }`}
                              >
                                {submitting ? 'Locking...' : 'Lock Decision'}
                              </button>
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </>
            ) : (
              /* Personal Decision Log Tab */
              <div
                className={`rounded-2xl border p-6 space-y-4 ${
                  darkMode
                    ? 'bg-zinc-900/70 border-zinc-800'
                    : 'bg-surface border-rule'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold">
                      Personal Decision Log
                    </h2>
                    <p
                      className={`text-xs mt-0.5 ${
                        darkMode ? 'text-zinc-400' : 'text-muted'
                      }`}
                    >
                      Export or copy your locked decisions for your final LMS
                      submission.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={myProjectSubmissions.length === 0}
                      onClick={handleCopyDecisionLog}
                      className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg border transition-colors cursor-pointer disabled:opacity-40 ${
                        darkMode
                          ? 'border-zinc-800 bg-zinc-950 hover:bg-zinc-900'
                          : 'border-rule bg-paper-2 hover:bg-paper-3'
                      }`}
                    >
                      {copiedLog ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                          Copied
                        </>
                      ) : (
                        <>
                          <ClipboardCopy className="w-3.5 h-3.5" />
                          Copy Log
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={myProjectSubmissions.length === 0}
                      onClick={handleDownloadDecisionLog}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 transition-colors cursor-pointer disabled:opacity-40"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Export JSON
                    </button>
                  </div>
                </div>

                {myProjectSubmissions.length === 0 ? (
                  <div
                    className={`py-10 text-center rounded-xl border border-dashed ${
                      darkMode
                        ? 'border-zinc-800 bg-zinc-950/50'
                        : 'border-rule bg-paper-2'
                    }`}
                  >
                    <Clock className="w-7 h-7 text-zinc-500 mx-auto mb-2" />
                    <p className="text-sm font-medium">No decisions locked yet</p>
                    <p
                      className={`text-xs mt-1 ${
                        darkMode ? 'text-zinc-400' : 'text-muted'
                      }`}
                    >
                      Complete a gate in the Live Decision Gate tab to record it
                      here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {myProjectSubmissions.map((sub) => {
                      const g = projectGates.find(
                        (gate) => gate.id === sub.gateId
                      );
                      const opt = g?.options.find(
                        (o) => o.key === sub.selectedOption
                      );
                      return (
                        <div
                          key={sub.id}
                          className={`p-4 rounded-xl border ${
                            darkMode
                              ? 'bg-zinc-950 border-zinc-800'
                              : 'bg-paper-2 border-rule'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                            <span className="text-xs font-semibold text-emerald-500">
                              Gate {sub.gateNumber} · {g?.title}
                            </span>
                            {g?.isLockedForDebrief && opt && (
                              <span
                                className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${getRatingStyles(
                                  opt.rating,
                                  darkMode
                                )}`}
                              >
                                {opt.rating} · +{getXpForRating(opt.rating)} XP
                              </span>
                            )}
                          </div>
                          <p className="text-sm font-semibold">
                            Option {sub.selectedOption}: {opt?.label}
                          </p>
                          <p
                            className={`text-xs mt-1 ${
                              darkMode ? 'text-zinc-400' : 'text-muted'
                            }`}
                          >
                            Rationale: {sub.rationale || 'No rationale provided'}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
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
}
