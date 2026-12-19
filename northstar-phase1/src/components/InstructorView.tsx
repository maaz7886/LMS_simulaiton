import React, { useState } from 'react';
import {
  ShieldCheck,
  Unlock,
  PauseCircle,
  PlayCircle,
  Award,
  RotateCcw,
  Download,
  Lock,
  Eye,
  X,
} from 'lucide-react';
import { CONCEPTUAL_MCQS, MANAGERIAL_DECISIONS, PROCESS_MAP_ROWS } from '../data/assessments';
import { COMPLAINT_TICKETS } from '../data/tickets';
import { SceneId, usePhase1Store, computePhase1Score } from '../store/usePhase1Store';

export const InstructorView: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const state = usePhase1Store();
  const score = computePhase1Score(state);
  const [tab, setTab] = useState<'controls' | 'keys' | 'submissions'>('controls');

  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ ...state, computedScore: score }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `instructor_inspector_${state.learnerName.replace(/\s+/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-5">
      {/* Header */}
      <div className="bg-slate-900 text-white rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#FFD43B] text-slate-900 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold">
                Instructor Mode — Local Dev &amp; Facilitator Inspector
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-amber-400/20 text-[#FFD43B] text-[10px] font-mono font-bold">
                LOCAL PROTOTYPE ONLY
              </span>
            </div>
            <p className="text-xs text-slate-300">
              Learner: {state.learnerName} · Current Scene: 0{state.currentScene} · Score:{' '}
              {score.total}/100 ({score.band})
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
        >
          <X className="w-4 h-4" />
          Exit Instructor Mode
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'controls', label: 'Session Controls & Scene Jump' },
          { id: 'keys', label: 'Hidden Answer Keys & Ticket Scripts' },
          { id: 'submissions', label: 'Learner Submission Inspector' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as 'controls' | 'keys' | 'submissions')}
            className={`px-4 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
              tab === t.id
                ? 'bg-[#064E3B] border-[#064E3B] text-white'
                : 'bg-white border-slate-200 text-slate-700 hover:border-[#0F766E]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'controls' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Scene Unlock & Preview */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Unlock &amp; Jump to Scene (1–7)</h2>
            <p className="text-xs text-slate-500">
              Preview any Phase 1 scene immediately for live cohort walkthroughs.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {([1, 2, 3, 4, 5, 6, 7] as SceneId[]).map((sc) => (
                <button
                  key={sc}
                  type="button"
                  onClick={() => {
                    state.instructorUnlockScene(sc);
                    onClose();
                  }}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                    state.currentScene === sc
                      ? 'bg-[#064E3B] border-[#064E3B] text-white'
                      : 'bg-slate-50 border-slate-200 hover:border-[#0F766E] text-slate-800'
                  }`}
                >
                  <Unlock className="w-3.5 h-3.5" />
                  Scene 0{sc}
                </button>
              ))}
            </div>
          </div>

          {/* Cohort Controls & Phase 2 Lock */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-slate-900">Facilitator Controls</h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={state.instructorTogglePause}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                  state.paused
                    ? 'bg-emerald-100 text-[#064E3B]'
                    : 'bg-amber-100 text-amber-900'
                }`}
              >
                {state.paused ? (
                  <>
                    <PlayCircle className="w-4 h-4" />
                    Resume Learner View
                  </>
                ) : (
                  <>
                    <PauseCircle className="w-4 h-4" />
                    Pause Simulation
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  state.instructorPreviewCompletion();
                  onClose();
                }}
                className="px-4 py-2 rounded-xl bg-[#0F766E] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Award className="w-4 h-4" />
                Preview Scene 07 Completion
              </button>

              <button
                type="button"
                onClick={exportJson}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Export JSON
              </button>

              <button
                type="button"
                onClick={state.resetSimulation}
                className="px-4 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Reset Simulation
              </button>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2 text-xs text-slate-700">
              <Lock className="w-4 h-4 text-[#064E3B] shrink-0" />
              <span>
                <strong>Phase 2 Status:</strong>{' '}
                {state.phase2Locked ? 'Locked (Phase 1 Only Scope)' : 'Unlocked'}
              </span>
            </div>
          </div>
        </div>
      )}

      {tab === 'keys' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Conceptual MCQs (25 pts)</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {CONCEPTUAL_MCQS.map((m) => (
                <div key={m.id} className="border border-slate-200 rounded-xl p-3 text-xs space-y-1">
                  <p className="font-bold text-[#064E3B]">
                    {m.title} · Correct: {m.correct} ({m.points} pts)
                  </p>
                  <p className="text-slate-700">{m.prompt}</p>
                  <p className="text-slate-500">Key: {m.options[m.correct]}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-slate-900">
              4 × 4 Process Map Hidden Answer Key (40 pts)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {PROCESS_MAP_ROWS.map((r) => (
                <div key={r.key} className="border border-slate-200 rounded-xl p-3 text-xs space-y-1">
                  <p className="font-bold text-[#0F766E]">{r.label}</p>
                  <p>
                    <strong>Task:</strong> {r.answerKey.exactTask}
                  </p>
                  <p>
                    <strong>Info:</strong> {r.answerKey.requiredInfo}
                  </p>
                  <p>
                    <strong>Owner:</strong> {r.answerKey.owner}
                  </p>
                  <p>
                    <strong>Bottleneck:</strong> {r.answerKey.bottlenecks}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-slate-900">
              Managerial Decisions (20 pts) &amp; Tickets Summary
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {MANAGERIAL_DECISIONS.map((d) => (
                <div key={d.id} className="border border-slate-200 rounded-xl p-3 text-xs space-y-1">
                  <p className="font-bold text-[#064E3B]">
                    {d.title} · Correct: {d.correct} ({d.points} pts)
                  </p>
                  <p className="text-slate-700">{d.options[d.correct]}</p>
                </div>
              ))}
            </div>
            <div className="text-xs text-slate-600 pt-1">
              Tickets loaded: {COMPLAINT_TICKETS.map((t) => `${t.id} (${t.amount})`).join(' · ')}
            </div>
          </div>
        </div>
      )}

      {tab === 'submissions' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Eye className="w-4 h-4 text-[#0F766E]" />
              Live Learner Submission Inspector
            </h2>
            <span className="text-xs font-mono font-bold text-[#064E3B]">
              Total: {score.total}/100 ({score.band})
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-slate-500">MCQs</span>
              <p className="font-bold text-base">{score.mcqPoints} / 25</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-slate-500">Investigation</span>
              <p className="font-bold text-base">{score.invPoints} / 15</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-slate-500">Process Map</span>
              <p className="font-bold text-base">{score.processPoints} / 40</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-slate-500">Decisions</span>
              <p className="font-bold text-base">{score.decisionPoints} / 20</p>
            </div>
          </div>
          <div className="text-xs text-slate-600 space-y-1">
            <p>
              <strong>Docs Reviewed:</strong> {state.reviewedDocs.join(', ') || 'None'}
            </p>
            <p>
              <strong>Notes Saved:</strong> {state.investigationNotes.length}
            </p>
            <p>
              <strong>Skipped Shadowing Penalty:</strong>{' '}
              {state.skippedShadowingPenaltyApplied
                ? `Yes (-${state.daysLostPenalty}d, -${state.trustPenaltyPercent}% trust)`
                : 'No'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
