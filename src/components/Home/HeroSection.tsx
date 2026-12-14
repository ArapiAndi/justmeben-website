import React, { useRef, useState, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { ArrowDown, Play } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import { isWpMode, isChatbotEnabled } from '../../config/wp';
import { RotatingWords } from '../RotatingWords';
import { EASE, DURATION, RISE_Y, CARD_HOVER } from '../../lib/motion';

export const HeroSection: React.FC = () => {
  const { setCurrentPage, openContactModal } = useApp();
  const { t } = useLanguage();
  const heroRef = useRef<HTMLElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isVideoActive, setIsVideoActive] = useState(false);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  // Enhanced parallax with scale effect for depth
  const backgroundY = useTransform(scrollYProgress, [0, 1], ['0%', '25%']);
  const backgroundScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', '20%']);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.1]);
  const overlayOpacity = useTransform(scrollYProgress, [0, 1], [0.6, 0.8]);

  // The Vimeo background player is costly: only on desktop, and only while the hero is on screen
  const canPlayVideo = useMemo(
    () =>
      !isWpMode &&
      typeof window !== 'undefined' &&
      window.matchMedia('(min-width: 1024px)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
      !(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData,
    []
  );
  const [heroInView, setHeroInView] = useState(true);

  useEffect(() => {
    const el = heroRef.current;
    if (!canPlayVideo || !el) return;
    const observer = new IntersectionObserver(([entry]) => setHeroInView(entry.isIntersecting), { threshold: 0.05 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [canPlayVideo]);

  useEffect(() => {
    if (!canPlayVideo || !heroInView) {
      setIsVideoActive(false);
      return;
    }
    // Show high quality poster image first, then transition into video playback
    const timer = setTimeout(() => {
      setIsVideoActive(true);
    }, 2800);

    return () => clearTimeout(timer);
  }, [canPlayVideo, heroInView]);

  const scrollToNext = () => {
    // Next section after the hero (About in standalone, the Q&As in WordPress)
    const next = document.getElementById('about-section') || heroRef.current?.nextElementSibling;
    next?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      ref={heroRef}
      id="hero-section"
      className={`relative flex items-center justify-between overflow-hidden pb-14 lg:pb-16 px-4 sm:px-6 lg:px-12 bg-neutral-950 text-white ${isWpMode ? 'min-h-[100svh] pt-24 pb-28 lg:pb-16' : 'min-h-screen pt-24'}`}
    >
      {/* Background Layer with Enhanced Cinematic Depth */}
      <motion.div
        style={{ y: backgroundY, scale: backgroundScale }}
        className="absolute inset-0 z-0 overflow-hidden pointer-events-none select-none"
      >
        <img
          src="https://i.vimeocdn.com/video/1803414809-dbb4e9edbd32c7e984e6de59d8910007b1b67b889b4bb059177a6627c0bad3be-d_1920x1080?r=pad"
          alt="JUSTMEBEN LTD Hero Background"
          className="absolute inset-0 w-full h-full object-cover filter brightness-[0.60] contrast-[1.15]"
        />

        <div
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            isVideoActive ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {isVideoActive && (
            <iframe
              ref={iframeRef}
              src="https://player.vimeo.com/video/916019702?h=eb1eb8f345&background=1&autoplay=1&loop=1&byline=0&title=0&muted=1&controls=0&autopause=0"
              className="absolute top-1/2 left-1/2 w-[180vh] min-w-full min-h-full h-[56.25vw] -translate-x-1/2 -translate-y-1/2 object-cover pointer-events-none scale-[1.05]"
              frameBorder="0"
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
              title="JUSTMEBEN LTD Background Asset"
            />
          )}
          {/* Darkens the video (cheaper than a CSS filter on a playing iframe) */}
          <div className="absolute inset-0 bg-black/45" />
        </div>

        {/* Enhanced Multi-layered Overlays with Dynamic Opacity */}
        <motion.div
          style={{ opacity: overlayOpacity }}
          className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/60 to-neutral-950/40 pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-neutral-950/95 via-neutral-950/50 to-transparent pointer-events-none" />
        <div className="absolute inset-0 bg-radial from-transparent via-black/30 to-black/70 pointer-events-none" />
        {/* Teal Ambient Glow */}
        <div className="absolute inset-0 bg-radial from-[#2596be]/10 via-transparent to-transparent opacity-40 pointer-events-none" />
      </motion.div>

      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className={`relative z-10 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 ${isWpMode ? 'items-center pt-0 lg:pt-12' : 'items-end pt-12'}`}
      >
        {/* Left Column: Enhanced Headline & CTAs */}
        <motion.div
          initial={{ opacity: 0, y: RISE_Y }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION, ease: EASE }}
          className={`flex flex-col justify-center space-y-8 ${isWpMode ? 'lg:col-span-10' : 'lg:col-span-8'}`}
        >
          {/* Badge - Minimal Animation (in WordPress: the original "Crowdfunding & Private Equity Consultants" line) */}
          <motion.div
            initial={{ opacity: 0, y: RISE_Y }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION, delay: 0.05, ease: EASE }}
            className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#2596be]/12 border border-[#2596be]/30 text-xs text-[#155e78] font-semibold tracking-wide w-fit transition-all"
          >
            <span className="w-2 h-2 rounded-full bg-[#2596be]" />
            <span>{t('hero.badge')}</span>
          </motion.div>

          {/* Main Headline with Letter Stagger Effect */}
          <motion.div className="space-y-2">
            <h1
              id="hero-headline"
              className="text-[clamp(1.75rem,9vw,2.6rem)] leading-[1.1] sm:text-6xl md:text-7xl font-normal tracking-tight sm:leading-[1.05] text-white max-w-3xl text-balance"
            >
              {isWpMode ? (
                // The original animated question: LOOKING FOR <rotating word> ?
                <motion.span
                  initial={{ opacity: 0, y: RISE_Y }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: DURATION, delay: 0.1, ease: EASE }}
                  className="block uppercase"
                >
                  <RotatingWords
                    prefix={t('faqSection.headlinePrefix')}
                    words={(t('faqSection.headlineWords') as unknown as string[]) || []}
                    suffix=""
                  />
                </motion.span>
              ) : (
                <>
                  <motion.span
                    initial={{ opacity: 0, y: RISE_Y }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: DURATION, delay: 0.1, ease: EASE }}
                    className="block"
                  >
                    {t('hero.headline1')}
                  </motion.span>
                  <motion.span
                    initial={{ opacity: 0, y: RISE_Y }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: DURATION, delay: 0.15, ease: EASE }}
                    className="block bg-gradient-to-r from-[#2596be] to-[#a5e1f7] bg-clip-text text-transparent"
                  >
                    {t('hero.headline2')}
                  </motion.span>
                </>
              )}
            </h1>
          </motion.div>

          {isWpMode && (
            <motion.div
              initial={{ opacity: 0, y: RISE_Y }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: DURATION, delay: 0.2, ease: EASE }}
              className="flex flex-col sm:flex-row gap-3 pt-2"
            >
              <button
                id="hero-videos-btn"
                onClick={() => setCurrentPage('intelligent-advice')}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/25 text-white font-medium text-sm transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4 text-[#63cbf0]" fill="currentColor" />
                <span>{t('community.libraryTitle')}</span>
              </button>
            </motion.div>
          )}

          {/* Subtitle with Smooth Reveal */}
          {!isWpMode && (
          <motion.p
            id="hero-subtext"
            initial={{ opacity: 0, y: RISE_Y }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION, delay: 0.2, ease: EASE }}
            className="text-base sm:text-lg md:text-xl text-white/90 font-light leading-relaxed max-w-2xl"
          >
            {t('hero.subheading')}
          </motion.p>
          )}

        </motion.div>

        {/* Right Column: Premium Stat Card (not part of the original site) */}
        {!isWpMode && (
        <motion.div
          initial={{ opacity: 0, y: RISE_Y }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION, delay: 0.2, ease: EASE }}
          className="lg:col-span-4 flex flex-col items-start lg:items-end justify-end space-y-8"
        >
          <motion.div
            whileHover={CARD_HOVER}
            id="hero-stat-card"
            className="w-full sm:w-auto min-w-[260px] p-8 rounded-3xl bg-gradient-to-br from-neutral-900/70 to-neutral-900/50 border border-[#2596be]/50 shadow-2xl shadow-[#2596be]/20 transition-all duration-400 hover:border-[#2596be]"
          >
            <motion.div
              initial={{ opacity: 0, y: RISE_Y }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: DURATION, delay: 0.7, ease: EASE }}
              className="text-5xl font-normal text-[#a5e1f7] tracking-tight"
            >
              £120M+
            </motion.div>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: DURATION, delay: 0.8, ease: EASE }}
              className="text-sm text-white/80 font-light mt-2 tracking-wide"
            >
              Transactions & Advisory Structured
            </motion.p>
          </motion.div>
        </motion.div>
        )}
      </motion.div>

      {/* Enhanced Scroll CTA */}
      <div
        style={{ '--jmb-distance': '8px' } as React.CSSProperties}
        className={`jmb-float-y absolute bottom-8 left-1/2 -translate-x-1/2 lg:left-auto lg:translate-x-0 ${isChatbotEnabled ? 'lg:right-32' : 'lg:right-16'} z-20 flex items-center gap-3 px-5 py-3 rounded-full bg-neutral-900/60 border border-white/20 text-white/90 hover:text-white hover:border-[#2596be]/60 text-xs font-light tracking-wider transition-all cursor-pointer group`}
        onClick={scrollToNext}
      >
        <span>{t('hero.scrollCTA')}</span>
        <ArrowDown className="w-4 h-4 text-[#2596be]" />
      </div>
    </section>
  );
};
