/**
 * Which Help articles exist, in which group, and in which language each is published.
 *
 * The owner approves every article before it goes live (spec 2026-11-24): set `published[lang]` to true only after
 * that. An unpublished article is not built, linked or listed in the sitemap; while a language has none, its Help
 * link and index page don't exist either. Help is Georgian and English only.
 *
 * A drafts build (`VITE_HELP_DRAFTS=1 npm run build`) builds every article in both languages, to read them before
 * approval. Never deploy one.
 *
 * No runtime imports: Node imports this file directly in the tests.
 */

export type HelpLang = 'ge' | 'en';
export type HelpGroup = 'm365' | 'equipment';
export type HelpSlug =
  | 'licence-expiry'
  | 'add-employee'
  | 'employee-leaves'
  | 'which-business-plan'
  | 'change-licence-count'
  | 'copilot'
  | 'two-step-sign-in'
  | 'ideahub-connect'
  | 'new-laptop-work-account'
  | 'work-mail-on-phone';

export const helpLangList: HelpLang[] = ['ge', 'en'];

/** In the order the Help index lists them. */
export const helpArticles: { slug: HelpSlug; group: HelpGroup; published: Record<HelpLang, boolean> }[] = [
  { slug: 'licence-expiry', group: 'm365', published: { ge: true, en: true } },
  { slug: 'add-employee', group: 'm365', published: { ge: true, en: true } },
  { slug: 'employee-leaves', group: 'm365', published: { ge: true, en: true } },
  { slug: 'which-business-plan', group: 'm365', published: { ge: true, en: true } },
  { slug: 'change-licence-count', group: 'm365', published: { ge: true, en: true } },
  { slug: 'copilot', group: 'm365', published: { ge: true, en: true } },
  { slug: 'two-step-sign-in', group: 'm365', published: { ge: true, en: true } },
  { slug: 'ideahub-connect', group: 'equipment', published: { ge: false, en: false } },
  { slug: 'new-laptop-work-account', group: 'equipment', published: { ge: false, en: false } },
  { slug: 'work-mail-on-phone', group: 'equipment', published: { ge: false, en: false } },
];

/** The drafts build flag. Vite fills in import.meta.env; in Node (tests) it is undefined, so false. */
const DRAFTS = typeof import.meta.env === 'undefined' ? false : import.meta.env.VITE_HELP_DRAFTS === '1';

export const isHelpLang = (lang: string): lang is HelpLang => (helpLangList as string[]).includes(lang);
export const isHelpSlug = (slug: string | undefined): slug is HelpSlug => helpArticles.some((a) => a.slug === slug);

/** The languages an article is built in. */
export function helpLangs(slug: HelpSlug, drafts: boolean = DRAFTS): HelpLang[] {
  const article = helpArticles.find((a) => a.slug === slug);
  return article ? helpLangList.filter((lang) => drafts || article.published[lang]) : [];
}

/** The articles built in a language, in index order ([] in Azerbaijani and Russian). */
export function publishedSlugs(lang: string, drafts: boolean = DRAFTS): HelpSlug[] {
  if (!isHelpLang(lang)) return [];
  return helpArticles.filter((a) => drafts || a.published[lang]).map((a) => a.slug);
}
