import React, { useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { isWpMode } from '../../config/wp';
import { ArrowRight, Sparkles } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import { EASE, DURATION, RISE_Y } from '../../lib/motion';

export const ContactCtaBanner: React.FC = () => {
  const { openContactModal } = useApp();
  const { t } = useLanguage();
  const bannerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: bannerRef,
    offset: ['start end', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ['-12%', '12%']);

  return (
    <section
      id="contact-cta-section"
      className="py-16 sm:py-20 px-4 sm:px-6 lg:px-12 bg-white"
    >
      <div className="max-w-7xl mx-auto">
        {/* Enhanced Premium Banner with Sophisticated Parallax */}
        <motion.div
          ref={bannerRef}
          initial={{ opacity: 0, y: RISE_Y }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: DURATION, ease: EASE }}
          className="relative rounded-2xl overflow-hidden min-h-[480px] sm:min-h-[560px] flex items-center justify-center text-center shadow-lg bg-neutral-900 group"
        >
          {/* Executive imagery with Enhanced Parallax */}
          <motion.img
            style={{ y: bgY }}
            src="https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=2000&q=85"
            alt="Executives overlooking city skyline from terrace"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-[130%] object-cover object-top filter brightness-50 contrast-110"
          />

          {/* Multi-layer Atmospheric Gradient Overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/45" />

          {/* Centered Premium Content */}
          <div className="relative z-10 max-w-3xl mx-auto px-8 py-16 flex flex-col items-center space-y-8">
            <motion.div
              initial={{ opacity: 0, y: RISE_Y }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: DURATION, delay: 0.1, ease: EASE }}
              className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#2596be]/15 border border-[#2596be]/30 text-xs font-semibold text-[#a5e1f7] uppercase tracking-wider"
            >
              <Sparkles className="w-4 h-4 text-[#2596be]" />
              <span>{t('contact.badge')}</span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: RISE_Y }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: DURATION, delay: 0.15, ease: EASE }}
              className="space-y-3"
            >
              <h2
                id="cta-banner-headline"
                className="text-5xl sm:text-6xl md:text-7xl font-normal text-white tracking-tight leading-[1.1]"
              >
                {isWpMode ? (
                  <>
                    <span className="block">{t('contact.supportTitle')}</span>
                    <span className="block mt-3 text-2xl sm:text-3xl md:text-4xl bg-gradient-to-r from-[#2596be] via-[#a5e1f7] to-[#2596be] bg-clip-text text-transparent">
                      {t('contact.supportSubtitle')}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="block">{t('contact.headline1')}</span>
                    <span className="block bg-gradient-to-r from-[#2596be] via-[#a5e1f7] to-[#2596be] bg-clip-text text-transparent">
                      {t('contact.headline2')}
                    </span>
                  </>
                )}
              </h2>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: RISE_Y }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: DURATION, delay: 0.25, ease: EASE }}
              className="text-white/85 text-base sm:text-lg font-light max-w-2xl leading-relaxed whitespace-pre-line"
            >
              {isWpMode ? t('contact.supportText') : t('contact.description')}
            </motion.p>

            {isWpMode && (
              <motion.div
                initial={{ opacity: 0, y: RISE_Y }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: DURATION, delay: 0.28, ease: EASE }}
                className="flex flex-col items-center gap-4 max-w-2xl"
              >
                <div className="inline-flex flex-col sm:flex-row items-center gap-1 sm:gap-2 px-5 py-2.5 rounded-2xl sm:rounded-full bg-white/10 border border-white/20 text-sm sm:text-base">
                  <span className="font-semibold text-white">{t('contact.hoursLabel')}</span>
                  <span className="hidden sm:inline text-white/40">·</span>
                  <span className="text-white/85">{t('contact.hours')}</span>
                </div>
                <p className="text-white/70 text-sm sm:text-base font-light leading-relaxed whitespace-pre-line">
                  {t('contact.supportText2')}
                </p>
              </motion.div>
            )}

            <motion.button
              initial={{ opacity: 0, y: RISE_Y }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: DURATION, delay: 0.3, ease: EASE }}
              whileHover={{ y: -3, boxShadow: '0 18px 36px -12px rgba(37, 150, 190, 0.45)', transition: { duration: 0.3, delay: 0, ease: EASE } }}
              whileTap={{ scale: 0.94 }}
              id="cta-banner-btn"
              onClick={openContactModal}
              className="flex items-center gap-3 px-9 py-5 rounded-full bg-[#2596be] text-white font-semibold text-base sm:text-lg tracking-tight transition-all duration-200 shadow-lg hover:bg-[#1d7b9c] cursor-pointer group"
            >
              <span>{t('contact.ctaBtn')}</span>
              <ArrowRight className="jmb-nudge-x w-5 h-5" />
            </motion.button>

            {/* Support hours and company profile request, from the original home page */}
            <div className="pt-2 space-y-4 flex flex-col items-center">
              {!isWpMode && (
                <p className="max-w-xl text-xs sm:text-sm text-white/70 font-light leading-relaxed">
                  <span className="font-semibold text-white/90">{t('contact.supportTitle')}</span> {t('contact.supportText')}
                </p>
              )}
              <a
                id="company-profile-btn"
                href="mailto:info@justmebenltd.uk?subject=Request%20Company%20Profile"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/30 text-white/90 hover:text-white hover:border-[#2596be] text-xs sm:text-sm font-medium transition-colors"
              >
                {t('contact.companyProfileBtn')}
              </a>
              {isWpMode && (
                <p className="pt-2 max-w-xl text-base sm:text-lg font-medium text-[#a5e1f7] leading-snug">
                  {t('contact.supportTagline')}
                </p>
              )}
              {isWpMode && (
                <div className="pt-2 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-x-6 gap-y-1 text-xs sm:text-sm text-white/80">
                  <a href="mailto:info@justmebenltd.uk" className="hover:text-white">info@justmebenltd.uk</a>
                  <a href="mailto:support@justmebenltd.uk" className="hover:text-white">support@justmebenltd.uk</a>
                  <a href="https://maps.app.goo.gl/xzhtj3qFhw21f9dM8" target="_blank" rel="noopener noreferrer" className="hover:text-white">590 KINGSTON ROAD SW20 8DN LONDON - UNITED KINGDOM</a>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
