import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

// "DISCOVER <CROWDFUNDING | PRIVATE EQUITY | VENTURE CAPITAL | CLUB DEAL>" — the rotating word of the
// original justmebenltd.uk heading, bold and in the site colour. Each word enters letter by letter
// (rise + unblur + flip) with a light sweep underneath. An optional suffix (e.g. "?") travels with
// the word, so it never ends up alone on a new line.
const EASE = [0.16, 1, 0.3, 1] as const;

export const RotatingWords: React.FC<{ prefix: string; words: string[]; suffix?: string }> = ({ prefix, words, suffix = '' }) => {
  const [index, setIndex] = useState(0);
  const [reduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  useEffect(() => {
    if (words.length < 2 || reduced) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % words.length), 3000);
    return () => window.clearInterval(id);
  }, [words.length, reduced]);
  const current = words[index] || '';
  const tail = suffix ? ` ${suffix}` : '';
  return (
    <>
      <span className="block">{prefix}</span>
      <span className="relative inline-grid text-start align-baseline max-w-full [perspective:600px]">
        {words.map((w) => (
          <span key={w} aria-hidden="true" className="invisible col-start-1 row-start-1 whitespace-nowrap font-semibold">
            {w}
            {tail}
          </span>
        ))}
        <span className="sr-only">{current}</span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={current}
            aria-hidden="true"
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: '-0.35em', filter: 'blur(6px)' }}
            transition={{ duration: 0.3, ease: 'easeIn' }}
            className="relative col-start-1 row-start-1 whitespace-nowrap"
          >
            {/* dir="auto": letters are separate boxes, so in a right-to-left page a Latin word would be laid out backwards */}
            <span dir="auto" className="font-semibold text-[#2596be]">
              {Array.from(current).map((ch, i) => (
                <motion.span
                  key={i}
                  className="inline-block origin-bottom"
                  initial={reduced ? false : { opacity: 0, y: '0.55em', rotateX: -80, filter: 'blur(8px)' }}
                  animate={{ opacity: 1, y: 0, rotateX: 0, filter: 'blur(0px)' }}
                  transition={{ duration: 0.55, delay: i * 0.035, ease: EASE }}
                >
                  {ch === ' ' ? ' ' : ch}
                </motion.span>
              ))}
            </span>
            {tail && <span className="text-white/90">{tail}</span>}
            {/* Light sweep under the word */}
            {!reduced && (
              <motion.span
                className="pointer-events-none absolute left-0 -bottom-1 h-[3px] w-full rounded-full bg-gradient-to-r from-transparent via-[#63cbf0] to-transparent"
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{ scaleX: [0, 1, 1], opacity: [0, 1, 0] }}
                transition={{ duration: 1.1, delay: 0.15, ease: 'easeOut', times: [0, 0.5, 1] }}
                style={{ originX: 0 }}
              />
            )}
          </motion.span>
        </AnimatePresence>
      </span>
    </>
  );
};
