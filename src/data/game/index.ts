import { PHASE2_SCRIPT } from './phase2';
import { PHASE3_SCRIPT } from './phase3';
import { PHASE4_SCRIPT } from './phase4';
import { PHASE5_SCRIPT } from './phase5';
import { PHASE6_SCRIPT } from './phase6';
import { PHASE7_SCRIPT } from './phase7';
import { PHASE8_SCRIPT } from './phase8';
import type { PhaseScript } from '../../components/game/types';

export const PHASE_SCRIPTS: Record<number, PhaseScript> = {
  2: PHASE2_SCRIPT,
  3: PHASE3_SCRIPT,
  4: PHASE4_SCRIPT,
  5: PHASE5_SCRIPT,
  6: PHASE6_SCRIPT,
  7: PHASE7_SCRIPT,
  8: PHASE8_SCRIPT,
};
