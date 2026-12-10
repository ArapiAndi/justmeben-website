import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Clock, Play, Search, Video, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { fetchWpVideoLibrary, WpVideo } from '../services/wpVideos';
import { scrollToY } from '../components/SmoothScroll';

const PAGE_SIZE = 12;

// Video library ("Intelligent Advice"): a paginated grid of posters. A single <video>
// element is created only when the visitor opens a clip, so nothing is preloaded in bulk.
export const IntelligentAdvicePage: React.FC = () => {
  const { t } = useLanguage();
  const [videos, setVideos] = useState<WpVideo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [playing, setPlaying] = useState<WpVideo | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    fetchWpVideoLibrary()
      .then((list) => {
        if (!cancelled) setVideos(list);
      })
      .catch((e) => console.error('Error loading the video library', e))
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? videos.filter((v) => v.title.toLowerCase().includes(q)) : videos;
  }, [videos, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const goToPage = (next: number) => {
    setPage(Math.min(totalPages, Math.max(1, next)));
    const top = gridRef.current?.getBoundingClientRect().top;
    if (top !== undefined) scrollToY(window.scrollY + top - 110);
  };

  // Player overlay: close with Escape, lock page scroll while open
  useEffect(() => {
    if (!playing) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPlaying(null);
    };
    document.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [playing]);

  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === totalPages || Math.abs(n - currentPage) <= 1
  );

  return (
    <div id="intelligent-advice-page" className="bg-[#FAF9F6] text-[#121316] min-h-screen">
      {/* Page header */}
      <div className="bg-gradient-to-b from-[#0c1e27] to-[#10303e] text-white pt-36 pb-16 px-4 sm:px-6 lg:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#2596be]/15 border border-[#2596be]/30 text-[#a5e1f7] text-xs font-semibold uppercase tracking-wider mb-5">
            <Video className="w-3.5 h-3.5 text-[#2596be]" />
            <span>{t('videosPage.eyebrow')}</span>
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-normal tracking-tight leading-[1.12] mb-5">
            {t('videosPage.title')}
          </h1>
          <div className="max-w-2xl space-y-3 text-white/75 font-light leading-relaxed">
            <p className="text-base sm:text-lg">{t('videosPage.subtitle')}</p>
            <p className="text-sm sm:text-base">{t('videosPage.subtitle2')}</p>
            <p className="text-sm sm:text-base text-[#a5e1f7]">{t('videosPage.subtitle3')}</p>
          </div>
        </div>
      </div>

      <div ref={gridRef} className="px-4 sm:px-6 lg:px-12 py-12">
        <div className="max-w-7xl mx-auto">
        {/* Search + count */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
          <div className="relative w-full sm:w-96">
            <Search className="w-4 h-4 text-neutral-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              id="videos-search-input"
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder={t('videosPage.searchPlaceholder')}
              className="w-full pl-11 pr-4 py-3 rounded-full bg-white border border-neutral-200 text-sm focus:outline-none focus:border-[#2596be] transition-colors"
            />
          </div>
          {!isLoading && (
            <span id="videos-count" className="text-xs sm:text-sm text-neutral-500">
              {filtered.length} {t('videosPage.videosCount')}
            </span>
          )}
        </div>

        {isLoading ? (
          <div className="py-24 text-center text-sm text-neutral-500">{t('videosPage.loading')}</div>
        ) : visible.length === 0 ? (
          <div className="py-20 text-center space-y-4 bg-white rounded-3xl border border-neutral-200">
            <p className="text-sm text-neutral-500">{t('videosPage.noResults')}</p>
            <button
              onClick={() => setQuery('')}
              className="px-5 py-2 rounded-full bg-neutral-900 text-white text-xs font-semibold cursor-pointer"
            >
              {t('videosPage.resetSearch')}
            </button>
          </div>
        ) : (
          <div id="videos-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {visible.map((video) => (
              <button
                key={video.id}
                type="button"
                onClick={() => setPlaying(video)}
                aria-label={`${t('community.playVideo')}: ${video.title}`}
                className="group bg-neutral-900 rounded-3xl overflow-hidden border border-neutral-200/80 shadow-sm hover:shadow-xl hover:border-[#2596be]/50 transition-all duration-300 cursor-pointer"
              >
                <div className="relative aspect-video bg-gradient-to-br from-[#133c4c] to-[#0b1920] overflow-hidden">
                  {video.thumb && (
                    <img
                      src={video.thumb}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className={`absolute inset-0 w-full h-full ${
                        video.vertical ? 'object-contain' : 'object-cover group-hover:scale-105'
                      } transition-transform duration-500`}
                    />
                  )}
                  <span className="absolute inset-0 flex items-center justify-center bg-black/10 group-hover:bg-black/25 transition-colors">
                    <span className="w-14 h-14 rounded-full bg-[#2596be] text-white flex items-center justify-center shadow-xl transition-transform duration-200 group-hover:scale-110">
                      <Play className="w-6 h-6 translate-x-0.5" fill="currentColor" />
                    </span>
                  </span>
                  {video.duration && (
                    <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-black/70 text-[11px] font-medium text-white">
                      <Clock className="w-3 h-3" />
                      {video.duration}
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Pagination */}
        {!isLoading && totalPages > 1 && (
          <nav id="videos-pagination" className="mt-12 flex flex-wrap items-center justify-center gap-2 text-sm">
            <button
              id="videos-prev-btn"
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="inline-flex items-center gap-1 px-4 py-2 rounded-full border border-neutral-200 bg-white text-neutral-700 hover:border-[#2596be] disabled:opacity-40 disabled:hover:border-neutral-200 transition-colors cursor-pointer disabled:cursor-default"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">{t('videosPage.previous')}</span>
            </button>
            {pageNumbers.map((n, i) => (
              <React.Fragment key={n}>
                {i > 0 && n - pageNumbers[i - 1] > 1 && <span className="px-1 text-neutral-400">…</span>}
                <button
                  onClick={() => goToPage(n)}
                  aria-current={n === currentPage ? 'page' : undefined}
                  className={`w-10 h-10 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                    n === currentPage
                      ? 'bg-[#2596be] text-white shadow-sm'
                      : 'bg-white border border-neutral-200 text-neutral-700 hover:border-[#2596be]'
                  }`}
                >
                  {n}
                </button>
              </React.Fragment>
            ))}
            <button
              id="videos-next-btn"
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="inline-flex items-center gap-1 px-4 py-2 rounded-full border border-neutral-200 bg-white text-neutral-700 hover:border-[#2596be] disabled:opacity-40 disabled:hover:border-neutral-200 transition-colors cursor-pointer disabled:cursor-default"
            >
              <span className="hidden sm:inline">{t('videosPage.next')}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
            <span className="w-full text-center text-xs text-neutral-400 mt-2">
              {t('videosPage.pageOf').replace('{page}', String(currentPage)).replace('{total}', String(totalPages))}
            </span>
          </nav>
        )}
        </div>
      </div>

      {/* Player overlay */}
      {playing && (
        <div
          id="video-modal"
          role="dialog"
          aria-modal="true"
          aria-label={playing.title}
          onClick={() => setPlaying(null)}
          data-lenis-prevent
          className="fixed inset-0 z-[120] bg-black/85 flex items-center justify-center p-4 sm:p-8"
        >
          <div onClick={(e) => e.stopPropagation()} className="relative w-full max-w-5xl">
            <div className="flex items-start justify-end gap-4 mb-3 text-white">
              <button
                id="video-modal-close"
                onClick={() => setPlaying(null)}
                aria-label={t('videosPage.close')}
                className="flex-shrink-0 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <video
              key={playing.src}
              src={playing.src}
              poster={playing.poster}
              controls
              autoPlay
              playsInline
              controlsList="nodownload"
              className="w-full max-h-[78vh] rounded-2xl bg-black object-contain shadow-2xl"
            />
          </div>
        </div>
      )}
    </div>
  );
};
