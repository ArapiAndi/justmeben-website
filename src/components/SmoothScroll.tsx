import React, { useEffect } from 'react';
import Lenis from 'lenis';
import { motion } from 'motion/react';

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

// Each home section rises softly into place as it enters the viewport.
export const Reveal: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 56 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '0px 0px -12% 0px' }}
    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
  >
    {children}
  </motion.div>
);
