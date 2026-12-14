import React, { useEffect } from 'react';
import Lenis from 'lenis';
import { motion } from 'motion/react';
import { DURATION, EASE } from '../lib/motion';

let activeLenis: Lenis | null = null;

// Jump to a page position. Lenis keeps its own target, so a plain window.scrollTo would be undone by it.
export const scrollToY = (y: number, smooth = false) => {
  if (activeLenis) activeLenis.scrollTo(y, { immediate: !smooth, force: true });
  else window.scrollTo({ top: y, behavior: smooth ? 'smooth' : 'auto' });
};

// Inertial page scroll (wheel/trackpad only; touch keeps the native feel). Nested scroll areas
// (chat, modals, menus) scroll on their own, and while a modal locks the body the page stays still.
export const SmoothScroll: React.FC = () => {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({ autoRaf: true, lerp: 0.085, wheelMultiplier: 0.95, allowNestedScroll: true, anchors: true });
    activeLenis = lenis;
    const sync = () => (document.body.style.overflow === 'hidden' ? lenis.stop() : lenis.start());
    const observer = new MutationObserver(sync);
    observer.observe(document.body, { attributes: true, attributeFilter: ['style'] });
    return () => {
      observer.disconnect();
      lenis.destroy();
      activeLenis = null;
    };
  }, []);
  return null;
};

// Each home section fades in as it enters the viewport; its own elements then rise into place
// with the shared motion settings (src/lib/motion.ts), so nothing moves twice.
export const Reveal: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <motion.div
    initial={{ opacity: 0 }}
    whileInView={{ opacity: 1 }}
    viewport={{ once: true, margin: '-60px' }}
    transition={{ duration: DURATION, ease: EASE }}
  >
    {children}
  </motion.div>
);
