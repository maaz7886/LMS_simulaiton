import React from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { McqOptionKey, McqQuestion } from '../data/assessments';
import { usePhase1Store } from '../store/usePhase1Store';

export const McqCard: React.FC<{ question: McqQuestion }> = ({ question }) => {
  const answer = usePhase1Store((s) => s.mcqAnswers[question.id]);
  const submitMcq = usePhase1Store((s) => s.submitMcq);

  const selected = answer?.latestAttempt ?? null;
  const isCorrect = answer?.isCorrectLatest ?? false;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#0F766E] font-bold">
            {question.title} · {question.points} pts
          </span>
          <p className="text-xs text-slate-500 mt-0.5">{question.competencyLabel}</p>
        </div>
        {answer && (
          <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
              isCorrect
                ? 'bg-emerald-100 text-[#064E3B]'
                : 'bg-amber-100 text-amber-800'
            }`}
          >
            {isCorrect
              ? answer.isCorrectFirstTry
                ? `+${question.points} pts (1st try)`
                : `+${question.points} pts (Revised)`
              : 'Revise answer'}
          </span>
        )}
      </div>

      <p className="text-sm font-semibold text-slate-900 leading-relaxed">
        {question.speaker}: “{question.prompt}”
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {(['A', 'B', 'C', 'D'] as McqOptionKey[]).map((key) => {
          const isPicked = selected === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => submitMcq(question.id, key)}
              className={`text-left p-3 rounded-xl border text-xs transition-all cursor-pointer flex items-start gap-2.5 ${
                isPicked
                  ? isCorrect
                    ? 'bg-emerald-50 border-[#064E3B] text-[#064E3B] font-semibold'
                    : 'bg-amber-50 border-amber-400 text-amber-950 font-semibold'
                  : 'bg-slate-50 border-slate-200 hover:border-[#0F766E] text-slate-800'
              }`}
            >
              <span className="w-5 h-5 rounded-md bg-white border border-slate-200 text-[11px] font-bold flex items-center justify-center shrink-0">
                {key}
              </span>
              <span className="leading-snug">{question.options[key]}</span>
            </button>
          );
        })}
      </div>

      {answer && (
        <div
          className={`p-3 rounded-xl text-xs flex items-start gap-2 ${
            isCorrect
              ? 'bg-emerald-50 border border-emerald-200 text-[#064E3B]'
              : 'bg-amber-50 border border-amber-200 text-amber-950'
          }`}
        >
          {isCorrect ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <div>
            <p className="font-semibold">
              {isCorrect ? question.correctFeedback : question.incorrectFeedback}
            </p>
            {!isCorrect && (
              <p className="text-[11px] mt-1 opacity-80">
                You may select another option to revise your understanding.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
