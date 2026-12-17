// Lightweight Web Audio synthesizer for tactical Situation Room sound effects.
// Safe no-op on SSR or when muted.

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playSfx(
  kind: 'select' | 'lock' | 'reveal_optimal' | 'reveal_warn',
  enabled: boolean
): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const playTone = (freq: number, start: number, dur: number, vol = 0.05) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(vol, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + dur);
  };

  if (kind === 'select') {
    playTone(520, now, 0.06, 0.04);
  } else if (kind === 'lock') {
    playTone(440, now, 0.08, 0.05);
    playTone(660, now + 0.07, 0.14, 0.06);
  } else if (kind === 'reveal_optimal') {
    playTone(523.25, now, 0.09, 0.05);
    playTone(659.25, now + 0.08, 0.09, 0.05);
    playTone(783.99, now + 0.16, 0.22, 0.06);
  } else if (kind === 'reveal_warn') {
    playTone(330, now, 0.1, 0.05);
    playTone(261.63, now + 0.1, 0.18, 0.05);
  }
}
