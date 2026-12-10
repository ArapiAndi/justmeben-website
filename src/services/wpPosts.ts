import { BlogPost, BlogCategory } from '../types';
import { wpRestUrl } from '../config/wp';
import clubDealTechnologyCover from '../assets/blog/club-deal-technology.jpeg';
import clubDealRolesCover from '../assets/blog/club-deal-roles.jpeg';
import clubDealWhatIsCover from '../assets/blog/club-deal-what-is.jpeg';

interface WpPost {
  id: number;
  slug: string;
  link: string;
  date: string;
  modified: string;
  title: { rendered: string };
  excerpt: { rendered: string };
  content?: { rendered: string };
  categories: number[];
  jmb_reading_minutes?: number;
  jmb_cover?: string;
  // Different professional photo per post, assigned by the theme
  jmb_stock?: string;
}

interface WpCategory {
  id: number;
  name: string;
  slug: string;
  description: string;
  count: number;
}

// Posts without a featured image get a professional photo (Unsplash licence) matching their topic.
// First matching theme wins; within a theme the photo is picked by post id so it never changes.
const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=75`;
const TOPIC_COVERS: [RegExp, string[]][] = [
  // legal, compliance, escrow and payment agents
  [/legal|law|regulat|solicitation|kyc|aml|escrow|payment-agent|fiduciar|governance|complian|trust/, [
    '1589829545856-d10d557cf95f', '1450101499163-c8848c66ca85', '1568992687947-868a62a9f521', '1454165804606-c3d57bc86b40',
  ]],
  // debt, financing and risk
  [/mezzanine|bridge|financ|ltv|loan|debt|lending|interest|macro|risk|return|yield|exit/, [
    '1554224155-6726b3ff858f', '1590283603385-17ffb3a7f29f', '1460925895917-afdab827c52f', '1579621970563-ebec7560ff3e',
  ]],
  [/venture|startup|business-angel|accelerat|founder|market-leader/, [
    '1559136555-9303baea8ebd', '1542744173-8e7e53415bb0', '1522071820081-009f0129c71c', '1552664730-d307ca884978',
  ]],
  [/crowdfund/, [
    '1556761175-5973dc0f32e7', '1460925895917-afdab827c52f', '1579621970563-ebec7560ff3e', '1574362848149-11496d93a7c7',
  ]],
  [/family-office/, ['1507679799987-c73779587ccf', '1444653614773-995cb1ef9efa']],
  [/private-equity|equity|buyout|shareholder|dilution/, [
    '1486406146926-c627a92ad1ab', '1600880292203-757bb62b4baf', '1582407947304-fd86f028f716', '1477959858617-67f85cf4f1df',
  ]],
  [/club-deal/, [
    '1521791136064-7986c2920216', '1507679799987-c73779587ccf', '1542744173-8e7e53415bb0', '1450101499163-c8848c66ca85',
  ]],
  [/real-estate|property|housing|residential|hotel|opportunistic|value-add|develop|business-plan/, [
    '1600585154340-be6161a56a0c', '1600596542815-ffad4c1539a9', '1574362848149-11496d93a7c7', '1545324418-cc1a3fa10c00',
    '1503387762-592deb58ef4e', '1560518883-ce09059eeffa',
  ]],
];
const DEFAULT_COVERS = [
  '1486406146926-c627a92ad1ab', '1582407947304-fd86f028f716', '1444653614773-995cb1ef9efa', '1477959858617-67f85cf4f1df',
  '1497366811353-6870744d04b2', '1497366216548-37526070297c',
];
const topicPhotos = (slug: string) => TOPIC_COVERS.find(([pattern]) => pattern.test(slug))?.[1] ?? DEFAULT_COVERS;
const topicCover = (slug: string, id: number) => {
  const photos = topicPhotos(slug);
  return unsplash(photos[id % photos.length]);
};

// JUSTMEBEN covers for specific articles, used until the post has its own featured image in WordPress
const LOCAL_COVERS: [RegExp, string][] = [
  [/^who-does-what/, clubDealRolesCover],
  [/^what-is-a-club-deal/, clubDealWhatIsCover],
  [/technolog.*relationship|relationship.*technolog|^digital-club-deal-platforms/, clubDealTechnologyCover],
];
const localCover = (slug: string) => LOCAL_COVERS.find(([pattern]) => pattern.test(slug))?.[1];

const CATEGORY_COLORS = ['#0284C7', '#2596be', '#155e78', '#0f766e', '#7c3aed', '#b45309'];

const LIST_FIELDS = 'id,slug,link,date,modified,title,excerpt,categories,jmb_reading_minutes,jmb_cover,jmb_stock';

const endpoint = (path: string) => wpRestUrl(`wp/v2/${path}`);

const htmlToText = (html: string): string =>
  (new DOMParser().parseFromString(html, 'text/html').body.textContent || '').replace(/\s+/g, ' ').trim();

const cleanExcerpt = (excerptHtml: string, title: string): string => {
  let text = htmlToText(excerptHtml).replace(/\s*\[…\]$|\s*\[\.\.\.\]$/, '…');
  // Many posts open with the title repeated as the first line: drop it from the excerpt.
  if (text.toLowerCase().startsWith(title.toLowerCase())) {
    text = text.slice(title.length).trim();
  }
  return text;
};

// Neighbouring cards never show the same topic photo: try the theme's other photos first
const withDistinctCovers = (posts: WpPost[], categoryNames: Map<number, string>): BlogPost[] => {
  const recent: string[] = [];
  return posts.map((post) => {
    const article = toBlogPost(post, categoryNames);
    if (!post.jmb_cover && !localCover(post.slug) && !post.jmb_stock) {
      const photos = topicPhotos(post.slug);
      const fresh = photos.map((_, k) => unsplash(photos[(post.id + k) % photos.length])).find((url) => !recent.includes(url));
      if (fresh) article.coverImage = fresh;
    }
    recent.push(article.coverImage);
    if (recent.length > 3) recent.shift();
    return article;
  });
};

const toBlogPost = (post: WpPost, categoryNames: Map<number, string>): BlogPost => {
  const title = htmlToText(post.title.rendered);
  const excerpt = cleanExcerpt(post.excerpt.rendered, title);
  return {
    id: `wp-${post.id}`,
    wpId: post.id,
    source: 'wp',
    link: post.link,
    title,
    slug: post.slug,
    excerpt,
    content: '',
    coverImage: post.jmb_cover || localCover(post.slug) || post.jmb_stock || topicCover(post.slug, post.id),
    category: categoryNames.get(post.categories[0]) || '',
    tags: [],
    author: { name: 'Justmeben LTD', role: '', avatar: '' },
    readingTime: post.jmb_reading_minutes ? `${post.jmb_reading_minutes} min` : '',
    status: 'published',
    publishedAt: post.date,
    createdAt: post.date,
    updatedAt: post.modified,
    metaTitle: title,
    metaDescription: excerpt,
    primaryKeywords: [],
    secondaryKeywords: [],
    viewsCount: 0,
  };
};

interface WpArticleData {
  articles: BlogPost[];
  categories: BlogCategory[];
}

const CACHE_KEY = 'jmb_wp_articles_v1';
const CACHE_TTL_MS = 5 * 60 * 1000;
const FIRST_BATCH = 12;

const readCache = (): WpArticleData | null => {
  try {
    const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
    return cached && Date.now() - cached.savedAt < CACHE_TTL_MS ? cached.data : null;
  } catch {
    return null;
  }
};

const fetchPostsPage = async (page: number, perPage: number): Promise<{ posts: WpPost[]; totalPages: number }> => {
  const res = await fetch(endpoint(`posts?per_page=${perPage}&page=${page}&_fields=${LIST_FIELDS}`));
  if (!res.ok) throw new Error(`WordPress posts request failed: ${res.status}`);
  return { posts: await res.json(), totalPages: Number(res.headers.get('X-WP-TotalPages')) || 1 };
};

// Loads posts in two steps so the home page and the first blog cards appear quickly:
// `onUpdate` fires with the latest posts first, then again with the full archive.
// `openSlug`: article the visitor landed on (single post URL); it is fetched with the first
// batch so the page can render before the full archive arrives.
export const loadWpArticles = async (
  openSlug: string | undefined,
  onUpdate: (data: WpArticleData) => void
): Promise<void> => {
  const cached = readCache();
  if (cached) {
    onUpdate(cached);
    return;
  }

  const [catRes, firstBatch, openPost] = await Promise.all([
    fetch(endpoint('categories?per_page=100&hide_empty=true&_fields=id,name,slug,description,count')),
    fetchPostsPage(1, FIRST_BATCH),
    openSlug
      ? fetch(endpoint(`posts?slug=${encodeURIComponent(openSlug)}&_fields=${LIST_FIELDS}`))
          .then((r) => (r.ok ? (r.json() as Promise<WpPost[]>) : []))
          .catch(() => [] as WpPost[])
      : Promise.resolve([] as WpPost[]),
  ]);
  if (!catRes.ok) throw new Error(`WordPress categories request failed: ${catRes.status}`);
  const wpCategories: WpCategory[] = await catRes.json();
  const categoryNames = new Map(wpCategories.map((c) => [c.id, htmlToText(c.name)]));
  const categories: BlogCategory[] = wpCategories.map((c, i) => ({
    id: `wp-cat-${c.id}`,
    name: htmlToText(c.name),
    slug: c.slug,
    description: c.description,
    color: CATEGORY_COLORS[i % CATEGORY_COLORS.length],
    articleCount: c.count,
  }));
  const toData = (posts: WpPost[]): WpArticleData => ({
    articles: withDistinctCovers(posts, categoryNames),
    categories,
  });

  const firstIds = new Set(firstBatch.posts.map((p) => p.id));
  onUpdate(toData([...firstBatch.posts, ...openPost.filter((p) => !firstIds.has(p.id))]));
  if (firstBatch.totalPages <= 1) return;

  const first = await fetchPostsPage(1, 100);
  const rest = await Promise.all(
    Array.from({ length: first.totalPages - 1 }, (_, i) => fetchPostsPage(i + 2, 100))
  );
  const all = toData([first, ...rest].flatMap((r) => r.posts));
  onUpdate(all);
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), data: all }));
  } catch {
    // storage full or unavailable: the archive is simply fetched again next time
  }
};

export const fetchWpArticleContent = async (wpId: number): Promise<string> => {
  const res = await fetch(endpoint(`posts/${wpId}?_fields=id,content`));
  if (!res.ok) throw new Error(`WordPress post request failed: ${res.status}`);
  const post: WpPost = await res.json();
  return post.content?.rendered || '';
};

const ALLOWED_TAGS = new Set([
  'p', 'br', 'hr', 'strong', 'b', 'em', 'i', 'u', 's', 'small', 'mark', 'sub', 'sup', 'a', 'ul', 'ol', 'li',
  'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'figure', 'figcaption', 'img', 'table', 'thead',
  'tbody', 'tr', 'th', 'td', 'code', 'pre', 'span', 'div',
]);
// Removed together with their content; any other unknown tag is unwrapped (its text is kept)
const DROPPED_TAGS = new Set([
  'script', 'style', 'iframe', 'object', 'embed', 'form', 'input', 'button', 'select', 'textarea',
  'link', 'meta', 'noscript', 'svg', 'video', 'audio', 'canvas', 'template',
]);
const ALLOWED_ATTRS: Record<string, string[]> = {
  a: ['href'],
  img: ['src', 'alt', 'width', 'height'],
  td: ['colspan', 'rowspan'],
  th: ['colspan', 'rowspan'],
};

const slugify = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Whitelist-sanitise post HTML from WordPress and prepare it for the article page:
// drops the duplicated title, demotes h1, adds anchors to h2 for the table of contents.
export const prepareArticleHtml = (rawHtml: string, title: string): { html: string; headings: { id: string; text: string }[] } => {
  const doc = new DOMParser().parseFromString(`<div>${rawHtml}</div>`, 'text/html');
  const root = doc.body.firstElementChild as HTMLElement;

  const walk = (node: Element) => {
    Array.from(node.children).forEach((child) => {
      const tag = child.tagName.toLowerCase();
      if (tag === 'h1') {
        const h2 = doc.createElement('h2');
        h2.innerHTML = child.innerHTML;
        child.replaceWith(h2);
        walk(h2);
        return;
      }
      // WordPress swaps emoji for <img class="emoji" alt="📍">: turn them back into text
      if (tag === 'img' && child.classList.contains('emoji')) {
        child.replaceWith(doc.createTextNode(child.getAttribute('alt') || ''));
        return;
      }
      if (DROPPED_TAGS.has(tag)) {
        child.remove();
        return;
      }
      if (!ALLOWED_TAGS.has(tag)) {
        walk(child);
        child.replaceWith(...Array.from(child.childNodes));
        return;
      }
      const allowed = ALLOWED_ATTRS[tag] || [];
      Array.from(child.attributes).forEach((attr) => {
        if (!allowed.includes(attr.name)) child.removeAttribute(attr.name);
      });
      if (tag === 'a') {
        const href = child.getAttribute('href') || '';
        if (!/^(https?:|mailto:|tel:|\/|#)/i.test(href)) child.removeAttribute('href');
        child.setAttribute('target', '_blank');
        child.setAttribute('rel', 'noopener noreferrer');
      }
      if (tag === 'img' && !/^https?:/i.test(child.getAttribute('src') || '')) {
        child.remove();
        return;
      }
      walk(child);
    });
  };
  walk(root);

  // The first block often repeats the post title (as a heading or a bold paragraph).
  const first = root.firstElementChild;
  if (first && htmlToText(first.innerHTML).toLowerCase() === title.toLowerCase()) {
    first.remove();
  }

  const headings: { id: string; text: string }[] = [];
  root.querySelectorAll('h2').forEach((h2, i) => {
    const text = (h2.textContent || '').trim();
    const id = `${slugify(text) || 'section'}-${i + 1}`;
    h2.setAttribute('id', id);
    headings.push({ id, text });
  });

  return { html: root.innerHTML, headings };
};
