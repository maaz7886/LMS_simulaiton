import React from 'react';
import { Phone, Volume2, VolumeX } from 'lucide-react';
import { formatClock, usePhase1GameStore } from '../../store/usePhase1GameStore';
import { useSimulationStore } from '../../store/useSimulationStore';

/** The one number that creates the pressure: time until the client dials in. */
export const CallCountdown: React.FC<{ sound?: boolean }> = ({ sound = false }) => {
  const remaining = usePhase1GameStore((s) => s.remaining);
  const audioEnabled = useSimulationStore((s) => s.audioEnabled);
  const toggleAudio = useSimulationStore((s) => s.toggleAudio);
  const late = remaining === 0;
  const hot = remaining <= 180;

  return (
    <div className="flex items-center gap-1.5">
      <div
        role="timer"
        aria-label={late ? 'The client call has started' : `${formatClock(remaining)} until the client call`}
        className={`flex items-center gap-2.5 whitespace-nowrap rounded-2xl border px-2.5 py-2 text-white shadow-xl sm:px-3.5 ${
          hot ? 'animate-pulse border-[#ff8a75]/60 bg-[#7a1c10]' : 'border-white/10 bg-[#0B1F19]'
        }`}
      >
        <Phone className={`hidden h-4 w-4 sm:block ${hot ? 'text-white' : 'text-[#FFD43B]'}`} />
        <span className="hidden text-[11px] font-bold uppercase tracking-[0.12em] text-white/70 xl:inline">
          {late ? 'Client is on the call' : 'Client call in'}
        </span>
        <span className="font-mono text-base font-extrabold sm:text-lg tabular-nums">{late ? 'LIVE' : formatClock(remaining)}</span>
      </div>
      {sound && (
        <button
          type="button"
          onClick={toggleAudio}
          aria-label={audioEnabled ? 'Mute sound' : 'Turn sound on'}
          aria-pressed={audioEnabled}
          className="rounded-xl border border-white/10 bg-[#0B1F19] p-2.5 text-white shadow-xl hover:bg-[#12332a] cursor-pointer"
        >
          {audioEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-white/50" />}
        </button>
      )}
    </div>
  );
};
