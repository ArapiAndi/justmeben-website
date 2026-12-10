import React from 'react';
import { ArrowRight, LockKeyhole } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { CLUB_URL } from '../config/wp';

// "Accedi": the WordPress page is empty, its menu entry only points to the Club platform
export const AccessPage: React.FC = () => {
  const { t } = useLanguage();
  return (
    <div id="access-page" className="min-h-screen bg-gradient-to-b from-[#0c1e27] to-[#10303e] text-white flex items-center px-4 sm:px-6 lg:px-12 pt-32 pb-20">
      <div className="max-w-xl mx-auto text-center space-y-6">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-[#2596be]/15 border border-[#2596be]/30 flex items-center justify-center">
          <LockKeyhole className="w-7 h-7 text-[#63cbf0]" />
        </div>
        <span className="block text-xs font-semibold uppercase tracking-widest text-[#63cbf0]">{t('accessPage.eyebrow')}</span>
        <h1 className="text-4xl sm:text-5xl font-normal tracking-tight leading-[1.1]">{t('accessPage.title')}</h1>
        <p className="text-base sm:text-lg text-white/75 font-light leading-relaxed">{t('accessPage.description')}</p>
        <a
          id="access-club-btn"
          href={CLUB_URL}
          className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#2596be] hover:bg-[#1d7b9c] text-white font-semibold shadow-lg shadow-[#2596be]/30 transition-colors group"
        >
          <span>{t('accessPage.button')}</span>
          <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
        </a>
        <p className="text-xs text-white/50">{t('accessPage.note')}</p>
      </div>
    </div>
  );
};
