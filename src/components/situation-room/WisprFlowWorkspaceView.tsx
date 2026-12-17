'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ExternalLink,
  FileText,
  GitBranch,
  History,
  MessageSquare,
  Send,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useSituationRoom } from '@/context/SituationRoomContext';
import { useWisprWorkspace } from '@/context/WisprWorkspaceContext';
import { SituationRoomHeader } from '@/components/situation-room/SituationRoomHeader';
import { LearnerOnboardingModal } from '@/components/situation-room/LearnerOnboardingModal';
import {
  WisprFlowLogo,
  WisprFlowVoiceStrip,
} from '@/components/situation-room/WisprFlowBrand';
import { WisprVisualArtifacts } from '@/components/situation-room/WisprVisualArtifacts';
import { LearnerLiveMcqPanel } from '@/components/situation-room/LearnerLiveMcqPanel';
import { GuidedWalkthroughTour } from '@/components/situation-room/GuidedWalkthroughTour';
import {
  COMPANY_BRIEF_DATA,
  STAKEHOLDER_PERSONAS,
  WORKSPACE_STAGES,
} from '@/data/wisprWorkspaceSeed';
import { DEFAULT_CERTIFICATION_CRITERIA } from '@/data/wisprSimulationSeed';
import {
  GateDecision,
  StakeholderPersonaId,
} from '@/types/wisprWorkspace';
import { TeamNumber } from '@/types/situationRoom';

export const WisprFlowWorkspaceView: React.FC = () => {
  const { learnerProfile, saveLearnerProfile } = useSituationRoom();
  const {
    sessionState,
    messages,
    teamBuilds,
    roleAcceptedMap,
    pollResponses,
    assessments,
    isSendingReply,
    acceptPmRole,
    ensureFounderOpeningMessage,
    sendStakeholderMessage,
    updateTeamBuild,
    submitReviewGate,
    submitPrivatePoll,
  } = useWisprWorkspace();

  const [darkMode, setDarkMode] = useState(true);
  const [isEmbed, setIsEmbed] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'brief' | 'workspace' | 'history'>(
    'workspace'
  );
  const [selectedPersona, setSelectedPersona] =
    useState<StakeholderPersonaId>('priya');
  const [composerText, setComposerText] = useState('');
  const [showTour, setShowTour] = useState(true);
  const [savedToast, setSavedToast] = useState(false);

  // Private Poll local state
  const [pollChoice, setPollChoice] = useState('');
  const [pollReason, setPollReason] = useState('');
  const [pollMsg, setPollMsg] = useState('');

  // Review Gate local state
  const [v1Decision, setV1Decision] = useState<GateDecision>('Revise');
  const [v2Decision, setV2Decision] = useState<GateDecision>('Revise');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsEmbed(new URLSearchParams(window.location.search).get('embed') === '1');
    }
  }, []);

  const emailKey = learnerProfile?.email?.toLowerCase() || '';
  const hasAcceptedRole = Boolean(emailKey && roleAcceptedMap[emailKey]);

  useEffect(() => {
    if (hasAcceptedRole) {
      ensureFounderOpeningMessage();
    }
  }, [ensureFounderOpeningMessage, hasAcceptedRole]);

  const myTeam: TeamNumber = learnerProfile?.team || 'Team 1';
  const build = teamBuilds[myTeam];
  const currentStage =
    WORKSPACE_STAGES.find((s) => s.id === sessionState.activeStage) ||
    WORKSPACE_STAGES[0];
  const activePersona =
    STAKEHOLDER_PERSONAS.find((p) => p.id === selectedPersona) ||
    STAKEHOLDER_PERSONAS[1];

  const myPollResponse = useMemo(() => {
    if (!emailKey) return null;
    return (
      pollResponses.find(
        (p) =>
          p.stageId === sessionState.activeStage &&
          p.learnerEmail.toLowerCase() === emailKey
      ) || null
    );
  }, [emailKey, pollResponses, sessionState.activeStage]);

  const myAssessment = emailKey ? assessments[emailKey] : undefined;

  const cardCls = darkMode
    ? 'bg-[#161616]/90 border-[#034C3C] text-[#FFFFEC]'
    : 'bg-white/90 border-[#034C3C]/20 text-[#161616]';
  const subCls = darkMode
    ? 'bg-[#034C3C]/35 border-[#034C3C] text-[#FFFFEC]'
    : 'bg-[#FFFFEC]/75 border-[#034C3C]/20 text-[#161616]';
  const inputCls = `w-full px-3 py-2 text-xs rounded-[var(--radius-control)] border outline-none transition-colors field-input ${
    darkMode
      ? 'bg-[#161616] border-[#034C3C] text-[#FFFFEC] focus:border-[#EEDBFF]'
      : 'bg-[#FFFFEC]/60 border-[#034C3C]/30 text-[#161616] focus:border-[#034C3C]'
  }`;

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!composerText.trim() || isSendingReply) return;
    const q = composerText;
    setComposerText('');
    await sendStakeholderMessage(selectedPersona, q);
  };

  const handleAcceptRole = () => {
    if (!emailKey) {
      setProfileModalOpen(true);
      return;
    }
    acceptPmRole(emailKey);
    ensureFounderOpeningMessage();
    setViewMode('workspace');
  };

  const showBriefScreen = !hasAcceptedRole || viewMode === 'brief';

  // Derive "What did we agree to last time?"
  const lastAgreement =
    build.v2AgreedV3Fixes ||
    build.midChangeRevisedCriterion ||
    build.v1CarriedForwardReq ||
    build.charterGoal ||
    build.problemStatement ||
    'No team agreement recorded yet — start with Discovery.';

  return (
    <div
      className={`min-h-dvh transition-colors ${
        darkMode ? 'bg-[#161616] text-[#FFFFEC]' : 'bg-[#FFFFEC] text-[#161616]'
      }`}
    >
      <SituationRoomHeader
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        onOpenProfileModal={() => setProfileModalOpen(true)}
        isEmbed={isEmbed}
        title="Wispr Flow · PM Workspace"
        brandTheme="wispr"
      />

      {/* Top Navigation / Returning Learner Controls */}
      {hasAcceptedRole && (
        <div
          className={`border-b ${
            darkMode
              ? 'bg-[#034C3C]/30 border-[#034C3C]'
              : 'bg-[#FFFFEC]/90 border-[#034C3C]/20'
          }`}
        >
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-[var(--radius-control)] bg-[#034C3C] text-[#FFFFEC]">
                {currentStage.session} · {currentStage.title}
              </span>
              <span className="text-xs opacity-75">
                {myTeam} · {learnerProfile?.fullName}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setViewMode('workspace')}
                className={`px-3 py-1.5 rounded-[var(--radius-control)] text-xs font-semibold cursor-pointer ${
                  viewMode === 'workspace'
                    ? 'bg-[#034C3C] text-[#FFFFEC]'
                    : 'border border-[#034C3C]/25 hover:bg-[#EEDBFF]/40'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5 inline mr-1.5" />
                Team Chat &amp; Task
              </button>
              <button
                type="button"
                onClick={() => setViewMode('brief')}
                className={`px-3 py-1.5 rounded-[var(--radius-control)] text-xs font-semibold cursor-pointer ${
                  viewMode === 'brief'
                    ? 'bg-[#034C3C] text-[#FFFFEC]'
                    : 'border border-[#034C3C]/25 hover:bg-[#EEDBFF]/40'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 inline mr-1.5" />
                Company Brief
              </button>
              <button
                type="button"
                onClick={() => setViewMode('history')}
                className={`px-3 py-1.5 rounded-[var(--radius-control)] text-xs font-semibold cursor-pointer ${
                  viewMode === 'history'
                    ? 'bg-[#034C3C] text-[#FFFFEC]'
                    : 'border border-[#034C3C]/25 hover:bg-[#EEDBFF]/40'
                }`}
              >
                <History className="w-3.5 h-3.5 inline mr-1.5" />
                Decision History &amp; Verdicts
              </button>
              <button
                type="button"
                onClick={() => setShowTour((t) => !t)}
                className="px-3 py-1.5 rounded-[var(--radius-control)] text-xs font-semibold border border-[#034C3C]/25 bg-[#EEDBFF]/50 hover:bg-[#EEDBFF] text-[#161616] cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 inline mr-1 text-[#6D289D]" />
                Guide
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6">
        {showBriefScreen ? (
          /* ==================== ENTRY FLOW: COMPANY BRIEF + ROLE ACCEPTANCE ==================== */
          <div className="max-w-4xl mx-auto space-y-6 sr-animate-enter">
            <div className="rounded-[var(--radius-card)] border border-[#034C3C] border-l-4 border-l-[#EEDBFF] p-6 sm:p-8 bg-gradient-to-br from-[#161616] via-[#034C3C] to-[#161616] text-[#FFFFEC] space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <WisprFlowLogo size="lg" animated />
                  <div>
                    <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#EEDBFF]">
                      Project 01 · Company Brief
                    </span>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#FFFFEC]">
                      {COMPANY_BRIEF_DATA.name}
                    </h1>
                  </div>
                </div>
                <span className="text-xs px-3 py-1 rounded-full bg-[#6B1D2F] text-[#FFFFEC] border border-[#EEDBFF]/30 font-medium">
                  Founders: {COMPANY_BRIEF_DATA.founders}
                </span>
              </div>

              <p className="text-sm text-[#FFFFEC]/85 leading-relaxed">
                {COMPANY_BRIEF_DATA.productDescription}
              </p>

              {/* Real Co-Founders Feature Card */}
              <div className="p-3.5 rounded-[var(--radius-control)] bg-[#161616]/65 border border-[#EEDBFF]/25 flex flex-col sm:flex-row items-center gap-4">
                <img
                  src={COMPANY_BRIEF_DATA.foundersPhoto}
                  alt="Tanay Kothari and Sahaj Garg — Co-Founders of Wispr Flow"
                  className="w-full sm:w-52 h-32 rounded-[var(--radius-control)] object-cover border border-[#EEDBFF]/40 shrink-0"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1 w-full">
                  {COMPANY_BRIEF_DATA.founderProfiles.map((f) => (
                    <div
                      key={f.name}
                      className="p-3 rounded-[var(--radius-control)] bg-[#034C3C]/60 border border-[#EEDBFF]/20"
                    >
                      <p className="text-sm font-semibold text-[#FFFFEC]">
                        {f.name}
                      </p>
                      <p className="text-xs text-[#EEDBFF] mt-0.5">{f.role}</p>
                    </div>
                  ))}
                </div>
              </div>

              <WisprFlowVoiceStrip darkMode={true} />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {COMPANY_BRIEF_DATA.milestones.map((m) => (
                  <div
                    key={m.year}
                    className="p-3.5 rounded-[var(--radius-control)] frosted-glass-dark space-y-1"
                  >
                    <span className="text-[11px] font-mono font-bold text-brand-mint">
                      {m.year}
                    </span>
                    <p className="text-xs font-semibold">{m.title}</p>
                    <p className="text-[11px] text-brand-dark-ink/75 leading-relaxed">
                      {m.detail}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                {COMPANY_BRIEF_DATA.sources.map((src) => (
                  <a
                    key={src.url}
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-brand-mint hover:underline"
                  >
                    {src.label}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ))}
              </div>
            </div>

            {/* Transition & Role Card */}
            <div className={`rounded-[var(--radius-card)] border p-6 space-y-5 ${cardCls}`}>
              <div className="p-4 rounded-[var(--radius-control)] bg-brand-mint-light/70 border border-brand-mint/40 text-xs text-ink leading-relaxed">
                {COMPANY_BRIEF_DATA.transitionCopy}
              </div>

              <div>
                <h2 className="text-base font-bold flex items-center gap-2 mb-3">
                  <Briefcase className="w-4 h-4 text-brand-mint-text" />
                  Your PM Role &amp; What You Own
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {COMPANY_BRIEF_DATA.roleResponsibilities.map((r) => (
                    <div
                      key={r.pillar}
                      className={`p-3.5 rounded-[var(--radius-control)] border text-xs space-y-1 ${subCls}`}
                    >
                      <p className="font-semibold text-brand-mint-text">
                        {r.pillar}
                      </p>
                      <p className="text-muted leading-relaxed">{r.task}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <span className="text-xs text-muted">
                  {hasAcceptedRole
                    ? 'You have already joined Wispr Flow. Return to your active thread anytime.'
                    : 'Accept the PM role to enter the team conversation and start Discovery.'}
                </span>
                <button
                  type="button"
                  onClick={handleAcceptRole}
                  className="inline-flex items-center gap-2 h-10 px-5 rounded-[var(--radius-control)] bg-brand-mint hover:bg-brand-mint-hover text-brand-dark font-semibold text-sm cursor-pointer"
                >
                  {hasAcceptedRole
                    ? 'Return to Team Chat'
                    : 'Accept PM Role & Open Team Chat'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ) : viewMode === 'history' ? (
          /* ==================== DECISION HISTORY & VERDICTS ==================== */
          <div className="space-y-6 sr-animate-enter">
            <div className={`rounded-[var(--radius-card)] border p-6 space-y-4 ${cardCls}`}>
              <h2 className="text-lg font-bold">
                Decision History &amp; Certification Verdicts ({myTeam})
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className={`p-4 rounded-[var(--radius-control)] border space-y-1.5 ${subCls}`}>
                  <p className="font-semibold text-brand-mint-text">
                    Discovery &amp; Success Measure
                  </p>
                  <p>Problem: {build.problemStatement || 'Pending'}</p>
                  <p>
                    Baseline → Target: {build.baselineMinutes} min →{' '}
                    {build.targetMinutes} min
                  </p>
                </div>
                <div className={`p-4 rounded-[var(--radius-control)] border space-y-1.5 ${subCls}`}>
                  <p className="font-semibold text-brand-mint-text">
                    V1 → V2 → V3 Progression
                  </p>
                  <p>V1 Gate: {build.v1ReviewDecision || 'Pending'}</p>
                  <p>Carried into V2: {build.v1CarriedForwardReq || '—'}</p>
                  <p>V2 Gate: {build.v2ReviewDecision || 'Pending'}</p>
                  <p>Agreed V3 Fixes: {build.v2AgreedV3Fixes || '—'}</p>
                </div>
              </div>

              <h3 className="text-xs font-semibold uppercase tracking-wider text-brand-mint-text pt-2">
                Certification Assessment (Weight · Submitted · Reviewed · Credit Earned)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {DEFAULT_CERTIFICATION_CRITERIA.map((c) => {
                  const rec = myAssessment?.criteria[c.key];
                  const weight = sessionState.criterionWeights[c.key] ?? c.weight;
                  return (
                    <div
                      key={c.key}
                      className={`p-4 rounded-[var(--radius-control)] border text-xs space-y-1.5 ${subCls}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm">{c.label}</span>
                        <span className="px-2 py-0.5 rounded-full bg-paper-3 font-semibold">
                          {rec?.creditEarned || 'Awaiting evidence'}
                        </span>
                      </div>
                      <p>
                        <span className="text-muted">Project Weight:</span>{' '}
                        {sessionState.weightsApproved
                          ? `${weight}%`
                          : 'Weight pending review'}
                      </p>
                      <p>
                        <span className="text-muted">Evidence Submitted:</span>{' '}
                        {rec?.evidenceSubmitted || 'Pending team & individual work'}
                      </p>
                      <p>
                        <span className="text-muted">Evidence Reviewed:</span>{' '}
                        {rec?.evidenceReviewed || 'Pending mentor review'}
                      </p>
                      <p className="pt-1 border-t border-rule/40">
                        <span className="font-semibold text-brand-mint-text">
                          Next Step:{' '}
                        </span>
                        {c.nextStepAction}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* ==================== MAIN WORKSPACE: STAKEHOLDER CHAT + CURRENT TASK ==================== */
          <div className="space-y-4">
            <GuidedWalkthroughTour
              isOpen={showTour}
              darkMode={darkMode}
              onDismiss={() => setShowTour(false)}
            />
            {savedToast && (
              <div className="sr-animate-pop inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-mint text-brand-dark text-xs font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Progress Saved ✓
              </div>
            )}
            {/* At-a-glance Banner: Who's waiting? What do I do? What did we agree to last time? */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className={`p-3.5 rounded-[var(--radius-card)] border text-xs ${cardCls}`}>
                <span className="text-[11px] font-mono uppercase text-brand-mint-text font-semibold">
                  Who’s waiting for me?
                </span>
                <p className="font-semibold mt-1">
                  {currentStage.id === 'discovery'
                    ? 'Founder, Priya & Arjun'
                    : currentStage.id === 'plan'
                      ? 'Security Lead & Team'
                      : currentStage.id.includes('v1')
                        ? 'Priya & Founder (V1)'
                        : currentStage.id.includes('v2')
                          ? 'Priya & Security (V2)'
                          : 'Founder & Partner Operator'}
                </p>
              </div>
              <div className={`p-3.5 rounded-[var(--radius-card)] border text-xs ${cardCls}`}>
                <span className="text-[11px] font-mono uppercase text-brand-mint-text font-semibold">
                  What do I need to do?
                </span>
                <p className="font-semibold mt-1">{currentStage.learnerSaves}</p>
              </div>
              <div className={`p-3.5 rounded-[var(--radius-card)] border text-xs ${cardCls}`}>
                <span className="text-[11px] font-mono uppercase text-brand-mint-text font-semibold">
                  What did we agree to last time?
                </span>
                <p className="font-medium mt-1 truncate" title={lastAgreement}>
                  {lastAgreement}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* LEFT: Persistent Stakeholder Conversation */}
              <section className={`lg:col-span-7 rounded-[var(--radius-card)] border flex flex-col ${cardCls}`}>
                <div className="p-4 border-b border-rule/50 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <WisprFlowLogo size="sm" animated />
                    <div>
                      <h2 className="text-sm font-bold">
                        Wispr Flow · Project Thread
                      </h2>
                      <p className="text-[11px] text-muted">
                        Address any stakeholder by name or ask a custom question
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-brand-mint-light text-brand-mint-text">
                    {messages.length} messages
                  </span>
                </div>

                {/* Team Roster Strip (Interactive Character Presence) */}
                <div className="px-4 py-2.5 border-b border-rule/40 grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {STAKEHOLDER_PERSONAS.map((p) => {
                    const isSelected = selectedPersona === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedPersona(p.id)}
                        title={p.personalityTrait}
                        className={`flex items-center gap-2 p-2 rounded-[var(--radius-control)] border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#034C3C] bg-[#EEDBFF]/65 text-[#161616]'
                            : 'border-[#034C3C]/20 hover:border-[#034C3C]/50'
                        }`}
                      >
                        <div className="relative shrink-0">
                          <img
                            src={p.avatar}
                            alt={p.name}
                            className="w-8 h-8 rounded-full object-cover border border-brand-mint/40"
                          />
                          <span className="w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-surface absolute -bottom-0.5 -right-0.5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] font-bold truncate">
                            {p.name}
                          </p>
                          <p
                            className={`text-[10px] truncate ${
                              isSelected ? 'text-[#161616]/75' : 'text-muted'
                            }`}
                          >
                            {p.statusText}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Thread */}
                <div className="p-4 space-y-3 max-h-[460px] overflow-y-auto">
                  {messages.map((m) => {
                    const personaInfo = STAKEHOLDER_PERSONAS.find(
                      (p) => p.id === m.senderId
                    );
                    return (
                      <div
                        key={m.id}
                        className={`sr-animate-enter p-3.5 rounded-[var(--radius-control)] border text-xs space-y-1.5 ${
                          m.senderType === 'learner'
                            ? 'ml-6 bg-brand-mint-light/50 border-brand-mint/40'
                            : m.senderType === 'system'
                              ? 'bg-amber-500/10 border-amber-500/30'
                              : `mr-6 ${subCls}`
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            {personaInfo && (
                              <img
                                src={personaInfo.avatar}
                                alt={personaInfo.name}
                                className="w-6 h-6 rounded-full object-cover border border-brand-mint/40 shrink-0"
                              />
                            )}
                            <span className="font-bold truncate">
                              {m.senderName}{' '}
                              <span className="font-normal text-muted">
                                · {m.senderRole}
                              </span>
                              {m.targetPersona && (
                                <span className="ml-1.5 text-brand-mint-text">
                                  → @{m.targetPersona}
                                </span>
                              )}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {m.artifactTag && (
                              <span className="px-2 py-0.5 rounded-full bg-brand-mint/20 text-brand-mint-text text-[10px] font-semibold">
                                {m.artifactTag}
                              </span>
                            )}
                            <span className="text-[10px] font-mono text-muted">
                              {new Date(m.createdAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                        </div>
                        <p className="leading-relaxed text-sm">{m.text}</p>
                      </div>
                    );
                  })}
                  {isSendingReply && (
                    <div className={`mr-6 p-3 rounded-[var(--radius-control)] border flex items-center gap-2.5 text-xs ${subCls}`}>
                      <img
                        src={activePersona.avatar}
                        alt={activePersona.name}
                        className="w-6 h-6 rounded-full object-cover border border-brand-mint/40"
                      />
                      <span className="font-medium text-muted">
                        {activePersona.name} is typing
                      </span>
                      <span className="inline-flex gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-brand-mint-text animate-bounce" />
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-brand-mint-text animate-bounce"
                          style={{ animationDelay: '150ms' }}
                        />
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-brand-mint-text animate-bounce"
                          style={{ animationDelay: '300ms' }}
                        />
                      </span>
                    </div>
                  )}
                </div>

                {/* Composer + Suggested Questions */}
                <div className="p-4 border-t border-rule/50 space-y-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {STAKEHOLDER_PERSONAS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedPersona(p.id)}
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                          selectedPersona === p.id
                            ? 'bg-brand-dark text-brand-dark-ink border-brand-dark'
                            : 'border-rule hover:bg-paper-3'
                        }`}
                      >
                        @{p.name} ({p.role})
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {activePersona.suggestedQuestions.map((sq) => (
                      <button
                        key={sq}
                        type="button"
                        onClick={() => setComposerText(sq)}
                        className="text-[11px] px-2.5 py-1 rounded-lg border border-rule/70 hover:border-brand-mint-text text-left cursor-pointer"
                      >
                        “{sq}”
                      </button>
                    ))}
                  </div>

                  <form onSubmit={handleSendChat} className="flex gap-2">
                    <input
                      type="text"
                      placeholder={`Ask ${activePersona.name} anything...`}
                      value={composerText}
                      onChange={(e) => setComposerText(e.target.value)}
                      className={inputCls}
                    />
                    <button
                      type="submit"
                      disabled={!composerText.trim() || isSendingReply}
                      className="inline-flex items-center gap-1.5 px-4 rounded-[var(--radius-control)] bg-[#034C3C] hover:bg-[#161616] text-[#FFFFEC] font-semibold text-xs cursor-pointer disabled:opacity-40"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Send
                    </button>
                  </form>
                </div>
              </section>

              {/* RIGHT: Live Trainer MCQ, Interactive Visuals & Current Task Card */}
              <aside className="lg:col-span-5 space-y-4">
                <LearnerLiveMcqPanel darkMode={darkMode} />
                <WisprVisualArtifacts darkMode={darkMode} build={build} />
                {/* Private Poll (when opened by Instructor) */}
                {sessionState.privatePollOpen && (
                  <div className="rounded-[var(--radius-card)] border border-brand-mint/50 bg-brand-mint-light/40 p-5 space-y-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-brand-mint-text">
                      Private Individual Decision
                    </p>
                    <p className="text-sm font-semibold">
                      {sessionState.privatePollPrompt}
                    </p>
                    {myPollResponse ? (
                      <div className="text-xs space-y-1">
                        <p className="font-semibold text-brand-mint-text">
                          Saved: {myPollResponse.choice}
                        </p>
                        <p>Reason: {myPollResponse.reason}</p>
                      </div>
                    ) : sessionState.privatePollLocked ? (
                      <p className="text-xs text-muted">
                        Responses locked by instructor.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        <select
                          value={pollChoice}
                          onChange={(e) => setPollChoice(e.target.value)}
                          className={inputCls}
                        >
                          <option value="">Select your answer...</option>
                          {sessionState.privatePollOptions.map((o) => (
                            <option key={o} value={o}>
                              {o}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          placeholder="What evidence made you choose this?"
                          value={pollReason}
                          onChange={(e) => setPollReason(e.target.value)}
                          className={inputCls}
                        />
                        {pollMsg && (
                          <p className="text-xs text-red-500">{pollMsg}</p>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            if (!pollChoice || !pollReason.trim()) {
                              setPollMsg('Select an option and enter your evidence.');
                              return;
                            }
                            const res = submitPrivatePoll(pollChoice, pollReason);
                            if (!res.ok) setPollMsg(res.error || '');
                            else setPollMsg('');
                          }}
                          className="h-9 px-4 rounded-[var(--radius-control)] bg-brand-mint text-brand-dark font-semibold text-xs cursor-pointer"
                        >
                          Submit Private Decision
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Current Task & Artifact Card */}
                <div className={`rounded-[var(--radius-card)] border p-5 space-y-4 ${cardCls}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-brand-mint-text">
                        Current Task · {currentStage.title}
                      </span>
                      <p className="text-xs text-muted mt-1 leading-relaxed">
                        {currentStage.whatHappens}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSavedToast(true);
                        setTimeout(() => setSavedToast(false), 2200);
                      }}
                      className="shrink-0 px-2.5 py-1 rounded-lg bg-brand-mint-light text-brand-mint-text text-[11px] font-semibold border border-brand-mint/40 hover:bg-brand-mint hover:text-brand-dark transition-colors cursor-pointer"
                    >
                      Save Step
                    </button>
                  </div>

                  {/* Stage-specific Artifact Inputs */}
                  {currentStage.id === 'discovery' && (
                    <div className="space-y-2.5">
                      <input
                        type="text"
                        placeholder="Problem statement in your own words..."
                        value={build.problemStatement}
                        onChange={(e) =>
                          updateTeamBuild(myTeam, {
                            problemStatement: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                      <input
                        type="text"
                        placeholder="Supporting evidence from Priya / Arjun..."
                        value={build.supportingEvidence}
                        onChange={(e) =>
                          updateTeamBuild(myTeam, {
                            supportingEvidence: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] text-muted mb-1">
                            Baseline (min/account)
                          </label>
                          <input
                            type="number"
                            value={build.baselineMinutes}
                            onChange={(e) =>
                              updateTeamBuild(myTeam, {
                                baselineMinutes: Number(e.target.value),
                              })
                            }
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-muted mb-1">
                            Target (min/account)
                          </label>
                          <input
                            type="number"
                            value={build.targetMinutes}
                            onChange={(e) =>
                              updateTeamBuild(myTeam, {
                                targetMinutes: Number(e.target.value),
                              })
                            }
                            className={inputCls}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {currentStage.id === 'plan' && (
                    <div className="space-y-2.5">
                      <input
                        type="text"
                        placeholder="Charter Owner & RACI notes..."
                        value={build.charterOwner}
                        onChange={(e) =>
                          updateTeamBuild(myTeam, { charterOwner: e.target.value })
                        }
                        className={inputCls}
                      />
                      <input
                        type="text"
                        placeholder={`Measurable Goal (e.g. ${build.baselineMinutes}m -> ${build.targetMinutes}m)`}
                        value={build.charterGoal}
                        onChange={(e) =>
                          updateTeamBuild(myTeam, { charterGoal: e.target.value })
                        }
                        className={inputCls}
                      />
                      <input
                        type="text"
                        placeholder="MoSCoW Scope & Risk Register..."
                        value={build.charterScope}
                        onChange={(e) =>
                          updateTeamBuild(myTeam, { charterScope: e.target.value })
                        }
                        className={inputCls}
                      />
                      <input
                        type="text"
                        placeholder="Approved Data & Human Approval Rule..."
                        value={build.approvedDataRule}
                        onChange={(e) =>
                          updateTeamBuild(myTeam, {
                            approvedDataRule: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                  )}

                  {currentStage.id === 'build_v1' && (
                    <div className="space-y-2.5">
                      <input
                        type="text"
                        placeholder="V1 Clickable Prototype URL or notes..."
                        value={build.v1PrototypeLink}
                        onChange={(e) =>
                          updateTeamBuild(myTeam, {
                            v1PrototypeLink: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                      <input
                        type="text"
                        placeholder="Decision this prototype helps Priya make..."
                        value={build.v1DecisionSupported}
                        onChange={(e) =>
                          updateTeamBuild(myTeam, {
                            v1DecisionSupported: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                  )}

                  {currentStage.id === 'review_v1' && (
                    <div className="space-y-2.5">
                      <div className="flex gap-2">
                        {(['Go', 'Revise', 'Stop'] as GateDecision[]).map((d) => (
                          <button
                            key={d}
                            type="button"
                            onClick={() => setV1Decision(d)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                              v1Decision === d
                                ? 'bg-brand-mint text-brand-dark border-brand-mint'
                                : 'border-rule'
                            }`}
                          >
                            {d}
                          </button>
                        ))}
                      </div>
                      <input
                        type="text"
                        placeholder="Requirement carried into V2 (e.g. Show source date & route missing dates to review)..."
                        value={build.v1CarriedForwardReq}
                        onChange={(e) =>
                          updateTeamBuild(myTeam, {
                            v1CarriedForwardReq: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                      <input
                        type="text"
                        placeholder="Revision Owner..."
                        value={build.v1RevisionOwner}
                        onChange={(e) =>
                          updateTeamBuild(myTeam, {
                            v1RevisionOwner: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          submitReviewGate({
                            team: myTeam,
                            stageId: 'review_v1',
                            decision: v1Decision,
                            feedback: build.v1ReviewFeedback,
                            carriedForward: build.v1CarriedForwardReq,
                            owner: build.v1RevisionOwner,
                          })
                        }
                        className="h-9 px-4 rounded-[var(--radius-control)] bg-brand-mint text-brand-dark font-semibold text-xs cursor-pointer"
                      >
                        Record V1 Review Decision
                      </button>
                    </div>
                  )}

                  {currentStage.id === 'mid_change' && (
                    <div className="space-y-2.5">
                      <input
                        type="text"
                        placeholder="Change decision (stale/missing date constraint)..."
                        value={build.midChangeDecision}
                        onChange={(e) =>
                          updateTeamBuild(myTeam, {
                            midChangeDecision: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                      <input
                        type="text"
                        placeholder="Impact on scope/timing & Owner..."
                        value={build.midChangeImpact}
                        onChange={(e) =>
                          updateTeamBuild(myTeam, {
                            midChangeImpact: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                      <input
                        type="text"
                        placeholder="Revised acceptance criterion..."
                        value={build.midChangeRevisedCriterion}
                        onChange={(e) =>
                          updateTeamBuild(myTeam, {
                            midChangeRevisedCriterion: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                  )}

                  {currentStage.id === 'build_v2' && (
                    <div className="space-y-2.5">
                      {build.v1CarriedForwardReq && (
                        <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[11px]">
                          <strong>Carried forward from V1 review:</strong>{' '}
                          {build.v1CarriedForwardReq}
                        </div>
                      )}
                      <input
                        type="text"
                        placeholder="n8n Workflow Link / Attachment..."
                        value={build.v2WorkflowLink}
                        onChange={(e) =>
                          updateTeamBuild(myTeam, {
                            v2WorkflowLink: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                      <input
                        type="text"
                        placeholder="Actual result: Strong-fit account..."
                        value={build.v2TestStrongFitActual}
                        onChange={(e) =>
                          updateTeamBuild(myTeam, {
                            v2TestStrongFitActual: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                      <input
                        type="text"
                        placeholder="Actual result: Stale evidence record..."
                        value={build.v2TestStaleActual}
                        onChange={(e) =>
                          updateTeamBuild(myTeam, {
                            v2TestStaleActual: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                      <input
                        type="text"
                        placeholder="Actual result: Missing-date record..."
                        value={build.v2TestMissingActual}
                        onChange={(e) =>
                          updateTeamBuild(myTeam, {
                            v2TestMissingActual: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                  )}

                  {currentStage.id === 'review_v2' && (
                    <div className="space-y-2.5">
                      <div className="flex gap-2">
                        {(['Go', 'Revise', 'Stop'] as GateDecision[]).map((d) => (
                          <button
                            key={d}
                            type="button"
                            onClick={() => setV2Decision(d)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                              v2Decision === d
                                ? 'bg-brand-mint text-brand-dark border-brand-mint'
                                : 'border-rule'
                            }`}
                          >
                            {d}
                          </button>
                        ))}
                      </div>
                      <input
                        type="text"
                        placeholder="Agreed V3 fixes (e.g. Hold 4th item to cap queue at 3)..."
                        value={build.v2AgreedV3Fixes}
                        onChange={(e) =>
                          updateTeamBuild(myTeam, {
                            v2AgreedV3Fixes: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                      <input
                        type="text"
                        placeholder="Owner..."
                        value={build.v2ReviewOwner}
                        onChange={(e) =>
                          updateTeamBuild(myTeam, {
                            v2ReviewOwner: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          submitReviewGate({
                            team: myTeam,
                            stageId: 'review_v2',
                            decision: v2Decision,
                            feedback: build.v2ReviewRationale,
                            carriedForward: build.v2AgreedV3Fixes,
                            owner: build.v2ReviewOwner,
                          })
                        }
                        className="h-9 px-4 rounded-[var(--radius-control)] bg-brand-mint text-brand-dark font-semibold text-xs cursor-pointer"
                      >
                        Record V2 Review Decision
                      </button>
                    </div>
                  )}

                  {currentStage.id === 'build_v3' && (
                    <div className="space-y-2.5">
                      {build.v2AgreedV3Fixes && (
                        <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[11px]">
                          <strong>Agreed V3 Fixes:</strong>{' '}
                          {build.v2AgreedV3Fixes}
                        </div>
                      )}
                      <input
                        type="text"
                        placeholder="Working V3 Review Tool URL..."
                        value={build.v3ToolLink}
                        onChange={(e) =>
                          updateTeamBuild(myTeam, { v3ToolLink: e.target.value })
                        }
                        className={inputCls}
                      />
                      <input
                        type="text"
                        placeholder="Record of handoff & human approval test..."
                        value={build.v3HandoffApprovalRecord}
                        onChange={(e) =>
                          updateTeamBuild(myTeam, {
                            v3HandoffApprovalRecord: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                  )}

                  {currentStage.id === 'outside_test' && (
                    <div className="space-y-2.5">
                      <input
                        type="text"
                        placeholder="Partner team & unseen account tested..."
                        value={build.outsideAccountTested}
                        onChange={(e) =>
                          updateTeamBuild(myTeam, {
                            outsideAccountTested: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                      <input
                        type="text"
                        placeholder="Time taken (min) & operator decision..."
                        value={build.outsideTimeMinutes}
                        onChange={(e) =>
                          updateTeamBuild(myTeam, {
                            outsideTimeMinutes: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                      <input
                        type="text"
                        placeholder="Override evidence or hesitation points..."
                        value={build.outsideOverrideEvidence}
                        onChange={(e) =>
                          updateTeamBuild(myTeam, {
                            outsideOverrideEvidence: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                  )}

                  {currentStage.id === 'final_demo' && (
                    <div className="space-y-2.5">
                      <div className="flex gap-2">
                        {(['Pilot', 'Revise', 'Stop'] as const).map((d) => (
                          <button
                            key={d}
                            type="button"
                            onClick={() =>
                              updateTeamBuild(myTeam, { finalDecision: d })
                            }
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                              build.finalDecision === d
                                ? 'bg-brand-mint text-brand-dark border-brand-mint'
                                : 'border-rule'
                            }`}
                          >
                            {d}
                          </button>
                        ))}
                      </div>
                      <input
                        type="text"
                        placeholder={`Observed result (vs. ${build.baselineMinutes}m -> ${build.targetMinutes}m target)...`}
                        value={build.finalObservedResult}
                        onChange={(e) =>
                          updateTeamBuild(myTeam, {
                            finalObservedResult: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                      <input
                        type="text"
                        placeholder="Unresolved risk & named owner..."
                        value={build.finalUnresolvedRisk}
                        onChange={(e) =>
                          updateTeamBuild(myTeam, {
                            finalUnresolvedRisk: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                      <input
                        type="text"
                        placeholder="Personal decision defense (1–2 sentences)..."
                        value={build.finalPersonalDefense}
                        onChange={(e) =>
                          updateTeamBuild(myTeam, {
                            finalPersonalDefense: e.target.value,
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                  )}
                </div>
              </aside>
            </div>
          </div>
        )}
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
