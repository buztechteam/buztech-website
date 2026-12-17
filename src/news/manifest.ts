/**
 * Which News articles exist, when each came out, its photos, and in which language each is published.
 *
 * News is in all four languages (owner, 17 December 2026; Azerbaijani and Russian pages stay noindex, like the rest of those
 * sites, until a native speaker's read). An unpublished article is not built, linked or listed in the sitemap; while a
 * language has none, its News link and list page don't exist either. The owner approves each article before the push
 * that publishes it (spec 2026-12-17).
 *
 * Adding an article: a line here, its text in ge.ts, en.ts, az.ts and ru.ts, and its photos in public/news/<slug>/.
 *
 * No runtime imports: Node imports this file directly in the tests.
 */

export type NewsLang = 'ge' | 'en' | 'az' | 'ru';
export type NewsSlug = 'report-az-interview';

export const newsLangList: NewsLang[] = ['ge', 'en', 'az', 'ru'];

export type NewsEntry = {
  slug: NewsSlug;
  /** The day it was first published, 'YYYY-MM-DD'. The list is sorted by it, newest first. */
  date: string;
  /** The cover photo without its width: `${cover}-480.webp` and `-960.webp` (3:2). */
  cover: string;
  /** The picture a shared link shows, 1200x630 JPEG. */
  share: string;
  published: Record<NewsLang, boolean>;
};

export const newsArticles: NewsEntry[] = [
  {
    slug: 'report-az-interview',
    date: '2026-11-18',
    cover: '/news/report-az-interview/plants',
    share: '/news/report-az-interview/share.jpg',
    published: { ge: true, en: true, az: true, ru: true },
  },
];

export const isNewsLang = (lang: string): lang is NewsLang => (newsLangList as string[]).includes(lang);
export const isNewsSlug = (slug: string | undefined): slug is NewsSlug => newsArticles.some((a) => a.slug === slug);
export const newsEntry = (slug: NewsSlug): NewsEntry | undefined => newsArticles.find((a) => a.slug === slug);

/** The languages an article is built in. */
export function newsLangs(slug: NewsSlug): NewsLang[] {
  const article = newsEntry(slug);
  return article ? newsLangList.filter((lang) => article.published[lang]) : [];
}

/** The articles built in a language, newest first. */
export function publishedNews(lang: string): NewsSlug[] {
  if (!isNewsLang(lang)) return [];
  return newsArticles
    .filter((a) => a.published[lang])
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((a) => a.slug);
}
