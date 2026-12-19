import React, { useState } from 'react';
import { Bell, CheckCircle2, GraduationCap, ShieldAlert, User } from 'lucide-react';
import { computePhase1Score, usePhase1Store } from '../store/usePhase1Store';
import { LEARNER_DEFAULTS } from '../data/characters';

export const TopBar: React.FC<{ onOpenInstructor: () => void }> = ({ onOpenInstructor }) => {
  const s = usePhase1Store();
  const score = computePhase1Score(s);
  const unreadCount = s.notifications.filter((n) => n.unread).length;
  const [showNotifs, setShowNotifs] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const progressPct = s.currentScene === 7 ? 100 : Math.min(95, Math.round(((s.unlockedScenes.length - 1) / 6) * 100));

  return (
    <header className="h-14 bg-white border-b border-slate-200 px-4 flex items-center justify-between gap-4 shrink-0 z-30">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-[#064E3B] text-[#FFD43B] flex items-center justify-center font-black text-sm tracking-tight">
          AV
        </div>
        <div className="leading-tight">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#064E3B]">
              AIValytics
            </span>
            <span className="text-slate-300">|</span>
            <span className="text-sm font-semibold text-slate-900">
              Project 01 — Northstar Bank
            </span>
          </div>
          <p className="text-[11px] text-slate-500">
            Phase 1 of 6 · Understanding the Existing Business
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Progress & Score */}
        <div className="hidden sm:flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs">
          <div>
            <span className="text-slate-500 mr-1.5">Progress</span>
            <span className="font-semibold text-[#064E3B]">{progressPct}%</span>
          </div>
          <span className="text-slate-300">|</span>
          <div>
            <span className="text-slate-500 mr-1.5">Score</span>
            <span className="font-mono font-bold text-slate-900">{score.total}/100</span>
          </div>
        </div>

        {/* Instructor Preview Button (Local Dev Controls) */}
        <button
          type="button"
          onClick={onOpenInstructor}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-[#064E3B]/40 text-xs font-medium text-slate-700 hover:text-[#064E3B] cursor-pointer"
          title="Open Instructor Mode (Local Development Controls)"
        >
          <GraduationCap className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Instructor Mode</span>
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowNotifs((v) => !v);
              setShowProfile(false);
              if (unreadCount > 0) s.markNotificationsRead();
            }}
            className="relative p-2 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-500" />
            )}
          </button>

          {showNotifs && (
            <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-lg p-3 space-y-2 z-50 text-xs">
              <div className="flex items-center justify-between pb-1 border-b border-slate-100">
                <span className="font-semibold text-slate-900">Workplace Notifications</span>
                <button
                  type="button"
                  onClick={() => setShowNotifs(false)}
                  className="text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  Close
                </button>
              </div>
              {s.notifications.length === 0 ? (
                <p className="text-slate-500 py-2">No notifications yet.</p>
              ) : (
                s.notifications.map((n) => (
                  <div key={n.id} className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 space-y-1">
                    <div className="flex justify-between font-semibold text-[#064E3B]">
                      <span>{n.from} · {n.role}</span>
                      <span className="text-[10px] text-slate-400">{n.timestamp}</span>
                    </div>
                    <p className="font-medium text-slate-800">{n.title}</p>
                    <p className="text-slate-600 leading-relaxed">{n.message}</p>
                  </div>
                ))
              )}
              {s.consequenceMessages.length > 0 && (
                <div className="pt-1 border-t border-slate-100 space-y-1">
                  <span className="text-[10px] font-semibold uppercase text-slate-400">
                    System Log
                  </span>
                  {s.consequenceMessages.slice(0, 2).map((m, i) => (
                    <div key={i} className="flex items-start gap-1.5 text-[11px] text-slate-600">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#0F766E] shrink-0 mt-0.5" />
                      <span>{m}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Learner Profile */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowProfile((v) => !v);
              setShowNotifs(false);
            }}
            className="inline-flex items-center gap-2 pl-2 pr-2.5 py-1 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <div className="w-7 h-7 rounded-full bg-[#064E3B] text-white text-xs font-bold flex items-center justify-center">
              <User className="w-3.5 h-3.5" />
            </div>
            <span className="hidden md:inline text-xs font-semibold text-slate-800">
              {s.learnerName}
            </span>
          </button>

          {showProfile && (
            <div className="absolute right-0 mt-2 w-72 bg-white border border-slate-200 rounded-xl shadow-lg p-3.5 space-y-3 z-50 text-xs">
              <div>
                <p className="font-bold text-slate-900">{s.learnerName}</p>
                <p className="text-slate-500">
                  {LEARNER_DEFAULTS.designation} · {LEARNER_DEFAULTS.company}
                </p>
                <p className="text-slate-500">
                  {LEARNER_DEFAULTS.location} · Client: {LEARNER_DEFAULTS.assignedClient}
                </p>
              </div>
              <label className="block space-y-1">
                <span className="text-[11px] font-medium text-slate-600">
                  Display Name (local fallback)
                </span>
                <input
                  type="text"
                  value={s.learnerName}
                  onChange={(e) => s.setLearnerName(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#0F766E]"
                />
              </label>
              {(s.daysLostPenalty > 0 || s.trustPenaltyPercent > 0) && (
                <div className="p-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>
                    Active consequence: -{s.daysLostPenalty}d, -{s.trustPenaltyPercent}% client trust
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
