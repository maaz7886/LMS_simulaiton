import React, { useEffect, useState } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import { ArrowRight, ChevronDown, LogOut, ShieldCheck } from 'lucide-react';
import { CAST, CastId, Portrait, primaryBtn } from '../components/phase1/ui';
import { PHASE1_MISSIONS } from '../components/phase1/Phase1Hud';
import { NORTHSTAR_INTRO_DATA } from '../dialogue/northstarMissions';
import { useSimulationStore } from '../store/useSimulationStore';
import { formatClock, usePhase1GameStore } from '../store/usePhase1GameStore';
import { CALL_SECONDS } from '../data/phase1Events';
import { useNorthstarPhase1Store } from '../store/useNorthstarPhase1Store';
import { useNorthstarPhase2Store } from '../store/useNorthstarPhase2Store';
import { useNorthstarPhase3Store } from '../store/useNorthstarPhase3Store';
import { useNorthstarPhase4Store } from '../store/useNorthstarPhase4Store';
import { useNorthstarPhase5Store } from '../store/useNorthstarPhase5Store';
import { useNorthstarPhase6Store } from '../store/useNorthstarPhase6Store';
import { useNorthstarPhase7Store } from '../store/useNorthstarPhase7Store';
import { useNorthstarPhase8Store } from '../store/useNorthstarPhase8Store';
import { isAivalyticsProdDomain, isSupabaseConfigured } from '../lib/supabaseClient';
import {
  getAuthSession,
  isAuthenticatedAdmin,
  isLocalPasscodeLoginAvailable,
  LmsAuthProfile,
  signOutLmsSession,
  subscribeAuthSession,
} from '../store/authSession';

export const SKIN_TONES = ['#f2c2a2', '#eab38f', '#d99a74', '#b5744c', '#7c4b32'];
export const HAIR_COLORS = ['#18181b', '#27272a', '#451a03', '#713f12', '#d4d4d8'];
export const OUTFIT_COLORS = ['#0F766E', '#064E3B', '#1e3a8a', '#7c2d12', '#334155'];
export const HAIR_STYLES: Array<{ id: 'short' | 'ponytail' | 'bob' | 'parted'; label: string }> = [
  { id: 'short', label: 'Short' },
  { id: 'parted', label: 'Parted' },
  { id: 'bob', label: 'Bob' },
  { id: 'ponytail', label: 'Ponytail' },
];
export const TEAMS = ['Team 1', 'Team 2', 'Team 3', 'Team 4', 'Team 5', 'Team 6'];

const PEOPLE: Array<{ who: CastId; line: string }> = [
  { who: 'ravi', line: 'Your manager. He owns the Northstar Bank delivery and wants you to understand the business before you recommend anything.' },
  { who: 'vikram', line: 'Sit with him to work out what one billable hour earns, and who loses if hours fall.' },
  { who: 'meera', line: 'Shadow her on the floor and see where a complaint really spends its time.' },
];

const PROGRAM_PHASES = [
  'Understanding the Existing Business',
  'Project Initiation',
  'AI Feasibility & Solution Discovery',
  'Workflow Design & Execution Planning',
  'AI Workflow Development & Testing',
  'Deployment & Change Management',
  'Performance Monitoring & Optimization',
  'Project Closure & Client Handover',
];

const focusRing =
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD43B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1F19]';
const panel = 'rounded-3xl border border-white/10 bg-white/[0.04]';
const label = 'text-[11px] font-bold uppercase tracking-[0.14em] text-[#FFD43B]';
const headerBtn = `inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-bold hover:bg-white/20 ${focusRing}`;

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.45 },
});

interface Phase1IntroProps {
  onOpenAdmin: () => void;
}

export const Phase1Intro: React.FC<Phase1IntroProps> = ({ onOpenAdmin }) => {
  const audioEnabled = useSimulationStore((s) => s.audioEnabled);
  const toggleAudio = useSimulationStore((s) => s.toggleAudio);
  const elapsed = usePhase1GameStore((s) => s.elapsed);
  const remaining = usePhase1GameStore((s) => s.remaining);
  const finished = useNorthstarPhase1Store((s) => s.scene === 7);
  const p2On = useNorthstarPhase2Store((s) => s.phase2Active);
  const p3On = useNorthstarPhase3Store((s) => s.phase3Active);
  const p4On = useNorthstarPhase4Store((s) => s.phase4Active);
  const p5On = useNorthstarPhase5Store((s) => s.phase5Active);
  const p6On = useNorthstarPhase6Store((s) => s.phase6Active);
  const p7On = useNorthstarPhase7Store((s) => s.phase7Active);
  const p8On = useNorthstarPhase8Store((s) => s.phase8Active);
  const laterPhase = p8On ? 8 : p7On ? 7 : p6On ? 6 : p5On ? 5 : p4On ? 4 : p3On ? 3 : p2On ? 2 : null;
  const selectProject = useSimulationStore((s) => s.selectProject);
  const enterOffice = useSimulationStore((s) => s.enterOffice);
  const resetSimulation = useSimulationStore((s) => s.resetSimulation);
  const accepted = useNorthstarPhase1Store((s) => s.assignmentAccepted);
  const resuming = laterPhase !== null || (accepted && !finished);
  const player = useSimulationStore((s) => s.playerCustomization);
  const setPlayer = useSimulationStore((s) => s.setPlayerCustomization);
  const learnerTeam = useSimulationStore((s) => s.learnerTeam);
  const setLearnerTeam = useSimulationStore((s) => s.setLearnerTeam);
  const [showCustomizer, setShowCustomizer] = useState(false);
  const [auth, setAuth] = useState<LmsAuthProfile>(() => getAuthSession());
  useEffect(() => subscribeAuthSession(setAuth), []);
  const isLmsBound = (isSupabaseConfigured || isAivalyticsProdDomain()) && auth.status === 'authenticated';
  const displayName = isLmsBound && auth.fullName ? auth.fullName : player.displayName;
  const cohort = isLmsBound && auth.cohort ? auth.cohort : learnerTeam;
  // Starting over wipes all eight phases, so it is never offered to a signed-in (or still signing-in) learner.
  const canStartOver = auth.status === 'local_fallback' || auth.status === 'unauthenticated';

  const swatches = (name: string, colors: string[], value: string | undefined, pick: (c: string) => void) => (
    <fieldset>
      <legend className="mb-1.5 text-[11px] font-semibold text-white/60">{name}</legend>
      <div className="flex gap-2">
        {colors.map((c, i) => (
          <button
            key={c}
            type="button"
            aria-label={`${name} ${i + 1}`}
            aria-pressed={value === c}
            onClick={() => pick(c)}
            style={{ backgroundColor: c }}
            className={`h-7 w-7 cursor-pointer rounded-full border-2 ${focusRing} ${
              value === c ? 'scale-110 border-[#FFD43B]' : 'border-white/30'
            }`}
          />
        ))}
      </div>
    </fieldset>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative h-full w-full overflow-y-auto overflow-x-hidden bg-[#0B1F19] text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[900px]"
          style={{
            background:
              'radial-gradient(60% 55% at 85% 20%, rgba(15,118,110,0.45), transparent 70%), radial-gradient(40% 40% at 5% 0%, rgba(255,212,59,0.12), transparent 70%)',
          }}
        />

        <div className="relative mx-auto w-full max-w-[1200px] px-4 pb-10 sm:px-8">
          <header className="flex flex-wrap items-center justify-between gap-3 py-4">
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-white/60">
              <span className="h-2 w-2 rounded-full bg-[#4ADE80] motion-safe:animate-pulse" />
              AIValytics Interactive Business Simulation V2
            </p>
            <button type="button" onClick={() => selectProject('wispr')} className={headerBtn}>
              Project 02 · Wispr Flow
            </button>
          </header>

          <main className="space-y-10">
            <section className="grid items-center gap-8 pt-2 lg:grid-cols-[1.15fr_1fr] lg:pt-8">
              <motion.div {...rise(0)}>
                <p className={label}>Phase 1 · Understanding the Existing Business</p>
                <h1 className="mt-3 text-[2.4rem] font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
                  Your first week.
                  <br />
                  A <span className="text-[#FFD43B]">$4.96M</span> client.
                  <br />
                  One awkward truth.
                </h1>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-white/75">
                  You are the new Product &amp; Project Manager at Sahyadri Tech in Pune. Northstar Bank pays by the hour,
                  and complaint cases take 72 hours. Make the work faster and you may shrink your own company’s revenue.
                </p>
                <p className="mt-4 text-base font-bold text-[#FF9B87]">
                  {laterPhase
                    ? `You are in Phase ${laterPhase}. Pick up where you stopped.`
                    : finished
                    ? 'You finished Phase 1. Your report is waiting.'
                    : !resuming
                    ? `Their COO dials in ${CALL_SECONDS / 60} minutes after you accept. Walk in knowing the business.`
                    : remaining > 0
                    ? `${formatClock(remaining)} left before the client call. Pick up where you stopped.`
                    : 'Northstar is already on the call. Pick up where you stopped.'}
                </p>
                <div className="mt-6 flex flex-wrap items-stretch gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      // A first run starts with sound; the HUD has a mute button.
                      if (elapsed === 0 && !audioEnabled) toggleAudio();
                      enterOffice();
                    }}
                    className={`${primaryBtn(true)} ${focusRing} w-full !px-8 !py-4 !text-base sm:w-auto`}
                  >
                    {resuming ? 'Get back in there' : finished ? 'See your report' : 'Start your first day'}
                    <ArrowRight className="h-5 w-5" />
                  </button>
                  {(isAuthenticatedAdmin(auth) || isLocalPasscodeLoginAvailable()) && (
                    <button
                      type="button"
                      onClick={onOpenAdmin}
                      className={`${focusRing} inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-5 py-4 text-sm font-bold hover:bg-white/20 sm:w-auto`}
                    >
                      <ShieldCheck className="h-4 w-4 text-[#FFD43B]" />
                      Instructor / Admin Panel
                    </button>
                  )}
                </div>
                {canStartOver && (finished || resuming) && (
                  <button
                    type="button"
                    onClick={resetSimulation}
                    className={`${focusRing} mt-3 block cursor-pointer rounded text-sm font-semibold text-white/60 underline underline-offset-4 hover:text-white`}
                  >
                    Start over from the beginning
                  </button>
                )}

                <div className={`${panel} mt-5 max-w-xl p-3`}>
                  <div className="flex flex-wrap items-center gap-3">
                    <Portrait who="you" size={44} skin={player.skinColor} hair={player.hairColor} shirt={player.shirtColor} />
                    <div className="min-w-[120px] flex-1">
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/45">Playing as</p>
                      <input
                        type="text"
                        aria-label="Your name"
                        maxLength={24}
                        value={displayName}
                        disabled={isLmsBound}
                        placeholder="Type your name"
                        onFocus={(e) => e.target.select()}
                        onChange={(e) => setPlayer({ displayName: e.target.value })}
                        className={`w-full rounded-md border-b border-dashed border-white/30 bg-transparent text-sm font-bold text-white placeholder:text-white/40 ${focusRing}`}
                      />
                    </div>
                    {isLmsBound ? (
                      <div className="flex items-center gap-2 text-[11px] font-semibold text-white/60">
                        <span>Cohort: {cohort}</span>
                        <button type="button" onClick={() => void signOutLmsSession()} className={headerBtn}>
                          <LogOut className="h-3 w-3" />
                          Switch Account
                        </button>
                      </div>
                    ) : (
                      <label className="flex items-center gap-1.5 text-[11px] font-semibold text-white/60">
                        Team
                        <select
                          aria-label="Cohort Team"
                          value={learnerTeam}
                          onChange={(e) => setLearnerTeam(e.target.value)}
                          className={`cursor-pointer rounded-lg border border-white/15 bg-[#0B1F19] px-2 py-1.5 text-xs text-white ${focusRing}`}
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
                      aria-expanded={showCustomizer}
                      aria-controls="intro-customizer"
                      onClick={() => setShowCustomizer((v) => !v)}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-bold hover:bg-white/20 ${focusRing}`}
                    >
                      Customize
                      <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showCustomizer ? 'rotate-180' : ''}`} />
                    </button>
                  </div>

                  {showCustomizer && (
                    <div id="intro-customizer" className="mt-3 grid gap-4 border-t border-white/10 pt-3 sm:grid-cols-2">
                      <fieldset>
                        <legend className="mb-1.5 text-[11px] font-semibold text-white/60">Hairstyle</legend>
                        <div className="flex flex-wrap gap-1.5">
                          {HAIR_STYLES.map((hs) => (
                            <button
                              key={hs.id}
                              type="button"
                              aria-pressed={player.hairStyle === hs.id}
                              onClick={() => setPlayer({ hairStyle: hs.id })}
                              className={`cursor-pointer rounded-md px-2.5 py-1.5 text-[11px] font-bold ${focusRing} ${
                                player.hairStyle === hs.id ? 'bg-[#FFD43B] text-[#0B1F19]' : 'bg-white/10 hover:bg-white/20'
                              }`}
                            >
                              {hs.label}
                            </button>
                          ))}
                        </div>
                      </fieldset>
                      {swatches('Skin tone', SKIN_TONES, player.skinColor, (c) => setPlayer({ skinColor: c }))}
                      {swatches('Hair color', HAIR_COLORS, player.hairColor, (c) => setPlayer({ hairColor: c }))}
                      {swatches('Outfit color', OUTFIT_COLORS, player.shirtColor, (c) => setPlayer({ shirtColor: c }))}
                    </div>
                  )}
                </div>
              </motion.div>

              <motion.div {...rise(0.15)} className={`${panel} overflow-hidden shadow-2xl backdrop-blur-xl`}>
                <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
                  <p className={label}>Case file · Northstar Bank</p>
                  <p className="text-[11px] text-white/45">Time &amp; Materials (hourly)</p>
                </div>
                <dl className="grid grid-cols-3 divide-x divide-white/10 border-b border-white/10 text-center">
                  {[
                    ['$4.96M', 'contract'],
                    ['59', 'analysts'],
                    ['6', 'months'],
                  ].map(([value, name]) => (
                    <div key={name} className="flex flex-col-reverse py-4">
                      <dt className="text-[11px] text-white/50">{name}</dt>
                      <dd className="text-2xl font-extrabold tabular-nums sm:text-3xl">{value}</dd>
                    </div>
                  ))}
                </dl>
                <div className="space-y-4 p-5">
                  <div>
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="text-white/60">Time per case today</span>
                      <span className="text-2xl font-extrabold text-[#FF9B87]">72h</span>
                    </div>
                    <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-white/10">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: '100%' }}
                        transition={{ delay: 0.5, duration: 1.4, ease: 'easeOut' }}
                        className="h-full rounded-full bg-[#FF9B87]"
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="text-white/60">Target</span>
                      <span className="text-2xl font-extrabold text-[#4ADE80]">4h</span>
                    </div>
                    <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-white/10">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(4 / 72) * 100}%` }}
                        transition={{ delay: 1.6, duration: 0.5 }}
                        className="h-full rounded-full bg-[#4ADE80]"
                      />
                    </div>
                  </div>
                  <motion.p
                    {...rise(1.9)}
                    className="rounded-2xl border border-[#FFD43B]/30 bg-[#FFD43B]/10 p-4 text-sm leading-relaxed"
                  >
                    <span className="font-extrabold text-[#FFD43B]">The catch: </span>
                    the contract is billed by the hour. Fewer hours can mean less revenue. What would you recommend?
                  </motion.p>
                </div>
              </motion.div>
            </section>

            <motion.section {...rise(0.3)} aria-labelledby="intro-people">
              <h2 id="intro-people" className={label}>
                Three people you will meet
              </h2>
              <ul className="mt-3 grid gap-3 md:grid-cols-3">
                {PEOPLE.map((p) => (
                  <li key={p.who} className={`${panel} flex items-start gap-3.5 p-4`}>
                    <Portrait who={p.who} size={64} />
                    <div className="min-w-0">
                      <p className="text-sm font-bold">{CAST[p.who].name}</p>
                      <p className="text-[11px] font-semibold text-[#5EEAD4]">{CAST[p.who].role}</p>
                      <p className="mt-1.5 text-xs leading-relaxed text-white/65">{p.line}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </motion.section>

            <motion.section {...rise(0.4)} aria-labelledby="intro-path">
              <h2 id="intro-path" className={label}>
                Your Phase 1 mission path
              </h2>
              <ol className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-7">
                {PHASE1_MISSIONS.map((m) => (
                  <li key={m.scene} className={`${panel} flex items-center gap-3 !rounded-2xl p-3 lg:flex-col lg:items-start`}>
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                        m.scene === 1 ? 'bg-[#FFD43B] text-[#0B1F19]' : 'bg-[#0F766E] text-white'
                      }`}
                    >
                      {m.scene}
                    </span>
                    <span className="text-xs font-bold leading-snug">{m.title}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-3 text-xs text-white/55">
                In the 3D office, click the floor to walk around the furniture and click an employee to talk.
              </p>
            </motion.section>

            <section aria-labelledby="intro-program">
              <h2 id="intro-program" className={label}>
                The full program · 8 phases, 4 certifications
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-white/65">
                AI Foundation, AI Agents &amp; Orchestration, AI-Native Project Management and AI-Native Product
                Management. Your instructor opens each phase.
              </p>
              <ol className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {PROGRAM_PHASES.map((title, i) => (
                  <li key={title} className={`${panel} !rounded-2xl p-3 text-xs text-white/70`}>
                    <span className="font-bold text-white">Phase {i + 1}</span> · {title}
                  </li>
                ))}
              </ol>
            </section>
          </main>

          <footer className="mt-8 border-t border-white/10 pt-4 text-[11px] leading-relaxed text-white/45">
            {NORTHSTAR_INTRO_DATA.fictionalAssumptions[0]} {NORTHSTAR_INTRO_DATA.fictionalAssumptions[2]}
          </footer>
        </div>
      </div>
    </MotionConfig>
  );
};
