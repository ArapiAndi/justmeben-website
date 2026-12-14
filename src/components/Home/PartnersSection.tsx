import React from 'react';
import { motion } from 'motion/react';
import { Handshake } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { LEGACY_SITE_URL } from '../../config/wp';
import aepiLogo from '../../assets/partners/aepi-confederazione.jpg';
import { EASE, DURATION, RISE_Y, CARD_HOVER } from '../../lib/motion';

const UPLOADS = `${LEGACY_SITE_URL}wp-content/uploads/`;

// Logos published on the original home page
const PARTNERS = [
  { name: 'Seedrs', logo: `${UPLOADS}2024/09/Screenshot-2024-09-21-alle-23.04.56.png`, card: 'bg-white', fit: 'p-5' },
  {
    name: 'Primevest Capital Holdings Limited',
    logo: `${UPLOADS}2024/11/WhatsApp-Image-2024-11-06-at-09.03.41-300x300.jpeg`,
    // the logo artwork has its own dark slate background
    card: 'bg-[#3d404d]',
    fit: '',
  },
  // the logo artwork has a light grey background: the card matches it
  { name: 'AEPI Confederazione', logo: aepiLogo, card: 'bg-[#f7f7f7]', fit: 'p-3' },
];

const MEMBERSHIP = {
  name: 'Jewish Economic Forum',
  logo: `${UPLOADS}2025/07/noroot-300x267.png`,
  url: 'https://jeforum.org/',
};

// Text lines rise one after another, then the logos follow in sequence
const STAGGER = { hidden: {}, show: { transition: { staggerChildren: 0.12 } } };
const RISE = {
  hidden: { opacity: 0, y: RISE_Y, filter: 'blur(6px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: DURATION, ease: EASE } },
};
const LOGO_STAGGER = { hidden: {}, show: { transition: { staggerChildren: 0.14, delayChildren: 0.1 } } };
const LOGO = {
  hidden: { opacity: 0, y: 32, scale: 0.9 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.65, ease: EASE } },
};
const DIVIDER = { hidden: { scaleY: 0 }, show: { scaleY: 1, transition: { duration: 0.6, ease: EASE } } };

export const PartnersSection: React.FC = () => {
  const { t } = useLanguage();

  return (
    <section id="partners-section" className="py-24 sm:py-28 px-4 sm:px-6 lg:px-12 bg-white text-[#121316]">
      <motion.div
        variants={STAGGER}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-60px' }}
        className="max-w-5xl mx-auto text-center"
      >
        <motion.div variants={RISE} className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#2596be]/10 border border-[#2596be]/25 text-[#155e78] text-xs font-semibold uppercase tracking-wider mb-4">
          <Handshake className="w-3.5 h-3.5 text-[#2596be]" />
          <span>{t('partners.badge')}</span>
        </motion.div>
        <motion.h2 variants={RISE} className="text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight text-neutral-900 leading-[1.18] mb-6">
          {t('partners.headline')}
        </motion.h2>
        <motion.p variants={RISE} className="max-w-3xl mx-auto text-base sm:text-lg text-neutral-600 font-light leading-relaxed whitespace-pre-line">
          {t('partners.description')}
        </motion.p>
        <motion.p variants={RISE} className="mt-6 max-w-3xl mx-auto text-lg sm:text-xl font-medium text-[#155e78] tracking-tight">
          {t('partners.tagline')}
        </motion.p>

        <motion.div
          variants={LOGO_STAGGER}
          className="mt-12 flex flex-col sm:flex-row sm:flex-wrap items-center justify-center gap-8 sm:gap-x-8 sm:gap-y-8"
        >
          {PARTNERS.map((partner) => (
            <motion.div
              key={partner.name}
              variants={LOGO}
              whileHover={CARD_HOVER}
              transition={{ type: 'spring', stiffness: 300, damping: 22 }}
              className={`w-56 lg:w-52 h-36 lg:h-32 rounded-2xl overflow-hidden border border-neutral-200/80 shadow-sm ${partner.card}`}
            >
              <img
                src={partner.logo}
                alt={partner.name}
                loading="lazy"
                decoding="async"
                className={`w-full h-full object-contain ${partner.fit}`}
              />
            </motion.div>
          ))}

          <motion.div variants={DIVIDER} className="hidden xl:block w-px h-24 bg-neutral-200 origin-top" />

          <motion.a
            variants={LOGO}
            id="membership-link"
            href={MEMBERSHIP.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-4 group"
          >
            <span className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
              {t('partners.memberOf')}
            </span>
            <img
              src={MEMBERSHIP.logo}
              alt={MEMBERSHIP.name}
              loading="lazy"
              decoding="async"
              className="w-28 h-28 object-contain rounded-xl border border-neutral-200/80 shadow-sm transition-transform group-hover:scale-105"
            />
          </motion.a>
        </motion.div>
      </motion.div>
    </section>
  );
};
