import React, { useState } from 'react';
import {
  Building2,
  BadgeCheck,
  ArrowRight,
  UserCheck,
  FileText,
  BookmarkPlus,
  CheckCircle2,
  Calculator,
  Clock,
  MessageSquare,
  ChevronRight,
  ShieldAlert,
  Sparkles,
  Lock,
} from 'lucide-react';
import { CHARACTERS, LEARNER_DEFAULTS } from '../data/characters';
import { SIMULATION_DOCUMENTS, OPERATIONAL_TIMING_DATA, DocumentId } from '../data/documents';
import { COMPLAINT_TICKETS, TicketId, WorkflowStepIndex } from '../data/tickets';
import { CONCEPTUAL_MCQS } from '../data/assessments';
import { usePhase1Store } from '../store/usePhase1Store';
import { McqCard } from './McqCard';

export const Scenes1To4: React.FC = () => {
  const currentScene = usePhase1Store((s) => s.currentScene);
  const learnerName = usePhase1Store((s) => s.learnerName);
  const enteredOffice = usePhase1Store((s) => s.enteredOffice);
  const assignmentAccepted = usePhase1Store((s) => s.assignmentAccepted);
  const senderProfileViewed = usePhase1Store((s) => s.senderProfileViewed);
  const reviewedDocs = usePhase1Store((s) => s.reviewedDocs);
  const reviewedFinanceIllustration = usePhase1Store((s) => s.reviewedFinanceIllustration);
  const calculatorHours = usePhase1Store((s) => s.calculatorHours);
  const investigatedTickets = usePhase1Store((s) => s.investigatedTickets);
  const askedStepQuestions = usePhase1Store((s) => s.askedStepQuestions);
  const mcqAnswers = usePhase1Store((s) => s.mcqAnswers);
  const unlockedScenes = usePhase1Store((s) => s.unlockedScenes);

  const enterOffice = usePhase1Store((s) => s.enterOffice);
  const acceptAssignment = usePhase1Store((s) => s.acceptAssignment);
  const markSenderProfileViewed = usePhase1Store((s) => s.markSenderProfileViewed);
  const markDocReviewed = usePhase1Store((s) => s.markDocReviewed);
  const markFinanceReviewed = usePhase1Store((s) => s.markFinanceReviewed);
  const setCalculatorHours = usePhase1Store((s) => s.setCalculatorHours);
  const recordTicketStep = usePhase1Store((s) => s.recordTicketStep);
  const recordStepQuestionAsked = usePhase1Store((s) => s.recordStepQuestionAsked);
  const addInvestigationNote = usePhase1Store((s) => s.addInvestigationNote);
  const goToScene = usePhase1Store((s) => s.goToScene);

  // Scene 2 local UI state
  const [activeDoc, setActiveDoc] = useState<DocumentId>('doc_client_req');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // Scene 4 local UI state
  const [activeTicketId, setActiveTicketId] = useState<TicketId>('NS-001');
  const [activeStepIdx, setActiveStepIdx] = useState<WorkflowStepIndex>(0);
  const [activeQuestionId, setActiveQuestionId] = useState<string>('doing');

  const notifySaved = (msg: string) => {
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice(null), 2200);
  };

  if (currentScene === 1) {
    const ravi = CHARACTERS.ravi;
    return (
      <div className="space-y-5">
        {/* Welcome / Corporate Onboarding Header */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#064E3B]/10 text-[#064E3B] text-xs font-semibold">
                <Building2 className="w-3.5 h-3.5" />
                Scene 01 · Corporate Onboarding · Sahyadri Tech (Pune)
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                Welcome to Sahyadri Tech, {learnerName}
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                You have joined the <strong>Banking &amp; Financial Services</strong> department as a{' '}
                <strong>{LEARNER_DEFAULTS.designation}</strong>. Sahyadri Tech recently secured a
                6-month, $4.96M card-complaint handling contract with <strong>Northstar Bank</strong>{' '}
                (United States). Before recommending any AI or automation changes, your job in Phase 1
                is to understand the existing business, commercial model, and operational reality.
              </p>
            </div>

            {/* Employee ID Card */}
            <div className="w-full sm:w-72 rounded-2xl bg-gradient-to-br from-[#064E3B] to-[#0F766E] text-white p-4 shadow-md shrink-0">
              <div className="flex items-center justify-between border-b border-white/15 pb-2.5 mb-3">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-emerald-200 font-semibold">
                    Sahyadri Tech · ID Badge
                  </p>
                  <p className="text-sm font-bold">{learnerName}</p>
                </div>
                <BadgeCheck className="w-6 h-6 text-[#FFD43B]" />
              </div>
              <div className="space-y-1 text-xs text-emerald-50">
                <p>
                  <span className="text-emerald-200/80">Role:</span> {LEARNER_DEFAULTS.designation}
                </p>
                <p>
                  <span className="text-emerald-200/80">Dept:</span> {LEARNER_DEFAULTS.department}
                </p>
                <p>
                  <span className="text-emerald-200/80">Manager:</span> {LEARNER_DEFAULTS.reportingManager}
                </p>
                <p>
                  <span className="text-emerald-200/80">Client:</span> {LEARNER_DEFAULTS.assignedClient}
                </p>
              </div>
            </div>
          </div>

          {!enteredOffice && (
            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-4 flex-wrap">
              <p className="text-xs text-slate-500">
                Step inside the Pune delivery centre to check your inbox and meet your reporting manager.
              </p>
              <button
                type="button"
                onClick={enterOffice}
                className="px-5 py-2.5 rounded-xl bg-[#FFD43B] hover:bg-amber-300 text-slate-900 font-bold text-sm flex items-center gap-2 shadow-sm cursor-pointer transition-colors"
              >
                Enter Office
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Entered Office: Ravi Menon Assignment Notification */}
        {enteredOffice && (
          <div className="bg-white border-2 border-[#0F766E]/30 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className="w-11 h-11 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0"
                  style={{ backgroundColor: ravi.avatarBg }}
                >
                  {ravi.initials}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-bold text-slate-900">{ravi.name}</h2>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-[#064E3B] text-[10px] font-semibold">
                      New Assignment
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {ravi.role} · {ravi.department}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={markSenderProfileViewed}
                className="px-3 py-1.5 rounded-lg border border-slate-200 hover:border-[#0F766E] text-xs font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer"
              >
                <UserCheck className="w-3.5 h-3.5 text-[#0F766E]" />
                {senderProfileViewed ? 'Sender Profile Viewed' : 'View Sender Profile'}
              </button>
            </div>

            {senderProfileViewed && (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-700 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                    Experience
                  </span>
                  <span className="font-semibold">{ravi.experience}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                    Style
                  </span>
                  <span className="font-semibold">{ravi.personality}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                    Owns
                  </span>
                  <span className="font-semibold">{ravi.responsibility}</span>
                </div>
              </div>
            )}

            <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-xl p-4 text-sm text-slate-800 leading-relaxed">
              “Welcome aboard, {learnerName}. Before we ever touch automation or propose changes to
              Northstar Bank, you need to understand how our 59-person team actually operates and
              how this contract makes money. Come to my cabin—I have three client and contract briefs
              waiting for you.”
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {!assignmentAccepted ? (
                <button
                  type="button"
                  onClick={acceptAssignment}
                  className="px-5 py-2.5 rounded-xl bg-[#064E3B] hover:bg-[#053e2f] text-white font-semibold text-sm flex items-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#FFD43B]" />
                  Accept Assignment
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-100 text-[#064E3B] text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  Assignment Accepted
                </span>
              )}

              <button
                type="button"
                onClick={() => {
                  if (!assignmentAccepted) acceptAssignment();
                  goToScene(2, 'delivery_cabin');
                }}
                className="px-5 py-2.5 rounded-xl bg-[#FFD43B] hover:bg-amber-300 text-slate-900 font-bold text-sm flex items-center gap-2 cursor-pointer"
              >
                Visit Ravi&apos;s Cabin
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (currentScene === 2) {
    const ravi = CHARACTERS.ravi;
    const selectedDoc =
      SIMULATION_DOCUMENTS.find((d) => d.id === activeDoc) ?? SIMULATION_DOCUMENTS[0];
    const mcq1 = CONCEPTUAL_MCQS.find((m) => m.id === 'mcq1')!;
    const mcq2 = CONCEPTUAL_MCQS.find((m) => m.id === 'mcq2')!;
    const allDocsReviewed = reviewedDocs.length >= 3;
    const mcqsDone = mcqAnswers.mcq1?.isCorrectLatest && mcqAnswers.mcq2?.isCorrectLatest;
    const canUnlockFinance = allDocsReviewed && mcqsDone;

    return (
      <div className="space-y-5">
        {/* Ravi's Cabin Header */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0"
              style={{ backgroundColor: ravi.avatarBg }}
            >
              {ravi.initials}
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#0F766E] font-bold">
                Scene 02 · Delivery Head Cabin
              </span>
              <h2 className="text-lg font-bold text-slate-900">
                {ravi.name} — Client Context &amp; Contract Review
              </h2>
              <p className="text-xs text-slate-500">
                Review all 3 documents ({reviewedDocs.length}/3 reviewed) and answer Ravi&apos;s two
                check-in questions.
              </p>
            </div>
          </div>
          {savedNotice && (
            <span className="px-3 py-1.5 rounded-lg bg-emerald-100 text-[#064E3B] text-xs font-semibold">
              {savedNotice}
            </span>
          )}
        </div>

        {/* Document Tabs + Interactive Reader */}
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="flex flex-wrap border-b border-slate-200 bg-slate-50">
            {SIMULATION_DOCUMENTS.map((doc) => {
              const isSelected = doc.id === activeDoc;
              const isReviewed = reviewedDocs.includes(doc.id);
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => {
                    setActiveDoc(doc.id);
                    markDocReviewed(doc.id);
                  }}
                  className={`px-4 py-3 text-xs font-semibold flex items-center gap-2 border-b-2 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-white border-[#064E3B] text-[#064E3B]'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>{doc.code}: {doc.title}</span>
                  {isReviewed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                </button>
              );
            })}
          </div>

          <div className="p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  {selectedDoc.category}
                </span>
                <h3 className="text-base font-bold text-slate-900">{selectedDoc.title}</h3>
                <p className="text-xs text-slate-600 mt-0.5">{selectedDoc.summary}</p>
              </div>
              {!reviewedDocs.includes(selectedDoc.id) ? (
                <button
                  type="button"
                  onClick={() => markDocReviewed(selectedDoc.id)}
                  className="px-3 py-1.5 rounded-lg bg-[#064E3B] text-white text-xs font-semibold cursor-pointer"
                >
                  Mark Document Reviewed
                </button>
              ) : (
                <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-[#064E3B] text-[11px] font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Reviewed
                </span>
              )}
            </div>

            {/* Key Highlights with Save-to-Notes */}
            <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-4 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-900">
                Key Facts (Click to Save to Investigation Notes)
              </p>
              <div className="space-y-1.5">
                {selectedDoc.highlights.map((hl, idx) => (
                  <div
                    key={idx}
                    className="flex items-start justify-between gap-3 bg-white/80 border border-amber-200/60 rounded-lg px-3 py-2 text-xs text-slate-800"
                  >
                    <span>{hl}</span>
                    <button
                      type="button"
                      onClick={() => {
                        markDocReviewed(selectedDoc.id);
                        addInvestigationNote(selectedDoc.code, hl);
                        notifySaved('Saved highlight to Investigation Notes');
                      }}
                      className="shrink-0 text-[#0F766E] hover:text-[#064E3B] font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <BookmarkPlus className="w-3.5 h-3.5" />
                      Save
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Full Document Sections */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {selectedDoc.sections.map((sec) => (
                <div key={sec.heading} className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                  <h4 className="text-xs font-bold text-slate-900 mb-1.5">{sec.heading}</h4>
                  <ul className="space-y-1 text-xs text-slate-700 list-disc pl-4">
                    {sec.content.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* MCQs 1 & 2 */}
        <div className="space-y-4">
          <McqCard question={mcq1} />
          <McqCard question={mcq2} />
        </div>

        {/* Next Gate */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <div className="text-xs text-slate-600">
            {canUnlockFinance
              ? 'All 3 documents reviewed and both client-context checks verified. Ready to meet Vikram in Finance.'
              : 'Review all 3 documents (DOC-01 to DOC-03) and answer MCQ 1 & MCQ 2 correctly to unlock Finance.'}
          </div>
          <button
            type="button"
            disabled={!canUnlockFinance && !unlockedScenes.includes(3)}
            onClick={() => goToScene(3, 'finance_dept')}
            className={`px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-colors ${
              canUnlockFinance || unlockedScenes.includes(3)
                ? 'bg-[#FFD43B] hover:bg-amber-300 text-slate-900 cursor-pointer'
                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
            }`}
          >
            {!canUnlockFinance && !unlockedScenes.includes(3) && <Lock className="w-4 h-4" />}
            Proceed to Finance Department
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  if (currentScene === 3) {
    const vikram = CHARACTERS.vikram;
    const mcq3 = CONCEPTUAL_MCQS.find((m) => m.id === 'mcq3')!;
    const mcq4 = CONCEPTUAL_MCQS.find((m) => m.id === 'mcq4')!;
    const revenue = calculatorHours * 28;
    const cost = calculatorHours * 11;
    const grossProfit = calculatorHours * 17;
    const mcqsDone = mcqAnswers.mcq3?.isCorrectLatest && mcqAnswers.mcq4?.isCorrectLatest;
    const canUnlockFloor = reviewedFinanceIllustration && mcqsDone;

    return (
      <div className="space-y-5">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0"
              style={{ backgroundColor: vikram.avatarBg }}
            >
              {vikram.initials}
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#0F766E] font-bold">
                Scene 03 · Finance Department
              </span>
              <h2 className="text-lg font-bold text-slate-900">
                {vikram.name} — Hourly Economics &amp; Margin Model
              </h2>
              <p className="text-xs text-slate-500">
                Explore the illustrative hourly billing model before answering Vikram&apos;s commercial questions.
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-[11px] font-semibold">
            Illustrative Commercial Model
          </span>
        </div>

        {/* Interactive Hourly Economics Calculator */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Calculator className="w-5 h-5 text-[#064E3B]" />
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Illustrative Hourly Economics Calculator (Time &amp; Materials)
                </h3>
                <p className="text-xs text-slate-500">
                  Fictional classroom illustration: $28/hr client billing · $11/hr delivery cost · $17/hr gross profit.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setCalculatorHours(1000);
                markFinanceReviewed();
              }}
              className="px-3 py-1.5 rounded-lg border border-slate-200 hover:border-[#0F766E] text-xs font-semibold text-slate-700 cursor-pointer"
            >
              Set to 1,000 Hours
            </button>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>Billable Hours Delivered</span>
              <span className="font-mono text-sm text-[#064E3B] font-bold">
                {calculatorHours.toLocaleString()} hrs
              </span>
            </div>
            <input
              type="range"
              min={100}
              max={5000}
              step={100}
              value={calculatorHours}
              onChange={(e) => {
                setCalculatorHours(Number(e.target.value));
                markFinanceReviewed();
              }}
              className="w-full accent-[#064E3B] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-400">
              <span>100 hrs</span>
              <span>1,000 hrs</span>
              <span>2,500 hrs</span>
              <span>5,000 hrs</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-slate-200 p-4 bg-white">
              <p className="text-[11px] text-slate-500 font-semibold">Client Revenue ($28/hr)</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">
                ${revenue.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 bg-white">
              <p className="text-[11px] text-slate-500 font-semibold">Delivery Cost ($11/hr)</p>
              <p className="text-2xl font-bold text-rose-700 mt-1">
                ${cost.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-emerald-200 p-4 bg-emerald-50/70">
              <p className="text-[11px] text-[#064E3B] font-semibold">Gross Profit ($17/hr)</p>
              <p className="text-2xl font-bold text-[#064E3B] mt-1">
                ${grossProfit.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between flex-wrap gap-3 pt-1">
            <p className="text-xs text-slate-600">
              Notice the T&amp;M tension: under hourly billing, revenue scales directly with billable hours worked.
            </p>
            <button
              type="button"
              onClick={() => {
                markFinanceReviewed();
                addInvestigationNote(
                  'Finance (Vikram)',
                  `Illustrative T&M economics: $28/hr billing, $11/hr cost, $17/hr gross profit (${calculatorHours} hrs = $${grossProfit.toLocaleString()} GP).`
                );
                notifySaved('Saved economics summary to notes');
              }}
              className="px-3 py-1.5 rounded-lg bg-[#064E3B] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <BookmarkPlus className="w-3.5 h-3.5" />
              Save Economics to Notes
            </button>
          </div>
          {savedNotice && (
            <p className="text-xs text-[#064E3B] font-semibold">{savedNotice}</p>
          )}
        </div>

        {/* MCQs 3 & 4 */}
        <div className="space-y-4">
          <McqCard question={mcq3} />
          <McqCard question={mcq4} />
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <div className="text-xs text-slate-600">
            {canUnlockFloor
              ? 'Commercial model verified. Head to the Complaint Delivery Floor to shadow Meera.'
              : 'Interact with the calculator and answer MCQ 3 & MCQ 4 correctly to unlock the Complaint Delivery Floor.'}
          </div>
          <button
            type="button"
            disabled={!canUnlockFloor && !unlockedScenes.includes(4)}
            onClick={() => goToScene(4, 'delivery_floor')}
            className={`px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-colors ${
              canUnlockFloor || unlockedScenes.includes(4)
                ? 'bg-[#FFD43B] hover:bg-amber-300 text-slate-900 cursor-pointer'
                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
            }`}
          >
            {!canUnlockFloor && !unlockedScenes.includes(4) && <Lock className="w-4 h-4" />}
            Go to Complaint Delivery Floor
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  // Scene 4 — Complaint Delivery Floor (Meera)
  const meera = CHARACTERS.meera;
  const activeTicket =
    COMPLAINT_TICKETS.find((t) => t.id === activeTicketId) ?? COMPLAINT_TICKETS[0];
  const activeStep = activeTicket.steps[activeStepIdx];
  const activeQuestion =
    activeStep.questions.find((q) => q.id === activeQuestionId) ?? activeStep.questions[0];
  const mcq5 = CONCEPTUAL_MCQS.find((m) => m.id === 'mcq5')!;
  const exploredCount = Object.values(investigatedTickets).reduce(
    (acc, arr) => acc + arr.length,
    0
  );
  const canUnlockWorkstation = exploredCount >= 3 && Boolean(mcqAnswers.mcq5?.isCorrectLatest);

  return (
    <div className="space-y-5">
      {/* Meera Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0"
            style={{ backgroundColor: meera.avatarBg }}
          >
            {meera.initials}
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#0F766E] font-bold">
              Scene 04 · Complaint Delivery Floor
            </span>
            <h2 className="text-lg font-bold text-slate-900">
              Shadow {meera.name} — Live Complaint Walkthrough
            </h2>
            <p className="text-xs text-slate-500">
              Inspect tickets NS-001 to NS-003 across all 4 workflow steps and interview Meera.
            </p>
          </div>
        </div>
        {savedNotice && (
          <span className="px-3 py-1.5 rounded-lg bg-emerald-100 text-[#064E3B] text-xs font-semibold">
            {savedNotice}
          </span>
        )}
      </div>

      {/* Ticket Selector */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {COMPLAINT_TICKETS.map((ticket) => {
          const isPicked = ticket.id === activeTicketId;
          const stepsDone = investigatedTickets[ticket.id]?.length ?? 0;
          return (
            <button
              key={ticket.id}
              type="button"
              onClick={() => {
                setActiveTicketId(ticket.id);
                setActiveStepIdx(0);
                setActiveQuestionId('doing');
                recordTicketStep(ticket.id, 0);
              }}
              className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                isPicked
                  ? 'bg-white border-2 border-[#064E3B] shadow-sm'
                  : 'bg-white border-slate-200 hover:border-[#0F766E]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs font-mono font-bold text-[#064E3B]">{ticket.id}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                    ticket.riskLevel.includes('High')
                      ? 'bg-rose-100 text-rose-800'
                      : ticket.riskLevel === 'Medium'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-[#064E3B]'
                  }`}
                >
                  {ticket.riskLevel}
                </span>
              </div>
              <p className="text-sm font-bold text-slate-900">{ticket.category}</p>
              <p className="text-xs text-slate-500 mt-0.5">
                Amount: {ticket.amount} · {stepsDone}/4 steps viewed
              </p>
            </button>
          );
        })}
      </div>

      {/* Active Ticket + 4-Step Walkthrough */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
          <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">
            Customer Message ({activeTicket.id})
          </p>
          <p className="text-sm text-slate-800 mt-1 italic">“{activeTicket.customerMessage}”</p>
        </div>

        {/* Stepper */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {activeTicket.steps.map((st, idx) => {
            const sIdx = idx as WorkflowStepIndex;
            const isActive = activeStepIdx === sIdx;
            const isVisited = investigatedTickets[activeTicket.id]?.includes(sIdx);
            return (
              <button
                key={st.stepTitle}
                type="button"
                onClick={() => {
                  setActiveStepIdx(sIdx);
                  setActiveQuestionId('doing');
                  recordTicketStep(activeTicket.id, sIdx);
                }}
                className={`p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#064E3B] border-[#064E3B] text-white font-semibold'
                    : isVisited
                    ? 'bg-emerald-50 border-emerald-200 text-[#064E3B]'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-[#0F766E]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px]">Step {idx + 1}</span>
                  {isVisited && !isActive && <CheckCircle2 className="w-3.5 h-3.5" />}
                </div>
                <p className="mt-0.5 line-clamp-1">{st.stepTitle.replace(/^Step \d+ — /, '')}</p>
              </button>
            );
          })}
        </div>

        {/* Step Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {activeStep.fields.map((f) => (
            <div key={f.label} className="bg-slate-50 border border-slate-200 rounded-xl p-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {f.label}
              </span>
              <p className="text-xs text-slate-800 mt-0.5 font-medium">{f.value}</p>
            </div>
          ))}
        </div>

        {/* Ask Meera (4 Scripted Questions) */}
        <div className="border-t border-slate-200 pt-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
            <MessageSquare className="w-4 h-4 text-[#0F766E]" />
            Ask Meera about this step:
          </div>
          <div className="flex flex-wrap gap-2">
            {activeStep.questions.map((q) => {
              const qKey = `${activeTicket.id}_${activeStepIdx}_${q.id}`;
              const isSelected = activeQuestionId === q.id;
              const wasAsked = Boolean(askedStepQuestions[qKey]);
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    setActiveQuestionId(q.id);
                    recordTicketStep(activeTicket.id, activeStepIdx);
                    recordStepQuestionAsked(qKey);
                  }}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[#0F766E] border-[#0F766E] text-white'
                      : wasAsked
                      ? 'bg-emerald-50 border-emerald-200 text-[#064E3B]'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-[#0F766E]'
                  }`}
                >
                  {q.question}
                </button>
              );
            })}
          </div>

          <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-slate-800 leading-relaxed">
              <span className="font-bold text-[#064E3B]">Meera:</span> “{activeQuestion.answer}”
            </div>
            <button
              type="button"
              onClick={() => {
                recordStepQuestionAsked(`${activeTicket.id}_${activeStepIdx}_${activeQuestion.id}`);
                addInvestigationNote(
                  `${activeTicket.id} · Step ${activeStepIdx + 1}`,
                  activeQuestion.evidenceNote
                );
                notifySaved('Saved Meera insight to Investigation Notes');
              }}
              className="shrink-0 px-3 py-2 rounded-lg bg-[#064E3B] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <BookmarkPlus className="w-3.5 h-3.5" />
              Save to Investigation Notes
            </button>
          </div>
        </div>
      </div>

      {/* Operational Timing Data */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#0F766E]" />
            <h3 className="text-sm font-bold text-slate-900">{OPERATIONAL_TIMING_DATA.title}</h3>
          </div>
          <span className="text-xs font-mono font-bold text-[#064E3B]">
            {OPERATIONAL_TIMING_DATA.totalActiveMin}m active · {OPERATIONAL_TIMING_DATA.totalWaitingMin}m
            waiting · {OPERATIONAL_TIMING_DATA.totalElapsedMin}m total
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {OPERATIONAL_TIMING_DATA.steps.map((s) => (
            <div key={s.step} className="bg-slate-50 border border-slate-200 rounded-xl p-3">
              <p className="text-xs font-bold text-slate-900">{s.step}</p>
              <div className="mt-1.5 flex items-center justify-between text-xs">
                <span className="text-emerald-700 font-semibold">Active: {s.activeMin}m</span>
                <span className="text-amber-700 font-semibold">Wait: {s.waitingMin}m</span>
              </div>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2 text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>
            High-risk fraud exception note: <strong>NS-003 ($1,200 unauthorized)</strong> requires
            escalation under Northstar SOP-FRD-901 and cannot be auto-resolved.
          </span>
        </div>
      </div>

      {/* MCQ 5 */}
      <McqCard question={mcq5} />

      {/* Next Gate */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="text-xs text-slate-600">
          {canUnlockWorkstation
            ? 'Shadowing complete! Head to your PM Workstation to build the 4×4 As-Is Process Map.'
            : `Inspect at least 3 workflow steps (${exploredCount}/3) and answer MCQ 5 correctly, or proceed if ready.`}
        </div>
        <div className="flex items-center gap-2">
          {!canUnlockWorkstation && !unlockedScenes.includes(5) && (
            <button
              type="button"
              onClick={() => goToScene(5, 'pm_workstation')}
              className="px-4 py-2.5 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Skip Ahead to Workstation
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            disabled={!canUnlockWorkstation && !unlockedScenes.includes(5)}
            onClick={() => goToScene(5, 'pm_workstation')}
            className={`px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-colors ${
              canUnlockWorkstation || unlockedScenes.includes(5)
                ? 'bg-[#FFD43B] hover:bg-amber-300 text-slate-900 cursor-pointer'
                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
            }`}
          >
            Open PM Workstation
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
