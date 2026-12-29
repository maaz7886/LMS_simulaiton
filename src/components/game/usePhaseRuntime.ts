import { useNorthstarPhase1Store } from '../../store/useNorthstarPhase1Store';
import { useNorthstarPhase2Store } from '../../store/useNorthstarPhase2Store';
import { useNorthstarPhase3Store } from '../../store/useNorthstarPhase3Store';
import { useNorthstarPhase4Store } from '../../store/useNorthstarPhase4Store';
import { useNorthstarPhase5Store } from '../../store/useNorthstarPhase5Store';
import { useNorthstarPhase6Store } from '../../store/useNorthstarPhase6Store';
import { useNorthstarPhase7Store } from '../../store/useNorthstarPhase7Store';
import { useNorthstarPhase8Store } from '../../store/useNorthstarPhase8Store';
import { useSimulationStore } from '../../store/useSimulationStore';

/** One shape for "where is the learner" across Phases 2–8. */
export interface PhaseRuntime {
  phase: number;
  scene: number;
  unlocked: number[];
  drawerOpen: boolean;
  notes: number;
  /** Nothing answered yet: a new or reset run. */
  fresh: boolean;
  /** The instructor has paused this phase. */
  paused: boolean;
  /** The work in the last scene has been submitted. */
  submitted: boolean;
  open: (drawer: string) => void;
  openNotes: () => void;
}

interface AnyPhaseStore {
  scene: number;
  unlockedScenes?: number[];
  activeDrawer: string | null;
  notes?: unknown[];
  mcqAnswers?: Record<string, unknown>;
  decisionAnswers?: Record<string, unknown>;
  openDrawer: (drawer: never) => void;
}

/** Null while Phase 1 is current (it has its own layer) or another project is open. */
export function usePhaseRuntime(): PhaseRuntime | null {
  const northstar = useSimulationStore((s) => s.activeProject === 'northstar');
  const p1 = useNorthstarPhase1Store((s) => s.scene);
  const stores = [
    useNorthstarPhase2Store(),
    useNorthstarPhase3Store(),
    useNorthstarPhase4Store(),
    useNorthstarPhase5Store(),
    useNorthstarPhase6Store(),
    useNorthstarPhase7Store(),
    useNorthstarPhase8Store(),
  ];
  const active = [
    stores[0] && (stores[0] as { phase2Active?: boolean }).phase2Active,
    (stores[1] as { phase3Active?: boolean }).phase3Active,
    (stores[2] as { phase4Active?: boolean }).phase4Active,
    (stores[3] as { phase5Active?: boolean }).phase5Active,
    (stores[4] as { phase6Active?: boolean }).phase6Active,
    (stores[5] as { phase7Active?: boolean }).phase7Active,
    (stores[6] as { phase8Active?: boolean }).phase8Active,
  ];
  const index = active.lastIndexOf(true);
  if (!northstar || index < 0 || !p1) return null;

  const phase = index + 2;
  const store = stores[index] as unknown as AnyPhaseStore;
  const flags = stores[index] as unknown as Record<string, unknown>;
  const open = (drawer: string) => store.openDrawer(drawer as never);
  return {
    phase,
    scene: store.scene,
    unlocked: store.unlockedScenes ?? [],
    drawerOpen: Boolean(store.activeDrawer),
    notes: store.notes?.length ?? 0,
    fresh:
      store.scene === 1 &&
      Object.keys(store.mcqAnswers ?? {}).length === 0 &&
      Object.keys(store.decisionAnswers ?? {}).length === 0,
    paused: Boolean(flags[`phase${phase}Paused`]),
    // Phases 5–8 each name their final submission differently.
    submitted: Boolean(flags.uatSubmitted || flags.scorecardSubmitted || flags.closureSubmitted || (phase === 7 && flags.reportSubmitted)),
    open,
    openNotes: () => open(`p${phase}_notes_drawer`),
  };
}
