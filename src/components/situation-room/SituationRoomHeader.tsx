'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Moon,
  Radio,
  ShieldCheck,
  Sun,
  UserCircle2,
} from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { useSituationRoom } from '@/context/SituationRoomContext';
import { isSupabaseConfigured } from '@/lib/supabase/client';

interface SituationRoomHeaderProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenProfileModal?: () => void;
  isEmbed?: boolean;
  title?: string;
  brandTheme?: 'aivalytics' | 'wispr';
}

export const SituationRoomHeader: React.FC<SituationRoomHeaderProps> = ({
  darkMode,
  onToggleDarkMode,
  onOpenProfileModal,
  isEmbed = false,
  title = 'Situation Room',
  brandTheme = 'aivalytics',
}) => {
  const { learnerProfile, isRealtimeConnected } = useSituationRoom();
  const isWispr = brandTheme === 'wispr';

  return (
    <header
      className={`sticky top-0 z-30 border-b transition-colors ${
        isWispr
          ? darkMode
            ? 'bg-[#161616]/95 border-[#034C3C] text-[#FFFFEC]'
            : 'bg-[#FFFFEC]/95 border-[#034C3C]/20 text-[#161616] backdrop-blur-md'
          : darkMode
            ? 'forest-nano border-brand-dark-border text-brand-dark-ink'
            : 'frosted-glass border-rule text-ink'
      }`}
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {!isEmbed && (
            <Link
              href="/"
              className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-[var(--radius-control)] border transition-colors ${
                darkMode
                  ? 'border-brand-dark-border text-brand-dark-ink/85 hover:bg-brand-dark-soft'
                  : 'border-rule bg-surface text-ink-2 hover:bg-paper-3'
              }`}
              title="Back to LMS Dashboard"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">LMS</span>
            </Link>
          )}
          <div className="flex items-center gap-2.5 min-w-0">
            <Logo size="sm" tone={darkMode ? 'light' : 'dark'} />
            <Link
              href="/projects"
              className={`hidden sm:inline text-xs font-semibold px-2 py-0.5 rounded-[var(--radius-control)] transition-colors ${
                darkMode
                  ? 'bg-brand-dark-soft text-brand-mint border border-brand-dark-border hover:border-brand-mint/60'
                  : 'bg-brand-mint-light text-brand-mint-text border border-brand-mint/40 hover:border-brand-mint-text/60'
              }`}
            >
              {title}
            </Link>
          </div>
          <span
            className={`hidden md:inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${
              isRealtimeConnected
                ? darkMode
                  ? 'bg-brand-mint/15 border-brand-mint/35 text-brand-mint'
                  : 'bg-brand-mint-light border-brand-mint/40 text-brand-mint-text'
                : darkMode
                  ? 'bg-brand-dark-soft border-brand-dark-border text-brand-dark-ink/70'
                  : 'bg-paper-3 border-rule text-muted'
            }`}
          >
            <Radio className="w-3 h-3" />
            {isSupabaseConfigured ? 'Supabase Live' : 'Localhost Live Sync'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/projects"
            className={`text-xs font-medium px-2.5 py-1.5 rounded-[var(--radius-control)] transition-colors ${
              darkMode
                ? 'text-brand-dark-ink/85 hover:bg-brand-dark-soft'
                : 'text-ink-2 hover:bg-paper-3'
            }`}
          >
            My Projects
          </Link>
          <Link
            href="/admin"
            className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-[var(--radius-control)] border transition-colors ${
              darkMode
                ? 'border-brand-dark-border text-brand-dark-ink hover:bg-brand-dark-soft'
                : 'border-rule bg-surface text-ink hover:bg-paper-3'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-brand-mint-text" />
            <span className="hidden sm:inline">Admin Room</span>
          </Link>

          {onOpenProfileModal && (
            <button
              type="button"
              onClick={onOpenProfileModal}
              className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-[var(--radius-control)] border transition-colors cursor-pointer ${
                darkMode
                  ? 'border-brand-dark-border bg-brand-dark-soft text-brand-dark-ink hover:border-brand-mint/50'
                  : 'border-rule bg-surface text-ink hover:bg-paper-3'
              }`}
            >
              <UserCircle2 className="w-3.5 h-3.5 text-brand-mint-text" />
              <span className="max-w-[120px] truncate">
                {learnerProfile
                  ? `${learnerProfile.fullName.split(' ')[0]} · ${learnerProfile.team}`
                  : 'Sign In'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label="Toggle theme"
            title={darkMode ? 'Switch to AIvalytics Light Mode' : 'Switch to Forest Dark Mode'}
            className={`p-1.5 rounded-[var(--radius-control)] border transition-colors cursor-pointer ${
              darkMode
                ? 'border-brand-dark-border text-brand-dark-ink hover:bg-brand-dark-soft'
                : 'border-rule bg-surface text-ink-2 hover:bg-paper-3'
            }`}
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
};
