import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, ArrowRight, X } from 'lucide-react';
import { officeAudio } from '../../audio/officeAudio';
import { useGameStore } from '../../store/useGameStore';
import { useSimulationStore } from '../../store/useSimulationStore';
import { Confetti } from '../phase1/GameLayer';
import { CAST, CastId, Portrait, primaryBtn } from '../phase1/ui';
import type { Crisis, PhaseScript, TimedMessage } from './types';
import type { PhaseRuntime } from './usePhaseRuntime';

const IDLE_SECONDS = 45;
const CRISIS_SECONDS = 20;

interface Toast {
  key: string;
  from: CastId;
  title: string;
  text: string;
  urgent: boolean;
}

const deadlineMessages = (deadline: string): TimedMessage[] => [
  { id: 'three-min', from: 'ravi', tone: 'urgent', text: `Three minutes to the ${deadline.toLowerCase()}. Finish what you’re on.`, when: (c) => c.remaining <= 180 && c.remaining > 60 },
  { id: 'one-min', from: 'ravi', tone: 'urgent', text: `One minute to the ${deadline.toLowerCase()}. They are waiting.`, when: (c) => c.remaining <= 60 && c.remaining > 0 },
  { id: 'overtime', from: 'anjali', tone: 'urgent', text: `We’ve started the ${deadline.toLowerCase()}. Finish it, but we noticed.`, when: (c) => c.remaining === 0 },
];

const CrisisCard: React.FC<{ phase: number; crisis: Crisis; onDone: () => void }> = ({ phase, crisis, onDone }) => {
  const [left, setLeft] = useState(CRISIS_SECONDS);
  const [picked, setPicked] = useState<number | 'timeout' | null>(null);
  const resolve = useGameStore((s) => s.resolveCrisis);

  const answer = useCallback(
    (choice: number | 'timeout') => {
      const option = choice === 'timeout' ? null : crisis.options[choice];
      setPicked(choice);
      resolve(phase, crisis.id, option?.correct ? 'right' : choice === 'timeout' ? 'timeout' : 'wrong');
      if (option?.correct) officeAudio.playSuccess();
    },
    [phase, crisis, resolve]
  );

  useEffect(() => {
    officeAudio.playAlarm();
  }, []);

  useEffect(() => {
    if (picked !== null) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setLeft((v) => Math.max(0, v - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [picked]);

  useEffect(() => {
    if (picked !== null) return;
    if (left <= 0) answer('timeout');
    else if (left <= 5) officeAudio.playTick();
  }, [left, picked, answer]);

  const option = typeof picked === 'number' ? crisis.options[picked] : null;
  const good = Boolean(option?.correct);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[65] flex items-center justify-end bg-[#1a0503]/60 p-3 sm:p-6"
    >
      <motion.div
        role="alertdialog"
        aria-label={crisis.headline}
        initial={{ x: 480 }}
        animate={{ x: 0 }}
        exit={{ x: 480 }}
        transition={{ type: 'spring', damping: 22, stiffness: 220 }}
        className="max-h-full w-full max-w-md overflow-y-auto rounded-3xl bg-white shadow-2xl"
      >
        <div className="flex items-center gap-3 bg-[#7a1c10] px-5 py-4 text-white">
          <Portrait who={crisis.from} size={52} />
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#FFD43B]">
              <AlertTriangle className="h-3.5 w-3.5" /> {crisis.headline}
            </p>
            <p className="text-sm font-bold">{CAST[crisis.from].name}</p>
            <p className="text-xs text-white/60">{CAST[crisis.from].role}</p>
          </div>
          {picked === null && <span className="font-mono text-2xl font-extrabold tabular-nums">{left}</span>}
        </div>
        <div className="h-1.5 bg-[#FDE2DD]">
          <div
            className="h-full bg-[#e0452c] transition-[width] duration-1000 ease-linear"
            style={{ width: `${(left / CRISIS_SECONDS) * 100}%` }}
          />
        </div>
        <div className="space-y-3 p-5">
          <p className="text-base font-bold leading-snug text-[#0B1F19]">{crisis.text}</p>
          {picked === null ? (
            crisis.options.map((o, i) => (
              <button
                key={o.label}
                type="button"
                onClick={() => answer(i)}
                className="w-full cursor-pointer rounded-xl border-2 border-[#E3EAE6] p-3 text-left text-[13px] font-semibold text-[#23352d] transition-all hover:-translate-y-px hover:border-[#0B1F19] hover:shadow-md"
              >
                {o.label}
              </button>
            ))
          ) : (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
              <div className={`rounded-2xl p-4 ${good ? 'bg-[#EAF9F0] text-[#0B3B2E]' : 'bg-[#FFE4DE] text-[#7a1c10]'}`}>
                <p className="text-lg font-extrabold">
                  {picked === 'timeout' ? 'You said nothing' : good ? 'Good call' : 'That will cost you'}
                </p>
                <p className="mt-1 text-[13px] leading-snug">
                  {option ? option.result : 'Silence is also an answer, and they heard it.'}
                </p>
              </div>
              <button type="button" autoFocus onClick={onDone} className={`${primaryBtn(true)} w-full`}>
                Back to work <ArrowRight className="h-4 w-4" />
              </button>
            </motion.div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

/** The cold open for a phase. The clock only starts when the learner does. */
const Opener: React.FC<{ script: PhaseScript; onStart: () => void }> = ({ script, onStart }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="fixed inset-0 z-[66] overflow-y-auto bg-[#04120E]/95 p-5"
  >
    <div role="dialog" aria-label={`Phase ${script.phase}: ${script.name}`} className="mx-auto flex min-h-full max-w-2xl flex-col items-center justify-center text-center text-white">
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#FFD43B]"
      >
        Phase {script.phase} of 8 · {script.name}
      </motion.p>
      <motion.h2
        initial={{ scale: 0.2, opacity: 0, filter: 'blur(12px)' }}
        animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }}
        transition={{ duration: 1.4, ease: 'easeOut' }}
        className="mt-4 text-3xl font-black leading-tight sm:text-4xl"
      >
        {script.opener.headline}
      </motion.h2>
      <div className="mt-6 space-y-3">
        {script.opener.lines.map((line, i) => (
          <motion.p
            key={line}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3 + i * 0.9, duration: 0.7 }}
            className="text-base leading-relaxed text-white/85 sm:text-lg"
          >
            {line}
          </motion.p>
        ))}
      </div>
      <button type="button" autoFocus onClick={onStart} className={`${primaryBtn(true)} mt-8`}>
        Start the clock <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  </motion.div>
);

const MissionCleared: React.FC<{ script: PhaseScript; scene: number; onNext: () => void }> = ({ script, scene, onNext }) => {
  const { learned, next } = script.cleared[scene];

  useEffect(() => {
    officeAudio.playSuccess();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[65] overflow-y-auto bg-[#04120E]/85 p-4 backdrop-blur-sm"
    >
      <Confetti />
      <div role="dialog" aria-label="Mission cleared" className="mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center text-center text-white">
        <motion.p
          initial={{ scale: 2.4, opacity: 0, rotate: -8 }}
          animate={{ scale: 1, opacity: 1, rotate: -3 }}
          transition={{ type: 'spring', damping: 12, stiffness: 200 }}
          className="inline-block rounded-2xl border-4 border-[#FFD43B] px-6 py-2 text-3xl font-black uppercase tracking-tight text-[#FFD43B]"
        >
          Mission cleared
        </motion.p>
        <p className="mt-5 text-lg font-bold leading-snug">{learned}</p>
        {next && (
          <motion.div
            initial={{ x: 320, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 1.1, type: 'spring', damping: 22 }}
            className="mt-6 flex w-full items-start gap-3 rounded-2xl bg-white p-4 text-left text-[#0B1F19]"
          >
            <Portrait who={next.from} size={48} />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#e0452c]">New message · {CAST[next.from].name}</p>
              <p className="mt-0.5 text-sm font-semibold leading-snug">{next.text}</p>
            </div>
          </motion.div>
        )}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4 }}
          type="button"
          autoFocus
          onClick={onNext}
          className={`${primaryBtn(true)} mt-5 w-full`}
        >
          Keep going <ArrowRight className="h-4 w-4" />
        </motion.button>
      </div>
    </motion.div>
  );
};

/** Clock, interruptions and rewards for Phases 2–8. Mount it with key={phase}. */
export const PhaseGameLayer: React.FC<{ script: PhaseScript; rt: PhaseRuntime }> = ({ script, rt }) => {
  const phase = script.phase;
  const run = useGameStore((s) => s.runs[phase]);
  const dialogueOpen = useSimulationStore((s) => Boolean(s.activeDialogueNodeId));

  const [toasts, setToasts] = useState<Toast[]>([]);
  const [crisis, setCrisis] = useState<Crisis | null>(null);
  const [cleared, setCleared] = useState<number | null>(null);
  const previousScene = useRef(rt.scene);
  const sceneStart = useRef({ scene: rt.scene, at: run?.elapsed ?? 0 });
  const lastAction = useRef(Date.now());
  const timers = useRef<number[]>([]);

  const finished = rt.scene >= script.missions.length && (!script.finalSceneIsWork || rt.submitted);
  const running = Boolean(run) && !finished;

  const push = useCallback((toast: Toast) => {
    setToasts((list) => [...list.filter((t) => t.key !== toast.key), toast].slice(-2));
    timers.current.push(window.setTimeout(() => setToasts((list) => list.filter((t) => t.key !== toast.key)), 7500));
    officeAudio.playNotification();
  }, []);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  // A reset rewinds this phase to untouched: give it a new clock and a new opening.
  const wasFresh = useRef(rt.fresh);
  useEffect(() => {
    if (rt.fresh && !wasFresh.current) {
      useGameStore.getState().reset(phase);
      setToasts([]);
      setCrisis(null);
      setCleared(null);
      sceneStart.current = { scene: 1, at: 0 };
    }
    wasFresh.current = rt.fresh;
  }, [rt.fresh, phase]);

  // Celebrate only a scene finished in this sitting, never on page load.
  useEffect(() => {
    const done = previousScene.current;
    previousScene.current = rt.scene;
    if (rt.scene > done && script.cleared[done]) setCleared(done);
  }, [rt.scene, script]);

  useEffect(() => {
    if (!running || cleared !== null) return;
    const id = window.setInterval(() => {
      if (!document.hidden) useGameStore.getState().tick(phase);
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, cleared, phase]);

  useEffect(() => {
    const touch = () => (lastAction.current = Date.now());
    const events = ['pointerdown', 'pointermove', 'keydown', 'wheel'];
    events.forEach((e) => window.addEventListener(e, touch, { passive: true }));
    return () => events.forEach((e) => window.removeEventListener(e, touch));
  }, []);

  // Timed messages and the idle nudge.
  useEffect(() => {
    if (!run || !running || cleared !== null) return;
    if (sceneStart.current.scene !== rt.scene) sceneStart.current = { scene: rt.scene, at: run.elapsed };
    const age = run.elapsed - sceneStart.current.at;
    const due = [...script.messages, ...deadlineMessages(script.deadline)].find(
      (m) => !run.fired.includes(m.id) && m.when({ scene: rt.scene, age, elapsed: run.elapsed, remaining: run.remaining })
    );
    const store = useGameStore.getState();
    if (due) {
      store.fire(phase, due.id, due.shave);
      push({
        key: due.id,
        from: due.from,
        title: due.shave ? `${CAST[due.from].name} · −${due.shave} seconds` : CAST[due.from].name,
        text: due.text,
        urgent: due.tone === 'urgent',
      });
    }
    const idleId = `idle-${rt.scene}`;
    if (!run.fired.includes(idleId) && Date.now() - lastAction.current > IDLE_SECONDS * 1000) {
      store.fire(phase, idleId);
      push({ key: idleId, from: 'ravi', title: 'Ravi Menon', text: 'Still with me? The clock isn’t waiting.', urgent: true });
    }
    if (run.remaining > 0 && run.remaining <= 30) officeAudio.playTick();
  }, [run?.elapsed, rt.scene, running, cleared, script, phase, push]);

  // Emergencies break in mid-mission, but never while the learner is typing.
  useEffect(() => {
    if (!run || !running || crisis || cleared !== null || dialogueOpen) return;
    const next = script.crises.find((c) => c.scene === rt.scene && !run.crises[c.id]);
    if (!next) return;
    const id = window.setInterval(() => {
      const tag = document.activeElement?.tagName;
      if (document.hidden || tag === 'TEXTAREA' || tag === 'INPUT') return;
      setCrisis(next);
    }, 6000);
    return () => window.clearInterval(id);
  }, [rt.scene, running, crisis, cleared, dialogueOpen, script, Boolean(run), run?.crises]);

  return (
    <>
      <div
        className={`pointer-events-none fixed left-4 right-4 space-y-2 sm:bottom-auto sm:right-auto sm:top-[172px] sm:w-[320px] ${
          rt.drawerOpen ? 'bottom-4 z-[60]' : 'top-[200px] z-[19]'
        }`}
        aria-live="polite"
      >
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.key}
              layout
              initial={{ x: -360, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -360, opacity: 0 }}
              transition={{ type: 'spring', damping: 24, stiffness: 240 }}
              className={`pointer-events-auto flex items-start gap-3 rounded-2xl border-l-4 bg-white p-3 text-[#0B1F19] shadow-2xl ${
                t.urgent ? 'border-[#e0452c]' : 'border-[#0F766E]'
              }`}
            >
              <Portrait who={t.from} size={38} />
              <div className="min-w-0 flex-1">
                <p className={`text-[11px] font-bold uppercase tracking-wider ${t.urgent ? 'text-[#c2321b]' : 'text-[#0F766E]'}`}>
                  {t.title}
                </p>
                <p className="text-[13px] leading-snug">{t.text}</p>
              </div>
              <button
                type="button"
                aria-label="Dismiss"
                onClick={() => setToasts((list) => list.filter((x) => x.key !== t.key))}
                className="cursor-pointer rounded-md p-0.5 text-[#8a9a92] hover:text-[#0B1F19]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {!run && !finished && (
          <Opener key="opener" script={script} onStart={() => useGameStore.getState().open(phase, script.seconds)} />
        )}
        {cleared !== null && <MissionCleared key={`cleared-${cleared}`} script={script} scene={cleared} onNext={() => setCleared(null)} />}
        {cleared === null && crisis && <CrisisCard key={crisis.id} phase={phase} crisis={crisis} onDone={() => setCrisis(null)} />}
      </AnimatePresence>
    </>
  );
};
