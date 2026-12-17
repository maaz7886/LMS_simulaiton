'use client';

import React, { useState } from 'react';

interface WisprFlowLogoProps {
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
}

export const WisprFlowLogo: React.FC<WisprFlowLogoProps> = ({
  size = 'md',
  animated = true,
}) => {
  const dims =
    size === 'lg'
      ? 'w-11 h-11 rounded-2xl'
      : size === 'sm'
        ? 'w-8 h-8 rounded-lg'
        : 'w-9 h-9 rounded-xl';

  const bars = [
    { h: 10, delay: '0ms' },
    { h: 18, delay: '140ms' },
    { h: 24, delay: '280ms' },
    { h: 16, delay: '420ms' },
    { h: 11, delay: '560ms' },
  ];

  return (
    <div
      className={`${dims} overflow-hidden border border-[#EEDBFF]/50 shadow-sm shrink-0 bg-[#FFFFEC]`}
      aria-label="Wispr Flow logo"
    >
      <img
        src="/images/wispr-flow/wispr-flow-logo.png"
        alt="Wispr Flow logo"
        className="w-full h-full object-cover"
      />
    </div>
  );
};

export const WisprFlowVoiceStrip: React.FC<{ darkMode: boolean }> = ({
  darkMode,
}) => {
  const [active, setActive] = useState(true);
  const heights = [32, 58, 86, 48, 95, 64, 40, 82, 54, 90, 46, 72, 38, 66, 44];

  return (
    <button
      type="button"
      onClick={() => setActive((a) => !a)}
      title="Click to toggle live voice-flow waveform"
      className={`w-full mt-3 px-3 py-2 rounded-xl border flex items-center justify-between gap-3 transition-all cursor-pointer ${
        darkMode
          ? 'bg-gradient-to-r from-[#161616] via-[#034C3C] to-[#6B1D2F]/80 border-[#EEDBFF]/30 hover:border-[#EEDBFF]/60'
          : 'bg-gradient-to-r from-[#FFFFEC] via-[#EEDBFF]/40 to-[#FFFFEC] border-[#034C3C]/30 hover:border-[#034C3C]/60'
      }`}
    >
      <div className="flex items-center gap-2 text-[11px] font-mono">
        <span
          className={`w-2 h-2 rounded-full ${
            active ? 'bg-[#EEDBFF] animate-pulse' : 'bg-zinc-500'
          }`}
        />
        <span className={darkMode ? 'text-[#FFFFEC]' : 'text-[#034C3C]'}>
          WISPR FLOW · VOICE ENGINE
        </span>
      </div>

      <div className="flex items-center gap-[3px] h-5">
        {heights.map((pct, idx) => (
          <span
            key={idx}
            className={`w-[2.5px] rounded-full bg-gradient-to-t from-[#EEDBFF] to-[#FFA53B] transition-all ${
              active ? 'sr-wave-animate' : 'opacity-40'
            }`}
            style={{
              height: `${pct}%`,
              animationDelay: `${idx * 75}ms`,
            }}
          />
        ))}
      </div>
    </button>
  );
};
