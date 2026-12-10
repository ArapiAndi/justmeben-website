import React, { Suspense, lazy, startTransition, useEffect, useLayoutEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { isWpMode, isChatbotEnabled, wpSiteUrl, WP_PAGE_PATHS, WP_CONTENT_PAGE } from './config/wp';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ContactModal } from './components/ContactModal';
import { ScrollProgress } from './components/ScrollProgress';
import { SmoothScroll, Reveal, scrollToY } from './components/SmoothScroll';

// Home Sections
import { HeroSection } from './components/Home/HeroSection';
import { AboutSection } from './components/Home/AboutSection';
import { StrengthsSection } from './components/Home/StrengthsSection';
import { CommunityVideoSection } from './components/Home/CommunityVideoSection';
import { PartnersSection } from './components/Home/PartnersSection';
import { BlogPreviewSection } from './components/Home/BlogPreviewSection';
import { FAQSection } from './components/Home/FAQSection';
import { ContactCtaBanner } from './components/Home/ContactCtaBanner';

// Public Pages
import { AboutPage } from './pages/AboutPage';
import { InvestmentCriteriaPage } from './pages/InvestmentCriteriaPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { BlogListPage } from './pages/BlogListPage';
import { BlogDetailPage } from './pages/BlogDetailPage';
import { IntelligentAdvicePage } from './pages/IntelligentAdvicePage';
import { WpContentPage } from './pages/WpContentPage';
import { AccessPage } from './pages/AccessPage';

// Rarely visited pages and the chatbot (Gemini SDK) are split out of the main bundle
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy').then((m) => ({ default: m.PrivacyPolicy })));
const DataSubjectRights = lazy(() => import('./pages/DataSubjectRights').then((m) => ({ default: m.DataSubjectRights })));
const RiskDisclaimer = lazy(() => import('./pages/RiskDisclaimer').then((m) => ({ default: m.RiskDisclaimer })));
const TermsOfService = lazy(() => import('./pages/TermsOfService').then((m) => ({ default: m.TermsOfService })));
const CookiePolicyPage = lazy(() => import('./pages/CookiePolicyPage').then((m) => ({ default: m.CookiePolicyPage })));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard })));
const ArticleEditor = lazy(() => import('./pages/admin/ArticleEditor').then((m) => ({ default: m.ArticleEditor })));
const Chatbot = lazy(() => import('./components/Chatbot'));

// GDPR & Privacy
import { CookieConsent } from './components/CookieConsent';

// Mounts its children one frame after the first paint, as a low-priority update, so the
// top of a long page (the home hero) shows immediately when navigating to it.
const BelowTheFold: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => startTransition(() => setShow(true)));
    return () => cancelAnimationFrame(id);
  }, []);
  return show ? <>{children}</> : <div className="min-h-[40vh] bg-[#FAF9F6]" />;
};

const AppContent: React.FC = () => {
  const { currentPage, selectedArticleSlug, isAdminAuthenticated, setCurrentPage, articles, navigateToArticle } = useApp();
  const { language } = useLanguage();

  // Set HTML lang attribute and RTL direction based on selected language
  useEffect(() => {
    const htmlElement = document.documentElement;
    htmlElement.lang = language;
    htmlElement.dir = language === 'he' ? 'rtl' : 'ltr';
  }, [language]);

  // Jump to the top before the new page paints (a smooth scroll here made navigation feel slow)
  useLayoutEffect(() => {
    scrollToY(0);
  }, [currentPage, selectedArticleSlug]);

  // WordPress mode: pages that have a real WordPress URL keep the address bar in sync,
  // so reload, share and the browser back button land on the same page.
  useEffect(() => {
    // A wrapped WordPress page keeps its own URL
    if (!isWpMode || currentPage === WP_CONTENT_PAGE) return;
    let target: string | undefined;
    if (currentPage === 'blog-detail') {
      // Articles keep their WordPress permalink
      const link = articles.find((a) => a.slug === selectedArticleSlug)?.link;
      if (link) target = new URL(link).pathname;
    } else {
      target = new URL(wpSiteUrl).pathname + (WP_PAGE_PATHS[currentPage] ?? '');
    }
    if (target && window.location.pathname !== target) {
      window.history.pushState({ jmbPage: currentPage }, '', target);
    }
  }, [currentPage, selectedArticleSlug, articles]);

  useEffect(() => {
    if (!isWpMode) return;
    const onPopState = () => {
      const basePath = new URL(wpSiteUrl).pathname;
      const path = window.location.pathname.slice(basePath.length);
      const page = Object.keys(WP_PAGE_PATHS).find((key) => WP_PAGE_PATHS[key] === path);
      const article = articles.find((a) => a.link && new URL(a.link).pathname === window.location.pathname);
      if (page) {
        setCurrentPage(page);
      } else if (article) {
        navigateToArticle(article.slug);
      } else {
        // Any other URL belongs to WordPress: let it render the page
        window.location.reload();
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [setCurrentPage, articles, navigateToArticle]);

  // Mount the chatbot once the page is idle so it never competes with first render
  const [chatbotReady, setChatbotReady] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setChatbotReady(true), 2500);
    return () => window.clearTimeout(timer);
  }, []);

  // Protect editor route - redirect to home if not authenticated
  // Admin page shows login form internally, so it doesn't need route protection
  useEffect(() => {
    if (currentPage === 'editor' && !isAdminAuthenticated) {
      setCurrentPage('home');
    }
  }, [currentPage, isAdminAuthenticated, setCurrentPage]);

  const renderCurrentView = () => {
    switch (currentPage) {
      case 'home':
        return (
          <main>
            <HeroSection />
            <BelowTheFold>
              {isWpMode ? (
                // Same content and order as the original justmebenltd.uk home page
                <>
                  <Reveal><FAQSection /></Reveal>
                  <Reveal><BlogPreviewSection /></Reveal>
                  <Reveal><PartnersSection /></Reveal>
                  <Reveal><CommunityVideoSection /></Reveal>
                  <Reveal><ContactCtaBanner /></Reveal>
                </>
              ) : (
                <>
                  <Reveal><AboutSection /></Reveal>
                  <Reveal><StrengthsSection /></Reveal>
                  <Reveal><CommunityVideoSection /></Reveal>
                  <Reveal><PartnersSection /></Reveal>
                  <Reveal><BlogPreviewSection /></Reveal>
                  <Reveal><FAQSection /></Reveal>
                  <Reveal><ContactCtaBanner /></Reveal>
                </>
              )}
            </BelowTheFold>
          </main>
        );
      case 'about':
        return <AboutPage />;
      case 'criteria':
        return <InvestmentCriteriaPage />;
      case 'portfolio':
        return <PortfolioPage />;
      case 'blog':
        return <BlogListPage />;
      case 'blog-detail':
        return <BlogDetailPage />;
      case 'intelligent-advice':
        return <IntelligentAdvicePage />;
      case WP_CONTENT_PAGE:
        return <WpContentPage />;
      case 'access':
        return <AccessPage />;
      case 'admin':
        // In WordPress mode articles are managed from wp-admin
        return isWpMode ? <BlogListPage /> : <AdminDashboard />;
      case 'editor':
        return isWpMode ? <BlogListPage /> : <ArticleEditor />;
      case 'privacy-policy':
        return <PrivacyPolicy />;
      case 'data-subject-rights':
        return <DataSubjectRights />;
      case 'risk-disclaimer':
        return <RiskDisclaimer />;
      case 'terms-of-service':
        return <TermsOfService />;
      case 'cookie-policy':
        return <CookiePolicyPage />;
      default:
        return (
          <main>
            <HeroSection />
            <BelowTheFold>
              <AboutSection />
              <StrengthsSection />
              <CommunityVideoSection />
              <PartnersSection />
              <BlogPreviewSection />
              <FAQSection />
              <ContactCtaBanner />
            </BelowTheFold>
          </main>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] font-['Plus_Jakarta_Sans',sans-serif] text-[#121316] flex flex-col justify-between selection:bg-neutral-900 selection:text-white">
      {/* Scroll Progress Indicator & Back-to-Top Ring */}
      <SmoothScroll />
      <ScrollProgress />

      {/* Persistent Navigation Header */}
      <Header />

      {/* Dynamic Page Views */}
      <div className="flex-grow">
        <Suspense fallback={<div className="min-h-screen" />}>{renderCurrentView()}</Suspense>
      </div>

      {/* Persistent Elegant Footer (hidden in dedicated full-screen editor mode if desired) */}
      {currentPage !== 'editor' && <Footer />}

      {/* Global Interactive Contact / Lead Modal */}
      <ContactModal />

      {/* GDPR Cookie Consent Banner */}
      {/* WordPress: the consent plugin (CookieYes) shows its own banner */}
      {!isWpMode && <CookieConsent />}

      {/* AI Chatbot Assistant: home page only */}
      {isChatbotEnabled && chatbotReady && currentPage === 'home' && (
        <Suspense fallback={null}>
          <Chatbot />
        </Suspense>
      )}
    </div>
  );
};

export default function App() {
  return (
    <LanguageProvider>
      <AppProvider>
        {/* reducedMotion="user" disables decorative motion when the OS asks for it */}
        <MotionConfig reducedMotion="user">
          <AppContent />
        </MotionConfig>
      </AppProvider>
    </LanguageProvider>
  );
}
