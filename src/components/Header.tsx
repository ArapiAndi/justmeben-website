import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ArrowRight, Menu, X, LogIn } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { isWpMode } from '../config/wp';
import { scrollToY } from './SmoothScroll';

export const Header: React.FC = () => {
  const { currentPage, setCurrentPage, openContactModal } = useApp();
  const { t } = useLanguage();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // The drawer is a fixed sheet below the header: keep the page from scrolling behind it
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // Measure the header after it has re-rendered in its compact "menu open" state
    const header = document.getElementById('main-header');
    const measure = () => {
      if (header) document.documentElement.style.setProperty('--jmb-header-h', `${header.offsetHeight}px`);
    };
    const frame = requestAnimationFrame(measure);
    const observer = header && 'ResizeObserver' in window ? new ResizeObserver(measure) : null;
    if (header && observer) observer.observe(header);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileMenuOpen]);

  // WordPress: only the pages that exist on justmebenltd.uk. Standalone keeps the demo pages.
  const navItems = isWpMode
    ? [
        { id: 'home', labelKey: 'nav.home' },
        { id: 'blog', labelKey: 'nav.news' },
        { id: 'intelligent-advice', labelKey: 'community.libraryTitle' },
      ]
    : [
        { id: 'home', labelKey: 'nav.home' },
        { id: 'about', labelKey: 'nav.about' },
        { id: 'criteria', labelKey: 'nav.criteria' },
        { id: 'portfolio', labelKey: 'nav.portfolio' },
        { id: 'blog', labelKey: 'nav.blog' },
      ];

  const handleNavClick = (pageId: string) => {
    setCurrentPage(pageId);
    setMobileMenuOpen(false);
    scrollToY(0);
  };

  return (
    <header
      id="main-header"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        mobileMenuOpen
          ? 'py-3 bg-[#0c1e27] shadow-none'
          : isScrolled
          ? 'py-3 bg-neutral-950/90 border-b border-white/10 shadow-lg'
          : 'py-5 bg-gradient-to-b from-black/50 via-black/20 to-transparent'
      }`}
    >
      {/* relative z-10: stays clickable above the mobile menu sheet rendered below */}
      <div className="relative z-[60] max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
        {/* Brand Logo - Justmeben LTD */}
        <button
          id="brand-logo-btn"
          onClick={() => handleNavClick('home')}
          className="group flex items-center text-left focus:outline-none transition-transform hover:scale-[1.03] cursor-pointer"
        >
          <img
            src="https://club.justmebenltd.uk/images/logo.png"
            alt="JUSTMEBEN LTD"
            className="h-9 sm:h-12 w-auto max-w-[46vw] sm:max-w-[200px] xl:max-w-none max-h-12 object-contain drop-shadow"
          />
        </button>

        {/* Center Pill Navigation */}
        <nav
          id="desktop-navigation"
          aria-label="Main Navigation"
          className="hidden lg:flex items-center p-1 rounded-full bg-black/50 border border-white/20 shadow-inner"
        >
          {navItems.map((item) => {
            const isActive = currentPage === item.id || (item.id === 'blog' && currentPage === 'blog-detail');
            return (
              <button
                key={item.id}
                id={`nav-link-${item.id}`}
                onClick={() => handleNavClick(item.id)}
                className={`relative px-3 lg:px-4 py-1.5 text-xs sm:text-sm font-medium rounded-full whitespace-nowrap transition-all duration-200 ${
                  isActive
                    ? 'text-white bg-[#2596be] shadow-md font-semibold'
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}
              >
                {t(item.labelKey)}
              </button>
            );
          })}
        </nav>

        {/* Right CTA & Sign In Buttons */}
        <div className="hidden lg:flex items-center gap-2">
          {/* Language Switcher */}
          <LanguageSwitcher />

          {/* Sign In link */}
          <a
            href="https://club.justmebenltd.uk/"
            id="header-sign-in-btn"
            target="_blank"
            rel="noopener noreferrer"
            title="Sign In - JustMeBen Club"
            className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-medium text-white/90 bg-[#2596be]/15 hover:bg-[#2596be]/30 border border-[#2596be]/40 transition-all duration-200 hover:text-white hover:border-[#2596be]"
          >
            <LogIn className="w-3.5 h-3.5 text-[#2596be]" />
            <span className="hidden lg:inline">{t('nav.signIn')}</span>
          </a>

          {/* Primary CTA */}
          <button
            id="header-contact-btn"
            onClick={openContactModal}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-neutral-900 text-xs sm:text-sm font-semibold tracking-tight shadow-md hover:bg-[#2596be] hover:text-white hover:shadow-lg hover:shadow-[#2596be]/20 transition-all duration-200 transform hover:-translate-y-0.5"
          >
            <span>{t('nav.getInTouch')}</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>

        {/* Mobile Hamburger Toggle */}
        <div className="flex lg:hidden items-center gap-2 shrink-0">
          <a
            href="https://club.justmebenltd.uk/"
            id="mobile-header-sign-in-btn"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t('nav.signIn')}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white/15 text-white text-xs font-medium border border-white/20"
          >
            <LogIn className="w-4 h-4" />
            <span className="hidden min-[400px]:inline">{t('nav.signIn')}</span>
          </a>
          <button
            id="mobile-menu-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-full bg-white/15 text-white border border-white/20 focus:outline-none"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu: full-screen sheet in the site's dark gradient */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            data-lenis-prevent
            className="lg:hidden fixed inset-0 z-40 bg-gradient-to-b from-[#0c1e27] to-[#10303e] text-white overflow-y-auto"
          >
            <div className="min-h-full flex flex-col px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]" style={{ paddingTop: 'calc(var(--jmb-header-h, 64px) + 1rem)' }}>
              <nav className="flex flex-col">
                {navItems.map((item, index) => {
                  const isActive = currentPage === item.id;
                  return (
                    <motion.button
                      key={item.id}
                      id={`mobile-nav-${item.id}`}
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: 0.05 + index * 0.05 }}
                      onClick={() => handleNavClick(item.id)}
                      className={`flex items-center justify-between py-3.5 border-b border-white/10 text-left rtl:text-right text-xl font-light tracking-tight transition-colors ${
                        isActive ? 'text-[#63cbf0]' : 'text-white hover:text-[#a5e1f7]'
                      }`}
                    >
                      <span>{t(item.labelKey)}</span>
                      <ArrowRight className={`w-5 h-5 ${isActive ? 'text-[#63cbf0]' : 'text-white/30'}`} />
                    </motion.button>
                  );
                })}
              </nav>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.3 }}
                className="mt-auto pt-8 space-y-3"
              >
                <button
                  id="mobile-nav-contact"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openContactModal();
                  }}
                  className="w-full flex items-center justify-center gap-2 px-5 py-4 rounded-full bg-[#2596be] hover:bg-[#1d7b9c] text-white font-semibold text-base shadow-lg shadow-[#2596be]/30 transition-colors"
                >
                  <span>{t('nav.getInTouch')}</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
                <a
                  id="mobile-nav-signin"
                  href="https://club.justmebenltd.uk/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 px-5 py-4 rounded-full bg-white/10 border border-white/20 text-white font-medium text-base hover:bg-white/15 transition-colors"
                >
                  <LogIn className="w-5 h-5" />
                  <span>{t('nav.signIn')}</span>
                </a>
                <div className="flex items-center justify-between pt-4 text-xs text-white/50">
                  <span>info@justmebenltd.uk</span>
                  <LanguageSwitcher />
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
