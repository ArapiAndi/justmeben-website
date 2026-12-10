import React, { createContext, useContext, useState, useEffect } from 'react';
import { BlogPost, BlogCategory, ArticleStatus } from '../types';
import { INITIAL_BLOG_POSTS, INITIAL_CATEGORIES } from '../data/initialData';
import { isWpMode, wpConfig, WP_PAGE_PATHS, WP_CONTENT_PAGE } from '../config/wp';
import { loadWpArticles, fetchWpArticleContent } from '../services/wpPosts';
import { scrollToY } from '../components/SmoothScroll';

interface AppContextType {
  // Navigation
  currentPage: string;
  setCurrentPage: (page: string) => void;
  selectedArticleSlug: string | null;
  setSelectedArticleSlug: (slug: string | null) => void;
  navigateToArticle: (slug: string) => void;

  // Blog State
  articles: BlogPost[];
  articlesLoading: boolean;
  loadArticleContent: (slug: string) => void;
  categories: BlogCategory[];
  addArticle: (article: Omit<BlogPost, 'id' | 'createdAt' | 'updatedAt' | 'viewsCount'>) => BlogPost;
  updateArticle: (id: string, updates: Partial<BlogPost>) => void;
  deleteArticle: (id: string) => void;
  duplicateArticle: (id: string) => BlogPost | null;
  getArticleBySlug: (slug: string) => BlogPost | undefined;
  incrementViews: (slug: string) => void;
  archiveArticle: (id: string) => void;
  unPublishArticle: (id: string) => void;
  restoreArticleFromArchive: (id: string) => void;

  // Categories
  addCategory: (category: Omit<BlogCategory, 'id' | 'articleCount'>) => void;
  deleteCategory: (id: string) => void;

  // Admin Auth & Modal
  isAdminAuthenticated: boolean;
  adminToken: string | null;
  loginAdmin: (password: string) => Promise<boolean>;
  logoutAdmin: () => void;
  isContactModalOpen: boolean;
  openContactModal: () => void;
  closeContactModal: () => void;

  // Editor State
  editingArticleId: string | null;
  setEditingArticleId: (id: string | null) => void;
  isAiModalOpen: boolean;
  setIsAiModalOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LOCAL_STORAGE_ARTICLES_KEY = 'siwa_capital_articles_v1';
const LOCAL_STORAGE_CATEGORIES_KEY = 'siwa_capital_categories_v1';
const LOCAL_STORAGE_AUTH_KEY = 'siwa_capital_admin_auth_v1';
const LOCAL_STORAGE_TOKEN_KEY = 'siwa_capital_admin_token_v1';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPage, setCurrentPage] = useState<string>(() => {
    const page = wpConfig?.initialPage;
    if (page && (page in WP_PAGE_PATHS || page === WP_CONTENT_PAGE || page === 'blog-detail')) return page;
    return 'home';
  });
  const [selectedArticleSlug, setSelectedArticleSlug] = useState<string | null>(
    wpConfig?.initialPage === 'blog-detail' && wpConfig.initialSlug ? wpConfig.initialSlug : null
  );
  const [isContactModalOpen, setIsContactModalOpen] = useState<boolean>(false);
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [isAiModalOpen, setIsAiModalOpen] = useState<boolean>(false);

  // Initialize articles from localStorage or fallback to INITIAL_BLOG_POSTS
  const [articles, setArticles] = useState<BlogPost[]>(() => {
    // In WordPress mode the articles come from the WP REST API (see effect below)
    if (isWpMode) return [];
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_ARTICLES_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Error loading articles from localStorage', e);
    }
    return INITIAL_BLOG_POSTS;
  });

  // Initialize categories
  const [categories, setCategories] = useState<BlogCategory[]>(() => {
    if (isWpMode) return [];
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_CATEGORIES_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Error loading categories from localStorage', e);
    }
    return INITIAL_CATEGORIES;
  });

  // Initialize Admin Authentication state
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    try {
      return localStorage.getItem(LOCAL_STORAGE_AUTH_KEY) === 'true';
    } catch {
      return false;
    }
  });

  // Initialize Admin Token state
  const [adminToken, setAdminToken] = useState<string | null>(() => {
    try {
      return localStorage.getItem(LOCAL_STORAGE_TOKEN_KEY);
    } catch {
      return null;
    }
  });

  const [articlesLoading, setArticlesLoading] = useState<boolean>(isWpMode);

  // WordPress mode: load posts and categories from the WP REST API
  useEffect(() => {
    if (!isWpMode) return;
    let cancelled = false;
    loadWpArticles(wpConfig?.initialSlug, (data) => {
      if (cancelled) return;
      // Keep article bodies already fetched while the full archive replaces the first batch
      setArticles((prev) => {
        const bodies = new Map(prev.filter((a) => a.contentHtml !== undefined).map((a) => [a.id, a.contentHtml]));
        return data.articles.map((a) => (bodies.has(a.id) ? { ...a, contentHtml: bodies.get(a.id) } : a));
      });
      setCategories(data.categories);
      setArticlesLoading(false);
    })
      .catch((e) => console.error('Error loading articles from WordPress', e))
      .finally(() => {
        if (!cancelled) setArticlesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Sync to localStorage
  useEffect(() => {
    if (isWpMode) return;
    try {
      localStorage.setItem(LOCAL_STORAGE_ARTICLES_KEY, JSON.stringify(articles));
    } catch (e) {
      console.error('Error saving articles to localStorage', e);
    }
  }, [articles]);

  useEffect(() => {
    if (isWpMode) return;
    try {
      localStorage.setItem(LOCAL_STORAGE_CATEGORIES_KEY, JSON.stringify(categories));
    } catch (e) {
      console.error('Error saving categories to localStorage', e);
    }
  }, [categories]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_AUTH_KEY, isAdminAuthenticated ? 'true' : 'false');
    } catch (e) {
      console.error('Error saving auth to localStorage', e);
    }
  }, [isAdminAuthenticated]);

  useEffect(() => {
    try {
      if (adminToken) {
        localStorage.setItem(LOCAL_STORAGE_TOKEN_KEY, adminToken);
      } else {
        localStorage.removeItem(LOCAL_STORAGE_TOKEN_KEY);
      }
    } catch (e) {
      console.error('Error saving token to localStorage', e);
    }
  }, [adminToken]);

  // Actions
  const navigateToArticle = (slug: string) => {
    setSelectedArticleSlug(slug);
    setCurrentPage('blog-detail');
    scrollToY(0);
  };

  const addArticle = (data: Omit<BlogPost, 'id' | 'createdAt' | 'updatedAt' | 'viewsCount'>): BlogPost => {
    const newPost: BlogPost = {
      ...data,
      id: `post-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      viewsCount: 1,
    };
    setArticles((prev) => [newPost, ...prev]);
    return newPost;
  };

  const updateArticle = (id: string, updates: Partial<BlogPost>) => {
    setArticles((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              ...updates,
              updatedAt: new Date().toISOString(),
            }
          : item
      )
    );
  };

  const deleteArticle = (id: string) => {
    setArticles((prev) => prev.filter((item) => item.id !== id));
  };

  const duplicateArticle = (id: string): BlogPost | null => {
    const original = articles.find((a) => a.id === id);
    if (!original) return null;

    const duplicated: BlogPost = {
      ...original,
      id: `post-${Date.now()}`,
      title: `${original.title} (Copia)`,
      slug: `${original.slug}-copia-${Date.now().toString().slice(-4)}`,
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      viewsCount: 0,
      publishedAt: new Date().toISOString(),
    };

    setArticles((prev) => [duplicated, ...prev]);
    return duplicated;
  };

  const getArticleBySlug = (slug: string) => {
    return articles.find((a) => a.slug === slug);
  };

  // WordPress mode: the list request skips post bodies, fetch one on demand
  const loadArticleContent = (slug: string) => {
    const target = articles.find((a) => a.slug === slug);
    if (!target || target.source !== 'wp' || !target.wpId || target.contentHtml !== undefined) return;
    fetchWpArticleContent(target.wpId)
      .then((html) => {
        setArticles((prev) => prev.map((a) => (a.id === target.id ? { ...a, contentHtml: html } : a)));
      })
      .catch((e) => {
        console.error('Error loading article content from WordPress', e);
        setArticles((prev) => prev.map((a) => (a.id === target.id ? { ...a, contentHtml: '' } : a)));
      });
  };

  const incrementViews = (slug: string) => {
    if (isWpMode) return;
    setArticles((prev) =>
      prev.map((a) => (a.slug === slug ? { ...a, viewsCount: (a.viewsCount || 0) + 1 } : a))
    );
  };

  const archiveArticle = (id: string) => {
    setArticles((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'archived' as const, updatedAt: new Date().toISOString() } : a))
    );
  };

  const unPublishArticle = (id: string) => {
    setArticles((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'draft' as const, updatedAt: new Date().toISOString() } : a))
    );
  };

  const restoreArticleFromArchive = (id: string) => {
    setArticles((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'draft' as const, updatedAt: new Date().toISOString() } : a))
    );
  };

  const addCategory = (data: Omit<BlogCategory, 'id' | 'articleCount'>) => {
    const newCat: BlogCategory = {
      ...data,
      id: `cat-${Date.now()}`,
      articleCount: 0,
    };
    setCategories((prev) => [...prev, newCat]);
  };

  const deleteCategory = (id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  const loginAdmin = async (password: string) => {
    // Allows demo login with passcode 'siwa2025' or 'admin'
    const validPasswords = ['siwa2025', 'admin', 'demo'];
    if (!validPasswords.includes(password)) {
      return false;
    }

    try {
      // Retrieve token from server - wait for completion
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (data.token) {
        setAdminToken(data.token);
      }
    } catch (e) {
      console.warn('Token fetch error', e);
    }

    setIsAdminAuthenticated(true);
    return true;
  };

  const logoutAdmin = () => {
    setIsAdminAuthenticated(false);
    setAdminToken(null);
  };

  const openContactModal = () => setIsContactModalOpen(true);
  const closeContactModal = () => setIsContactModalOpen(false);

  return (
    <AppContext.Provider
      value={{
        currentPage,
        setCurrentPage,
        selectedArticleSlug,
        setSelectedArticleSlug,
        navigateToArticle,
        articles,
        articlesLoading,
        loadArticleContent,
        categories,
        addArticle,
        updateArticle,
        deleteArticle,
        duplicateArticle,
        getArticleBySlug,
        incrementViews,
        archiveArticle,
        unPublishArticle,
        restoreArticleFromArchive,
        addCategory,
        deleteCategory,
        isAdminAuthenticated,
        adminToken,
        loginAdmin,
        logoutAdmin,
        isContactModalOpen,
        openContactModal,
        closeContactModal,
        editingArticleId,
        setEditingArticleId,
        isAiModalOpen,
        setIsAiModalOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
