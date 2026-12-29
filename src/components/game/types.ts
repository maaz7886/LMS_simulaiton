import type { CastId } from '../phase1/ui';

/** The script for one phase: who interrupts, when, and what each mission asks for. */
export interface TimedMessage {
  id: string;
  from: CastId;
  text: string;
  tone?: 'urgent';
  /** Seconds taken off the clock when this arrives. */
  shave?: number;
  /** `age` is seconds spent in the current mission. */
  when: (c: { scene: number; age: number; elapsed: number; remaining: number }) => boolean;
}

export interface Crisis {
  id: string;
  /** Fires only while this scene is the current one. */
  scene: number;
  from: CastId;
  headline: string;
  text: string;
  options: Array<{ label: string; correct?: boolean; result: string }>;
}

export interface Mission {
  title: string;
  who: CastId;
  objective: string;
  cta: string;
  /** The phase store's drawer this mission opens; null when there is none. */
  drawer: string | null;
}

export interface PhaseScript {
  phase: number;
  name: string;
  /** What the clock counts down to, e.g. "Charter review". */
  deadline: string;
  seconds: number;
  opener: { headline: string; lines: string[] };
  /** One entry per scene, in scene order. */
  missions: Mission[];
  /** The last scene still has real work to submit, so the clock runs until it is sent. */
  finalSceneIsWork?: boolean;
  messages: TimedMessage[];
  crises: Crisis[];
  /** Keyed by the scene just finished. */
  cleared: Record<number, { learned: string; next?: { from: CastId; text: string } }>;
}
