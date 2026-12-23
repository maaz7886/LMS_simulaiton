import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Award, Building2, CheckCircle2, Compass, LogOut, ShieldCheck, Sparkles, UserCog } from 'lucide-react';
import { COMPANY_INTRO_DATA } from '../dialogue/wisprMissions';
import { NORTHSTAR_INTRO_DATA } from '../dialogue/northstarMissions';
import { isAivalyticsProdDomain, isSupabaseConfigured } from '../lib/supabaseClient';
import {
  getAuthSession,
  isAuthenticatedAdmin,
  LmsAuthProfile,
  signOutLmsSession,
  subscribeAuthSession,
} from '../store/authSession';
import { useSimulationStore } from '../store/useSimulationStore';

const NORTHSTAR_CERT_ROADMAP = [
  {
    cert: '1. AI Foundation',
    phases: 'Phase 3',
    brief: 'Assess AI feasibility, tokens, model selection, cost economics, and Kavita’s rulebook prompt.',
  },
  {
    cert: '2. AI Agents & Orchestration',
    phases: 'Phases 4–5',
    brief: 'Design human-in-the-loop workflows, n8n build, testing (TC01–TC08), and UAT governance.',
  },
  {
    cert: '3. AI-Native Project Management',
    phases: 'Phases 1–2, 6 & 8',
    brief: 'Shadow current operations, author the Project Charter, manage rollout, and lead formal closure.',
  },
  {
    cert: '4. AI-Native Product Management',
    phases: 'Phases 4, 7 & 8',
    brief: 'Own task mapping, 30-case evaluation, RICE optimization backlog, and renewal defense.',
  },
];

const CERT_ROADMAP = [
  {
    cert: '1. Generative AI Fundamentals',
    phases: 'Phase 2',
    brief: 'Optimize prompts (CO-STAR), token budgets, latency (<5s), and caching.',
  },
  {
    cert: '2. AI Agents and Orchestration',
    phases: 'Phase 4',
    brief: 'Wire 4-zone n8n workflows, RBAC isolation, and Human Approval Gates.',
  },
  {
    cert: '3. AI Native Project Management',
    phases: 'Phase 3 (plus Scope Creeps)',
    brief: 'Own charters, RACI splits, >90d crisis fixes, and MoSCoW scope freezes.',
  },
  {
    cert: '4. AI Product Management',
    phases: 'Phases 1, 5 & 6',
    brief: 'Lead user discovery, uncoached usability trials, and Boardroom ROI defense.',
  },
];

const SKIN_TONES = ['#f2c2a2', '#eab38f', '#d99a74', '#b5744c', '#7c4b32'];
const HAIR_COLORS = ['#18181b', '#27272a', '#451a03', '#713f12', '#d4d4d8'];
const OUTFIT_COLORS = ['#0F766E', '#064E3B', '#1e3a8a', '#7c2d12', '#334155'];
const HAIR_STYLES: Array<{ id: 'short' | 'ponytail' | 'bob' | 'parted'; label: string }> = [
  { id: 'short', label: 'Short' },
  { id: 'parted', label: 'Parted' },
  { id: 'bob', label: 'Bob' },
  { id: 'ponytail', label: 'Ponytail' },
];

const TEAMS = ['Team 1', 'Team 2', 'Team 3', 'Team 4', 'Team 5', 'Team 6'];

interface CompanyIntroScreenProps {
  onOpenAdmin?: () => void;
}

export const CompanyIntroScreen: React.FC<CompanyIntroScreenProps> = ({ onOpenAdmin }) => {
  const activeProject = useSimulationStore((s) => s.activeProject);
  const selectProject = useSimulationStore((s) => s.selectProject);
  const enterOffice = useSimulationStore((s) => s.enterOffice);
  const playerCustomization = useSimulationStore((s) => s.playerCustomization);
  const setPlayerCustomization = useSimulationStore((s) => s.setPlayerCustomization);
  const learnerTeam = useSimulationStore((s) => s.learnerTeam);
  const setLearnerTeam = useSimulationStore((s) => s.setLearnerTeam);
  const progress = useSimulationStore((s) => s.progress);
  const decisionLog = useSimulationStore((s) => s.decisionLog);
  const [showCustomizer, setShowCustomizer] = useState(false);
  const [auth, setAuth] = useState<LmsAuthProfile>(() => getAuthSession());

  useEffect(() => subscribeAuthSession(setAuth), []);

  const isLmsBound = (isSupabaseConfigured || isAivalyticsProdDomain()) && auth.status === 'authenticated';
  const effectiveDisplayName = isLmsBound && auth.fullName ? auth.fullName : playerCustomization.displayName;
  const effectiveCohort = isLmsBound && auth.cohort ? auth.cohort : learnerTeam;
  const canOpenAdmin = isAuthenticatedAdmin(auth);

  const introData = activeProject === 'northstar' ? NORTHSTAR_INTRO_DATA : COMPANY_INTRO_DATA;

  const handleOpenAdmin = () => {
    if (!canOpenAdmin) return;
    if (onOpenAdmin) {
      onOpenAdmin();
      return;
    }
    const url = new URL(window.location.href);
    url.searchParams.set('admin', '1');
    window.location.href = url.toString();
  };

  return (
    <div className="w-full h-full bg-[#F5F7F6] text-[#17211C] flex items-center justify-center p-6 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-3xl w-full bg-white rounded-2xl border border-[#064E3B]/15 shadow-xl overflow-hidden"
      >
        <div className="bg-[#064E3B] text-white p-7 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#FFD43B] text-[#17211C] flex items-center justify-center">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#FFD43B]">
                AIValytics Interactive Business Simulation V2
              </span>
              <h1 className="text-2xl font-bold tracking-tight">
                {introData.title}
              </h1>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-1.5 bg-black/25 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => selectProject('northstar')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                  activeProject === 'northstar'
                    ? 'bg-[#FFD43B] text-[#17211C]'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                Project 01 · Northstar Bank
              </button>
              <button
                type="button"
                onClick={() => selectProject('wispr')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                  activeProject === 'wispr'
                    ? 'bg-[#FFD43B] text-[#17211C]'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                Project 02 · Wispr Flow
              </button>
            </div>
            <span className="text-xs px-3 py-1 rounded-full bg-[#0F766E] text-white font-medium">
              {introData.subtitle}
            </span>
            {canOpenAdmin && (
              <button
                type="button"
                onClick={handleOpenAdmin}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFD43B] hover:bg-[#fcc419] text-[#17211C] text-xs font-bold shadow-sm cursor-pointer transition-colors"
              >
                <ShieldCheck className="w-4 h-4" />
                Instructor / Admin Panel
              </button>
            )}
          </div>
        </div>

        <div className="p-7 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#F5F7F6] border border-[#064E3B]/10 space-y-2.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#064E3B]">
                {activeProject === 'northstar' ? 'Case Mandate & Baseline' : 'Verified Company Facts'}
              </h2>
              <ul className="space-y-2 text-xs leading-relaxed">
                {introData.facts.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#0F766E] shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-[#F5F7F6] border border-[#064E3B]/10 space-y-2.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                Classroom Simulation Brief
              </h2>
              <ul className="space-y-2 text-xs leading-relaxed">
                {introData.fictionalAssumptions.map((a) => (
                  <li key={a} className="flex items-start gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-[#064E3B] shrink-0 mt-0.5" />
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 4 Official Certifications & 6-Phase Roadmap */}
          <div className="p-4 rounded-xl bg-[#F5F7F6] border border-[#064E3B]/12 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#064E3B] flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[#0F766E]" />
                {activeProject === 'northstar'
                  ? '4 Official Certifications Across 8 Phases'
                  : '4 Official Certifications Across 6 Phases'}
              </h2>
              <span className="text-[11px] text-[#17211C]/70 flex items-center gap-1">
                <Compass className="w-3.5 h-3.5 text-[#0F766E]" />
                Click floor to walk · Click ! badges to talk
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(activeProject === 'northstar' ? NORTHSTAR_CERT_ROADMAP : CERT_ROADMAP).map((item) => (
                <div
                  key={item.cert}
                  className="p-2.5 rounded-lg bg-white border border-[#064E3B]/10 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#064E3B]">{item.cert}</span>
                    <span className="px-1.5 py-0.5 rounded bg-[#FFD43B]/40 text-[#17211C] text-[10px] font-semibold shrink-0">
                      {item.phases}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#17211C]/75 leading-snug">{item.brief}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#064E3B]/12 bg-[#F5F7F6]/70 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#17211C]">
                <UserCog className="w-4 h-4 text-[#0F766E]" />
                <span>PM Avatar: {effectiveDisplayName}</span>
                {isLmsBound && (
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-[#064E3B] text-[10px] font-mono">
                    {auth.role === 'ADMIN' ? 'ADMIN' : 'LMS Verified'} · {auth.email || effectiveCohort}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3">
                {isLmsBound ? (
                  <>
                    <span className="text-[11px] font-semibold text-[#064E3B]">
                      Cohort: {effectiveCohort}
                    </span>
                    <button
                      type="button"
                      onClick={() => void signOutLmsSession()}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-700 hover:text-red-900 cursor-pointer"
                    >
                      <LogOut className="w-3 h-3" />
                      Switch Account
                    </button>
                  </>
                ) : (
                  <label className="flex items-center gap-1.5 text-[11px] font-semibold text-[#17211C]/75">
                    <span>Team</span>
                    <select
                      aria-label="Cohort Team"
                      value={learnerTeam}
                      onChange={(e) => setLearnerTeam(e.target.value)}
                      className="px-2 py-1 rounded-md bg-white border border-[#064E3B]/20 text-xs font-medium text-[#17211C] focus:outline-none focus:border-[#0F766E] cursor-pointer"
                    >
                      {TEAMS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <button
                  type="button"
                  onClick={() => setShowCustomizer((v) => !v)}
                  className="text-xs font-semibold text-[#0F766E] hover:text-[#064E3B] cursor-pointer"
                >
                  {showCustomizer ? 'Hide' : 'Customize'}
                </button>
              </div>
            </div>

            {showCustomizer && (
              <div className="mt-3 pt-3 border-t border-[#064E3B]/10 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="block text-[11px] font-semibold text-[#17211C]/70">
                    Display Name {isLmsBound ? '(Synced from LMS)' : ''}
                  </span>
                  <input
                    type="text"
                    maxLength={24}
                    disabled={isLmsBound}
                    value={effectiveDisplayName}
                    onChange={(e) => setPlayerCustomization({ displayName: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#064E3B]/20 text-xs focus:outline-none focus:border-[#0F766E] disabled:bg-slate-100 disabled:text-slate-600"
                  />
                </label>

                <div className="space-y-1">
                  <span className="block text-[11px] font-semibold text-[#17211C]/70">Hairstyle</span>
                  <div className="flex flex-wrap gap-1.5">
                    {HAIR_STYLES.map((hs) => (
                      <button
                        key={hs.id}
                        type="button"
                        onClick={() => setPlayerCustomization({ hairStyle: hs.id })}
                        className={`px-2 py-1 rounded-md text-[11px] font-medium cursor-pointer transition-colors ${
                          playerCustomization.hairStyle === hs.id
                            ? 'bg-[#064E3B] text-white'
                            : 'bg-white text-[#17211C] border border-[#064E3B]/15'
                        }`}
                      >
                        {hs.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="block text-[11px] font-semibold text-[#17211C]/70">Skin Tone</span>
                  <div className="flex gap-2">
                    {SKIN_TONES.map((c) => (
                      <button
                        key={c}
                        type="button"
                        aria-label={`Skin tone ${c}`}
                        onClick={() => setPlayerCustomization({ skinColor: c })}
                        style={{ backgroundColor: c }}
                        className={`w-6 h-6 rounded-full cursor-pointer border-2 ${
                          playerCustomization.skinColor === c ? 'border-[#064E3B] scale-110' : 'border-white'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="block text-[11px] font-semibold text-[#17211C]/70">Hair & Outfit</span>
                  <div className="flex items-center gap-3">
                    <div className="flex gap-1.5">
                      {HAIR_COLORS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          aria-label={`Hair color ${c}`}
                          onClick={() => setPlayerCustomization({ hairColor: c })}
                          style={{ backgroundColor: c }}
                          className={`w-5 h-5 rounded-full cursor-pointer border-2 ${
                            playerCustomization.hairColor === c ? 'border-[#FFD43B] scale-110' : 'border-white'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-[#17211C]/25">|</span>
                    <div className="flex gap-1.5">
                      {OUTFIT_COLORS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          aria-label={`Outfit color ${c}`}
                          onClick={() => setPlayerCustomization({ shirtColor: c })}
                          style={{ backgroundColor: c }}
                          className={`w-5 h-5 rounded-full cursor-pointer border-2 ${
                            playerCustomization.shirtColor === c ? 'border-[#FFD43B] scale-110' : 'border-white'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#064E3B]/10">
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-xs text-[#17211C]/70">
                Click anywhere on the 3D office floor to walk around furniture, or click an employee to talk.
              </p>
              {canOpenAdmin && (
                <button
                  type="button"
                  onClick={handleOpenAdmin}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#064E3B]/10 hover:bg-[#064E3B]/15 text-[#064E3B] text-xs font-bold cursor-pointer transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Instructor / Admin Panel
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={enterOffice}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FFD43B] hover:bg-[#fcc419] text-[#17211C] font-bold text-sm shadow-sm cursor-pointer transition-colors"
            >
              {progress > 0 || decisionLog.length > 0 ? 'Resume' : 'Enter'}{' '}
              {activeProject === 'northstar' ? 'Northstar Bank' : 'Wispr Flow'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
