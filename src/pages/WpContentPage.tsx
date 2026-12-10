import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, CalendarDays, CheckCircle2, MapPin, Play } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { wpConfig } from '../config/wp';
import { prepareArticleHtml } from '../services/wpPosts';

// A WordPress page (Elementor content, booking plugin) shown inside the new interface.
// The child theme prints the page content in #jmb-wp-content; this component takes the
// pieces it recognises (flyer, text, checklist, countdown, booking widget, map) and lays
// them out in the new design. Anything it does not recognise is shown as it is.

interface Countdown {
  target: number;
  labels: string[];
}

interface PageParts {
  title: string;
  flyer?: { src: string; srcSet?: string; alt: string };
  textHtml: string;
  bullets: string[];
  countdown?: Countdown;
  booking: HTMLElement[];
  mapSrc?: string;
  videos: { src: string; poster?: string }[];
  leftover?: HTMLElement;
  isEvent: boolean;
}

// Extraction moves DOM nodes, so it must run once even if the component remounts
let cachedParts: PageParts | null = null;

const parseCountdown = (root: HTMLElement): Countdown | undefined => {
  // BusinessLounge widget: <div class="rt-countdown" data-date="2026/11/18 18:30"><i><b>%D</b>Giorni</i>…
  const rt = root.querySelector<HTMLElement>('.rt-countdown[data-date]');
  if (rt) {
    const m = (rt.dataset.date || '').match(/(\d{4})\D(\d{1,2})\D(\d{1,2})(?:\D+(\d{1,2})\D(\d{1,2}))?/);
    if (m) {
      const labels = Array.from(rt.querySelectorAll('i')).map((i) =>
        Array.from(i.childNodes)
          .filter((n) => n.nodeType === Node.TEXT_NODE)
          .map((n) => n.textContent || '')
          .join('')
          .trim()
      );
      return {
        target: new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4] || 0), Number(m[5] || 0)).getTime(),
        labels,
      };
    }
  }
  // Elementor Pro widget: data-date is a unix timestamp in seconds
  const el = root.querySelector<HTMLElement>('.elementor-countdown-wrapper[data-date]');
  if (el && Number(el.dataset.date)) {
    return {
      target: Number(el.dataset.date) * 1000,
      labels: Array.from(el.querySelectorAll('.elementor-countdown-label')).map((l) => (l.textContent || '').trim()),
    };
  }
  return undefined;
};

const extractParts = (source: HTMLElement): PageParts => {
  const root = source.querySelector<HTMLElement>('[data-elementor-type]') || source;
  const widgets = (type: string) => Array.from(root.querySelectorAll<HTMLElement>(`.elementor-widget-${type}`));
  const parts: PageParts = { title: wpConfig?.pageTitle || document.title, textHtml: '', bullets: [], booking: [], videos: [], isEvent: false };

  const heading = widgets('heading')[0];
  const headingText = heading?.querySelector('.elementor-heading-title')?.textContent?.trim();
  if (heading && headingText) {
    parts.title = headingText;
    heading.remove();
  }

  parts.countdown = parseCountdown(root);
  root.querySelectorAll('.elementor-widget-rt-countdown, .elementor-widget-countdown').forEach((w) => w.remove());

  // Booking widgets (Amelia): the live nodes are moved, never cloned, so the plugin keeps working
  root.querySelectorAll<HTMLElement>('[class*="elementor-widget-amelia"]').forEach((w) => {
    const container = w.querySelector<HTMLElement>('.elementor-widget-container') || w;
    container.classList.remove('elementor-invisible');
    parts.booking.push(container);
    w.classList.remove('elementor-invisible');
  });
  parts.isEvent = parts.booking.length > 0 || parts.countdown !== undefined;

  // Self-hosted video widgets (e.g. the Onboarding page) get the app's own player
  widgets('video').forEach((w) => {
    const video = w.querySelector('video');
    const src = video?.getAttribute('src') || video?.querySelector('source')?.getAttribute('src');
    if (src) {
      parts.videos.push({ src, poster: video?.getAttribute('poster') || undefined });
      w.remove();
    }
  });

  if (!parts.isEvent) {
    const hasOther =
      (root.textContent || '').trim().length > 0 || root.querySelector('img, iframe, form, video, input, button') !== null;
    if (hasOther) parts.leftover = source;
    return parts;
  }
  parts.booking.forEach((node) => node.remove());
  root.querySelectorAll('[class*="elementor-widget-amelia"]').forEach((w) => w.remove());

  const image = widgets('image')[0];
  const img = image?.querySelector('img');
  if (image && img) {
    parts.flyer = {
      src: img.getAttribute('data-src') || img.currentSrc || img.src,
      srcSet: img.getAttribute('srcset') || undefined,
      alt: img.alt || parts.title,
    };
    image.remove();
  }

  parts.textHtml = widgets('text-editor')
    .map((w) => {
      const html = (w.querySelector('.elementor-widget-container') || w).innerHTML;
      w.remove();
      return prepareArticleHtml(html, '').html;
    })
    .join('');

  widgets('icon-list').forEach((w) => {
    w.querySelectorAll('.elementor-icon-list-text').forEach((item) => {
      const text = (item.textContent || '').trim();
      if (text) parts.bullets.push(text);
    });
    w.remove();
  });

  const map = widgets('google_maps')[0];
  const mapFrame = map?.querySelector('iframe');
  if (map && mapFrame) {
    parts.mapSrc = mapFrame.getAttribute('src') || mapFrame.getAttribute('data-src') || undefined;
    map.remove();
  }

  // Whatever is left (other widgets) is shown below, untouched
  const hasLeftover =
    (root.textContent || '').trim().length > 0 || root.querySelector('img, iframe, form, video, input, button') !== null;
  if (hasLeftover) parts.leftover = source;
  return parts;
};

const CountdownTiles: React.FC<{ countdown: Countdown; title: string }> = ({ countdown, title }) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const remaining = countdown.target - now;
  if (remaining <= 0) return null;
  const seconds = Math.floor(remaining / 1000);
  const values = [Math.floor(seconds / 86400), Math.floor((seconds % 86400) / 3600), Math.floor((seconds % 3600) / 60), seconds % 60];
  return (
    <div id="event-countdown">
      <div className="text-xs font-semibold uppercase tracking-widest text-neutral-500 mb-3">{title}</div>
      <div className="grid grid-cols-4 gap-3">
        {values.map((value, i) => (
          <div key={i} className="rounded-2xl bg-gradient-to-b from-[#10303e] to-[#0c1e27] text-white py-4 text-center border border-[#2596be]/30 shadow-lg shadow-[#2596be]/10">
            <div className="text-3xl sm:text-4xl font-light tabular-nums text-[#63cbf0]">{String(value).padStart(2, '0')}</div>
            <div className="text-[10px] sm:text-xs uppercase tracking-wider text-white/70 mt-1">{countdown.labels[i] || ''}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const WpContentPage: React.FC = () => {
  const { t } = useLanguage();
  const bookingSlot = useRef<HTMLDivElement>(null);
  const leftoverSlot = useRef<HTMLDivElement>(null);

  const parts = useMemo<PageParts | null>(() => {
    if (cachedParts) return cachedParts;
    const source = document.getElementById('jmb-wp-content');
    if (!source) return null;
    cachedParts = extractParts(source);
    return cachedParts;
  }, []);

  // Put the live WordPress nodes into the new layout (layout effect: they are back in the
  // document in the same task they were detached, before the booking plugin can look for them)
  useLayoutEffect(() => {
    if (!parts) return;
    parts.booking.forEach((node) => bookingSlot.current?.appendChild(node));
    if (parts.leftover && leftoverSlot.current) {
      parts.leftover.removeAttribute('style');
      parts.leftover.hidden = false;
      leftoverSlot.current.appendChild(parts.leftover);
    } else {
      document.getElementById('jmb-wp-content')?.remove();
    }
  }, [parts]);

  if (!parts) return null;

  // Past event: no point in pushing visitors to the (empty) booking widget
  const eventPassed = parts.countdown !== undefined && parts.countdown.target < Date.now();
  const scrollToBooking = () => document.getElementById('event-booking')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const videoBlock = parts.videos.length > 0 && (
    <div id="page-videos" className={`grid gap-6 ${parts.videos.length > 1 ? 'md:grid-cols-2' : ''}`}>
      {parts.videos.map((video, i) => (
        <div key={i} className="rounded-3xl overflow-hidden bg-black shadow-2xl border border-white/10 aspect-video">
          <video src={video.src} poster={video.poster} controls playsInline preload="metadata" controlsList="nodownload" className="w-full h-full object-contain" />
        </div>
      ))}
    </div>
  );

  if (!parts.isEvent) {
    return (
      <div id="wp-content-page" className="bg-[#FAF9F6] text-[#121316] min-h-screen">
        <div className="bg-gradient-to-b from-[#0c1e27] to-[#10303e] text-white pt-36 pb-16 px-4 sm:px-6 lg:px-12">
          <div className="max-w-5xl mx-auto">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-normal tracking-tight leading-[1.1]">{parts.title}</h1>
            {parts.videos.length > 0 && (
              <p className="mt-4 inline-flex items-center gap-2 text-sm text-white/70">
                <Play className="w-4 h-4 text-[#2596be]" fill="currentColor" />
                {t('eventPage.watchVideo')}
              </p>
            )}
          </div>
        </div>
        <div className="px-4 sm:px-6 lg:px-12 py-12">
          <div className="max-w-5xl mx-auto space-y-10">
            {videoBlock}
            {parts.leftover && <div ref={leftoverSlot} className="jmb-wp-content bg-white rounded-3xl border border-neutral-200/80 shadow-sm p-6 sm:p-10" />}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="wp-content-page" className="bg-[#FAF9F6] text-[#121316] min-h-screen">
      {/* Event hero: the flyer, blurred, becomes the backdrop */}
      <div className="relative bg-[#0c1e27] text-white">
        {/* Blurred backdrop is clipped on its own so the flyer can overhang the hero */}
        <div className="absolute inset-0 overflow-hidden">
          {parts.flyer && (
            <img src={parts.flyer.src} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover opacity-40 blur-2xl scale-110" />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-[#0c1e27]/70 via-[#0c1e27]/80 to-[#FAF9F6]" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 pt-32 lg:pt-36 pb-12 lg:pb-0 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 pb-4 lg:pb-20">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#2596be]/20 border border-[#2596be]/40 text-[#a5e1f7] text-xs font-semibold uppercase tracking-wider mb-6">
              <CalendarDays className="w-3.5 h-3.5 text-[#63cbf0]" />
              <span>{t('eventPage.eyebrow')}</span>
            </div>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-normal tracking-tight leading-[1.05] mb-6">{parts.title}</h1>
            {parts.bullets.length > 0 && (
              <ul id="event-bullets" className="flex flex-wrap gap-2.5 mb-8">
                {parts.bullets.map((bullet, i) => (
                  <li key={i} className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/10 border border-white/15 text-xs sm:text-sm text-white/90">
                    <CheckCircle2 className="w-4 h-4 text-[#63cbf0] shrink-0" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            )}
            {parts.booking.length > 0 && !eventPassed && (
              <button
                id="event-cta"
                onClick={scrollToBooking}
                className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#2596be] hover:bg-[#1d7b9c] text-white font-semibold shadow-xl shadow-[#2596be]/30 transition-colors group cursor-pointer"
              >
                <span>{t('eventPage.ctaBook')}</span>
                <ArrowDown className="w-5 h-5 transition-transform group-hover:translate-y-0.5" />
              </button>
            )}
          </div>
          {parts.flyer && (
            <div className="lg:col-span-5 lg:translate-y-20">
              <img
                id="event-flyer"
                src={parts.flyer.src}
                srcSet={parts.flyer.srcSet}
                sizes="(min-width: 1024px) 40vw, 100vw"
                alt={parts.flyer.alt}
                className="w-full max-w-md mx-auto h-auto rounded-3xl shadow-2xl shadow-black/50 ring-1 ring-white/20"
              />
            </div>
          )}
        </div>
      </div>

      <div className="px-4 sm:px-6 lg:px-12 pb-16 pt-10 lg:pt-28">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-7 space-y-8">
            {parts.textHtml && (
              <div
                id="event-text"
                className="wp-article bg-white rounded-3xl border border-neutral-200/80 shadow-sm px-6 py-4 sm:px-8 sm:py-6"
                dangerouslySetInnerHTML={{ __html: parts.textHtml }}
              />
            )}
            {videoBlock}
            {parts.mapSrc && (
              <div id="event-map" className="bg-white rounded-3xl border border-neutral-200/80 shadow-sm overflow-hidden">
                <div className="flex items-center gap-2 px-6 py-4 text-sm font-semibold text-neutral-800">
                  <MapPin className="w-4 h-4 text-[#2596be]" />
                  <span>{t('eventPage.location')}</span>
                </div>
                <iframe src={parts.mapSrc} title={t('eventPage.location')} loading="lazy" className="w-full h-72 border-0" />
              </div>
            )}
          </div>

          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
            {parts.countdown && <CountdownTiles countdown={parts.countdown} title={t('eventPage.startsIn')} />}
            {parts.booking.length > 0 && (
              <div id="event-booking" className="scroll-mt-28 rounded-3xl bg-white border border-[#2596be]/30 shadow-xl shadow-[#2596be]/10 overflow-hidden">
                <div className="bg-gradient-to-r from-[#0c1e27] to-[#10303e] text-white px-6 py-5">
                  <h2 className="text-xl font-normal tracking-tight">{t('eventPage.registration')}</h2>
                  <p className="text-xs text-white/70 font-light mt-1">{t('eventPage.registrationHint')}</p>
                </div>
                <div ref={bookingSlot} className="jmb-wp-content p-4 sm:p-6" />
              </div>
            )}
          </div>

          {parts.leftover && (
            <div ref={leftoverSlot} className="jmb-wp-content lg:col-span-12 bg-white rounded-3xl border border-neutral-200/80 shadow-sm p-6 sm:p-10" />
          )}
        </div>
      </div>
    </div>
  );
};
