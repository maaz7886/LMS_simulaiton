import React, { useState } from 'react';
import { ChevronRight, ChevronLeft, Lightbulb, FileCheck2, CheckSquare, UserCheck } from 'lucide-react';
import { usePhase1Store } from '../store/usePhase1Store';
import { CHARACTERS } from '../data/characters';

export const RightPanel: React.FC = () => {
  const s = usePhase1Store();
  const [collapsed, setCollapsed] = useState(false);

  const sceneInfo: Record<
    number,
    { objective: string; charId?: 'ravi' | 'vikram' | 'meera'; actions: string[]; hint: string }
  > = {
    1: {
      objective: 'Review your Sahyadri Tech onboarding card, enter the office, and accept Ravi’s assignment.',
      charId: 'ravi',
      actions: [
        !s.enteredOffice ? 'Click "Enter Office"' : 'Entered Sahyadri Tech office',
        !s.assignmentAccepted ? 'Accept Ravi Menon’s assignment' : 'Assignment accepted',
      ],
      hint: 'Check the incoming notification from Delivery Head Ravi Menon after entering the office.',
    },
    2: {
      objective: 'Review the 3 Northstar contract documents and complete MCQs 1 & 2 with Ravi Menon.',
      charId: 'ravi',
      actions: [
        `Documents reviewed: ${s.reviewedDocs.length}/3`,
        `MCQ 1 (Client Acquisition): ${s.mcqAnswers.mcq1?.latestAttempt ? 'Answered' : 'Pending'}`,
        `MCQ 2 (Staff Augmentation): ${s.mcqAnswers.mcq2?.latestAttempt ? 'Answered' : 'Pending'}`,
      ],
      hint: 'Save key highlights from DOC-01, DOC-02, and DOC-03 to your Investigation Notes.',
    },
    3: {
      objective: 'Use Vikram’s hourly economics calculator ($28 / $11 / $17) and answer MCQs 3 & 4.',
      charId: 'vikram',
      actions: [
        s.reviewedFinanceIllustration ? 'Calculator explored' : 'Explore billable hours slider',
        `MCQ 3 (Gross Profit): ${s.mcqAnswers.mcq3?.latestAttempt ? 'Answered' : 'Pending'}`,
        `MCQ 4 (Business Model Pressure): ${s.mcqAnswers.mcq4?.latestAttempt ? 'Answered' : 'Pending'}`,
      ],
      hint: 'Set billable hours to 1,000 and then 500 on the slider to observe revenue impact.',
    },
    4: {
      objective: 'Shadow Meera across all 3 complaint tickets (NS-001, NS-002, NS-003) and answer MCQ 5.',
      charId: 'meera',
      actions: [
        `NS-001 Duplicate ($100): ${(s.investigatedTickets['NS-001']?.length ?? 0)}/4 steps`,
        `NS-002 Delayed Refund ($250): ${(s.investigatedTickets['NS-002']?.length ?? 0)}/4 steps`,
        `NS-003 Unauthorized ($1,200): ${(s.investigatedTickets['NS-003']?.length ?? 0)}/4 steps`,
        `MCQ 5 (SOP Governance): ${s.mcqAnswers.mcq5?.latestAttempt ? 'Answered' : 'Pending'}`,
      ],
      hint: 'Ask Meera all 4 investigation questions at each step and save useful notes.',
    },
    5: {
      objective: 'Complete all 16 cells of the 4×4 As-Is Process Map at your PM Workstation.',
      actions: [
        s.processMapSubmitted ? `Submitted (${s.processMapScore}/40 pts)` : 'Complete 4 rows × 4 columns & submit',
      ],
      hint: 'Use your investigation notes from Meera’s floor to map Owner and Bottlenecks accurately.',
    },
    6: {
      objective: 'Present your findings to Ravi Menon and complete Managerial Decisions 1, 2, and 3.',
      charId: 'ravi',
      actions: [
        `Decision 1 (Time Analysis): ${s.decisionAnswers.dec1?.latestAttempt ? 'Done' : 'Pending'}`,
        `Decision 2 (Human Judgment): ${s.decisionAnswers.dec2?.latestAttempt ? 'Done' : 'Pending'}`,
        `Decision 3 (Automation Opportunity): ${s.decisionAnswers.dec3?.latestAttempt ? 'Done' : 'Pending'}`,
      ],
      hint: 'Compare active effort (17m) vs. waiting time (165m), especially the 120m policy wait.',
    },
    7: {
      objective: 'Phase 1 Complete — Review your Current State Process Assessment & wait for your instructor.',
      charId: 'ravi',
      actions: ['Download PDF Deliverable', 'Wait for Instructor to introduce Phase 2'],
      hint: 'Phase 2 remains locked until your instructor introduces the next assignment.',
    },
  };

  const info = sceneInfo[s.currentScene] ?? sceneInfo[1];
  const relChar = info.charId ? CHARACTERS[info.charId] : null;

  if (collapsed) {
    return (
      <aside className="w-10 bg-white border-l border-slate-200 flex flex-col items-center py-3 shrink-0">
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
          title="Expand Context Panel"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </aside>
    );
  }

  return (
    <aside className="w-72 lg:w-80 bg-white border-l border-slate-200 flex flex-col overflow-y-auto shrink-0">
      <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Situation Context
        </span>
        <button
          type="button"
          onClick={() => setCollapsed(true)}
          className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
          title="Collapse Panel"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 space-y-4 text-xs">
        {/* Current Objective */}
        <div className="p-3 rounded-xl bg-[#064E3B] text-white space-y-1">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#FFD43B] block">
            Current Objective
          </span>
          <p className="leading-relaxed font-medium">{info.objective}</p>
        </div>

        {/* Relevant Character */}
        {relChar && (
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center gap-2 text-slate-500 font-semibold uppercase text-[10px]">
              <UserCheck className="w-3.5 h-3.5 text-[#0F766E]" />
              <span>Relevant Contact</span>
            </div>
            <div className="flex items-center gap-2.5">
              <div
                className="w-9 h-9 rounded-full text-white font-bold text-xs flex items-center justify-center shrink-0"
                style={{ backgroundColor: relChar.avatarBg }}
              >
                {relChar.initials}
              </div>
              <div>
                <p className="font-bold text-slate-900">{relChar.name}</p>
                <p className="text-[11px] text-slate-600">{relChar.role}</p>
              </div>
            </div>
            <p className="text-[11px] text-slate-600">{relChar.responsibility}</p>
          </div>
        )}

        {/* Pending Actions */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-slate-500">
            <CheckSquare className="w-3.5 h-3.5 text-[#064E3B]" />
            <span>Pending Actions</span>
          </div>
          <ul className="space-y-1.5">
            {info.actions.map((a) => (
              <li
                key={a}
                className="px-2.5 py-2 rounded-lg bg-slate-50 border border-slate-100 text-slate-700"
              >
                {a}
              </li>
            ))}
          </ul>
        </div>

        {/* Available Evidence */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase text-slate-500">
            <span className="flex items-center gap-1.5">
              <FileCheck2 className="w-3.5 h-3.5 text-[#0F766E]" />
              Available Evidence
            </span>
            <span className="font-mono text-[#064E3B]">{s.investigationNotes.length}</span>
          </div>
          {s.investigationNotes.length === 0 ? (
            <p className="text-[11px] text-slate-400">
              Save highlights from documents and Meera’s workflow to build evidence.
            </p>
          ) : (
            <div className="space-y-1.5 max-h-40 overflow-y-auto">
              {s.investigationNotes.slice(0, 4).map((n) => (
                <div key={n.id} className="p-2 rounded-lg bg-emerald-50/70 border border-emerald-100 text-[11px] text-slate-700">
                  <span className="font-semibold text-[#064E3B] block">{n.source}</span>
                  {n.text}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Contextual Hint */}
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-1 text-amber-950">
          <div className="flex items-center gap-1.5 font-bold text-[11px]">
            <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
            <span>Contextual Hint</span>
          </div>
          <p className="text-[11px] leading-relaxed">{info.hint}</p>
        </div>
      </div>
    </aside>
  );
};
