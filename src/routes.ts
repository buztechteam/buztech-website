import { site } from './config/site';
import { helpLangs, isHelpLang, isHelpSlug, publishedSlugs, type HelpSlug } from './help/manifest';
import type { HelpContent } from './help/types';
import { isNewsLang, isNewsSlug, newsLangs, publishedNews, type NewsSlug } from './news/manifest';
import type { NewsContent } from './news/types';
import type { Dict, Lang, PageId, ProductId, ProductPageId } from './i18n/types';

/**
 * Every page, in footer order. Each one is pre-rendered in every language (scripts/prerender.mjs).
 * Retired addresses (/licensing/, /servers/, /networking/, /workspaces/) redirect in public/_redirects.
 */
export const pages: PageId[] = ['home', 'microsoft-365', 'which-plan', 'it-equipment', 'ideahub', 'services', 'about', 'contact', 'privacy'];
export const langs: Lang[] = ['ge', 'en', 'az', 'ru'];
/** The html lang / hreflang code of each language. */
export const htmlLang: Record<Lang, string> = { ge: 'ka', en: 'en', az: 'az', ru: 'ru' };
export const productPages: ProductPageId[] = ['microsoft-365', 'it-equipment', 'ideahub'];

export const isProductPage = (page: PageId): page is ProductPageId => (productPages as PageId[]).includes(page);

/**
 * Georgian lives at the root; English, Azerbaijani and Russian under /en/, /az/, /ru/. Slugs are Latin in every language.
 * notFound has no address of its own (it is /404.html, /en/404.html ...), so links to it go home.
 */
export function pagePath(page: PageId, lang: Lang): string {
  const prefix = lang === 'ge' ? '/' : `/${lang}/`;
  return page === 'home' || page === 'notFound' ? prefix : `${prefix}${page}/`;
}

/** The Help index (slug null) or one article: /help/, /en/help/licence-expiry/. */
export const helpPath = (slug: HelpSlug | null, lang: Lang) => `${pagePath('help', lang)}${slug ? `${slug}/` : ''}`;

/** The News list (slug null) or one article: /news/, /en/news/report-az-interview/. */
export const newsPath = (slug: NewsSlug | null, lang: Lang) => `${pagePath('news', lang)}${slug ? `${slug}/` : ''}`;

/** An article of Help or of News; the page it is on says which. */
export type ArticleSlug = HelpSlug | NewsSlug;

/**
 * Unknown addresses resolve to notFound, matching the 404.html Cloudflare serves for them. So do Help and News
 * addresses in Azerbaijani and Russian, and articles not published in that language.
 */
export function matchPath(pathname: string): { page: PageId; lang: Lang; article?: ArticleSlug } {
  const parts = pathname.split('/').filter((part) => part && part !== 'index.html');
  const lang: Lang = parts[0] !== 'ge' && (langs as string[]).includes(parts[0]) ? (parts[0] as Lang) : 'ge';
  if (lang !== 'ge') parts.shift();
  if (parts.length === 0) return { page: 'home', lang };
  if (parts[0] === 'help') {
    const live = publishedSlugs(lang);
    if (parts.length === 1 && live.length > 0) return { page: 'help', lang };
    const article = live.find((slug) => slug === parts[1]);
    return parts.length === 2 && article ? { page: 'help', lang, article } : { page: 'notFound', lang };
  }
  if (parts[0] === 'news') {
    const live = publishedNews(lang);
    if (parts.length === 1 && live.length > 0) return { page: 'news', lang };
    const article = live.find((slug) => slug === parts[1]);
    return parts.length === 2 && article ? { page: 'news', lang, article } : { page: 'notFound', lang };
  }
  // Home lives at the language root only: /home/ is the 404 page Cloudflare serves, so it must hydrate as one
  const page =
    parts.length === 1 && parts[0] !== 'home' && (pages as string[]).includes(parts[0]) ? (parts[0] as PageId) : 'notFound';
  return { page, lang };
}

/** Every address built in a language: the pages, then the Help and News lists and articles where any are published. */
export function routesFor(lang: Lang): { page: PageId; article?: ArticleSlug }[] {
  const live = publishedSlugs(lang);
  const help = live.length > 0 ? [{ page: 'help' as const }, ...live.map((article) => ({ page: 'help' as const, article }))] : [];
  const items = publishedNews(lang);
  const news = items.length > 0 ? [{ page: 'news' as const }, ...items.map((article) => ({ page: 'news' as const, article }))] : [];
  return [...pages.map((page) => ({ page })), ...help, ...news];
}

/** The languages a Help page exists in: the article's, or for the index every language with an article. */
export const helpPageLangs = (article?: HelpSlug): Lang[] =>
  article ? helpLangs(article) : (['ge', 'en'] as const).filter((lang) => publishedSlugs(lang).length > 0);

/** The languages a News page exists in: the article's, or for the list every language with an article. */
export const newsPageLangs = (article?: NewsSlug): Lang[] =>
  article ? newsLangs(article) : (['ge', 'en'] as const).filter((lang) => publishedNews(lang).length > 0);

/** Where the language menu sends a visitor: the same page, or that language's home when the page isn't there. */
export function samePageIn(page: PageId, lang: Lang, article?: ArticleSlug): string {
  if (page === 'help') {
    const slug = isHelpSlug(article) ? article : undefined;
    if (!isHelpLang(lang) || !helpPageLangs(slug).includes(lang)) return pagePath('home', lang);
    return helpPath(slug ?? null, lang);
  }
  if (page === 'news') {
    const slug = isNewsSlug(article) ? article : undefined;
    if (!isNewsLang(lang) || !newsPageLangs(slug).includes(lang)) return pagePath('home', lang);
    return newsPath(slug ?? null, lang);
  }
  return pagePath(page, lang);
}

/** The contact page with the product already chosen in the form. The plan quiz can add Copilot to a plan. */
export const inquireHref = (product: ProductId, lang: Lang, add?: 'copilot') =>
  `${pagePath('contact', lang)}?product=${product}${add ? `&add=${add}` : ''}`;

/** Title and description per page, built from existing copy. Help and News pages take theirs from their own text. */
export function pageMeta(
  page: PageId,
  t: Dict,
  extra?: { help?: HelpContent; news?: NewsContent; article?: ArticleSlug },
): { title: string; description: string } {
  /* Soft hyphens (long Georgian headings) only help the page itself; titles drop them. */
  const titled = (name: string, description: string) => ({ title: `${name.replaceAll('\u00AD', '')} - ${site.name}`, description });
  switch (page) {
    case 'home':
      return t.meta;
    case 'microsoft-365':
      return titled(t.pages[page].label, t.m365.lead);
    case 'which-plan':
      return titled(t.quiz.title, t.quiz.lead);
    case 'it-equipment':
      return titled(t.pages[page].label, t.equipment.lead);
    case 'ideahub':
      return titled(t.pages[page].label, t.pages[page].summary);
    case 'services':
      return titled(t.services.heading, t.services.lead);
    case 'about':
      return titled(t.nav.about, t.footer.overview);
    case 'contact':
      return titled(t.nav.contact, t.contact.lead);
    case 'privacy':
      return titled(t.privacy.title, t.privacy.intro);
    case 'help': {
      const help = extra?.help;
      if (!help) return titled(t.nav.help, t.nav.help);
      const article = isHelpSlug(extra?.article) ? help.articles[extra.article] : undefined;
      return article ? titled(article.title, article.summary) : titled(help.copy.title, help.copy.lead);
    }
    case 'news': {
      const news = extra?.news;
      if (!news) return titled(t.nav.news, t.nav.news);
      const article = isNewsSlug(extra?.article) ? news.articles[extra.article] : undefined;
      return article ? titled(article.title, article.summary) : titled(news.copy.title, news.copy.lead);
    }
    case 'notFound':
      return titled(t.notFound.title, t.notFound.lead);
  }
}
