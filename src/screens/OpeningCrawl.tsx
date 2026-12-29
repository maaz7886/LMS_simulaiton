import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { primaryBtn } from '../components/phase1/ui';

/** The briefing that rolls up like film credits when someone opens the link. */
const LINES: Array<{ text: string; tone?: 'problem' | 'mission' }> = [
  { text: 'You are the new Product & Project Manager at Sahyadri Tech, in Pune.' },
  { text: 'Your client is Northstar Bank, in the United States.' },
  { text: '59 of your people handle its card complaints, on a $4.96M contract.' },
  { text: 'Every complaint takes 72 hours. The bank wants it done in 4.' },
  { text: 'The problem: your company is paid by the hour.', tone: 'problem' },
  { text: 'Make the work faster, and Sahyadri earns less.', tone: 'problem' },
  { text: 'What we need is a way to serve the bank faster without sinking the business.', tone: 'mission' },
  { text: 'It starts with one question. Where does the time really go?', tone: 'mission' },
];

/** How long the headline has the screen to itself, then the pace of the roll. */
const HEADLINE_MS = 2600;
const LINE_MS = 1700;

export const OpeningCrawl: React.FC<{ onEnter: () => void }> = ({ onEnter }) => {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(reduced ? LINES.length : 0);
  const done = shown >= LINES.length;
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (done) return;
    const id = window.setTimeout(() => setShown((n) => n + 1), shown === 0 ? HEADLINE_MS : LINE_MS);
    return () => window.clearTimeout(id);
  }, [shown, done]);

  // On short screens the roll outgrows the window, so follow the newest line.
  useEffect(() => {
    if (shown > 0) end.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'end' });
  }, [shown, reduced]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#06120F] text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(70% 55% at 50% 45%, rgba(15,118,110,0.35), transparent 70%)' }}
      />

      {!done && (
        <button
          type="button"
          onClick={() => setShown(LINES.length)}
          className="absolute right-4 top-4 z-10 cursor-pointer rounded-lg bg-white/10 px-3.5 py-2 text-xs font-bold text-white/70 hover:bg-white/20 hover:text-white"
        >
          Skip
        </button>
      )}

      <div className="relative h-full overflow-y-auto [mask-image:linear-gradient(to_bottom,transparent,black_56px)]">
        <div className="mx-auto flex min-h-full max-w-3xl flex-col items-center justify-center gap-3 px-6 py-10 text-center">
          <motion.h1
            layout="position"
            initial={reduced ? false : { scale: 0.12, opacity: 0, filter: 'blur(14px)' }}
            animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }}
            transition={{ duration: 2.1, ease: [0.16, 1, 0.3, 1] }}
            className="mb-3 text-[2.3rem] font-extrabold leading-[1.1] tracking-tight sm:text-[2.75rem]"
          >
            Welcome, future <span className="whitespace-nowrap text-[#FFD43B]">AI-native PM</span>
          </motion.h1>

          {LINES.slice(0, shown).map((line) => (
            <motion.p
              key={line.text}
              layout="position"
              initial={reduced ? false : { opacity: 0, y: 70 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
              className={`text-base leading-relaxed sm:text-lg ${
                line.tone === 'problem'
                  ? 'font-bold text-[#FF9B87]'
                  : line.tone === 'mission'
                    ? 'font-bold text-white'
                    : 'text-white/75'
              }`}
            >
              {line.text}
            </motion.p>
          ))}

          {done && (
            <motion.button
              initial={reduced ? false : { opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6, type: 'spring', damping: 14 }}
              type="button"
              autoFocus
              onClick={onEnter}
              className={`${primaryBtn(true)} mt-4 !px-12 !py-4 !text-base`}
            >
              Get me in
              <ArrowRight className="h-5 w-5" />
            </motion.button>
          )}
          <div ref={end} />
        </div>
      </div>
    </div>
  );
};
