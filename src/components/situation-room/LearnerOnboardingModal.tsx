'use client';

import React, { useState } from 'react';
import { X, Users, Compass, Mail, User } from 'lucide-react';
import {
  ExperienceTrack,
  LearnerProfile,
  TeamNumber,
} from '@/types/situationRoom';

const TEAMS: TeamNumber[] = [
  'Team 1',
  'Team 2',
  'Team 3',
  'Team 4',
  'Team 5',
  'Team 6',
];

const TRACKS: { value: ExperienceTrack; label: string; sub: string }[] = [
  { value: 'Explore', label: 'Explore', sub: '0–2 yrs' },
  { value: 'Grow', label: 'Grow', sub: '2–7 yrs' },
  { value: 'Lead', label: 'Lead', sub: '7+ yrs' },
];

interface LearnerOnboardingModalProps {
  isOpen: boolean;
  initialProfile: LearnerProfile | null;
  darkMode: boolean;
  requireCompletion?: boolean;
  onClose: () => void;
  onSave: (profile: LearnerProfile) => void;
}

export const LearnerOnboardingModal: React.FC<LearnerOnboardingModalProps> = ({
  isOpen,
  initialProfile,
  darkMode,
  requireCompletion = false,
  onClose,
  onSave,
}) => {
  const [fullName, setFullName] = useState(initialProfile?.fullName || '');
  const [email, setEmail] = useState(initialProfile?.email || '');
  const [team, setTeam] = useState<TeamNumber>(initialProfile?.team || 'Team 1');
  const [track, setTrack] = useState<ExperienceTrack>(
    initialProfile?.track || 'Grow'
  );
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) {
      setError('Please enter both your Full Name and Email.');
      return;
    }
    setError('');
    onSave({
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      team,
      track,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div
        className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${
          darkMode
            ? 'bg-zinc-950 border-zinc-800 text-zinc-100'
            : 'bg-surface border-rule text-ink'
        }`}
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-emerald-500 mb-1">
              Fellow Onboarding
            </span>
            <h2 className="text-lg font-semibold tracking-tight">
              Enter the Situation Room
            </h2>
            <p
              className={`text-xs mt-1 ${
                darkMode ? 'text-zinc-400' : 'text-muted'
              }`}
            >
              Your name, team, and track appear live on the Instructor Control Room.
            </p>
          </div>
          {!requireCompletion && (
            <button
              type="button"
              onClick={onClose}
              className={`p-1.5 rounded-lg ${
                darkMode
                  ? 'text-zinc-400 hover:bg-zinc-900'
                  : 'text-muted hover:bg-paper-3'
              }`}
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {error && (
          <div className="mb-4 p-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1.5">Full Name</label>
            <div className="relative">
              <User className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                required
                placeholder="Alex Morgan"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={`w-full h-10 pl-9 pr-3 text-sm rounded-lg border outline-none transition-colors ${
                  darkMode
                    ? 'bg-zinc-900 border-zinc-800 text-zinc-100 focus:border-emerald-500'
                    : 'bg-paper-2 border-rule-2 text-ink focus:border-emerald-600'
                }`}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1.5">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                required
                placeholder="alex@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full h-10 pl-9 pr-3 text-sm rounded-lg border outline-none transition-colors ${
                  darkMode
                    ? 'bg-zinc-900 border-zinc-800 text-zinc-100 focus:border-emerald-500'
                    : 'bg-paper-2 border-rule-2 text-ink focus:border-emerald-600'
                }`}
              />
            </div>
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium mb-1.5">
              <Users className="w-3.5 h-3.5 text-emerald-500" />
              Team
            </label>
            <div className="grid grid-cols-3 gap-2">
              {TEAMS.map((t) => {
                const selected = team === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTeam(t)}
                    className={`h-9 text-xs font-medium rounded-lg border transition-colors ${
                      selected
                        ? 'bg-emerald-500 text-zinc-950 border-emerald-500 font-semibold'
                        : darkMode
                          ? 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                          : 'bg-paper-2 border-rule text-ink-2 hover:bg-paper-3'
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium mb-1.5">
              <Compass className="w-3.5 h-3.5 text-emerald-500" />
              Experience Track
            </label>
            <div className="grid grid-cols-3 gap-2">
              {TRACKS.map((item) => {
                const selected = track === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setTrack(item.value)}
                    className={`p-2 rounded-lg border text-left transition-colors ${
                      selected
                        ? 'bg-emerald-500/15 border-emerald-500 text-emerald-500'
                        : darkMode
                          ? 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                          : 'bg-paper-2 border-rule text-ink-2 hover:bg-paper-3'
                    }`}
                  >
                    <p className="text-xs font-semibold">{item.label}</p>
                    <p
                      className={`text-[11px] ${
                        selected
                          ? 'text-emerald-400'
                          : darkMode
                            ? 'text-zinc-400'
                            : 'text-muted'
                      }`}
                    >
                      {item.sub}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            className="w-full h-10 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm transition-colors cursor-pointer"
          >
            Join Simulation
          </button>
        </form>
      </div>
    </div>
  );
};
