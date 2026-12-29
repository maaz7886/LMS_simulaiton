import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AlertTriangle, ArrowRight, X } from 'lucide-react';
import { officeAudio } from '../../audio/officeAudio';
import {
  CLIFFHANGERS,
  CRISES,
  CRISIS_SECONDS,
  Crisis,
  TIMED_MESSAGES,
} from '../../data/phase1Events';
import { useNorthstarPhase1Store } from '../../store/useNorthstarPhase1Store';
import { usePhase1GameStore } from '../../store/usePhase1GameStore';
import { useSimulationStore } from '../../store/useSimulationStore';
import { CAST, CastId, Portrait, primaryBtn } from './ui';

const IDLE_SECONDS = 45;

interface Toast {
  key: string;
  from: CastId;
  title: string;
  text: string;
  tone: 'message' | 'urgent';
}

export const Confetti: React.FC = () => {
  const reduced = useReducedMotion();
  if (reduced) return null;
  const colors = ['#FFD43B', '#4ADE80', '#60A5FA', '#FF9B87', '#ffffff'];
  return (
    <div className="pointer-events-none fixed inset-0 z-[70] overflow-hidden" aria-hidden>
      {Array.from({ length: 60 }, (_, i) => (
        <motion.span
          key={i}
          className="absolute top-0 h-3 w-2 rounded-sm"
          style={{ left: `${(i * 37) % 100}%`, background: colors[i % colors.length] }}
          initial={{ y: -20, opacity: 1, rotate: 0 }}
          animate={{ y: '105vh', opacity: 0.8, rotate: (i % 2 ? 1 : -1) * 540 }}
          transition={{ duration: 1.8 + (i % 7) * 0.22, delay: (i % 11) * 0.06, ease: 'easeIn' }}
        />
      ))}
    </div>
  );
};

const CrisisCard: React.FC<{ crisis: Crisis; onDone: () => void }> = ({ crisis, onDone }) => {
  const [left, setLeft] = useState(CRISIS_SECONDS);
  const [picked, setPicked] = useState<number | 'timeout' | null>(null);
  const resolve = usePhase1GameStore((s) => s.resolveCrisis);

  const answer = useCallback(
    (choice: number | 'timeout') => {
      const option = choice === 'timeout' ? null : crisis.options[choice];
      setPicked(choice);
      resolve(crisis.id, option?.correct ? 'right' : choice === 'timeout' ? 'timeout' : 'wrong');
      if (option?.correct) officeAudio.playSuccess();
    },
    [crisis, resolve]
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
                className="w-full rounded-xl border-2 border-[#E3EAE6] p-3 text-left text-[13px] font-semibold text-[#23352d] transition-all hover:-translate-y-px hover:border-[#0B1F19] hover:shadow-md cursor-pointer"
              >
                {o.label}
              </button>
            ))
          ) : (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
              <div className={`rounded-2xl p-4 ${good ? 'bg-[#EAF9F0] text-[#0B3B2E]' : 'bg-[#FFE4DE] text-[#7a1c10]'}`}>
                <p className="text-lg font-extrabold">
                  {picked === 'timeout' ? 'You said nothing' : good ? 'Good call' : 'Not your best answer'}
                </p>
                <p className="mt-1 text-[13px] leading-snug">
                  {option ? option.result : 'Silence is also an answer, and the client heard it.'}
                </p>
              </div>
              <button
                type="button"
                autoFocus
                onClick={onDone}
                className={`${primaryBtn(true)} w-full`}
              >
                Back to work <ArrowRight className="h-4 w-4" />
              </button>
            </motion.div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

/** What the player now knows, shown in place of a grade. */
const LEARNED: Record<number, string> = {
  2: 'You know what Northstar is really paying for.',
  3: 'You know who loses money when the hours fall.',
  4: 'You’ve seen where a complaint actually spends its time.',
  5: 'Your As-Is map is on Ravi’s desk.',
};

const MissionCleared: React.FC<{ mission: number; onNext: () => void }> = ({ mission, onNext }) => {
  const next = CLIFFHANGERS[mission];

  useEffect(() => {
    officeAudio.playSuccess();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[65] flex items-center justify-center bg-[#04120E]/85 p-4 backdrop-blur-sm"
    >
      <Confetti />
      <div role="dialog" aria-label={`Mission ${mission} cleared`} className="w-full max-w-md text-center text-white">
        <motion.p
          initial={{ scale: 2.4, opacity: 0, rotate: -8 }}
          animate={{ scale: 1, opacity: 1, rotate: -3 }}
          transition={{ type: 'spring', damping: 12, stiffness: 200 }}
          className="inline-block rounded-2xl border-4 border-[#FFD43B] px-6 py-2 text-3xl font-black uppercase tracking-tight text-[#FFD43B]"
        >
          Mission cleared
        </motion.p>
        <p className="mt-5 text-lg font-bold leading-snug">{LEARNED[mission]}</p>
        {next && (
          <motion.div
            initial={{ x: 320, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 1.1, type: 'spring', damping: 22 }}
            className="mt-6 flex items-start gap-3 rounded-2xl bg-white p-4 text-left text-[#0B1F19]"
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

/** Clock, interruptions and rewards for Phase 1. */
export const GameLayer: React.FC = () => {
  const p1 = useNorthstarPhase1Store();
  const game = usePhase1GameStore();
  const dialogueOpen = useSimulationStore((s) => Boolean(s.activeDialogueNodeId));

  const [toasts, setToasts] = useState<Toast[]>([]);
  const [crisis, setCrisis] = useState<Crisis | null>(null);
  const sceneStart = useRef({ scene: p1.scene, at: game.elapsed });
  const lastAction = useRef(Date.now());
  const timers = useRef<number[]>([]);

  const running = p1.assignmentAccepted && p1.scene < 7;
  const cleared = [2, 3, 4, 5].find((m) => p1.scene === m + 1 && !game.celebrated.includes(m)) ?? null;

  const push = useCallback((toast: Toast) => {
    setToasts((list) => [...list.filter((t) => t.key !== toast.key), toast].slice(-2));
    timers.current.push(window.setTimeout(() => setToasts((list) => list.filter((t) => t.key !== toast.key)), 7500));
    officeAudio.playNotification();
  }, []);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  // A replay or reset of Phase 1 rewinds the clock. The game layer never changes trust or scores.
  useEffect(() => {
    if (p1.assignmentAccepted) return;
    const g = usePhase1GameStore.getState();
    if (g.elapsed === 0 && g.fired.length === 0) return;
    g.reset();
    setToasts([]);
    setCrisis(null);
    sceneStart.current = { scene: 1, at: 0 };
  }, [p1.assignmentAccepted]);

  useEffect(() => {
    if (!running || cleared !== null) return;
    const id = window.setInterval(() => {
      if (!document.hidden) usePhase1GameStore.getState().tick();
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, cleared]);

  useEffect(() => {
    const touch = () => (lastAction.current = Date.now());
    const events = ['pointerdown', 'pointermove', 'keydown', 'wheel'];
    events.forEach((e) => window.addEventListener(e, touch, { passive: true }));
    return () => events.forEach((e) => window.removeEventListener(e, touch));
  }, []);

  // Timed messages and the idle nudge.
  useEffect(() => {
    if (sceneStart.current.scene !== p1.scene) sceneStart.current = { scene: p1.scene, at: game.elapsed };
    if (!running) return;
    const age = game.elapsed - sceneStart.current.at;
    const due = TIMED_MESSAGES.find(
      (m) => !game.fired.includes(m.id) && m.when({ scene: p1.scene, age, elapsed: game.elapsed, remaining: game.remaining })
    );
    if (due) {
      game.fire(due.id, due.shave);
      push({
        key: due.id,
        from: due.from,
        title: due.shave ? `${CAST[due.from].name} · −1 minute` : CAST[due.from].name,
        text: due.text,
        tone: due.tone ?? 'message',
      });
    }
    const idleId = `idle-${p1.scene}`;
    if (!game.fired.includes(idleId) && Date.now() - lastAction.current > IDLE_SECONDS * 1000) {
      game.fire(idleId);
      push({ key: idleId, from: 'ravi', title: 'Ravi Menon', text: 'Still with me? The queue isn’t waiting.', tone: 'urgent' });
    }
    if (game.remaining > 0 && game.remaining <= 30) officeAudio.playTick();
  }, [game.elapsed, p1.scene, running, push]);

  // Emergencies break in between missions, never on top of a celebration.
  useEffect(() => {
    if (crisis || cleared !== null || dialogueOpen || !running) return;
    const next = CRISES.find((c) => c.scene <= p1.scene && !game.crises[c.id]);
    if (!next) return;
    // Never break in while the learner is typing an answer.
    const id = window.setInterval(() => {
      const el = document.activeElement;
      const typing = el instanceof HTMLTextAreaElement || (el instanceof HTMLInputElement && el.type !== 'range');
      if (document.hidden || typing) return;
      setCrisis(next);
    }, 2500);
    return () => window.clearInterval(id);
  }, [p1.scene, cleared, dialogueOpen, running, crisis, game.crises]);

  return (
    <>
      <div
        // On a phone, messages keep clear of the clock: low in a mission screen, under the HUD in the office.
        className={`pointer-events-none fixed left-4 right-4 space-y-2 sm:bottom-auto sm:right-auto sm:top-[172px] sm:w-[320px] ${
          p1.activeDrawer ? 'bottom-4 z-[60]' : 'top-[200px] z-[19]'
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
                t.tone === 'urgent' ? 'border-[#e0452c]' : 'border-[#0F766E]'
              }`}
            >
              <Portrait who={t.from} size={38} />
              <div className="min-w-0 flex-1">
                <p className={`text-[11px] font-bold uppercase tracking-wider ${t.tone === 'urgent' ? 'text-[#c2321b]' : 'text-[#0F766E]'}`}>
                  {t.title}
                </p>
                <p className="text-[13px] leading-snug">{t.text}</p>
              </div>
              <button
                type="button"
                aria-label="Dismiss"
                onClick={() => setToasts((list) => list.filter((x) => x.key !== t.key))}
                className="rounded-md p-0.5 text-[#8a9a92] hover:text-[#0B1F19] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {cleared !== null && <MissionCleared key={cleared} mission={cleared} onNext={() => game.celebrate(cleared)} />}
        {cleared === null && crisis && <CrisisCard key={crisis.id} crisis={crisis} onDone={() => setCrisis(null)} />}
      </AnimatePresence>
    </>
  );
};
