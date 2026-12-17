# News Section Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (the owner's choice for this site: inline, one review at the end). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A News section (`/news/`, `/en/news/`, one page per article) whose first article is the Report.az interview in Georgian and English.

**Architecture:** Mirrors Help: `src/news/` holds a Node-importable manifest, the types and one text chunk per language; `routes.ts`, `main.tsx`, `entry-server.tsx` and `scripts/prerender.mjs` learn the `news` page; the page component is `src/components/News.tsx`.

**Tech Stack:** React 19, Vite 8, Tailwind 4, TypeScript; tests are `node --test` over the built `dist/`.

**Spec:** `docs/superpowers/specs/2026-12-17-news-section-design.md`

## Global Constraints

- Plain hyphen only; no U+2013/U+2014 anywhere in News text or UI.
- A Latin word with a Georgian ending takes U+2011 (`BUZ Tech‑ის`).
- Never "BUZ Group"; his title is the original's, CCO (owner, 17 December 2026; it replaced "regional director").
- Georgian: "ლიცენზია", never "გამოწერა"; "გსურთ", never "გინდათ"; no Cyrillic.
- News is Georgian and English only; Azerbaijani and Russian News addresses are 404.
- The "only Microsoft and Huawei" test skips the News text chunks and article pages only.
- The design session's uncommitted files (SKILL.md, Services.tsx, ui.ts, index.css) are never staged.

## Review Focus

- A News address in /az/ or /ru/, an unknown slug, or `/news/x/y/` must be the 404 page, and hydrate as one.
- The language menu on a News page goes to the same article in the other language, or home in AZ/RU.
- og:image must be an absolute URL (needs VITE_SITE_URL), with width, height and alt.
- The list must sort newest first by date, not by manifest order.
- Long Georgian title at 375px: no overflow (break-words, text-balance).

---

### Task 1: News manifest, types and routes

**Files:** Create `src/news/manifest.ts`, `src/news/types.ts`, `src/news/NewsContext.tsx`, `src/news/loadNews.ts`; modify `src/i18n/types.ts`, `src/routes.ts`, `src/i18n/LanguageContext.tsx`, `src/main.tsx`, `src/entry-server.tsx`; test `tests/news.test.mjs`.

**Interfaces (produces):**
- `type NewsSlug = 'report-az-interview'`; `type NewsLang = 'ge' | 'en'`
- `newsArticles: { slug; date: 'YYYY-MM-DD'; cover: string; share: string; published: Record<NewsLang, boolean> }[]`
- `publishedNews(lang: string): NewsSlug[]` (newest first by date), `newsLangs(slug): NewsLang[]`, `isNewsLang`, `isNewsSlug`
- `newsPath(slug: NewsSlug | null, lang: Lang): string` -> `/news/`, `/en/news/report-az-interview/`
- `PageId` gains `'news'`; `NavId` gains `'news'`; `pageMeta(page, t, extra?: { help?; news?; article? })`

- [ ] Test: `publishedNews('ge')` sorts by date (newest first); `publishedNews('ru')` is `[]`; every slug matches `^[a-z0-9-]+$`.
- [ ] Run `node --test tests/news.test.mjs`. Expected: FAIL (no manifest).
- [ ] Implement manifest and types; routes `matchPath`, `routesFor`, `samePageIn`, `pageMeta`, `newsPageLangs`.
- [ ] Run again. Expected: PASS.

### Task 2: Page component, nav, pre-render and share tags

**Files:** Create `src/components/News.tsx`; modify `src/App.tsx`, `src/components/Footer.tsx`, `src/components/Header.tsx` (phone menu only), `scripts/prerender.mjs`, the four dictionaries (`nav.news`); test `tests/news.test.mjs`, `tests/site.test.mjs` (brand test skips News).

- [ ] Tests over `dist/`: `/news/` and `/en/news/` list the article (link, date, cover); the article pages have one h1, the
      byline date, the Report.az link at top and bottom, the questions in `font-extrabold`; `og:type` article, absolute
      `og:image` with width/height/alt; the sitemap lists the 4 News addresses; `/az/news/`, `/ru/news/` not built;
      footer and phone menu link to News in ge/en only; the desktop bar does not.
- [ ] Run. Expected: FAIL.
- [ ] Implement. Run `npm test`. Expected: all pass.

### Task 3: Photos

- [ ] WebP 480/960 of `ramil-plants`, `ramil-desk`, `ramil-mic` into `public/news/report-az-interview/`; `share.jpg` 1200x630 from the plants photo. Metadata stripped.

### Task 4: Text

- [ ] Test (News copy rules): no long dash, no "BUZ Group", no "CCO", no Cyrillic in Georgian, no "გამოწერა", U+2011 after Latin in Georgian, title says regional director.
- [ ] `src/news/ge.ts` from `for-review/report-az-interview-ge.md` (as the owner edits it); `src/news/en.ts`, full English translation.
- [ ] Run `npm test`. Expected: all pass.

### Task 5: Show the owner, then commit and push only when asked

- [ ] Local preview of the four pages at 375px and 1280px; screenshots to the owner.
- [ ] Final review by a fresh reviewer; one fix pass.
