# Help, Plan Quiz and Renewal Reminder Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give visitors reasons to come back: a Georgian/English Help section, a "which Microsoft 365 plan" quiz page in four languages, and a renewal reminder that lands in the visitor's own calendar.

**Architecture:** The quiz is a new single-part page (`which-plan`) built like every other page, with its logic in a pure, unit-tested module. Help adds the site's first two-part addresses (`/help/<slug>/`): a small self-contained manifest decides which articles are published per language, and the article text lives in per-language chunks loaded only on Help pages, like the dictionaries. The reminder is a pure function that turns a date into an `.ics` file and a Google Calendar link; nothing is stored or sent.

**Tech Stack:** React 19, Vite 8, Tailwind 4, TypeScript 7, pre-rendered by `scripts/prerender.mjs`, hydrated by `src/main.tsx`; tests are `node --test` over `dist/` (Node 24, which also imports self-contained `.ts` files directly).

**Spec:** `docs/superpowers/specs/2026-11-24-help-quiz-reminder-design.md`

## Global Constraints

- Only Microsoft and Huawei are named. No laptop, printer or router brands anywhere in Help.
- No prices, no "from" prices, no BUZ Tech reply or delivery times. Microsoft's own rules are stated as Microsoft's, with a link to Microsoft's page.
- A plain hyphen ( - ), never an em dash, in visible copy. "BUZ Tech", never "BUZ Group". "მაგ." takes no comma. No Russian letters in Georgian words. The owner's Georgian wording wins.
- The quote button keeps `t.cta` ("შეთავაზების მიღება").
- Six colour tokens, weights 500 and 800, Inter and Noto Sans Georgian, B+ motion (`ease-soft`, `--dur-*` tokens, nothing loops); existing recipes first (`.claude/skills/buz-tech-design/SKILL.md`).
- Server markup equals the first client render. Without JavaScript every page shows all its content (the quiz shows its intro and links instead).
- Pages other than Help and the quiz must not download the articles' text or the quiz code beyond a small component.
- Georgian and English are indexed; Azerbaijani and Russian stay noindex. Help exists in Georgian and English only.
- No new data collected; the Privacy page doesn't change. No new dependencies.
- No horizontal overflow at 375px and 1280px; the header must fit at 1024px in Georgian (stop and ask the owner rather than shrink it).
- The owner approves every Help article before it is published; while a language has none, its Help link, index and sitemap entries don't exist.
- Git: fetch and check status first (the design session shares the folder); stage specific files; commit only after the owner says so; end messages with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. A renewal date less than 30 days away: the reminder goes on today's date, and its title names the real renewal date (never "in 30 days"). Test in Task 6.
2. Georgian text in the `.ics` file: lines fold at 75 octets without splitting a character, and unfolding gives back the original text. Test in Task 6.
3. An article published in Georgian but not English: the English language-menu link goes to the English home, and hreflang lists only Georgian. Test in Task 4 (`helpLangs`).
4. A keyboard or screen-reader user answering the quiz: focus moves to each new question's heading, and the counter is read out. Test in Task 2.
5. The Georgian header with the Help link at 1024px: no wrap, no overflow. Checked in Task 5's browser step.

---

### Task 1: Quiz logic

**Files:**
- Create: `src/quiz/plan.ts` (no runtime imports, so Node can import it)
- Test: `tests/quiz.test.mjs`

**Interfaces:**
- Produces:
  - `type QuestionId = 'people' | 'devices' | 'sensitive' | 'apps' | 'ai'` (this is the asking order)
  - `type AnswerValues = { people: 'upTo300' | 'over300'; devices: 'yes' | 'no'; sensitive: 'yes' | 'no'; apps: 'installed' | 'browser'; ai: 'yes' | 'later' }`
  - `type Answers = Partial<AnswerValues>`
  - `type QuizPlan = 'business-basic' | 'business-standard' | 'business-premium' | 'e3' | 'e5'` (each is also a `ProductId`)
  - `type ReasonId = 'people.upTo300' | 'people.over300' | 'devices.yes' | 'sensitive.yes' | 'sensitive.no' | 'apps.installed' | 'apps.browser' | 'ai.yes'`
  - `questionsFor(answers: Answers): QuestionId[]`: the questions this visitor gets, given what is answered so far
  - `nextQuestion(answers: Answers): QuestionId | null`
  - `recommendPlan(answers: Answers): { plan: QuizPlan; copilot: boolean; reasons: ReasonId[] } | null` (null until complete)

The order differs from the spec's list on purpose. Asking devices and sensitive data before apps means a Premium visitor answers three questions, not five; the spec's rule "a question that can't change the result is skipped" decides.

- [ ] **Step 1: Write the failing tests** in `tests/quiz.test.mjs` (`const q = await import('../src/quiz/plan.ts')`):

```js
test('quiz: who gets which questions', () => {
  assert.deepEqual(q.questionsFor({}), ['people', 'devices', 'sensitive', 'apps', 'ai'])
  assert.deepEqual(q.questionsFor({ people: 'over300' }), ['people', 'sensitive', 'ai'])
  assert.deepEqual(q.questionsFor({ people: 'upTo300', devices: 'yes' }), ['people', 'devices', 'ai'])
  assert.deepEqual(q.questionsFor({ people: 'upTo300', devices: 'no', sensitive: 'yes' }), ['people', 'devices', 'sensitive', 'ai'])
  assert.equal(q.nextQuestion({ people: 'over300' }), 'sensitive')
  assert.equal(q.nextQuestion({ people: 'over300', sensitive: 'no', ai: 'later' }), null)
})

test('quiz: every result', () => {
  const r = (a) => q.recommendPlan(a)
  assert.deepEqual(r({ people: 'over300', sensitive: 'yes', ai: 'yes' }), { plan: 'e5', copilot: true, reasons: ['people.over300', 'sensitive.yes', 'ai.yes'] })
  assert.deepEqual(r({ people: 'over300', sensitive: 'no', ai: 'later' }), { plan: 'e3', copilot: false, reasons: ['people.over300', 'sensitive.no'] })
  assert.deepEqual(r({ people: 'upTo300', devices: 'yes', ai: 'later' }), { plan: 'business-premium', copilot: false, reasons: ['people.upTo300', 'devices.yes'] })
  assert.deepEqual(r({ people: 'upTo300', devices: 'no', sensitive: 'yes', ai: 'yes' }), { plan: 'business-premium', copilot: true, reasons: ['people.upTo300', 'sensitive.yes', 'ai.yes'] })
  assert.deepEqual(r({ people: 'upTo300', devices: 'no', sensitive: 'no', apps: 'installed', ai: 'later' }), { plan: 'business-standard', copilot: false, reasons: ['people.upTo300', 'apps.installed'] })
  assert.deepEqual(r({ people: 'upTo300', devices: 'no', sensitive: 'no', apps: 'browser', ai: 'yes' }), { plan: 'business-basic', copilot: true, reasons: ['people.upTo300', 'apps.browser', 'ai.yes'] })
  assert.equal(r({ people: 'upTo300', devices: 'no' }), null)
})
```

- [ ] **Step 2: Run** `node --test tests/quiz.test.mjs`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement** the three functions in `src/quiz/plan.ts` from the rules in spec 5.C. Use `import type` only, if anything.
- [ ] **Step 4: Run** `node --test tests/quiz.test.mjs` and `npm run typecheck`. Expected: PASS, no type errors.
- [ ] **Step 5: Commit** `src/quiz/plan.ts tests/quiz.test.mjs`: "Quiz: which Microsoft 365 plan, as a tested rule".

### Task 2: The quiz page

**Files:**
- Modify: `src/i18n/types.ts` (`PageId` gains `'which-plan'`; `Dict` gains `quiz`), `src/i18n/ge.ts`, `en.ts`, `az.ts`, `ru.ts`, `src/routes.ts` (`pages` gains `'which-plan'` after `'microsoft-365'`; `pageMeta` case), `src/App.tsx` (`pageBody` case), `src/components/Footer.tsx` (label for the new page)
- Create: `src/components/PlanQuiz.tsx`
- Test: `tests/site.test.mjs`

**Interfaces:**
- Consumes: Task 1's `questionsFor`, `nextQuestion`, `recommendPlan` and types.
- Produces:
  - `Dict['quiz']`:
    ```ts
    quiz: {
      label: string; title: string; lead: string; noScript: string;
      teaser: string;        // the link to the quiz: "Not sure which plan? Answer a few questions"
      counter: string;       // "კითხვა {n} / {total}"
      back: string; restart: string;
      questions: Record<QuestionId, string>;
      options: { [K in QuestionId]: Record<AnswerValues[K], string> };
      recommend: string;     // "გირჩევთ:"
      plusCopilot: string;
      reasons: Record<ReasonId, string>;
      mix: string; audit: string;
    }
    ```
  - `PlanQuiz(): JSX.Element`, rendered on `which-plan` inside `PageIntro` (title `t.quiz.title`, lead `t.quiz.lead`) and followed by `ContactBand`.

- [ ] **Step 1: Write the failing test** in `tests/site.test.mjs`:

```js
test('the plan quiz has its own page in every language, starts at question 1 and names no price', () => {
  for (const lang of LANG_DIRS) {
    const page = html(`${lang}which-plan/index.html`)
    assert.match(page, /data-quiz-step="people"/, `${lang}which-plan: the quiz does not start at its first question`)
    assert.match(page, /<noscript>[\s\S]*microsoft-365\/[\s\S]*contact\/[\s\S]*<\/noscript>/, `${lang}which-plan: without JavaScript there is nothing to do`)
    assert.doesNotMatch(page.replace(/<script[\s\S]*?<\/script>/g, ''), /₾|GEL|\$|€|ლარ/, `${lang}which-plan names a price`)
  }
  const quiz = source('src/components/PlanQuiz.tsx')
  // keyboard and screen readers follow along: focus moves to the new question's heading, the counter is announced
  assert.match(quiz, /tabIndex=\{-1\}/)
  assert.match(quiz, /\.focus\(/)
  assert.match(quiz, /aria-live="polite"/)
})
```

  Also change `'36 pages are built'` to count 4 × 9 pages + 4 × 404 (+ the Help pages from Task 4 later): 40 now.

- [ ] **Step 2: Run** `npm test`. Expected: FAIL on the new test and the page count.
- [ ] **Step 3: Implement the page.**
  - **Dictionaries:** add `quiz` in all four languages, in the copy rules' voice. Reasons reuse the words of the existing plan descriptions (`t.m365`). E3 and E5 lines reuse the site's existing E3/E5 text.
  - **`PlanQuiz` state:** `answers` and the current question, starting at `people` on the server and in the browser.
  - **A question:** one `<fieldset data-quiz-step={id}>`. Its heading carries the counter (`aria-live="polite"`) and `tabIndex={-1}`, and is focused when the question changes, but not on the first render. Answers are `btn('outlineOnLight')` buttons; "back" keeps the earlier answer. The step arrives with a fade and short slide (`--dur-menu`, `ease-soft`, `motion-safe:` only).
  - **The result:**
    - the plan name from `t.products[plan]`, plus `t.quiz.plusCopilot` when chosen;
    - up to three reasons as a `SpecList`;
    - `t.quiz.mix`;
    - the quote button `btn('primaryOnLight')` → `inquireHref(plan, lang)`, label `t.cta`;
    - an audit text link `inquireHref('audit', lang)`;
    - restart.
  - **Without JavaScript:** `<noscript>` with `t.quiz.noScript`, a link to `pagePath('microsoft-365', lang)` and to `pagePath('contact', lang)`.
- [ ] **Step 4: Run** `npm test`. Expected: PASS.
- [ ] **Step 5: Check in the browser** (`preview_start` "preview") at 375px and 1280px, Georgian and English:
  - Answer every path to the end; each result's button opens Contact with that plan chosen.
  - Tab through the quiz; focus lands on each new question.
  - Reduced motion swaps instantly.
  - No console errors or hydration warnings.
- [ ] **Step 6: Commit** the files above: "The plan quiz: its own page, in four languages".

### Task 3: Ways into the quiz

**Files:**
- Modify: `src/components/Header.tsx` (Products menu, desktop and phone), `src/components/Microsoft365.tsx` (`QuizLink`), `src/components/Home.tsx` (Microsoft 365 panel), `src/App.tsx` (Microsoft 365 page intro)
- Test: `tests/site.test.mjs`

**Interfaces:**
- Produces: `QuizLink({ className, onDark }: { className?: string; onDark?: boolean }): JSX.Element`, a `textCta` link (with `ArrowRight`) to `pagePath('which-plan', lang)`, label `t.quiz.teaser`. The navy Home panel needs the on-dark colours.

- [ ] **Step 1: Write the failing test:** for every language, the built Home, Microsoft 365 page and header link to `which-plan/`:

```js
test('the quiz is reachable from the Products menu, the Home Microsoft 365 panel and the Microsoft 365 page', () => {
  for (const lang of LANG_DIRS) {
    const target = `href="/${lang}which-plan/"`
    const menu = html(`${lang}about/index.html`).match(/<div[^>]*id="products-menu"[\s\S]*?<\/ul>/)?.[0] ?? ''
    assert.ok(menu.includes(target), `${lang}: not in the Products menu`)
    const home = html(`${lang}index.html`)
    const panel = home.slice(home.indexOf('id="home-m365"'), home.indexOf('id="audit"'))
    assert.ok(panel.includes(target), `${lang}home: not in the Microsoft 365 panel`)
    assert.ok(html(`${lang}microsoft-365/index.html`).includes(target), `${lang}microsoft-365: no quiz link`)
  }
})
```

  The panel has no id today: Step 3 gives its `h2` `id="home-m365"` and its `section` `aria-labelledby="home-m365"`.

- [ ] **Step 2: Run** `npm test`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - **Products menu:** the quiz is a fourth item after the product pages, set apart with a top border, with `ClipboardCheck` as its icon, `t.quiz.label` and `t.quiz.lead`. Add it to the phone menu's product list too.
  - **Quiz link:** `QuizLink` goes under the Home panel's two buttons (outside the `data-hero-cta` div) and under `PriceActions` in the Microsoft 365 page intro.
- [ ] **Step 4: Run** `npm test`. Expected: PASS. Check the Products menu and both links at 375px and 1280px.
- [ ] **Step 5: Commit**: "Quiz: in the Products menu and beside the Microsoft 365 buttons".

### Task 4: Help addresses, manifest and loading

**Files:**
- Create:
  - `src/help/manifest.ts` (no runtime imports);
  - `src/help/types.ts`;
  - `src/help/ge.ts` and `src/help/en.ts`, each `export const help: HelpContent` with the UI copy and every article as a draft stub;
  - `src/help/loadHelp.ts`;
  - `src/help/HelpContext.tsx`.
- Modify:
  - `src/i18n/types.ts`: `PageId` gains `'help'`; `NavId` gains `'help'`, labelled in all four dictionaries.
  - `src/routes.ts`: `matchPath`, `helpPath`, `routesFor`, `pageMeta`.
  - `src/i18n/LanguageContext.tsx`: `article`.
  - `src/main.tsx` and `src/entry-server.tsx`.
  - `scripts/prerender.mjs`: loop over `routesFor`; hreflang from `helpLangs`.
- Test: `tests/help.test.mjs` (unit), `tests/site.test.mjs`

**Interfaces:**
- Produces, in `manifest.ts`:
  - `type HelpLang = 'ge' | 'en'`, `type HelpGroup = 'm365' | 'equipment'`
  - `type HelpSlug = 'licence-expiry' | 'add-employee' | 'employee-leaves' | 'which-business-plan' | 'change-licence-count' | 'copilot' | 'two-step-sign-in' | 'ideahub-connect' | 'new-laptop-work-account' | 'work-mail-on-phone'`
  - `helpArticles: { slug: HelpSlug; group: HelpGroup; published: Record<HelpLang, boolean> }[]` (spec 5.A order; all `false` for now)
  - `helpLangs(slug: HelpSlug, drafts?: boolean): HelpLang[]` (languages where the article is built)
  - `publishedSlugs(lang: string, drafts?: boolean): HelpSlug[]` (`[]` for `az`/`ru`)
  - `drafts` defaults to the `VITE_HELP_DRAFTS` build flag. It must not throw when `import.meta.env` is undefined (Node).
- Produces, in `types.ts`:
  - `type Block = { p: string } | { steps: string[] } | { note: string } | { link: { href: string; text: string } } | { reminder: true }`
  - `type HelpArticle = { title: string; summary: string; checked: string /* 'YYYY-MM' */; body: Block[]; related: HelpSlug[] }`
  - `type HelpCopy = { title: string; lead: string; groups: Record<HelpGroup, string>; checked: string /* "შემოწმებულია: {month}" */; stuck: string; related: string; reminder: { title: string; dateLabel: string; google: string; download: string; note: string; past: string; eventTitle: string /* "...{date}" */; eventDetails: string /* "{phone} {whatsapp} {email} {contact}" */ } }`
  - `type HelpContent = { copy: HelpCopy; articles: Record<HelpSlug, HelpArticle> }`
- Produces, in `routes.ts`:
  - `helpPath(slug: HelpSlug | null, lang: Lang): string` (`/help/`, `/en/help/licence-expiry/`)
  - `matchPath(pathname) → { page: PageId; lang: Lang; article?: HelpSlug }` (Help in `az`/`ru`, or an unpublished slug, is `notFound`)
  - `routesFor(lang: Lang): { page: PageId; article?: HelpSlug }[]` (`pages`, plus `help` and each published article when `publishedSlugs(lang)` isn't empty)
- Produces, in `HelpContext.tsx`: `HelpProvider({ help, children })`, `useHelp(): HelpContent` (throws outside a Help page).
- Produces, elsewhere:
  - `loadHelp(lang: HelpLang): Promise<HelpContent>` (one chunk per language, like `loadDictionary`, preloaded on Help pages only);
  - `render(page, lang, article?)` in `entry-server.tsx`;
  - `useLang()` gains `article?: HelpSlug`.

- [ ] **Step 1: Write the failing tests.**

  In `tests/help.test.mjs` (`const m = await import('../src/help/manifest.ts')`):

```js
test('help: an article is built only where it is published', () => {
  const art = m.helpArticles.find((a) => a.slug === 'licence-expiry')
  const saved = { ...art.published }
  art.published.ge = true; art.published.en = false
  assert.deepEqual(m.helpLangs('licence-expiry', false), ['ge'])
  assert.deepEqual(m.publishedSlugs('en', false), [])
  assert.deepEqual(m.publishedSlugs('az', true), [])
  assert.ok(m.helpLangs('licence-expiry', true).includes('en'), 'a drafts build leaves the English draft out')
  art.published = saved
})
```

  In `tests/site.test.mjs`:

```js
// the suite runs against a normal build, or a drafts build (VITE_HELP_DRAFTS=1 npm test); it reads the same flag
const DRAFTS = process.env.VITE_HELP_DRAFTS === '1'

test('Help: nothing is built or linked until an article is published, and never in Azerbaijani or Russian', async () => {
  const m = await import('../src/help/manifest.ts')
  assert.equal(m.helpArticles.length, 10)
  for (const lang of ['ge', 'en']) {
    const dir = lang === 'ge' ? '' : 'en/'
    const live = m.publishedSlugs(lang, DRAFTS)
    assert.equal(existsSync(join(dist, `${dir}help/index.html`)), live.length > 0, `${dir}help/ built: ${live.length} published`)
    for (const { slug } of m.helpArticles) assert.equal(existsSync(join(dist, `${dir}help/${slug}/index.html`)), live.includes(slug), `${dir}help/${slug}`)
    assert.equal(html(`${dir}index.html`).includes(`href="/${dir}help/"`), live.length > 0, `${dir}: the Help link and what is published disagree`)
  }
  for (const dir of ['az/', 'ru/']) assert.ok(!existsSync(join(dist, `${dir}help`)), `${dir}help/ was built`)
  for (const { slug } of m.helpArticles) {
    for (const lang of ['ge', 'en']) assert.match(source(`src/help/${lang}.ts`), new RegExp(`'${slug}'`), `${lang}: no entry for ${slug}`)
  }
})
```

  Also make the page-count test add `publishedSlugs('ge', DRAFTS).length` plus its English counterpart, each plus one index page when that language has any.

- [ ] **Step 2: Run** `npm test`. Expected: FAIL (no manifest).
- [ ] **Step 3: Implement** the interfaces above.
  - **Loading:** `main.tsx` awaits `loadHelp(lang)` before hydrating when `page === 'help'` and wraps `App` in `HelpProvider`. `entry-server.tsx` imports both help files statically.
  - **Pre-render:** gives Help pages hreflang links only for `helpLangs(slug)`.
  - **Language menu (`Header.tsx`):** on a Help page, a language without that page links to its own home.
  - **This task renders Help minimally:** `App`'s `help` case shows the article title in `PageIntro`. Task 5 builds the real pages.
- [ ] **Step 4: Run** `npm test` and `VITE_HELP_DRAFTS=1 npm test`. Expected: both PASS: nothing published in the first, every draft built in the second.
- [ ] **Step 5: Check the drafts build** with the "preview" server: `/help/licence-expiry/` and `/en/help/licence-expiry/` should load with no hydration warning, and `/az/help/` should show the Azerbaijani 404. Then run a normal `npm run build` again, so `dist/` never ships drafts.
- [ ] **Step 6: Commit**: "Help: two-part addresses, a publish list and per-language text".

### Task 5: Help pages

**Files:**
- Create: `src/components/Help.tsx` (`HelpIndex`, `HelpArticlePage`, `HelpBlocks`)
- Modify: `src/App.tsx` (`help` case), `src/components/Header.tsx` (`DIRECT` gets `help` after `services` when `publishedSlugs(lang).length > 0`; phone menu too), `src/components/Footer.tsx` (Help link under the same rule)
- Test: `tests/site.test.mjs`

**Interfaces:**
- Consumes: Task 4's `useHelp`, `helpArticles`, `publishedSlugs`, `helpPath`, `useLang().article`.
- Produces: `HelpBlocks({ blocks }: { blocks: Block[] })`, which renders `{ reminder: true }` as `<RenewalReminder />` (Task 7; until then, nothing).

- [ ] **Step 1: Write the failing test** `'Help pages: the question, the checked month, the stuck block, related links'`. It runs over every article built in the current build (`publishedSlugs(lang, DRAFTS)`), so the drafts build exercises all ten. For each, assert:
  - the page's `h1` text equals the article's title;
  - the page contains `data-checked="YYYY-MM"` with the article's `checked` value;
  - the page contains `mailto:` (the stuck block's `ContactActions onLight mail`);
  - the page has no `id="contact-band-title"` (the stuck block replaces the band);
  - every `related` slug that is also built is linked.

  Also assert that the index links each built article under its group heading (`data-help-group="m365"` / `"equipment"`). Article titles come from `src/help/ge.ts` / `en.ts`: import them (`import type` only in those files, so Node can load them).
- [ ] **Step 2: Run** `VITE_HELP_DRAFTS=1 npm test`. Expected: FAIL. Plain `npm test` still passes (nothing is built).
- [ ] **Step 3: Implement** to the spec 5.A sketches:
  - **Index:** `PageIntro` (`copy.title`, `copy.lead`). Two groups, each a list of link cards (`cardLink`, `cardArrow`, `hover:border-deep-teal`) showing the question and summary; two columns from `lg`. Ends with `ContactBand`.
  - **Article:** a breadcrumb back to Help, the question as `h1`, then the checked month (written out in that language). After that the blocks:
    - `p`;
    - `steps` as an ordered list with numbers in Deep Teal;
    - `note` as a white card;
    - `link` as `textCta`, opening in the same tab for buztech.ge and a new tab for Microsoft.
  - **Article ending:** the stuck block (`copy.stuck`, then `ContactActions onLight mail`), then up to three related article links. The article doesn't use `revealProps` in its body; the text is there at once.
- [ ] **Step 4: Run** `VITE_HELP_DRAFTS=1 npm test`, then `npm test`. Expected: both PASS.
- [ ] **Step 5: Check the drafts build** at 375px, 1024px and 1280px in Georgian:
  - the header with Help fits on one line at 1024px (if it doesn't, stop and ask the owner);
  - no overflow;
  - a long Georgian question wraps cleanly;
  - keyboard focus is visible on cards and links.
- [ ] **Step 6: Commit**: "Help: the index and article pages".

### Task 6: Renewal event

**Files:**
- Create: `src/help/renewalEvent.ts` (no runtime imports)
- Test: `tests/help.test.mjs`

**Interfaces:**
- Produces: `renewalEvent(input: { renewal: string /* 'YYYY-MM-DD' */; today: string /* 'YYYY-MM-DD' */; now: Date; title: string; details: string }): { ok: true; remindOn: string; ics: string; googleHref: string } | { ok: false; reason: 'invalid' | 'past' }`
  - `remindOn` is the later of renewal minus 30 days and `today`.
  - The `.ics` file holds one all-day `VEVENT` on `remindOn` (`DTSTART;VALUE=DATE`, `DTEND` the next day). It has `UID:renewal-<YYYYMMDD>@buztech.ge`, `DTSTAMP` from `now`, and a `VALARM` (`ACTION:DISPLAY`, `TRIGGER:PT9H`). Lines are CRLF, text is escaped (`\\`, `;`, `,`, newline), and lines fold at 75 octets on UTF-8 character boundaries.
  - `googleHref` is `https://calendar.google.com/calendar/render?action=TEMPLATE&text=…&dates=<remindOn>/<next day>&details=…` (URL-encoded).

- [ ] **Step 1: Write the failing tests:**

```js
const { renewalEvent } = await import('../src/help/renewalEvent.ts')
const base = { today: '2026-11-24', now: new Date('2026-11-24T10:00:00Z'), title: 'Microsoft 365: ლიცენზიის განახლება 2027-03-01', details: 'BUZ Tech: +995 599 13 77 23, info-ge@buz-cloud.com, https://buztech.ge/contact/' }

test('renewal: a reminder 30 days before, in a calendar file and a Google link', () => {
  const e = renewalEvent({ ...base, renewal: '2027-03-01' })
  assert.equal(e.ok, true)
  assert.equal(e.remindOn, '2027-01-30')
  assert.match(e.ics, /DTSTART;VALUE=DATE:20270130\r\n/)
  assert.match(e.ics, /BEGIN:VALARM\r\n[\s\S]*TRIGGER:PT9H/)
  assert.match(e.googleHref, /^https:\/\/calendar\.google\.com\/calendar\/render\?action=TEMPLATE&/)
  assert.match(e.googleHref, /dates=20270130%2F20270131|dates=20270130\/20270131/)
})

test('renewal: a date less than 30 days away reminds today; past and impossible dates make no event', () => {
  assert.equal(renewalEvent({ ...base, renewal: '2026-12-04' }).remindOn, '2026-11-24')
  assert.deepEqual(renewalEvent({ ...base, renewal: '2026-11-01' }), { ok: false, reason: 'past' })
  assert.deepEqual(renewalEvent({ ...base, renewal: '2027-02-30' }), { ok: false, reason: 'invalid' })
})

test('renewal: Georgian text folds at 75 octets without breaking a letter', () => {
  const { ics } = renewalEvent({ ...base, renewal: '2027-03-01', details: 'განახლებამდე დაგვიკავშირდით. '.repeat(8) })
  for (const line of ics.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75, `line too long: ${line}`)
  const unfolded = ics.replace(/\r\n /g, '')
  assert.ok(unfolded.includes('განახლებამდე დაგვიკავშირდით. '.repeat(8).trim()), 'folding changed the text')
  assert.ok(!unfolded.includes('�'))
})
```

- [ ] **Step 2: Run** `node --test tests/help.test.mjs`. Expected: FAIL.
- [ ] **Step 3: Implement** `renewalEvent` to the interface. Do the date arithmetic in UTC on `YYYY-MM-DD` strings, never local time.
- [ ] **Step 4: Run** `node --test tests/help.test.mjs` and `npm run typecheck`. Expected: PASS.
- [ ] **Step 5: Commit**: "Help: the renewal reminder's calendar event, tested".

### Task 7: The reminder in the article

**Files:**
- Create: `src/components/RenewalReminder.tsx`
- Modify: `src/components/Help.tsx` (`{ reminder: true }` renders it)
- Test: `tests/site.test.mjs`

**Interfaces:**
- Consumes: `renewalEvent` (Task 6), `useHelp().copy.reminder`, `officeFor(lang)`, `pagePath('contact', lang)`.

- [ ] **Step 1: Write the failing test:** the component source has an `<input type="date"` with a `<label htmlFor=`. Both buttons start `disabled`. The download uses a `Blob` of type `text/calendar` with a `.ics` file name. The Google link opens in a new tab with `rel="noopener noreferrer"`.
- [ ] **Step 2: Run** `npm test`. Expected: FAIL.
- [ ] **Step 3: Implement** to the spec 5.B sketch.
  - **Layout:** a white card with `copy.reminder.title`, the date field and two `btn('outlineOnLight')` actions.
  - **The event text:** `eventTitle` with `{date}` filled in, and `eventDetails` from the office's phone, `wa.me` link, email and the Contact page's full address.
  - **A past date:** shows `copy.reminder.past` (`role="status"`) instead of enabling the buttons.
  - **The note:** `copy.reminder.note` (nothing is stored).
- [ ] **Step 4: Run** `npm test`. Expected: PASS. In a drafts build, pick a date at 375px and 1280px. The download should give a file that opens in a calendar app, and the Google link should open Google's event form with the date and text filled in.
- [ ] **Step 5: Commit**: "Help: the renewal reminder in the licence article".

### Task 8: Articles, with the owner

**Files:**
- Modify: `src/help/ge.ts`, `src/help/en.ts`, `src/help/manifest.ts`
- Test: `tests/site.test.mjs`

- [ ] **Step 1: Write the failing test** for published Help text: in every published article and the Help copy, check that there are:
  - no em dash `—`;
  - no "BUZ Group";
  - no `ლარ`, `GEL`, `₾`, `$` or `€`;
  - no Cyrillic letters in Georgian text;
  - no `მაგ.,`;
  - no names from a list of other brands (`Dell|HP|Lenovo|Cisco|Apple|Samsung|Asus|Acer|Canon|Epson|Zoom|Google Meet`).

  Every Microsoft `link` must point to `learn.microsoft.com` or `support.microsoft.com`. Run it against all articles, not only published ones, so a draft can't hide a breach.
- [ ] **Step 2: Draft `licence-expiry`** in Georgian and English, with the `reminder` block and a Microsoft link for the subscription lifecycle. Use Microsoft's current documentation and today's month as `checked`. Run `npm test`. Expected: PASS.
- [ ] **Step 3: Owner review.** Show the owner the Georgian and English text in the conversation (and a drafts-build screenshot), then apply their wording. Set `published` to `true` for each language they approve. Run `npm test`. Expected: PASS, with the Help link, index and article now built in that language.
- [ ] **Step 4: Commit** after the owner's go-ahead: "Help: the first article, approved".
- [ ] **Step 5: Repeat steps 2 to 4 for the other nine** articles, three at a time, in the spec's order. `which-business-plan` links to the quiz (`pagePath('which-plan', lang)`); `ideahub-connect` links to `pagePath('ideahub', lang)`.

### Task 9: Design rules and final check

**Files:**
- Modify: `.claude/skills/buz-tech-design/SKILL.md` (recipes: a Help article, the quiz step, `QuizLink`), `PRODUCT.md` (Help and the quiz in the site's purpose)

- [ ] **Step 1: Add the recipes** and one line each on the Help publish rule and the quiz logic location (`src/quiz/plan.ts`).
- [ ] **Step 2: Run** `npm test`. Expected: PASS.
- [ ] **Step 3: Check the QA list** in the design skill on the quiz and every published Help page, in each language that has them, at 375px and 1280px:
  - reduced motion;
  - JavaScript off;
  - keyboard;
  - no console errors;
  - `sitemap.xml` lists the quiz (Georgian and English) and each published Help page.
- [ ] **Step 4: Commit and push** after the owner's go-ahead. Then confirm the live site has the quiz page and the published articles (`curl` for `which-plan/` and `help/`).
