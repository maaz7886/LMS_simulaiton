import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, ChevronDown, ChevronUp, Menu, NotebookPen, Phone, Target, Volume2, VolumeX, X } from 'lucide-react';
import { formatClock, useGameStore } from '../../store/useGameStore';
import { useSimulationStore } from '../../store/useSimulationStore';
import { Portrait, ScoreRing, primaryBtn } from '../phase1/ui';
import type { PhaseScript } from './types';
import type { PhaseRuntime } from './usePhaseRuntime';

const glass = 'border border-white/10 bg-[#0B1F19]/92 text-white shadow-2xl backdrop-blur-xl';

/** The one number that creates the pressure. */
const Countdown: React.FC<{ script: PhaseScript }> = ({ script }) => {
  const remaining = useGameStore((s) => s.runs[script.phase]?.remaining);
  const audioEnabled = useSimulationStore((s) => s.audioEnabled);
  const toggleAudio = useSimulationStore((s) => s.toggleAudio);
  if (remaining === undefined) return null;
  const late = remaining === 0;
  const hot = remaining <= 180;

  return (
    <div className="flex items-center gap-1.5">
      <div
        role="timer"
        aria-label={late ? `${script.deadline} has started` : `${formatClock(remaining)} until the ${script.deadline}`}
        className={`flex items-center gap-2.5 whitespace-nowrap rounded-2xl border px-2.5 py-2 text-white shadow-xl sm:px-3.5 ${
          hot ? 'animate-pulse border-[#ff8a75]/60 bg-[#7a1c10]' : 'border-white/10 bg-[#0B1F19]'
        }`}
      >
        <Phone className={`hidden h-4 w-4 sm:block ${hot ? 'text-white' : 'text-[#FFD43B]'}`} />
        <span className="hidden text-[11px] font-bold uppercase tracking-[0.12em] text-white/70 xl:inline">
          {script.deadline} {late ? 'is on' : 'in'}
        </span>
        <span className="font-mono text-base font-extrabold tabular-nums sm:text-lg">{late ? 'LIVE' : formatClock(remaining)}</span>
      </div>
      <button
        type="button"
        onClick={toggleAudio}
        aria-label={audioEnabled ? 'Mute sound' : 'Turn sound on'}
        aria-pressed={audioEnabled}
        className="cursor-pointer rounded-xl border border-white/10 bg-[#0B1F19] p-2.5 text-white shadow-xl hover:bg-[#12332a]"
      >
        {audioEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-white/50" />}
      </button>
    </div>
  );
};

export const PhaseHud: React.FC<{ script: PhaseScript; rt: PhaseRuntime }> = ({ script, rt }) => {
  const trust = useSimulationStore((s) => s.trust);
  const researchTime = useSimulationStore((s) => s.researchTime);
  const targetResearchTime = useSimulationStore((s) => s.targetResearchTime);
  const elapsed = useGameStore((s) => s.runs[script.phase]?.elapsed ?? 0);
  const menuOpen = useGameStore((s) => s.menuOpen);
  const setMenuOpen = useGameStore((s) => s.setMenuOpen);
  const dialogueOpen = useSimulationStore((s) => Boolean(s.activeDialogueNodeId));
  const [trackerOpen, setTrackerOpen] = useState(() => window.innerWidth >= 1024);

  if (dialogueOpen) return null;

  if (menuOpen) {
    return (
      <button
        type="button"
        onClick={() => setMenuOpen(false)}
        className={`${primaryBtn(true)} fixed bottom-4 right-4 z-[21]`}
      >
        <X className="h-4 w-4" /> Close menu
      </button>
    );
  }

  const total = script.missions.length;
  const scene = Math.min(Math.max(rt.scene, 1), total);
  const mission = script.missions[scene - 1];
  const done = scene === total && (!script.finalSceneIsWork || rt.submitted);

  return (
    <>
      <div className={`fixed left-4 top-4 z-[19] hidden w-[300px] rounded-2xl p-3.5 sm:block ${glass}`}>
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#4ADE80]" />
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#FFD43B]">
            Phase {script.phase} · {script.name}
          </span>
        </div>
        <p className="mt-1 text-sm font-bold">Northstar Bank · Sahyadri Tech</p>
        <div className="mt-3 grid grid-cols-3 gap-1.5 text-center">
          <div className="rounded-xl bg-white/[0.07] py-2">
            <p className="text-base font-extrabold tabular-nums text-[#FF9B87]">{researchTime}h</p>
            <p className="text-[10px] text-white/55">per case · goal {targetResearchTime}h</p>
          </div>
          <div className="rounded-xl bg-white/[0.07] py-2">
            <p className="text-base font-extrabold tabular-nums">{trust}%</p>
            <p className="text-[10px] text-white/55">client trust</p>
          </div>
          <div className="rounded-xl bg-white/[0.07] py-2">
            <p className="text-base font-extrabold tabular-nums">{214 + Math.floor(elapsed / 6)}</p>
            <p className="text-[10px] text-white/55">cases waiting</p>
          </div>
        </div>
      </div>

      {!done && (
        <div className="fixed right-4 top-[148px] z-[19] lg:left-1/2 lg:right-auto lg:top-4 lg:-translate-x-1/2">
          <Countdown script={script} />
        </div>
      )}

      <div className={`fixed right-4 top-4 z-[19] w-[300px] rounded-2xl ${glass}`}>
        <div className="flex items-center gap-2 p-3.5">
          <ScoreRing value={done ? 100 : ((scene - 1) / total) * 100} label={`${scene}/${total}`} size={52} />
          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 text-[13px] font-bold leading-tight">{mission.title}</p>
            <p className="text-[11px] text-white/55">Mission {scene} of {total}</p>
          </div>
          <button
            type="button"
            onClick={rt.openNotes}
            className="relative cursor-pointer rounded-xl bg-white/10 p-2.5 hover:bg-white/20"
            aria-label={`Notes (${rt.notes})`}
            title="Your field notes"
          >
            <NotebookPen className="h-4 w-4" />
            {rt.notes > 0 && (
              <span className="absolute -right-1 -top-1 min-w-[18px] rounded-full bg-[#FFD43B] px-1 text-center text-[10px] font-bold leading-[18px] text-[#0B1F19]">
                {rt.notes}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="cursor-pointer rounded-xl bg-white/10 p-2.5 hover:bg-white/20"
            aria-label="Menu"
            title="Brief, evidence log and settings"
          >
            <Menu className="h-4 w-4" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => setTrackerOpen((v) => !v)}
          className="flex w-full cursor-pointer items-center justify-between border-t border-white/10 px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-white/60 hover:text-white"
        >
          Mission path
          {trackerOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
        {trackerOpen && (
          <div className="max-h-[46vh] overflow-y-auto px-2 pb-2">
            {script.missions.map((m, i) => {
              const n = i + 1;
              const current = n === scene;
              const complete = n < scene || done;
              const reachable = Boolean(m.drawer) && (current || rt.unlocked.includes(n));
              return (
                <button
                  key={m.title}
                  type="button"
                  disabled={!reachable}
                  onClick={() => m.drawer && rt.open(m.drawer)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left text-xs ${
                    current ? 'bg-white/10 font-bold' : ''
                  } ${reachable ? 'cursor-pointer hover:bg-white/10' : ''}`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                      complete
                        ? 'bg-[#4ADE80] text-[#0B1F19]'
                        : current
                          ? 'bg-[#FFD43B] text-[#0B1F19]'
                          : 'border border-white/20 text-white/40'
                    }`}
                  >
                    {complete ? <Check className="h-3 w-3" strokeWidth={3} /> : n}
                  </span>
                  <span className={current ? 'text-white' : complete ? 'text-white/70' : 'text-white/40'}>{m.title}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <AnimatePresence mode="wait">
        {!rt.drawerOpen && mission.drawer && (
          <motion.div
            key={scene}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="pointer-events-none fixed inset-x-0 bottom-16 z-[19] max-[1365px]:bottom-[120px] flex justify-center px-4"
          >
            <div className={`pointer-events-auto flex w-full max-w-[640px] flex-wrap items-center justify-end gap-4 rounded-3xl p-3 pr-3.5 sm:flex-nowrap ${glass}`}>
              <Portrait who={mission.who} size={60} />
              <div className="min-w-[180px] flex-1 sm:min-w-0">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#FFD43B]">
                  <Target className="h-3 w-3" /> Mission {scene} of {total} · {mission.title}
                </p>
                <p className="mt-0.5 text-sm leading-snug text-white/90">{mission.objective}</p>
              </div>
              <button type="button" onClick={() => mission.drawer && rt.open(mission.drawer)} className={`${primaryBtn(true)} w-full sm:w-auto`}>
                {mission.cta}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
