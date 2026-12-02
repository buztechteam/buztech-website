import type { HelpLang } from './manifest';
import type { HelpContent } from './types';

/**
 * Each language's Help text is a chunk of its own, downloaded only on Help pages (they preload it:
 * scripts/prerender.mjs), and awaited before hydrating, like the dictionaries (src/i18n/loadDictionary.ts).
 */
const loaders: Record<HelpLang, () => Promise<HelpContent>> = {
  ge: () => import('./ge').then((m) => m.help),
  en: () => import('./en').then((m) => m.help),
};

export const loadHelp = (lang: HelpLang): Promise<HelpContent> => loaders[lang]();
