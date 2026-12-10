import { isWpMode, wpRestUrl, LEGACY_SITE_URL } from '../config/wp';

export interface WpVideo {
  id: string;
  src: string;
  title: string;
  poster?: string;
  thumb?: string;
  duration?: string;
  // Portrait (9:16) clip: shown letterboxed instead of cropped
  vertical?: boolean;
}

const UPLOADS = `${LEGACY_SITE_URL}wp-content/uploads/`;

// The video shown on the original home page
export const FEATURED_VIDEO: WpVideo = {
  id: 'featured',
  src: `${UPLOADS}2025/09/How-Justmeben-LTD-is-Changing-Real-Estate-Forever.mp4`,
  title: 'How Justmeben LTD is Changing Real Estate Forever',
  poster: `${UPLOADS}2025/09/videoframe_0-768x432.png`,
  thumb: `${UPLOADS}2025/09/videoframe_0-300x169.png`,
  duration: '1:13',
};

const decodeEntities = (text: string) =>
  new DOMParser().parseFromString(text, 'text/html').body.textContent || '';

// Media titles come from file names: "capital_and_growth_2025", "Stop Overfunding (1)", ...
const cleanTitle = (raw: string): string => {
  const title = decodeEntities(raw)
    .replace(/_/g, ' ')
    .replace(/\s*\(\d+\)\s*$/, '')
    .replace(/\s+logo compressed$/i, '')
    .replace(/^\d+\s*[–-]\s*/, '')
    .replace(/\s*[–-]\s*$/, '')
    .replace(/\s+/g, ' ')
    .trim();
  return title.charAt(0).toUpperCase() + title.slice(1);
};

interface ThemeVideo {
  src: string;
  title?: string;
  poster?: string;
  thumb?: string;
  duration?: string;
  vertical?: boolean;
}

interface WpMedia {
  id: number;
  source_url: string;
  title: { rendered: string };
  media_details?: { length_formatted?: string; width?: number; height?: number };
}

const finalize = (videos: WpVideo[], limit: number, excludeFeatured: boolean): WpVideo[] => {
  const seen = new Set<string>(excludeFeatured ? [FEATURED_VIDEO.src] : []);
  const seenTitles = new Set<string>();
  return videos
    .filter((v) => {
      const titleKey = v.title.toLowerCase();
      if (!v.src || seen.has(v.src) || seenTitles.has(titleKey) || v.title.length < 4) return false;
      seen.add(v.src);
      seenTitles.add(titleKey);
      return true;
    })
    .slice(0, limit);
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// The theme endpoint has the posters; the media library fallback does not. A cold cache or a
// slow host must not push visitors to the fallback, so the endpoint is retried a few times.
const fetchThemeVideos = async (limit: number): Promise<ThemeVideo[] | null> => {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const res = await fetch(wpRestUrl(`jmb/v1/videos?limit=${limit}`));
      if (res.ok) {
        const items: ThemeVideo[] = await res.json();
        if (Array.isArray(items) && items.length > 0) return items;
      }
      if (res.status === 404) return null;
    } catch {
      // network error: retry
    }
    await sleep(1500 * (attempt + 1));
  }
  return null;
};

const THEME_CACHE_KEY = 'jmb_wp_videos_v1';
const THEME_CACHE_TTL_MS = 24 * 60 * 60 * 1000;

const readThemeCache = (limit: number): ThemeVideo[] | null => {
  try {
    const cached = JSON.parse(localStorage.getItem(THEME_CACHE_KEY) || 'null');
    return cached && Date.now() - cached.savedAt < THEME_CACHE_TTL_MS && cached.limit >= limit ? cached.items : null;
  } catch {
    return null;
  }
};

const fromTheme = async (limit: number): Promise<WpVideo[] | null> => {
  if (!isWpMode) return null;
  try {
    // A slow or failing endpoint falls back to the last list this browser received
    const items = (await fetchThemeVideos(limit)) ?? readThemeCache(limit);
    if (!items) return null;
    try {
      localStorage.setItem(THEME_CACHE_KEY, JSON.stringify({ savedAt: Date.now(), limit, items }));
    } catch {
      // storage unavailable
    }
    return items.map((v, i) => ({
      id: `ia-${i}`,
      src: v.src,
      title: cleanTitle(v.title || ''),
      poster: v.poster || undefined,
      thumb: v.thumb || v.poster || undefined,
      duration: v.duration || undefined,
      vertical: Boolean(v.vertical),
    }));
  } catch (e) {
    console.warn('Intelligent Advice endpoint unavailable, using the media library', e);
    return null;
  }
};

const fromMediaLibrary = async (limit: number): Promise<WpVideo[]> => {
  const videos: WpVideo[] = [];
  for (let page = 1; videos.length < limit && page <= 3; page += 1) {
    const res = await fetch(
      wpRestUrl(`wp/v2/media?media_type=video&per_page=100&page=${page}&_fields=id,source_url,title,media_details`)
    );
    if (!res.ok) {
      if (page === 1) throw new Error(`WordPress media request failed: ${res.status}`);
      break;
    }
    const media: WpMedia[] = await res.json();
    videos.push(
      ...media.map((m) => ({
        id: `media-${m.id}`,
        src: m.source_url,
        title: cleanTitle(m.title.rendered),
        duration: m.media_details?.length_formatted,
        vertical: (m.media_details?.height || 0) > (m.media_details?.width || 0),
      }))
    );
    if (page >= (Number(res.headers.get('X-WP-TotalPages')) || 1)) break;
  }
  return videos;
};

// Latest "Intelligent Advice" videos for the home page playlist. In WordPress the child theme
// exposes the curated list of that page (with posters); otherwise fall back to the media library.
export const fetchWpVideos = async (limit = 12): Promise<WpVideo[]> => {
  const videos = (await fromTheme(limit + 4)) ?? (await fromMediaLibrary(limit * 2));
  return finalize(videos, limit, true);
};

// The whole library, for the Intelligent Advice page. Fetched once per visit.
let libraryPromise: Promise<WpVideo[]> | null = null;
export const fetchWpVideoLibrary = (): Promise<WpVideo[]> => {
  if (!libraryPromise) {
    libraryPromise = (async () => finalize((await fromTheme(300)) ?? (await fromMediaLibrary(300)), 300, false))().catch(
      (e) => {
        libraryPromise = null;
        throw e;
      }
    );
  }
  return libraryPromise;
};
