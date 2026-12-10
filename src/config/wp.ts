// Runtime config injected by the WordPress child theme (wp-theme/businesslounge-child).
// When absent, the app runs standalone and uses its own article store.
export interface WpConfig {
  restUrl: string;
  siteUrl: string;
  // App page the current WordPress URL maps to ('home' when omitted)
  initialPage?: string;
  // Title of the WordPress page shown by the 'wp-content' app page
  pageTitle?: string;
  // AI chatbot on the home page (on when JMB_OPENAI_KEY is set in wp-config.php; `jmb_enable_chatbot` filter)
  chatbot?: boolean;
  // Post slug when the WordPress URL is a single article
  initialSlug?: string;
}

declare global {
  interface Window {
    JMB_WP?: WpConfig;
  }
}

export const wpConfig: WpConfig | null =
  typeof window !== 'undefined' && window.JMB_WP?.restUrl ? window.JMB_WP : null;

export const isWpMode = wpConfig !== null;

// Standalone build keeps the chatbot; in WordPress it must be enabled explicitly
export const isChatbotEnabled = wpConfig ? wpConfig.chatbot === true : true;

// The company WordPress site: source of the video library and partner logos in both modes
export const LEGACY_SITE_URL = 'https://justmebenltd.uk/';
export const wpSiteUrl = (wpConfig?.siteUrl || LEGACY_SITE_URL).replace(/\/?$/, '/');

// restUrl is `https://site/wp-json/` with pretty permalinks, `https://site/?rest_route=/` without
export const wpRestUrl = (path: string): string => {
  const base = (wpConfig?.restUrl || `${LEGACY_SITE_URL}wp-json/`).replace(/\/?$/, '/');
  return `${base}${base.includes('?') ? path.replace('?', '&') : path}`;
};

// App page that wraps an existing WordPress page (its content is printed by the child theme)
export const WP_CONTENT_PAGE = 'wp-content';

// App pages that have their own WordPress URL (served by the child theme)
export const WP_PAGE_PATHS: Record<string, string> = {
  home: '',
  blog: 'news/',
  'intelligent-advice': 'intelligent-advice/',
  access: 'accedi/',
};

export const CLUB_URL = 'https://club.justmebenltd.uk/';
