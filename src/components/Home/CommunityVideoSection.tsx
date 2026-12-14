import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Play, Users } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useApp } from '../../context/AppContext';
import { isWpMode, wpSiteUrl } from '../../config/wp';
import { FEATURED_VIDEO, WpVideo } from '../../services/wpVideos';
import { EASE, DURATION, RISE_Y } from '../../lib/motion';

// "Global Professionals Network" block of the original home page with its single video;
// the rest of the library lives on the Intelligent Advice page (nothing else is loaded here).
export const CommunityVideoSection: React.FC = () => {
  const { t } = useLanguage();
  const { setCurrentPage } = useApp();
  const sectionRef = useRef<HTMLElement>(null);
  const current: WpVideo = FEATURED_VIDEO;
  // No <video> element exists until the visitor presses play: nothing is downloaded before that
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <section
      ref={sectionRef}
      id="community-video-section"
      className="py-24 sm:py-32 px-4 sm:px-6 lg:px-12 bg-gradient-to-b from-[#0c1e27] to-[#10303e] text-white"
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, y: RISE_Y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: DURATION, ease: EASE }}
            className="lg:col-span-5 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#2596be]/15 border border-[#2596be]/30 text-[#a5e1f7] text-xs font-semibold uppercase tracking-wider">
              <Users className="w-3.5 h-3.5 text-[#2596be]" />
              <span>{t('community.badge')}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight leading-[1.15]">
              {t('community.headline')}
            </h2>
            <p className="text-base sm:text-lg text-white/75 font-light leading-relaxed whitespace-pre-line">
              {t('community.description')}
            </p>
            <p className="text-base sm:text-lg font-medium text-[#a5e1f7] leading-snug border-l-2 border-[#2596be] ps-4">
              {t('community.tagline')}
            </p>
            <a
              id="intelligent-advice-link"
              href={isWpMode ? `${wpSiteUrl}intelligent-advice/` : '#intelligent-advice'}
              onClick={(e) => {
                e.preventDefault();
                setCurrentPage('intelligent-advice');
              }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#2596be] hover:bg-[#1d7b9c] text-white text-sm font-semibold transition-colors shadow-lg group"
            >
              <span>{t('community.allVideosBtn')}</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: RISE_Y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: DURATION, delay: 0.1, ease: EASE }}
            className="lg:col-span-7"
          >
            <div
              id="community-video-player"
              className="relative aspect-video rounded-3xl overflow-hidden bg-black shadow-2xl border border-white/10"
            >
              {isPlaying ? (
                <video
                  key={current.src}
                  src={current.src}
                  poster={current.poster}
                  controls
                  autoPlay
                  playsInline
                  controlsList="nodownload"
                  className="absolute inset-0 w-full h-full object-contain bg-black"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setIsPlaying(true)}
                  aria-label={`${t('community.playVideo')}: ${current.title}`}
                  className="absolute inset-0 w-full h-full group cursor-pointer"
                >
                  {current.poster ? (
                    <img
                      src={current.poster}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className={`absolute inset-0 w-full h-full ${current.vertical ? 'object-contain' : 'object-cover'}`}
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-[#133c4c] to-[#0b1920]" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                  <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full bg-[#2596be] text-white flex items-center justify-center shadow-2xl transition-transform duration-200 group-hover:scale-110">
                    <Play className="w-8 h-8 translate-x-0.5" fill="currentColor" />
                  </span>
                </button>
              )}
            </div>
          </motion.div>
        </div>

      </div>
    </section>
  );
};
