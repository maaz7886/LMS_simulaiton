import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileSpreadsheet,
  NotebookPen,
  PauseCircle,
  Phone,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import {
  PHASE8_ACCEPTANCE_ITEMS,
  PHASE8_BENEFITS_OBJECTIVES,
  PHASE8_CERTIFICATION_AREAS,
  PHASE8_COMMERCIAL_MODELS,
  PHASE8_DEFENSE_QUESTIONS,
  PHASE8_EXEC_SLIDES,
  PHASE8_HANDOVER_ITEMS,
  PHASE8_MCQS,
  Phase8McqOptionKey,
} from '../data/northstarPhase8Data';
import {
  AcceptanceStatus,
  BenefitStatus,
  computeNorthstarFinalAssessment,
  computePhase8Totals,
  useNorthstarPhase8Store,
} from '../store/useNorthstarPhase8Store';
import { useSimulationStore } from '../store/useSimulationStore';
import {
  downloadNorthstarCapstonePortfolioPdf,
  downloadNorthstarPhase8Pdf,
} from '../utils/northstarPhase8Pdf';
import { formatClock, useGameStore } from '../store/useGameStore';
import { Confetti } from './phase1/GameLayer';
import { CAST, CastId, Portrait, Reaction, ScoreRing, card, eyebrow, primaryBtn } from './phase1/ui';
import { actionBarClass } from './game/actionBar';

const SPEAKERS: Record<string, CastId> = {
  'Kavita Desai': 'kavita',
  'Imran Shaikh': 'imran',
  'Ravi Menon': 'ravi',
  'Vikram Shah': 'vikram',
  'Meera Iyer': 'meera',
  'Anjali Mehta': 'anjali',
  'Ankit Rao': 'ankit',
  'Sneha Joshi': 'sneha',
};

const field = 'rounded-xl border-2 border-[#E3EAE6] bg-white px-2.5 py-1.5 outline-none focus:border-[#0F766E]';
const tile = `${card} p-3`;

/** The asker answers back. Speakers without a portrait get the same card with initials. */
const Answer: React.FC<{ speaker: string; ok: boolean; text: string }> = ({ speaker, ok, text }) => {
  const who = SPEAKERS[speaker];
  if (who) return <Reaction who={who} ok={ok} text={text} />;
  const room = speaker === 'Boardroom';
  return (
    <motion.div
      key={text}
      initial={{ opacity: 0, x: -14 }}
      animate={{ opacity: 1, x: 0 }}
      className={`flex items-start gap-3 rounded-2xl p-3 ${ok ? 'bg-[#EAF9F0] text-[#0B3B2E]' : 'bg-[#FFF7E8] text-[#7c4a03]'}`}
    >
      <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#0B1F19] text-xs font-extrabold text-[#FFD43B]">
        {room ? <Users className="h-4 w-4" /> : speaker.split(' ').map((w) => w[0]).join('')}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-bold uppercase tracking-wider">
          {room ? 'The boardroom' : speaker.split(' ')[0]} {ok ? 'is with you' : 'pushes back'}
        </p>
        <p className="text-[13px] font-semibold leading-snug">{text}</p>
        {!ok && <p className="mt-1 text-xs">Have another go.</p>}
      </div>
    </motion.div>
  );
};

const Phase8McqBlock: React.FC<{ q: (typeof PHASE8_MCQS)[number] }> = ({ q }) => {
  const ans = useNorthstarPhase8Store((s) => s.mcqAnswers?.[q.id]);
  const submitMcq = useNorthstarPhase8Store((s) => s.submitMcq);
  const picked = ans?.selected;
  const ok = Boolean(ans?.isCorrectLatest);

  return (
    <div className={`${card} space-y-3 p-4`}>
      <span className={eyebrow}>Your call · {q.title}</span>
      <p className="text-[15px] font-bold leading-snug text-[#0B1F19]">
        {q.speaker}: “{q.prompt}”
      </p>
      <div className="space-y-2">
        {(['A', 'B', 'C', 'D'] as Phase8McqOptionKey[]).map((key) => {
          const isSel = picked === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => submitMcq(q.id, key)}
              aria-pressed={isSel}
              className={`group flex w-full cursor-pointer items-center gap-3 rounded-xl border-2 p-3 text-left text-[13px] leading-snug transition-all ${
                isSel
                  ? ok
                    ? 'border-[#16a34a] bg-[#EAF9F0] font-semibold text-[#0B3B2E]'
                    : 'border-[#f59e0b] bg-[#FFF7E8] font-semibold text-[#7c4a03]'
                  : 'border-[#E3EAE6] bg-white text-[#23352d] hover:-translate-y-px hover:border-[#0F766E] hover:shadow-md'
              }`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                  isSel
                    ? ok
                      ? 'bg-[#16a34a] text-white'
                      : 'bg-[#f59e0b] text-white'
                    : 'bg-[#F1F5F3] text-[#5b6b64] group-hover:bg-[#0F766E] group-hover:text-white'
                }`}
              >
                {isSel && ok ? <Check className="h-4 w-4" strokeWidth={3} /> : key}
              </span>
              <span>{q.options[key]}</span>
            </button>
          );
        })}
      </div>
      {ans && picked && (
        <Answer speaker={q.speaker} ok={ok} text={ok ? q.correctFeedback : q.optionExplanations[picked]} />
      )}
    </div>
  );
};

export const NorthstarPhase8Overlay: React.FC = () => {
  const activeProject = useSimulationStore((s) => s.activeProject);
  const learnerName = useSimulationStore((s) => s.playerCustomization.displayName) || 'PM Learner';
  const interactWithCharacter = useSimulationStore((s) => s.interactWithCharacter);

  const p8 = useNorthstarPhase8Store();
  const totals = computePhase8Totals(p8);
  const finalAssessment = computeNorthstarFinalAssessment(learnerName);

  // Game layer state, read only: the clock is theatre and never gates anything.
  const menuOpen = useGameStore((s) => s.menuOpen);
  const dialogueOpen = useSimulationStore((s) => Boolean(s.activeDialogueNodeId));
  const remaining = useGameStore((s) => s.runs[8]?.remaining);

  const [newNote, setNewNote] = useState('');
  const [copiedLms, setCopiedLms] = useState(false);
  const [pillTopOffset, setPillTopOffset] = useState(124);

  useEffect(() => {
    if (typeof window === 'undefined' || activeProject !== 'northstar' || !p8.phase8Active) return;
    const measureHud = () => {
      const topBar = document.querySelector('[data-hud-top-bar]');
      const obj = document.querySelector('[data-testid="hud-current-objective"]');
      let maxBottom = 0;
      if (topBar) maxBottom = Math.max(maxBottom, topBar.getBoundingClientRect().bottom);
      if (obj) maxBottom = Math.max(maxBottom, obj.getBoundingClientRect().bottom);
      setPillTopOffset(maxBottom > 0 ? Math.ceil(maxBottom + 12) : 124);
    };
    measureHud();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measureHud) : null;
    const topBar = document.querySelector('[data-hud-top-bar]');
    const obj = document.querySelector('[data-testid="hud-current-objective"]');
    if (ro && topBar) ro.observe(topBar);
    if (ro && obj) ro.observe(obj);
    window.addEventListener('resize', measureHud);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measureHud);
    };
  }, [activeProject, p8.phase8Active, p8.scene, menuOpen]);

  const s2Mcqs = PHASE8_MCQS.filter((m) => m.scene === 2);
  const s3Mcqs = PHASE8_MCQS.filter((m) => m.scene === 3);
  const s4Mcqs = PHASE8_MCQS.filter((m) => m.scene === 4);
  const s5Mcqs = PHASE8_MCQS.filter((m) => m.scene === 5);
  const s6Mcqs = PHASE8_MCQS.filter((m) => m.scene === 6);
  const s7Mcqs = PHASE8_MCQS.filter((m) => m.scene === 7);
  const s8Mcqs = PHASE8_MCQS.filter((m) => m.scene === 8);
  const allMcqsDone = (list: typeof PHASE8_MCQS) =>
    list.every((m) => Boolean(p8.mcqAnswers?.[m.id]?.isCorrectLatest));

  if (activeProject !== 'northstar' || !p8.phase8Active) return null;

  const handleNextStep = () => {
    const map: Record<number, () => void> = {
      1: () => {
        interactWithCharacter('ravi');
        p8.openDrawer('final_review');
      },
      2: () => p8.openDrawer('benefits_realization'),
      3: () => p8.openDrawer('project_acceptance'),
      4: () => p8.openDrawer('op_handover'),
      5: () => p8.openDrawer('retrospective'),
      6: () => {
        interactWithCharacter('arjun');
        p8.openDrawer('commercial_review');
      },
      7: () => p8.openDrawer('exec_presentation'),
      8: () => p8.openDrawer('competency_dashboard'),
      9: () => p8.openDrawer('final_completion'),
    };
    (map[p8.scene] ?? map[1])();
  };

  const nextLabels: Record<number, string> = {
    1: 'Final Client Review (Boardroom)',
    2: 'Benefits Realization',
    3: 'Final Project Acceptance',
    4: 'Operational Handover',
    5: 'Project Retrospective',
    6: 'Commercial & Contract Review',
    7: 'Executive Presentation Builder',
    8: 'Personal Competency Assessment',
    9: 'Final Project Completion & Capstone',
  };

  const drawerTitles: Record<Exclude<typeof p8.activeDrawer, null>, string> = {
    final_review: 'Scene 01 · Final Client Review (Boardroom)',
    benefits_realization: 'Scene 02 · Benefits Realization Dashboard',
    project_acceptance: 'Scene 03 · Final Project Acceptance Matrix',
    op_handover: 'Scene 04 · Operational Handover & Service Levels',
    retrospective: 'Scene 05 · Project Retrospective',
    commercial_review: 'Scene 06 · Commercial & Contract Review',
    exec_presentation: 'Scene 07 · Executive Presentation & Stakeholder Defense',
    competency_dashboard: 'Scene 08 · Personal Competency Assessment',
    final_completion: 'Scene 09 · Final Project Completion & Capstone Portfolio',
    p8_notes_drawer: 'Phase 8 Notes',
  };

  const drawerCast: Record<Exclude<typeof p8.activeDrawer, null>, { who: CastId; quote: string }> = {
    final_review: { who: 'ravi', quote: 'Show what was achieved. Then we decide if it is ready to close.' },
    benefits_realization: { who: 'anjali', quote: 'What did we actually get? Keep pilot, projection and target apart.' },
    project_acceptance: { who: 'sneha', quote: 'I sign what has evidence behind it. Nothing else.' },
    op_handover: { who: 'meera', quote: 'You leave after the review. My analysts don’t.' },
    retrospective: { who: 'ankit', quote: 'Write down what happened, not what we hoped would happen.' },
    commercial_review: { who: 'vikram', quote: 'Fewer hours is good for them. For us it is a pricing problem.' },
    exec_presentation: { who: 'anjali', quote: 'My board has questions. Answer them with evidence.' },
    competency_dashboard: { who: 'ravi', quote: 'Show me what you can do, not what you attended.' },
    final_completion: { who: 'ravi', quote: 'Put it on record properly. Then we close.' },
    p8_notes_drawer: { who: 'you', quote: 'Good PMs keep receipts.' },
  };
  const cast = p8.activeDrawer ? drawerCast[p8.activeDrawer] : null;

  return (
    <>
      {p8.phase8Paused && (
        <div className="fixed inset-0 z-[67] flex items-center justify-center bg-[#04120E]/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md space-y-3 rounded-3xl bg-[#0B1F19] p-6 text-center text-white shadow-2xl">
            <PauseCircle className="mx-auto h-10 w-10 text-[#FFD43B]" />
            <h3 className="text-lg font-extrabold">Phase 8 Paused by Instructor</h3>
            <p className="text-xs text-white/70">Project Closure &amp; Boardroom Presentation paused for debrief.</p>
          </div>
        </div>
      )}

      {/* Top-Center Phase 8 Pill */}
      <div
        data-testid="phase8-action-pill"
        style={menuOpen ? { top: `${pillTopOffset}px` } : undefined}
        className={actionBarClass(menuOpen, dialogueOpen)}
      >
        {p8.practiceMode && (
          <span data-keep className="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[10px] font-extrabold uppercase tracking-wider">
            Practice Mode (Not Graded Completion)
          </span>
        )}
        <span className="px-2.5 py-1 rounded-lg bg-white/10 text-[#FFD43B] text-[11px] font-bold">
          Phase 8 · Scene {String(p8.scene).padStart(2, '0')}/09
        </span>
        <span className="text-xs font-bold text-white/90 px-1">
          P8: {totals.total}/100 · Total: {finalAssessment.totalEarned}/800 ({finalAssessment.overallPct}%)
        </span>
        <button
          type="button"
          onClick={handleNextStep}
          className="px-3.5 py-1.5 rounded-xl bg-[#FFD43B] hover:bg-amber-300 text-slate-900 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
        >
          {nextLabels[p8.scene] ?? 'Continue Phase 8'}
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => p8.openDrawer('p8_notes_drawer')}
          className="px-3 py-1.5 rounded-xl bg-white/10 text-white hover:bg-white/20 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
        >
          <NotebookPen className="w-3.5 h-3.5 text-[#FFD43B]" />
          Notes ({p8.notes.length})
        </button>
        <button
          type="button"
          onClick={p8.exitToPhase7}
          className="px-2.5 py-1 rounded-lg border border-white/15 text-white/70 hover:text-white text-[11px] font-semibold cursor-pointer"
        >
          Phase 7
        </button>
      </div>

      {p8.practiceMode && !menuOpen && !p8.activeDrawer && (
        <span className="fixed bottom-4 left-4 z-[19] rounded-full bg-[#FFD43B] px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#0B1F19] shadow-lg">
          Practice Mode (Not Graded Completion)
        </span>
      )}

      {/* Modal Drawer */}
      {p8.activeDrawer && cast && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#04120E]/70 p-3 backdrop-blur-sm sm:p-6"
        >
          <motion.div
            key={p8.activeDrawer}
            role="dialog"
            aria-label={drawerTitles[p8.activeDrawer]}
            initial={{ y: 24, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            transition={{ type: 'spring', damping: 24, stiffness: 260 }}
            className="flex h-[92vh] max-h-[860px] w-full max-w-[1120px] overflow-hidden rounded-3xl bg-[#F6F8F7] shadow-2xl"
          >
            <aside className="relative hidden w-[248px] shrink-0 flex-col overflow-y-auto bg-[#0B1F19] p-5 text-white md:flex">
              <Portrait who={cast.who} size={88} />
              <p className="mt-3 text-base font-bold">{cast.who === 'you' ? learnerName : CAST[cast.who].name}</p>
              <p className="text-xs text-white/55">{CAST[cast.who].role}</p>
              <p className="mt-4 rounded-2xl rounded-tl-md bg-white/10 p-3.5 text-[13px] leading-relaxed text-white/90">“{cast.quote}”</p>
              <div className="mt-auto space-y-3 pt-4">
                <p className="text-sm font-bold">Mission {p8.scene} of 9</p>
                <div className="flex gap-1" aria-hidden>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                    <span
                      key={n}
                      className={`h-1.5 flex-1 rounded-full ${n < p8.scene || p8.scene === 9 ? 'bg-[#4ADE80]' : n === p8.scene ? 'bg-[#FFD43B]' : 'bg-white/15'}`}
                    />
                  ))}
                </div>
              </div>
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">
              <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E3EAE6] bg-white px-4 py-3 sm:px-6 sm:py-4">
                <div className="min-w-0">
                  <p className={eyebrow}>Northstar Bank × Sahyadri Tech · Phase 8: Project Closure &amp; Client Handover</p>
                  <h2 className="text-lg font-extrabold tracking-tight text-[#0B1F19] sm:text-xl">{drawerTitles[p8.activeDrawer]}</h2>
                  {p8.practiceMode && (
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#c2321b]">Practice Mode (Not Graded Completion)</p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {remaining !== undefined && p8.scene < 9 && (
                    <div
                      role="timer"
                      aria-label={remaining === 0 ? 'Boardroom review has started' : `${formatClock(remaining)} until the boardroom review`}
                      className={`flex items-center gap-2 whitespace-nowrap rounded-2xl px-3 py-2 text-white ${
                        remaining <= 180 ? 'animate-pulse bg-[#7a1c10]' : 'bg-[#0B1F19]'
                      }`}
                    >
                      <Phone className="h-4 w-4 text-[#FFD43B]" />
                      <span className="font-mono text-sm font-extrabold tabular-nums">{remaining === 0 ? 'LIVE' : formatClock(remaining)}</span>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={p8.closeDrawer}
                    aria-label="Close"
                    className="cursor-pointer rounded-xl bg-[#F1F5F3] p-2.5 text-[#0B1F19] hover:bg-[#E3EAE6]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </header>

              <div className="flex-1 space-y-4 overflow-y-auto overflow-x-hidden p-4 text-xs text-[#23352d] sm:p-6">
              {/* SCENE 01: FINAL CLIENT REVIEW */}
              {p8.activeDrawer === 'final_review' && (
                <div className="space-y-4">
                  <div className="flex items-start gap-3 rounded-3xl bg-[#0B1F19] p-5 text-white">
                    <Portrait who="ravi" size={56} />
                    <div>
                      <p className="text-sm font-bold text-[#FFD43B]">Ravi Menon (Boardroom):</p>
                      <p className="mt-1 text-[15px] leading-relaxed">
                        “We started this project by understanding how Northstar Bank handled complaints. We then identified opportunities, designed a solution, developed it, tested it and introduced it through a controlled pilot. Now we must demonstrate what has been achieved and determine whether the project is ready for closure.”
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[1, 2, 3, 4, 5, 6, 7].map((num) => (
                      <div key={num} className={tile}>
                        <span className="text-slate-500">Phase {num}</span>
                        <p className="font-bold text-sm text-[#064E3B]">
                          {finalAssessment.phase_scores[`phase${num}` as keyof typeof finalAssessment.phase_scores]}/100
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        p8.unlockScene(2);
                        p8.openDrawer('benefits_realization');
                      }}
                      className={primaryBtn(true)}
                    >
                      Benefits Realization (Scene 02)
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* SCENE 02: BENEFITS REALIZATION */}
              {p8.activeDrawer === 'benefits_realization' && (
                <div className="space-y-4">
                  {PHASE8_BENEFITS_OBJECTIVES.map((b) => {
                    const r = p8.benefitRatings[b.id];
                    return (
                      <div key={b.id} className={`${card} space-y-2 p-4`}>
                        <p className="text-sm font-bold text-[#0B1F19]">{b.objective}</p>
                        <p className="text-[11px] text-slate-600">
                          <strong>Baseline:</strong> {b.baseline} | <strong>Pilot/Validated:</strong> {b.pilotOrValidated}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <select
                            value={r?.status ?? ''}
                            onChange={(e) => p8.setBenefitRating(b.id, e.target.value as BenefitStatus)}
                            className={field}
                          >
                            <option value="">Classify achievement...</option>
                            <option value="Achieved">Achieved</option>
                            <option value="Partially achieved">Partially achieved</option>
                            <option value="Not achieved">Not achieved</option>
                            <option value="Deferred for future evaluation">Deferred for future evaluation</option>
                          </select>
                          <input
                            value={r?.explanation ?? ''}
                            onChange={(e) => p8.setBenefitRating(b.id, r?.status ?? '', e.target.value)}
                            placeholder="Evidence / explanation (required if not fully achieved)..."
                            className={`${field} sm:col-span-2`}
                          />
                        </div>
                      </div>
                    );
                  })}
                  <div className="space-y-2.5">{s2Mcqs.map((q) => <Phase8McqBlock key={q.id} q={q} />)}</div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={PHASE8_BENEFITS_OBJECTIVES.some((b) => !p8.benefitRatings[b.id]?.status) || !allMcqsDone(s2Mcqs)}
                      onClick={() => {
                        p8.unlockScene(3);
                        p8.openDrawer('project_acceptance');
                      }}
                      className={primaryBtn(PHASE8_BENEFITS_OBJECTIVES.every((b) => p8.benefitRatings[b.id]?.status) && allMcqsDone(s2Mcqs))}
                    >
                      Final Project Acceptance (Scene 03)
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* SCENE 03: PROJECT ACCEPTANCE MATRIX */}
              {p8.activeDrawer === 'project_acceptance' && (
                <div className="space-y-3">
                  {PHASE8_ACCEPTANCE_ITEMS.map((item) => {
                    const m = p8.acceptanceMatrix[item.id];
                    return (
                      <div key={item.id} className={`${card} space-y-2 p-4`}>
                        <div className="flex flex-wrap justify-between gap-2">
                          <span className="text-sm font-bold text-[#0B1F19]">{item.deliverable}</span>
                          <span className="text-[11px] text-slate-500">Stakeholder: {item.owner}</span>
                        </div>
                        <p className="text-[11px]">Criteria: {item.criteria}</p>
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                          <select
                            value={m?.status ?? ''}
                            onChange={(e) => p8.setAcceptanceItem(item.id, { status: e.target.value as AcceptanceStatus })}
                            className={field}
                          >
                            <option value="">Sign-off status...</option>
                            <option value="Accepted">Accepted</option>
                            <option value="Conditional Acceptance">Conditional Acceptance</option>
                            <option value="Rejected">Rejected</option>
                          </select>
                          <input
                            value={m?.owner ?? ''}
                            onChange={(e) => p8.setAcceptanceItem(item.id, { owner: e.target.value })}
                            placeholder="Assigned owner..."
                            className={field}
                          />
                          <input
                            value={m?.dueDate ?? ''}
                            onChange={(e) => p8.setAcceptanceItem(item.id, { dueDate: e.target.value })}
                            placeholder="Due date (if conditional)..."
                            className={field}
                          />
                          <input
                            value={m?.note ?? ''}
                            onChange={(e) => p8.setAcceptanceItem(item.id, { note: e.target.value })}
                            placeholder="Evidence / condition note..."
                            className={field}
                          />
                        </div>
                      </div>
                    );
                  })}
                  <div className="space-y-2.5">{s3Mcqs.map((q) => <Phase8McqBlock key={q.id} q={q} />)}</div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={PHASE8_ACCEPTANCE_ITEMS.some((a) => !p8.acceptanceMatrix[a.id]?.status) || !allMcqsDone(s3Mcqs)}
                      onClick={() => {
                        p8.unlockScene(4);
                        p8.openDrawer('op_handover');
                      }}
                      className={primaryBtn(PHASE8_ACCEPTANCE_ITEMS.every((a) => p8.acceptanceMatrix[a.id]?.status) && allMcqsDone(s3Mcqs))}
                    >
                      Operational Handover (Scene 04)
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* SCENE 04: OPERATIONAL HANDOVER */}
              {p8.activeDrawer === 'op_handover' && (
                <div className="space-y-3">
                  <p className={`${tile} text-[11px]`}>
                    Assign ongoing operational owners and service levels (never expose raw credentials or secrets).
                  </p>
                  <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
                    {PHASE8_HANDOVER_ITEMS.map((h) => {
                      const cur = p8.handoverOwners[h.id];
                      return (
                        <div key={h.id} className={`${tile} grid grid-cols-1 items-center gap-2 sm:grid-cols-12`}>
                          <div className="sm:col-span-4">
                            <p className="font-bold text-[#064E3B]">{h.area}</p>
                            <p className="text-[10px] text-slate-500">SLA: {h.sla}</p>
                          </div>
                          <input
                            value={cur?.owner ?? ''}
                            onChange={(e) => p8.setHandoverItem(h.id, e.target.value, cur?.detail ?? '')}
                            placeholder="Assigned owner..."
                            className={`${field} sm:col-span-3`}
                          />
                          <input
                            value={cur?.detail ?? ''}
                            onChange={(e) => p8.setHandoverItem(h.id, cur?.owner ?? '', e.target.value)}
                            placeholder="Handover artifact / support scope..."
                            className={`${field} sm:col-span-5`}
                          />
                        </div>
                      );
                    })}
                  </div>
                  <div className="space-y-2.5">{s4Mcqs.map((q) => <Phase8McqBlock key={q.id} q={q} />)}</div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={totals.handoverPoints < 12 || !allMcqsDone(s4Mcqs)}
                      onClick={() => {
                        p8.unlockScene(5);
                        p8.openDrawer('retrospective');
                      }}
                      className={primaryBtn(totals.handoverPoints >= 12 && allMcqsDone(s4Mcqs))}
                    >
                      Project Retrospective (Scene 05)
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* SCENE 05: PROJECT RETROSPECTIVE */}
              {p8.activeDrawer === 'retrospective' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {(
                      [
                        ['wentWell', 'What went well?'],
                        ['wentWrong', 'What went wrong?'],
                        ['couldImprove', 'What could have been improved?'],
                        ['inaccurateAssumptions', 'Which assumptions were inaccurate?'],
                        ['materializedRisks', 'Which risks became actual issues?'],
                        ['doDifferently', 'What would you do differently?'],
                        ['reuseNextTime', 'What should future AI projects reuse?'],
                      ] as const
                    ).map(([k, label]) => (
                      <div key={k}>
                        <label className="font-semibold text-[11px]">{label}</label>
                        <textarea
                          rows={2}
                          value={p8.retrospective[k]}
                          onChange={(e) => p8.updateRetrospective({ [k]: e.target.value })}
                          placeholder={`Reflect on ${label.toLowerCase()} (min 10 chars)...`}
                          className={`${field} mt-0.5 w-full`}
                        />
                      </div>
                    ))}
                  </div>
                  <div className="space-y-2.5">{s5Mcqs.map((q) => <Phase8McqBlock key={q.id} q={q} />)}</div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={totals.retrospectivePoints < 10 || !allMcqsDone(s5Mcqs)}
                      onClick={() => {
                        p8.unlockScene(6);
                        p8.openDrawer('commercial_review');
                      }}
                      className={primaryBtn(totals.retrospectivePoints >= 10 && allMcqsDone(s5Mcqs))}
                    >
                      Commercial &amp; Contract Review (Scene 06)
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* SCENE 06: COMMERCIAL & CONTRACT REVIEW */}
              {p8.activeDrawer === 'commercial_review' && (
                <div className="space-y-4">
                  <p className="rounded-2xl bg-[#FFF7E8] p-3 text-[11px] text-[#7c4a03]">
                    <strong>Hypothetical Commercial Scenarios:</strong> Distinguish illustrative renewal pricing models below from the original $4.96M / 6-month T&amp;M contract.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {PHASE8_COMMERCIAL_MODELS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => p8.setCommercialRecommendation(m.id, p8.commercialJustification)}
                        aria-pressed={p8.recommendedCommercialModel === m.id}
                        className={`cursor-pointer rounded-2xl border-2 p-4 text-left transition-all ${
                          p8.recommendedCommercialModel === m.id
                            ? 'border-[#0B1F19] bg-[#FFF6D6] shadow-lg'
                            : 'border-[#E3EAE6] bg-white hover:border-[#0F766E]'
                        }`}
                      >
                        <p className="font-bold text-[#064E3B]">{m.name}</p>
                        <p className="text-[11px] mt-1"><strong>Client Value:</strong> {m.clientValue}</p>
                        <p className="text-[11px]"><strong>Vendor Revenue / Margin:</strong> {m.vendorRevenue} · {m.margin}</p>
                        <p className="text-[11px]"><strong>Risk &amp; Alignment:</strong> {m.risk} ({m.alignment})</p>
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={2}
                    value={p8.commercialJustification}
                    onChange={(e) => p8.setCommercialRecommendation(p8.recommendedCommercialModel, e.target.value)}
                    placeholder="Justify your recommended commercial structure for Northstar Bank × Sahyadri Tech (min 15 chars)..."
                    className={`${field} w-full`}
                  />
                  <div className="space-y-2.5">{s6Mcqs.map((q) => <Phase8McqBlock key={q.id} q={q} />)}</div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={totals.commercialPoints < 10 || !allMcqsDone(s6Mcqs)}
                      onClick={() => {
                        p8.unlockScene(7);
                        p8.openDrawer('exec_presentation');
                      }}
                      className={primaryBtn(totals.commercialPoints >= 10 && allMcqsDone(s6Mcqs))}
                    >
                      Executive Presentation Builder (Scene 07)
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* SCENE 07: EXECUTIVE PRESENTATION & DEFENSE */}
              {p8.activeDrawer === 'exec_presentation' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {PHASE8_EXEC_SLIDES.map((slide) => (
                      <div key={slide}>
                        <label className="font-semibold text-[11px]">{slide}</label>
                        <input
                          value={p8.execSlides[slide] ?? ''}
                          onChange={(e) => p8.setExecSlide(slide, e.target.value)}
                          placeholder={`Key point for ${slide}...`}
                          className={`${field} mt-0.5 w-full`}
                        />
                      </div>
                    ))}
                  </div>
                  <div className={`${card} space-y-2 p-4`}>
                    <p className={eyebrow}>Stakeholder Defense Questions</p>
                    {PHASE8_DEFENSE_QUESTIONS.map((q) => (
                      <div key={q.id}>
                        <label className="font-semibold text-[11px]">{q.label}</label>
                        <input
                          value={p8.defenseAnswers[q.id] ?? ''}
                          onChange={(e) => p8.setDefenseAnswer(q.id, e.target.value)}
                          placeholder="Your evidence-based defense..."
                          className={`${field} mt-0.5 w-full`}
                        />
                      </div>
                    ))}
                  </div>
                  <div className="space-y-2.5">{s7Mcqs.map((q) => <Phase8McqBlock key={q.id} q={q} />)}</div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={totals.presentationPoints < 12 || !allMcqsDone(s7Mcqs)}
                      onClick={() => {
                        p8.unlockScene(8);
                        p8.openDrawer('competency_dashboard');
                      }}
                      className={primaryBtn(totals.presentationPoints >= 12 && allMcqsDone(s7Mcqs))}
                    >
                      Personal Competency Assessment (Scene 08)
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* SCENE 08: PERSONAL COMPETENCY ASSESSMENT */}
              {p8.activeDrawer === 'competency_dashboard' && (
                <div className="space-y-4">
                  <p className="rounded-2xl bg-[#FFF7E8] p-3 text-[11px] text-[#7c4a03]">
                    Competencies below are calculated strictly from completed deliverables and verified evidence across Phases 1–8. Formal program certifications are NOT awarded solely from a single project.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {PHASE8_CERTIFICATION_AREAS.map((area) => {
                      const pct =
                        finalAssessment.certification_competencies[
                          area.name as keyof typeof finalAssessment.certification_competencies
                        ] ?? 0;
                      return (
                        <div key={area.id} className={`${card} space-y-2 p-4`}>
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-[#064E3B] flex items-center gap-1.5">
                              <Award className="w-4 h-4 text-[#0F766E]" /> {area.name}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-[#064E3B] font-bold">{pct}%</span>
                          </div>
                          <p className="text-[11px] text-slate-600">{area.skills.join(' · ')}</p>
                        </div>
                      );
                    })}
                  </div>
                  <div className="space-y-2.5">{s8Mcqs.map((q) => <Phase8McqBlock key={q.id} q={q} />)}</div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={!allMcqsDone(s8Mcqs)}
                      onClick={() => {
                        p8.unlockScene(9);
                        p8.openDrawer('final_completion');
                      }}
                      className={primaryBtn(allMcqsDone(s8Mcqs))}
                    >
                      Final Project Completion &amp; Capstone (Scene 09)
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* SCENE 09: FINAL PROJECT COMPLETION & CAPSTONE */}
              {p8.activeDrawer === 'final_completion' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-5 rounded-3xl bg-[#0B1F19] p-5 text-white">
                    <ScoreRing value={totals.total} size={112} stroke={11} />
                    <div className="min-w-[200px] flex-1">
                      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#FFD43B]">
                        <Award className="h-4 w-4" /> Phase 8 final record
                      </p>
                      <p className="mt-1 text-xl font-extrabold">{finalAssessment.band}</p>
                      <p className="mt-1 text-sm text-white/70">
                        {learnerName}, this is the record that closes the project.
                        {remaining !== undefined &&
                          (remaining > 0
                            ? ` You got here with ${formatClock(remaining)} to spare.`
                            : ' The board had already started when you got here.')}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div className="rounded-2xl bg-[#EAF9F0] p-3">
                      <span className="text-slate-600">Total Earned</span>
                      <p className="font-extrabold text-base text-[#064E3B]">
                        {finalAssessment.totalEarned} / 800 ({finalAssessment.overallPct}%)
                      </p>
                    </div>
                    <div className={tile}>
                      <span className="text-slate-600">Run Mode</span>
                      <p className="font-bold text-sm uppercase">
                        {finalAssessment.lmsPayload.run_mode} ({finalAssessment.band})
                      </p>
                    </div>
                    <div className={tile}>
                      <span className="text-slate-600">Verified vs Provisional</span>
                      <p className="font-bold text-sm">{finalAssessment.verified_marks} / {finalAssessment.provisional_marks}</p>
                    </div>
                    <div className={tile}>
                      <span className="text-slate-600">Closure Status</span>
                      <p className="font-bold text-sm">{p8.completionOutcome}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    <div className={tile}><span className="text-slate-500">MCQs (Q1–Q24)</span><p className="font-bold text-sm">{totals.mcqTotal}/44</p></div>
                    <div className={tile}><span className="text-slate-500">Q25 Handover*</span><p className="font-bold text-sm">{totals.q25Points}/24</p></div>
                    <div className={tile}><span className="text-slate-500">Q26 Retro/Comm*</span><p className="font-bold text-sm">{totals.q26Points}/14</p></div>
                    <div className={tile}><span className="text-slate-500">Q27 Exec/Portf*</span><p className="font-bold text-sm">{totals.q27Points}/18</p></div>
                  </div>

                  {finalAssessment.pendingAssessments.length > 0 && (
                    <div className="rounded-2xl bg-[#FFF7E8] p-3">
                      <p className="font-bold text-amber-950">Outstanding / Pending Assessments:</p>
                      <p className="text-[11px]">{finalAssessment.pendingAssessments.join(' · ')}</p>
                    </div>
                  )}

                  <div className={`${card} space-y-1 p-4`}>
                    <p className="font-bold text-[#064E3B] flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4" /> Stakeholder Verdict &amp; LMS Integration Payload
                    </p>
                    {p8.completionOutcome === 'Project successfully completed' ? (
                      <p className="text-[#064E3B] flex items-center gap-1 font-semibold">
                        <CheckCircle2 className="w-4 h-4" /> Project successfully completed with all mandatory governance controls verified.
                      </p>
                    ) : (
                      <p className="text-slate-700">
                        Status: <strong>{p8.completionOutcome}</strong>. Complete all mandatory deliverables and instructor verifications for full graded completion.
                      </p>
                    )}
                    {p8.instructorFeedback && (
                      <p className="text-[#064E3B]"><strong>Instructor Feedback:</strong> {p8.instructorFeedback}</p>
                    )}
                  </div>

                  {p8.closureSubmitted && p8.completionOutcome !== 'Pending Closure' && (
                    <Reaction
                      who="ravi"
                      ok={p8.completionOutcome !== 'Revisions required'}
                      retry={false}
                      text={
                        p8.completionOutcome === 'Project successfully completed'
                          ? 'That closes it. Every mandatory gate and control holds up.'
                          : p8.completionOutcome === 'Completed with documented conditions'
                            ? 'Closed with conditions. They stay on record until someone clears them.'
                            : 'I can’t close this yet. Check the acceptance gates, your score and the earlier approvals.'
                      }
                    />
                  )}
                  {p8.closureSubmitted && p8.completionOutcome === 'Project successfully completed' && <Confetti />}

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => downloadNorthstarPhase8Pdf(learnerName, p8)}
                        className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#cfdad4] bg-white px-3.5 py-2 font-bold"
                      >
                        <Download className="w-4 h-4 text-[#0F766E]" />
                        Phase 8 Closure PDF
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadNorthstarCapstonePortfolioPdf(learnerName)}
                        className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#0B1F19] px-3.5 py-2 font-bold text-white"
                      >
                        <FileSpreadsheet className="w-4 h-4" />
                        18-Section Capstone Portfolio PDF
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(JSON.stringify(finalAssessment.lmsPayload, null, 2));
                          setCopiedLms(true);
                          setTimeout(() => setCopiedLms(false), 2000);
                        }}
                        className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#cfdad4] bg-white px-3.5 py-2 font-bold"
                      >
                        <Copy className="w-4 h-4 text-slate-600" />
                        {copiedLms ? 'Copied LMS JSON!' : 'Copy LMS Result JSON'}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => p8.submitProjectClosure()}
                      className={primaryBtn(true)}
                    >
                      Submit Project Closure
                    </button>
                  </div>
                </div>
              )}

              {/* NOTES DRAWER */}
              {p8.activeDrawer === 'p8_notes_drawer' && (
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <input
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      placeholder="Add Phase 8 closure/handover note..."
                      className={`${field} flex-1`}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newNote.trim()) return;
                        p8.addNote(`Scene ${p8.scene}`, newNote.trim());
                        setNewNote('');
                      }}
                      className={primaryBtn(true)}
                    >
                      Save Note
                    </button>
                  </div>
                  {p8.notes.map((n) => (
                    <div key={n.id} className={`${tile} flex justify-between gap-2`}>
                      <span><strong>[{n.source}]</strong> {n.text}</span>
                      <button type="button" onClick={() => p8.removeNote(n.id)} className="text-rose-600 cursor-pointer">Delete</button>
                    </div>
                  ))}
                </div>
              )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </>
  );
};
