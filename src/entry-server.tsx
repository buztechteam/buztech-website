import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
import { help as helpEn } from './help/en';
import { help as helpGe } from './help/ge';
import { HelpProvider } from './help/HelpContext';
import { news as newsAz } from './news/az';
import { news as newsEn } from './news/en';
import { news as newsGe } from './news/ge';
import { news as newsRu } from './news/ru';
import { isNewsSlug, newsEntry } from './news/manifest';
import { NewsProvider } from './news/NewsContext';
import { dictionaries } from './i18n/dictionaries';
import { LanguageProvider } from './i18n/LanguageContext';
import type { Lang, PageId } from './i18n/types';
import { pageMeta, type ArticleSlug } from './routes';

export { helpLangs, publishedSlugs } from './help/manifest';
export { helpPageLangs, helpPath, htmlLang, langs, newsPageLangs, newsPath, pagePath, pages, routesFor } from './routes';
export { offices } from './config/site';
export { dictionaries } from './i18n/dictionaries';

/** Used only at build time by scripts/prerender.mjs. */
export function render(page: PageId, lang: Lang, article?: ArticleSlug) {
  const help = page === 'help' ? (lang === 'en' ? helpEn : lang === 'ge' ? helpGe : undefined) : undefined;
  const news = page === 'news' ? { ge: newsGe, en: newsEn, az: newsAz, ru: newsRu }[lang] : undefined;
  let body = <App />;
  if (help) body = <HelpProvider help={help}>{body}</HelpProvider>;
  if (news) body = <NewsProvider news={news}>{body}</NewsProvider>;
  const html = renderToString(
    <StrictMode>
      <LanguageProvider lang={lang} page={page} t={dictionaries[lang]} article={article} help={help} news={news}>
        {body}
      </LanguageProvider>
    </StrictMode>,
  );
  /* A News article's shared link: its picture, the cover's alt text and the day it came out (scripts/prerender.mjs). */
  const entry = page === 'news' && news && isNewsSlug(article) ? newsEntry(article) : undefined;
  const share = entry && isNewsSlug(article) && news ? { image: entry.share, alt: news.articles[article].coverAlt, published: entry.date } : undefined;
  return { html, meta: pageMeta(page, dictionaries[lang], { help, news, article }), share };
}
