import { createJSONStorage, StateStorage } from 'zustand/middleware';
import { isSupabaseConfigured } from '../lib/supabaseClient';

export const SIM_LEGACY_STORAGE_KEYS = [
  'aivalytics-sim-v2-state',
  'northstar-3d-phase1-v1',
  'northstar-3d-phase2-v1',
  'northstar-3d-phase3-v1',
  'northstar-3d-phase4-v1',
  'northstar-3d-phase5-v1',
  'northstar-3d-phase6-v1',
  'northstar-3d-phase7-v1',
  'northstar-3d-phase8-v1',
] as const;

export const COHORT_LEGACY_KEYS = [
  'aivalytics-sim-v2-cohort',
  'aivalytics-sim-v2-learner-id',
] as const;

export function clearAllLegacySimStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    for (const key of SIM_LEGACY_STORAGE_KEYS) {
      window.localStorage.removeItem(key);
    }
    for (const key of COHORT_LEGACY_KEYS) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage access errors
  }
}

const dualModeStateStorage: StateStorage = {
  getItem: (name: string): string | null => {
    if (typeof window === 'undefined' || isSupabaseConfigured) return null;
    try {
      return window.localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name: string, value: string): void => {
    if (typeof window === 'undefined' || isSupabaseConfigured) return;
    try {
      window.localStorage.setItem(name, value);
    } catch {
      // Ignore storage quota errors
    }
  },
  removeItem: (name: string): void => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(name);
    } catch {
      // Ignore storage errors
    }
  },
};

export const simZustandStorage = createJSONStorage(() => dualModeStateStorage);
