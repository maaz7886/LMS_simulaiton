'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Building2,
  Clock,
  Lock,
  Sparkles,
  Users,
} from 'lucide-react';
import { useSituationRoom } from '@/context/SituationRoomContext';
import { useWisprWorkspace } from '@/context/WisprWorkspaceContext';
import { WORKSPACE_STAGES } from '@/data/wisprWorkspaceSeed';
import { SituationRoomHeader } from '@/components/situation-room/SituationRoomHeader';
import { LearnerOnboardingModal } from '@/components/situation-room/LearnerOnboardingModal';
import { WisprFlowLogo } from '@/components/situation-room/WisprFlowBrand';

export default function MyProjectsDashboardPage() {
  const router = useRouter();
  const { projects, learnerProfile, saveLearnerProfile } =
    useSituationRoom();
  const { sessionState, roleAcceptedMap } = useWisprWorkspace();

  const emailKey = learnerProfile?.email?.toLowerCase() || '';
  const hasAcceptedRole = Boolean(emailKey && roleAcceptedMap[emailKey]);
  const activeStageDef =
    WORKSPACE_STAGES.find((s) => s.id === sessionState.activeStage) ||
    WORKSPACE_STAGES[0];

  const [darkMode, setDarkMode] = useState(false);
  const [isEmbed, setIsEmbed] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [pendingSlug, setPendingSlug] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      setIsEmbed(params.get('embed') === '1');
    }
  }, []);

  const handleOpenProject = (slug: string, isActive: boolean) => {
    if (!isActive) return;
    if (!learnerProfile) {
      setPendingSlug(slug);
      setModalOpen(true);
      return;
    }
    router.push(`/projects/${slug}${isEmbed ? '?embed=1' : ''}`);
  };

  return (
    <div
      className={`min-h-dvh transition-colors ${
        darkMode ? 'bg-brand-dark sr-grid-bg text-brand-dark-ink' : 'bg-paper text-ink'
      }`}
    >
      <SituationRoomHeader
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        onOpenProfileModal={() => setModalOpen(true)}
        isEmbed={isEmbed}
      />

      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-500 mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              My Projects · Live Cohort Simulations
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              AIValytics Portfolio Company Simulations
            </h1>
            <p
              className={`text-sm mt-1.5 max-w-2xl ${
                darkMode ? 'text-zinc-400' : 'text-muted'
              }`}
            >
              Step into high-stakes AI Product &amp; Project Management decision
              gates. Lock your choices live with your team and debrief consequences
              with faculty.
            </p>
          </div>

          {learnerProfile && (
            <div
              className={`px-4 py-2.5 rounded-xl border text-xs flex items-center gap-3 ${
                darkMode
                  ? 'bg-zinc-900/70 border-zinc-800 text-zinc-300'
                  : 'bg-surface border-rule text-ink-2'
              }`}
            >
              <Users className="w-4 h-4 text-emerald-500 shrink-0" />
              <div>
                <p className="font-semibold">
                  {learnerProfile.fullName} · {learnerProfile.team}
                </p>
                <p className={darkMode ? 'text-zinc-400' : 'text-muted'}>
                  Track: {learnerProfile.track}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {projects.map((project, idx) => {
            const isActive = project.status === 'ACTIVE';
            const isWispr = project.slug === 'wispr-flow';
            const slotLabel = `Project ${String(idx + 1).padStart(2, '0')}`;

            return (
              <div
                key={project.slug}
                style={{ animationDelay: `${idx * 45}ms` }}
                onClick={() => handleOpenProject(project.slug, isActive)}
                role={isActive ? 'button' : undefined}
                tabIndex={isActive ? 0 : undefined}
                onKeyDown={(e) => {
                  if (isActive && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    handleOpenProject(project.slug, isActive);
                  }
                }}
                className={`sr-animate-enter group rounded-[var(--radius-card)] border p-5 flex flex-col justify-between transition-all duration-200 ${
                  isActive
                    ? isWispr
                      ? 'bg-gradient-to-br from-[#161616] via-[#034C3C] to-[#161616] text-[#FFFFEC] border-[#034C3C] border-l-4 border-l-[#EEDBFF] hover:-translate-y-1 cursor-pointer sr-glow-pulse'
                      : darkMode
                        ? 'bg-brand-dark-soft border-brand-mint/40 hover:border-brand-mint hover:-translate-y-1 cursor-pointer'
                        : 'bg-surface border-brand-mint/60 hover:border-brand-mint-text hover:-translate-y-1 cursor-pointer'
                    : darkMode
                      ? 'bg-brand-dark-soft/40 border-brand-dark-border/60 opacity-75 hover:opacity-95'
                      : 'bg-surface/75 border-rule opacity-85 hover:opacity-100'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span
                      className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${
                        darkMode
                          ? 'bg-zinc-950 border-zinc-800 text-zinc-400'
                          : 'bg-paper-3 border-rule text-muted'
                      }`}
                    >
                      {project.category}
                    </span>
                    {isActive ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        ACTIVE
                      </span>
                    ) : (
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${
                          darkMode
                            ? 'bg-zinc-900 border-zinc-800 text-zinc-400'
                            : 'bg-paper-3 border-rule text-muted'
                        }`}
                      >
                        <Clock className="w-3 h-3" />
                        Coming Soon
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5 mb-2">
                    {isWispr ? (
                      <WisprFlowLogo size="md" animated={isActive} />
                    ) : (
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center border ${
                          isActive
                            ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                            : darkMode
                              ? 'bg-zinc-900 border-zinc-800 text-zinc-500'
                              : 'bg-paper-3 border-rule text-muted'
                        }`}
                      >
                        <Building2 className="w-4 h-4" />
                      </div>
                    )}
                    <h2 className="text-lg font-semibold tracking-tight">
                      {project.name}
                    </h2>
                  </div>

                  <p
                    className={`text-xs leading-relaxed ${
                      darkMode ? 'text-zinc-400' : 'text-muted'
                    }`}
                  >
                    {project.tagline}
                  </p>

                  {isActive && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      <span className="text-[11px] px-2 py-0.5 rounded-md frosted-glass-dark text-brand-mint font-mono">
                        {slotLabel}
                      </span>
                      <span className="text-[11px] px-2 py-0.5 rounded-md frosted-glass-dark text-brand-dark-ink/85">
                        10-Stage PM Workspace
                      </span>
                    </div>
                  )}
                </div>

                <div
                  className={`mt-5 pt-4 border-t flex items-center justify-between text-xs ${
                    isWispr
                      ? 'border-brand-dark-border'
                      : darkMode
                        ? 'border-zinc-800/80'
                        : 'border-rule'
                  }`}
                >
                  {isActive ? (
                    <>
                      <span className="text-brand-dark-ink/75">
                        {isWispr && hasAcceptedRole
                          ? `${activeStageDef.session} · ${activeStageDef.title}`
                          : 'Company Brief · 10 Stages'}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-brand-mint group-hover:translate-x-0.5 transition-transform">
                        {isWispr && hasAcceptedRole
                          ? `Continue ${activeStageDef.shortLabel}`
                          : 'View Company Brief'}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </>
                  ) : (
                    <>
                      <span
                        className={darkMode ? 'text-zinc-500' : 'text-muted'}
                      >
                        {slotLabel}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 ${
                          darkMode ? 'text-zinc-500' : 'text-muted'
                        }`}
                      >
                        <Lock className="w-3 h-3" />
                        Locked
                      </span>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>

      <LearnerOnboardingModal
        isOpen={modalOpen}
        initialProfile={learnerProfile}
        darkMode={darkMode}
        onClose={() => {
          setModalOpen(false);
          setPendingSlug(null);
        }}
        onSave={(profile) => {
          saveLearnerProfile(profile);
          if (pendingSlug) {
            router.push(`/projects/${pendingSlug}${isEmbed ? '?embed=1' : ''}`);
          }
        }}
      />
    </div>
  );
}
