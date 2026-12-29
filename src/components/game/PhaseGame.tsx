import React from 'react';
import { PHASE_SCRIPTS } from '../../data/game';
import { PhaseGameLayer } from './GameLayer';
import { PhaseHud } from './PhaseHud';
import { usePhaseRuntime } from './usePhaseRuntime';

/** The game HUD and pressure layer for Phases 2–8. Phase 1 brings its own. */
export const PhaseGame: React.FC = () => {
  const rt = usePhaseRuntime();
  // While the instructor has the class paused, the clock and interruptions stop.
  if (!rt || rt.paused) return null;
  const script = PHASE_SCRIPTS[rt.phase];
  return (
    <>
      <PhaseHud script={script} rt={rt} />
      <PhaseGameLayer key={rt.phase} script={script} rt={rt} />
    </>
  );
};
