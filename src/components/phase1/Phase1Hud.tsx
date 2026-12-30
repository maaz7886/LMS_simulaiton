import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, ChevronDown, ChevronUp, Lock, Menu, NotebookPen, Target, UserCheck, X } from 'lucide-react';
import { Phase1Scene } from '../../store/useNorthstarPhase1Store';
import { Phase1DrawerMode } from '../../store/useNorthstarPhase1Store';
import { useNorthstarPhase1Store } from '../../store/useNorthstarPhase1Store';
import { useNorthstarPhase2Store } from '../../store/useNorthstarPhase2Store';
import { useSimulationStore } from '../../store/useSimulationStore';
import { useGameStore } from '../../store/useGameStore';
import { isCohortPhaseUnlocked, subscribeCohortState } from '../../store/cohortSync';
import { CallCountdown } from './CallCountdown';
import { usePhase1GameStore } from '../../store/usePhase1GameStore';
import { CastId, Portrait, ScoreRing, primaryBtn } from './ui';

export const PHASE1_MISSIONS: Array<{
  scene: Phase1Scene;
  title: string;
  who: CastId;
  objective: string;
  cta: string;
  drawer: Phase1DrawerMode;
}> = [
  { scene: 1, title: 'Your assignment', who: 'ravi', objective: 'Ravi Menon has a new client for you. Accept the assignment.', cta: 'Accept & meet Ravi', drawer: null },
  { scene: 2, title: 'Read the contract', who: 'ravi', objective: 'Find out what Northstar Bank is actually paying for.', cta: 'Open Ravi’s briefs', drawer: 'ravi_docs' },
  { scene: 3, title: 'Follow the money', who: 'vikram', objective: 'Work out what one billable hour earns, and who loses if hours fall.', cta: 'Walk to Vikram', drawer: 'vikram_finance' },
  { scene: 4, title: 'Shadow the floor', who: 'meera', objective: 'Sit with Meera and see where a complaint really spends its time.', cta: 'Walk to Meera', drawer: 'meera_floor' },
  { scene: 5, title: 'Map the process', who: 'you', objective: 'Turn what you saw into a 4×4 As-Is process map.', cta: 'Open your desk', drawer: 'pm_workstation' },
  { scene: 6, title: 'Debrief with Ravi', who: 'ravi', objective: 'Defend your calls. Four managerial decisions.', cta: 'Walk to Ravi', drawer: 'ravi_debrief' },
  { scene: 7, title: 'Your report', who: 'you', objective: 'Phase 1 is complete. See how you did.', cta: 'View scorecard', drawer: 'phase1_complete' },
];

const glass = 'border border-white/10 bg-[#0B1F19]/92 text-white shadow-2xl backdrop-blur-xl';

interface Props {
  learnerName: string;
  onContinue: () => void;
  onAccept: () => void;
}

export const Phase1Hud: React.FC<Props> = ({ learnerName, onContinue, onAccept }) => {
  const p1 = useNorthstarPhase1Store();
  const researchTime = useSimulationStore((s) => s.researchTime);
  const targetResearchTime = useSimulationStore((s) => s.targetResearchTime);
  const trust = useSimulationStore((s) => s.trust);
  const elapsed = usePhase1GameStore((s) => s.elapsed);
  const [trackerOpen, setTrackerOpen] = useState(() => window.innerWidth >= 1024);
  const [, setCohortTick] = useState(0);

  useEffect(() => subscribeCohortState(() => setCohortTick((v) => v + 1)), []);

  const menuOpen = useGameStore((s) => s.menuOpen);
  const dialogueOpen = useSimulationStore((s) => Boolean(s.activeDialogueNodeId));
  const setMenuOpen = useGameStore((s) => s.setMenuOpen);

  // While the full menu is open the generic bars take over; only offer the way back.
  if (menuOpen) {
    return (
      <button type="button" onClick={() => setMenuOpen(false)} className={`${primaryBtn(true)} fixed bottom-4 right-4 z-[21]`}>
        <X className="h-4 w-4" /> Close menu
      </button>
    );
  }

  if (dialogueOpen) return null;

  const mission = PHASE1_MISSIONS.find((m) => m.scene === p1.scene) ?? PHASE1_MISSIONS[0];
  const isAssignment = p1.scene === 1 && !p1.assignmentAccepted;
  // Complaints keep landing while you think. More pile up once you reach the floor.
  const waiting = 214 + Math.floor(elapsed / 6) + (p1.scene >= 4 ? 12 : 0);
  const reportDone = p1.unlockedScenes.includes(7);
  const canEnterPhase2 = reportDone && isCohortPhaseUnlocked(2);

  return (
    <>
      {/* Top left: who you are and the problem you are here for */}
      <div className={`hidden sm:block fixed left-4 top-4 z-[19] w-[300px] rounded-2xl p-3.5 ${glass}`}>
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#4ADE80]" />
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#FFD43B]">Phase 1 · Discovery</span>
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
            <motion.p
              key={waiting}
              initial={{ scale: 1.25, color: '#FF9B87' }}
              animate={{ scale: 1, color: '#FFFFFF' }}
              className="text-base font-extrabold tabular-nums"
            >
              {waiting}
            </motion.p>
            <p className="text-[10px] text-white/55">cases waiting</p>
          </div>
        </div>
      </div>

      {/* Top centre: the deadline */}
      {p1.assignmentAccepted && p1.scene < 7 && (
        <div className="fixed right-4 top-[148px] z-[19] lg:left-1/2 lg:right-auto lg:top-4 lg:-translate-x-1/2">
          <CallCountdown sound />
        </div>
      )}

      {/* Top right: progress, notes and the mission path */}
      <div className={`fixed right-4 top-4 z-[19] w-[300px] rounded-2xl ${glass}`}>
        <div className="flex items-center gap-3 p-3.5">
          <ScoreRing value={((p1.scene - 1) / 6) * 100} label={`${p1.scene}/7`} size={52} />
          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 text-[13px] font-bold leading-tight">{mission.title}</p>
            <p className="text-[11px] text-white/55">Mission {p1.scene} of 7</p>
          </div>
          <button
            type="button"
            onClick={() => p1.openDrawer('notes_drawer')}
            className="relative rounded-xl bg-white/10 p-2.5 hover:bg-white/20 cursor-pointer"
            aria-label={`Notes (${p1.notes.length})`}
            title="Your field notes"
          >
            <NotebookPen className="h-4 w-4" />
            {p1.notes.length > 0 && (
              <span className="absolute -right-1 -top-1 min-w-[18px] rounded-full bg-[#FFD43B] px-1 text-center text-[10px] font-bold leading-[18px] text-[#0B1F19]">
                {p1.notes.length}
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
          className="flex w-full items-center justify-between border-t border-white/10 px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-white/60 hover:text-white cursor-pointer"
        >
          Mission path
          {trackerOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
        {trackerOpen && (
          <div className="px-2 pb-2">
            {PHASE1_MISSIONS.map((m) => {
              const current = m.scene === p1.scene;
              const done = m.scene < p1.scene || p1.scene === 7;
              const reachable = Boolean(m.drawer) && (current || p1.unlockedScenes.includes(m.scene));
              return (
                <button
                  key={m.scene}
                  type="button"
                  disabled={!reachable}
                  onClick={() => m.drawer && p1.openDrawer(m.drawer)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left text-xs ${
                    current ? 'bg-white/10 font-bold' : ''
                  } ${reachable ? 'cursor-pointer hover:bg-white/10' : ''}`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                      done
                        ? 'bg-[#4ADE80] text-[#0B1F19]'
                        : current
                          ? 'bg-[#FFD43B] text-[#0B1F19]'
                          : 'border border-white/20 text-white/40'
                    }`}
                  >
                    {done ? <Check className="h-3 w-3" strokeWidth={3} /> : m.scene}
                  </span>
                  <span className={current ? 'text-white' : done ? 'text-white/70' : 'text-white/40'}>{m.title}</span>
                </button>
              );
            })}
            <button
              type="button"
              disabled={!canEnterPhase2}
              title={
                !reportDone
                  ? 'Complete Scene 07 (Phase 1 Scorecard) to unlock Phase 2'
                  : !canEnterPhase2
                    ? 'Waiting for your instructor to unlock Phase 2'
                    : 'Go to Phase 2'
              }
              onClick={() => {
                if (!canEnterPhase2) return;
                p1.closeDrawer();
                useNorthstarPhase2Store.getState().enterPhase2();
              }}
              className={`mt-1 flex w-full items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-bold ${
                canEnterPhase2 ? 'cursor-pointer bg-[#FFD43B] text-[#0B1F19]' : 'cursor-not-allowed bg-white/5 text-white/40'
              }`}
            >
              {canEnterPhase2 ? <ArrowRight className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
              Go to Phase 2
            </button>
          </div>
        )}
      </div>

      {/* Bottom centre: the one thing to do next */}
      <AnimatePresence mode="wait">
        {!p1.activeDrawer && !isAssignment && (
          <motion.div
            key={p1.scene}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="pointer-events-none fixed inset-x-0 bottom-16 z-[19] flex justify-center px-4"
          >
            <div className={`pointer-events-auto flex w-full max-w-[640px] flex-wrap items-center justify-end sm:flex-nowrap gap-4 rounded-3xl p-3 pr-3.5 ${glass}`}>
              <Portrait who={mission.who} size={60} />
              <div className="min-w-[180px] flex-1 sm:min-w-0">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#FFD43B]">
                  <Target className="h-3 w-3" /> Mission {mission.scene} of 7 · {mission.title}
                </p>
                <p className="mt-0.5 text-sm leading-snug text-white/90">{mission.objective}</p>
              </div>
              <button type="button" onClick={onContinue} className={`${primaryBtn(true)} w-full sm:w-auto`}>
                {mission.cta}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mission 1: the incoming assignment */}
      <AnimatePresence>
        {isAssignment && !p1.activeDrawer && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[19] flex items-center justify-center bg-[#04120E]/55 p-4"
          >
            <motion.div
              initial={{ y: 40, scale: 0.94 }}
              animate={{ y: 0, scale: 1 }}
              transition={{ type: 'spring', damping: 20, stiffness: 220 }}
              className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl"
            >
              <div className="flex items-center gap-3 bg-[#0B1F19] px-5 py-4 text-white">
                <Portrait who="ravi" size={56} />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#FFD43B]">
                    <span className="h-2 w-2 animate-ping rounded-full bg-[#FFD43B]" /> New message · 09:30
                  </p>
                  <p className="text-base font-bold">Ravi Menon</p>
                  <p className="text-xs text-white/60">Delivery Head · your manager</p>
                </div>
              </div>
              <div className="space-y-4 p-5">
                <p className="rounded-2xl rounded-tl-md bg-[#F1F5F3] p-4 text-sm leading-relaxed text-[#0B1F19]">
                  “Welcome to Sahyadri Tech, {learnerName.split(' ')[0]}. Northstar Bank pays us by the hour, and they’ve started
                  asking about AI. Before you recommend anything, I want you to understand how this business works. Start in my cabin.”
                </p>
                {p1.senderProfileViewed ? (
                  <p className="rounded-xl border border-[#E3EAE6] p-3 text-xs text-[#4b5d54]">
                    15 years’ experience. Practical and business-focused. Owns Northstar Bank client delivery ($4.96M, 59 analysts).
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={p1.viewSenderProfile}
                    className="flex items-center gap-1.5 text-xs font-bold text-[#0F766E] cursor-pointer"
                  >
                    <UserCheck className="h-3.5 w-3.5" /> Who is Ravi?
                  </button>
                )}
                <button type="button" onClick={onAccept} className={`${primaryBtn(true)} w-full`}>
                  Accept &amp; visit Ravi’s cabin
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
