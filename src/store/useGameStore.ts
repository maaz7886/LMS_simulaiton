import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Clock and interruptions for Phases 2–8. This is atmosphere only: nothing here
 * touches trust, scores or gates, so it stays on this device and is never synced.
 */
export type CrisisResult = 'right' | 'wrong' | 'timeout';

export interface PhaseRun {
  remaining: number;
  elapsed: number;
  fired: string[];
  crises: Record<string, CrisisResult>;
}

interface GameState {
  runs: Record<number, PhaseRun | undefined>;
  /** Shows the full top bar (brief, evidence log, settings) in place of the game HUD. */
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  open: (phase: number, seconds: number) => void;
  tick: (phase: number) => void;
  fire: (phase: number, id: string, shave?: number) => void;
  resolveCrisis: (phase: number, id: string, result: CrisisResult) => void;
  reset: (phase?: number) => void;
}

const patch = (s: GameState, phase: number, change: (run: PhaseRun) => Partial<PhaseRun>) => {
  const run = s.runs[phase];
  return run ? { runs: { ...s.runs, [phase]: { ...run, ...change(run) } } } : s;
};

export const useGameStore = create<GameState>()(
  persist(
    (set) => ({
      runs: {},
      menuOpen: false,
      setMenuOpen: (menuOpen) => set({ menuOpen }),
      open: (phase, seconds) =>
        set((s) => ({ runs: { ...s.runs, [phase]: { remaining: seconds, elapsed: 0, fired: [], crises: {} } } })),
      tick: (phase) =>
        set((s) => patch(s, phase, (r) => ({ elapsed: r.elapsed + 1, remaining: Math.max(0, r.remaining - 1) }))),
      fire: (phase, id, shave = 0) =>
        set((s) => patch(s, phase, (r) => ({ fired: [...r.fired, id], remaining: Math.max(0, r.remaining - shave) }))),
      resolveCrisis: (phase, id, result) =>
        set((s) => patch(s, phase, (r) => ({ crises: { ...r.crises, [id]: result } }))),
      reset: (phase) => set((s) => ({ runs: phase ? { ...s.runs, [phase]: undefined } : {}, menuOpen: false })),
    }),
    { name: 'northstar-game-v2', partialize: (s) => ({ runs: s.runs }) as GameState }
  )
);

export const formatClock = (s: number) =>
  `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
