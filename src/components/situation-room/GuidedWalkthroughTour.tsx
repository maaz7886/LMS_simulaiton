'use client';

import React, { useState } from 'react';
import { ArrowRight, Compass, Sparkles, X } from 'lucide-react';

const TOUR_STEPS = [
  {
    title: '1. Talk to Your Startup Team',
    detail:
      'Click any teammate in the Team Roster (Founder, Priya, Arjun, or Meera) to ask questions and uncover real constraints.',
  },
  {
    title: '2. Answer Live Trainer Checkpoints',
    detail:
      'When your trainer calls a checkpoint (Lovable V1, n8n V2, or Antigravity V3), lock your MCQ choice to see the immediate consequence.',
  },
  {
    title: '3. Inspect Visuals & Save Your Build',
    detail:
      'Test Priya’s interactive prototype queue, inspect the AI architecture, and save your stage artifacts to build your Decision History.',
  },
];

interface GuidedWalkthroughTourProps {
  isOpen: boolean;
  darkMode: boolean;
  onDismiss: () => void;
}

export const GuidedWalkthroughTour: React.FC<GuidedWalkthroughTourProps> = ({
  isOpen,
  darkMode,
  onDismiss,
}) => {
  const [step, setStep] = useState(0);

  if (!isOpen) return null;

  const current = TOUR_STEPS[step];
  const isLast = step === TOUR_STEPS.length - 1;

  return (
    <div
      className={`sr-animate-pop rounded-[var(--radius-card)] border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
        darkMode
          ? 'bg-gradient-to-r from-[#161616] via-[#034C3C] to-[#161616] border-[#EEDBFF]/35 text-[#FFFFEC]'
          : 'bg-gradient-to-r from-[#034C3C] via-[#161616] to-[#034C3C] border-[#034C3C] text-[#FFFFEC]'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg bg-[#EEDBFF] text-[#161616] flex items-center justify-center shrink-0">
          <Compass className="w-4 h-4" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#EEDBFF]">
              Quick Guide · {step + 1} of {TOUR_STEPS.length}
            </span>
          </div>
          <p className="text-sm font-bold mt-0.5 text-[#FFFFEC]">{current.title}</p>
          <p className="text-xs text-[#FFFFEC]/80 mt-0.5 leading-relaxed">
            {current.detail}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {!isLast ? (
          <button
            type="button"
            onClick={() => setStep((s) => s + 1)}
            className="inline-flex items-center gap-1 h-8 px-3.5 rounded-[var(--radius-control)] bg-[#EEDBFF] hover:bg-[#FFFFEC] text-[#161616] text-xs font-semibold cursor-pointer"
          >
            Next
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setStep(0);
              onDismiss();
            }}
            className="inline-flex items-center gap-1 h-8 px-3.5 rounded-[var(--radius-control)] bg-[#FFA53B] hover:bg-[#FFFFEC] text-[#161616] text-xs font-semibold cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Got it
          </button>
        )}
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss guide"
          className="p-1.5 rounded-lg text-[#FFFFEC]/70 hover:bg-white/10 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
