import React from 'react';
import { motion } from 'framer-motion';

/** Shared look for the Phase 1 experience: portraits, score ring, buttons. */

export type CastId = 'ravi' | 'vikram' | 'meera' | 'anjali' | 'ankit' | 'sneha' | 'kavita' | 'imran' | 'you';

interface CastMember {
  name: string;
  role: string;
  bg: string;
  skin: string;
  hair: string;
  shirt: string;
  style: 'short' | 'bun' | 'parted';
  glasses?: boolean;
}

export const CAST: Record<CastId, CastMember> = {
  ravi: {
    name: 'Ravi Menon',
    role: 'Delivery Head',
    bg: '#FFE7A3',
    skin: '#c98e66',
    hair: '#2a2523',
    shirt: '#0B3B2E',
    style: 'parted',
    glasses: true,
  },
  vikram: {
    name: 'Vikram Shah',
    role: 'Finance Lead',
    bg: '#C9E4FF',
    skin: '#e0a57e',
    hair: '#17181c',
    shirt: '#1e3a8a',
    style: 'short',
  },
  meera: {
    name: 'Meera Iyer',
    role: 'Senior Complaint Analyst',
    bg: '#FFD6CC',
    skin: '#d99a74',
    hair: '#231815',
    shirt: '#9a3412',
    style: 'bun',
  },
  anjali: {
    name: 'Anjali Mehta',
    role: 'COO, Northstar Bank (client)',
    bg: '#E9DDFF',
    skin: '#E3B699',
    hair: '#1F2937',
    shirt: '#7C2D12',
    style: 'bun',
    glasses: true,
  },
  ankit: {
    name: 'Ankit Rao',
    role: 'Technical Lead',
    bg: '#D3F0D9',
    skin: '#c98e66',
    hair: '#111827',
    shirt: '#334155',
    style: 'short',
    glasses: true,
  },
  sneha: {
    name: 'Sneha Joshi',
    role: 'Compliance & Risk Lead',
    bg: '#FBE4F0',
    skin: '#e0a57e',
    hair: '#3f2a1d',
    shirt: '#6b21a8',
    style: 'bun',
  },
  kavita: {
    name: 'Kavita Desai',
    role: 'Head of Card Ops, Northstar (client)',
    bg: '#FFE9C7',
    skin: '#c98e66',
    hair: '#1f1a17',
    shirt: '#9d174d',
    style: 'bun',
  },
  imran: {
    name: 'Imran Shaikh',
    role: 'Fraud Lead, Northstar (client)',
    bg: '#DCE7FF',
    skin: '#b9805a',
    hair: '#101010',
    shirt: '#374151',
    style: 'short',
  },
  you: {
    name: 'You',
    role: 'Product & Project Manager',
    bg: '#CDF5E4',
    skin: '#d99a74',
    hair: '#27272a',
    shirt: '#0F766E',
    style: 'short',
  },
};

export const Portrait: React.FC<{
  who: CastId;
  size?: number;
  className?: string;
  skin?: string;
  hair?: string;
  shirt?: string;
}> = ({ who, size = 48, className = '', skin, hair, shirt }) => {
  const c = CAST[who];
  const s = skin ?? c.skin;
  const h = hair ?? c.hair;
  const t = shirt ?? c.shirt;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={`shrink-0 rounded-2xl ${className}`}
      style={{ background: c.bg }}
      role="img"
      aria-label={c.name}
    >
      {c.style === 'bun' && <circle cx="32" cy="11" r="7" fill={h} />}
      <path d="M10 64c2-13 11-18 22-18s20 5 22 18z" fill={t} />
      <path d="M27 38h10v10c-3 3-7 3-10 0z" fill={s} />
      <ellipse cx="32" cy="29" rx="13" ry="14" fill={s} />
      {c.style === 'short' && <path d="M19 28c-1-11 6-16 13-16s15 4 13 16c-2-6-5-8-9-8-5 2-11 2-15 1z" fill={h} />}
      {c.style === 'parted' && <path d="M19 29c-2-12 7-18 15-17 7 0 13 6 11 17-2-7-4-9-8-10-3 3-11 5-18 3z" fill={h} />}
      {c.style === 'bun' && <path d="M18 34c-4-16 5-22 14-22s18 6 14 22c-2-6-2-10-5-13-6 3-13 3-19 1-2 3-3 7-4 12z" fill={h} />}
      <circle cx="27" cy="30" r="1.6" fill="#1c1917" />
      <circle cx="37" cy="30" r="1.6" fill="#1c1917" />
      {c.glasses && (
        <g fill="none" stroke="#1c1917" strokeWidth="1.3">
          <rect x="22.5" y="26.5" width="9" height="7" rx="2.5" />
          <rect x="33" y="26.5" width="9" height="7" rx="2.5" />
          <path d="M31.5 29h1.5" />
        </g>
      )}
      <path d="M28 36c2.4 2 5.6 2 8 0" fill="none" stroke="#7c2d12" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
};

export const ScoreRing: React.FC<{ value: number; size?: number; stroke?: number; dark?: boolean; label?: string }> = ({
  value,
  label,
  size = 56,
  stroke = 6,
  dark = true,
}) => {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} stroke={dark ? 'rgba(255,255,255,0.12)' : '#E3EAE6'} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          stroke="#FFD43B"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct / 100)}
          style={{ transition: 'stroke-dashoffset 600ms ease' }}
        />
      </svg>
      <div
        className={`absolute inset-0 flex items-center justify-center font-extrabold tabular-nums ${dark ? 'text-white' : 'text-[#0B1F19]'}`}
        style={{ fontSize: size * 0.3 }}
      >
        {label ?? value}
      </div>
    </div>
  );
};

export const primaryBtn = (enabled: boolean) =>
  `inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition-all ${
    enabled
      ? 'bg-[#FFD43B] text-[#0B1F19] shadow-[0_8px_24px_-8px_rgba(255,190,0,0.7)] hover:-translate-y-0.5 hover:bg-[#ffdc5c] active:translate-y-0 cursor-pointer'
      : 'bg-[#E8EDEA] text-[#8a9a92] cursor-not-allowed'
  }`;

export const card = 'rounded-2xl border border-[#E3EAE6] bg-white shadow-[0_1px_2px_rgba(11,31,25,0.04)]';

export const eyebrow = 'text-[11px] font-bold uppercase tracking-[0.14em] text-[#0F766E]';

/** The person who asked answers back. No grade, just what they make of it. */
export const Reaction: React.FC<{ who: CastId; ok: boolean; text: string; retry?: boolean }> = ({ who, ok, text, retry = true }) => (
  <motion.div
    key={text}
    initial={{ opacity: 0, x: -14 }}
    animate={{ opacity: 1, x: 0 }}
    className={`flex items-start gap-3 rounded-2xl p-3 ${ok ? 'bg-[#EAF9F0] text-[#0B3B2E]' : 'bg-[#FFF7E8] text-[#7c4a03]'}`}
  >
    <Portrait who={who} size={40} />
    <div className="min-w-0 flex-1">
      <p className="text-[11px] font-bold uppercase tracking-wider">
        {CAST[who].name.split(' ')[0]} {ok ? 'is with you' : 'pushes back'}
      </p>
      <p className="text-[13px] font-semibold leading-snug">{text}</p>
      {!ok && retry && <p className="mt-1 text-xs">Have another go.</p>}
    </div>
  </motion.div>
);
