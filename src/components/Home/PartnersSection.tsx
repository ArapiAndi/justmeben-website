import React from 'react';
import { motion } from 'motion/react';
import { Handshake } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { LEGACY_SITE_URL } from '../../config/wp';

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
];

const MEMBERSHIP = {
  name: 'Jewish Economic Forum',
  logo: `${UPLOADS}2025/07/noroot-300x267.png`,
  url: 'https://jeforum.org/',
};

export const PartnersSection: React.FC = () => {
  const { t } = useLanguage();

  return (
    <section id="partners-section" className="py-24 sm:py-28 px-4 sm:px-6 lg:px-12 bg-white text-[#121316]">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.6 }}
        className="max-w-5xl mx-auto text-center"
      >
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#2596be]/10 border border-[#2596be]/25 text-[#155e78] text-xs font-semibold uppercase tracking-wider mb-4">
          <Handshake className="w-3.5 h-3.5 text-[#2596be]" />
          <span>{t('partners.badge')}</span>
        </div>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight text-neutral-900 leading-[1.18] mb-6">
          {t('partners.headline')}
        </h2>
        <p className="max-w-3xl mx-auto text-base sm:text-lg text-neutral-600 font-light leading-relaxed whitespace-pre-line">
          {t('partners.description')}
        </p>
        <p className="mt-6 max-w-3xl mx-auto text-lg sm:text-xl font-medium text-[#155e78] tracking-tight">
          {t('partners.tagline')}
        </p>

        <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-8 sm:gap-10">
          {PARTNERS.map((partner) => (
            <div
              key={partner.name}
              className={`w-56 h-36 rounded-2xl overflow-hidden border border-neutral-200/80 shadow-sm ${partner.card}`}
            >
              <img
                src={partner.logo}
                alt={partner.name}
                loading="lazy"
                decoding="async"
                className={`w-full h-full object-contain ${partner.fit}`}
              />
            </div>
          ))}

          <div className="hidden sm:block w-px h-24 bg-neutral-200" />

          <a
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
          </a>
        </div>
      </motion.div>
    </section>
  );
};
