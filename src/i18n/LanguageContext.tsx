import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import type { HelpContent } from '../help/types';
import type { NewsContent } from '../news/types';
import { htmlLang, pageMeta, type ArticleSlug } from '../routes';
import type { Dict, Lang, PageId } from './types';

interface LanguageValue {
  lang: Lang;
  t: Dict;
  /** The page being shown: language and page both come from the address (see routes.ts). */
  page: PageId;
  /** On a Help or News article page: which one. */
  article?: ArticleSlug;
}

const LanguageContext = createContext<LanguageValue | null>(null);

/**
 * `t` is the page's dictionary: the build passes it from dictionaries.ts, the browser loads it first
 * (loadDictionary.ts), so the first render in the browser equals the pre-rendered HTML.
 */
export function LanguageProvider({
  lang,
  page,
  t,
  article,
  help,
  news,
  children,
}: {
  lang: Lang;
  page: PageId;
  t: Dict;
  article?: ArticleSlug;
  /** On Help pages, for their title and description. */
  help?: HelpContent;
  /** On News pages, the same. */
  news?: NewsContent;
  children: ReactNode;
}) {
  const value = useMemo<LanguageValue>(() => ({ lang, t, page, article }), [lang, t, page, article]);

  /* Pre-rendered pages already carry these; this keeps the dev server in step. */
  useEffect(() => {
    const meta = pageMeta(page, t, { help, news, article });
    document.documentElement.lang = htmlLang[lang];
    document.title = meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description);
  }, [lang, page, t, help, news, article]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLang(): LanguageValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLang must be used inside <LanguageProvider>');
  return ctx;
}
