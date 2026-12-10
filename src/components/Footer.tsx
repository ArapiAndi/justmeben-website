import React from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { isWpMode, wpSiteUrl } from '../config/wp';
import { ArrowRight, ArrowUp } from 'lucide-react';
import { scrollToY } from './SmoothScroll';

export const Footer: React.FC = () => {
  const { setCurrentPage, openContactModal } = useApp();
  const { t } = useLanguage();

  const scrollToTop = () => {
    scrollToY(0);
  };

  const handleNav = (page: string) => {
    setCurrentPage(page);
    scrollToTop();
  };

  return (
    <footer
      id="main-footer"
      className="bg-black text-white rounded-t-[32px] sm:rounded-t-[48px] pt-16 sm:pt-20 pb-12 px-6 sm:px-12 lg:px-16 overflow-hidden border-t border-neutral-800"
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 pb-16 border-b border-neutral-800/80">
          {/* Left Column: Mission, CTA button and Brand */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-8">
            <div className="space-y-6 max-w-sm">
              <p className="text-sm sm:text-base text-neutral-300 font-light leading-relaxed">
                {t('footer.mission')}
              </p>
            </div>

            {/* JUST ME BEN LTD Logo */}
            <div className="pt-8">
              <img
                src="https://club.justmebenltd.uk/images/logo.png"
                alt="JUSTMEBEN LTD"
                className="h-12 sm:h-14 w-auto max-h-14 object-contain"
              />
              <div className="mt-6 flex items-center gap-4 text-xs sm:text-sm">
                <span className="text-neutral-500 uppercase tracking-widest text-[10px] font-medium">
                  {t('footer.followUs')}
                </span>
                <a
                  href="https://www.linkedin.com/company/justmebenltd/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-neutral-300 hover:text-white transition-colors"
                >
                  LinkedIn
                </a>
                <a
                  href="https://www.instagram.com/just_me_ben_ltd/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-neutral-300 hover:text-white transition-colors"
                >
                  Instagram
                </a>
              </div>
            </div>
          </div>

          {/* Middle & Right Navigation Columns */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8 text-xs sm:text-sm">
            {isWpMode ? (
              <>
                {/* Primary Nav: the pages of justmebenltd.uk */}
                <div className="space-y-3 flex flex-col">
                  <span className="text-neutral-500 uppercase tracking-widest text-[10px] font-medium mb-1">
                    {t('footer.primary')}
                  </span>
                  <button onClick={() => handleNav('home')} className="text-left text-neutral-300 hover:text-white transition-colors">
                    {t('footer.home')}
                  </button>
                  <button onClick={() => handleNav('blog')} className="text-left text-neutral-300 hover:text-white transition-colors">
                    {t('nav.news')}
                  </button>
                  <button id="footer-videos-link" onClick={() => handleNav('intelligent-advice')} className="text-left text-neutral-300 hover:text-white transition-colors">
                    {t('footer.videos')}
                  </button>
                  <a href="https://club.justmebenltd.uk/" target="_blank" rel="noopener noreferrer" className="text-left text-neutral-300 hover:text-white transition-colors flex items-center gap-1.5">
                    <span>{t('footer.club')}</span>
                    <ArrowRight className="w-3 h-3 text-neutral-500" />
                  </a>
                </div>

                {/* Legal: WordPress pages */}
                <div className="space-y-3 flex flex-col">
                  <span className="text-neutral-500 uppercase tracking-widest text-[10px] font-medium mb-1">
                    {t('footer.governance')}
                  </span>
                  <a href="https://www.linkedin.com/company/justmebenltd/" target="_blank" rel="noreferrer" className="text-neutral-300 hover:text-white transition-colors">
                    {t('footer.network')}
                  </a>
                  <a href={`${wpSiteUrl}privacy-policy/`} className="text-neutral-300 hover:text-white transition-colors">
                    {t('footer.privacy')}
                  </a>
                  <a href={`${wpSiteUrl}cookie-policy-it/`} className="text-neutral-300 hover:text-white transition-colors">
                    {t('footer.cookiePolicy')}
                  </a>
                  <a href={`${wpSiteUrl}termini-e-condizioni-aderenti-it/`} className="text-neutral-300 hover:text-white transition-colors">
                    {t('footer.terms')}
                  </a>
                </div>
              </>
            ) : (
              <>
            {/* Primary Nav */}
            <div className="space-y-3 flex flex-col">
              <span className="text-neutral-500 uppercase tracking-widest text-[10px] font-medium mb-1">
                {t('footer.primary')}
              </span>
              <button
                onClick={() => handleNav('home')}
                className="text-left text-neutral-300 hover:text-white transition-colors"
              >
                {t('footer.home')}
              </button>
              <button
                onClick={() => handleNav('about')}
                className="text-left text-neutral-300 hover:text-white transition-colors"
              >
                {t('footer.about')}
              </button>
              <button
                onClick={() => handleNav('about')}
                className="text-left text-neutral-300 hover:text-white transition-colors"
              >
                {t('footer.approach')}
              </button>
              <button
                onClick={() => handleNav('criteria')}
                className="text-left text-neutral-300 hover:text-white transition-colors"
              >
                {t('footer.investment')}
              </button>
              <button
                onClick={() => handleNav('portfolio')}
                className="text-left text-neutral-300 hover:text-white transition-colors"
              >
                {t('footer.opportunities')}
              </button>
              <button
                onClick={() => handleNav('blog')}
                className="text-left text-neutral-300 hover:text-white transition-colors flex items-center gap-1.5"
              >
                <span>{t('footer.insights')}</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/15 text-white/90">AI</span>
              </button>
              <button
                id="footer-videos-link"
                onClick={() => handleNav('intelligent-advice')}
                className="text-left text-neutral-300 hover:text-white transition-colors"
              >
                {t('footer.videos')}
              </button>
            </div>

            {/* Legal & Social */}
            <div className="space-y-3 flex flex-col">
              <span className="text-neutral-500 uppercase tracking-widest text-[10px] font-medium mb-1">
                {t('footer.governance')}
              </span>
              <a
                href="https://www.linkedin.com/company/justmebenltd/"
                target="_blank"
                rel="noreferrer"
                className="text-neutral-300 hover:text-white transition-colors"
              >
                {t('footer.network')}
              </a>
              <button
                onClick={() => handleNav('privacy-policy')}
                className="text-left text-neutral-300 hover:text-white transition-colors"
              >
                {t('footer.privacy')}
              </button>
              <button
                onClick={() => handleNav('terms-of-service')}
                className="text-left text-neutral-300 hover:text-white transition-colors"
              >
                {t('footer.terms')}
              </button>
              <button
                onClick={() => handleNav('cookie-policy')}
                className="text-left text-neutral-300 hover:text-white transition-colors"
              >
                {t('footer.cookiePolicy')}
              </button>
              <button
                onClick={() => handleNav('risk-disclaimer')}
                className="text-left text-neutral-300 hover:text-white transition-colors"
              >
                {t('footer.riskDisclaimer')}
              </button>
              <button
                onClick={() => handleNav('data-subject-rights')}
                className="text-left text-neutral-300 hover:text-white transition-colors"
              >
                {t('footer.dataRights')}
              </button>
              <a
                href="https://club.justmebenltd.uk/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-left text-neutral-300 hover:text-white transition-colors pt-2 text-xs flex items-center gap-1.5"
              >
                <span>{t('footer.club')}</span>
                <ArrowRight className="w-3 h-3 text-neutral-500" />
              </a>
            </div>
              </>
            )}

            {/* Contact & Location */}
            <div className="space-y-3 col-span-2 sm:col-span-1">
              <span className="text-neutral-500 uppercase tracking-widest text-[10px] font-medium mb-1">
                {t('footer.contact')}
              </span>
              <div className="space-y-1">
                <a
                  href="mailto:info@justmebenltd.uk"
                  className="block text-neutral-300 hover:text-white transition-colors truncate"
                >
                  info@justmebenltd.uk
                </a>
                <a
                  href="mailto:support@justmebenltd.uk"
                  className="block text-neutral-300 hover:text-white transition-colors truncate"
                >
                  support@justmebenltd.uk
                </a>
              </div>
              <p className="text-neutral-300 text-xs leading-relaxed pt-1">
                590 Kingston Road, SW20 8DN<br />London, United Kingdom
              </p>
              <p className="text-neutral-500 text-[11px] pt-1">
                Company No. 15780010 • Global Professionals Network
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Back to top */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500 font-light">
          <div>{t('footer.copyright')}</div>
          <button
            id="back-to-top-btn"
            onClick={scrollToTop}
            className="flex items-center gap-1.5 hover:text-white transition-colors group cursor-pointer"
          >
            <span>{t('footer.backToTop')}</span>
            <ArrowUp className="w-3.5 h-3.5 transition-transform group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};
