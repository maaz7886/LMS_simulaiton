import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CALL_SECONDS, CRISES } from '../data/phase1Events';
import { PHASE1_MCQS } from '../data/northstarPhase1Data';
import type { NorthstarPhase1State } from './useNorthstarPhase1Store';

export type CrisisResult = 'right' | 'wrong' | 'timeout';

interface GameData {
  remaining: number;
  elapsed: number;
  fired: string[];
  crises: Record<string, CrisisResult>;
  celebrated: number[];
}

interface GameState extends GameData {
  tick: () => void;
  fire: (id: string, shave?: number) => void;
  resolveCrisis: (id: string, result: CrisisResult) => void;
  celebrate: (mission: number) => void;
  reset: () => void;
}

const INITIAL: GameData = {
  remaining: CALL_SECONDS,
  elapsed: 0,
  fired: [],
  crises: {},
  celebrated: [],
};

export const usePhase1GameStore = create<GameState>()(
  persist(
    (set) => ({
      ...INITIAL,
      tick: () => set((s) => ({ elapsed: s.elapsed + 1, remaining: Math.max(0, s.remaining - 1) })),
      fire: (id, shave = 0) =>
        set((s) => (s.fired.includes(id) ? s : { fired: [...s.fired, id], remaining: Math.max(0, s.remaining - shave) })),
      resolveCrisis: (id, result) => set((s) => ({ crises: { ...s.crises, [id]: result } })),
      celebrate: (mission) => set((s) => ({ celebrated: [...s.celebrated, mission] })),
      reset: () => set({ ...INITIAL }),
    }),
    { name: 'northstar-phase1-game-v1' }
  )
);

export const formatClock = (s: number) =>
  `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

export function rankFor(score: number) {
  if (score >= 85) return 'Client favourite';
  if (score >= 65) return 'Trusted advisor';
  if (score >= 40) return 'Investigator';
  if (score >= 20) return 'Junior PM';
  return 'New hire';
}

/** Consecutive calls, ending at the latest one, that were right on the first try. */
export function streakOf(p1: NorthstarPhase1State) {
  let run = 0;
  for (const m of PHASE1_MCQS) {
    const a = p1.mcqAnswers[m.id];
    if (!a) continue;
    run = a.isCorrectFirstTry ? run + 1 : 0;
  }
  return run;
}

export function badgesFor(p1: NorthstarPhase1State, game: GameData) {
  const steps = Object.values(p1.investigatedTickets).reduce((n, s) => n + s.length, 0);
  const firstTry = (ids: string[]) => ids.every((id) => p1.mcqAnswers[id]?.isCorrectFirstTry);
  return [
    { id: 'fine-print', name: 'Read the fine print', how: 'Opened all three briefs', earned: p1.reviewedDocs.length >= 3 },
    { id: 'money', name: 'Money mind', how: 'Both of Vikram’s calls right first time', earned: firstTry(['p1_q3', 'p1_q4']) },
    { id: 'floor', name: 'Floor walker', how: 'Inspected six workflow steps', earned: steps >= 6 },
    { id: 'evidence', name: 'Keeps receipts', how: 'Saved three field notes', earned: p1.notes.length >= 3 },
    { id: 'streak', name: 'Hot streak', how: 'Three calls in a row, first try', earned: streakOf(p1) >= 3 },
    { id: 'cool', name: 'Cool head', how: 'Handled every emergency well', earned: CRISES.every((c) => game.crises[c.id] === 'right') },
    { id: 'clock', name: 'Beat the call', how: 'Finished before Northstar dialled in', earned: p1.scene === 7 && game.remaining > 0 },
  ];
}
