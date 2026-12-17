import type { NewsLang } from './manifest';
import type { NewsContent } from './types';

/**
 * Each language's News text is a chunk of its own, downloaded only on News pages (they preload it:
 * scripts/prerender.mjs), and awaited before hydrating, like Help's (src/help/loadHelp.ts).
 */
const loaders: Record<NewsLang, () => Promise<NewsContent>> = {
  ge: () => import('./ge').then((m) => m.news),
  en: () => import('./en').then((m) => m.news),
  az: () => import('./az').then((m) => m.news),
  ru: () => import('./ru').then((m) => m.news),
};

export const loadNews = (lang: NewsLang): Promise<NewsContent> => loaders[lang]();
