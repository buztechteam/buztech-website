// News: the publish list (src/news/manifest.ts), the built pages and the text's copy rules (spec 2026-12-17).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const m = await import('../src/news/manifest.ts')
const dist = fileURLToPath(new URL('../dist/', import.meta.url))
const page = (rel) => readFileSync(join(dist, rel), 'utf8')
const SLUG = 'report-az-interview'
const ORIGINAL = 'https://report.az/ru/ikt/ot-postavki-zheleza-k-cifrovoj-arhitekture-kak-buz-tech-prevrashaet-korporativnyj-it-v-drajver-pribyli-intervyu'

test('news: the list is newest first by date, whatever the manifest order', () => {
  const extra = [
    { slug: 'older', date: '2025-03-01', cover: 'x', share: 'x', published: { ge: true, en: true } },
    { slug: 'newer', date: '2030-01-01', cover: 'x', share: 'x', published: { ge: true, en: false } },
  ]
  m.newsArticles.push(...extra)
  try {
    const ge = m.publishedNews('ge')
    assert.equal(ge[0], 'newer')
    assert.equal(ge.at(-1), 'older')
    assert.ok(!m.publishedNews('en').includes('newer'), 'an article unpublished in English is listed there')
    assert.deepEqual(m.newsLangs('newer'), ['ge'])
  } finally {
    m.newsArticles.splice(m.newsArticles.length - extra.length, extra.length)
  }
})

const DIRS = ['', 'en/', 'az/', 'ru/']

test('news: all four languages (owner, 17 December 2026), Latin slugs, real dates', () => {
  for (const lang of ['ge', 'en', 'az', 'ru']) assert.ok(m.publishedNews(lang).includes(SLUG), `${lang}: the interview is not published`)
  for (const a of m.newsArticles) {
    assert.match(a.slug, /^[a-z0-9-]+$/, a.slug)
    assert.match(a.date, /^\d{4}-\d{2}-\d{2}$/, `${a.slug}: date ${a.date}`)
    assert.ok(!Number.isNaN(Date.parse(a.date)), `${a.slug}: ${a.date} is not a date`)
  }
  assert.deepEqual(m.newsLangs(SLUG), ['ge', 'en', 'az', 'ru'])
})

test('news: the list and article pages are built in all four languages; only Georgian and English are in the sitemap', () => {
  for (const dir of DIRS) {
    for (const rel of [`${dir}news/index.html`, `${dir}news/${SLUG}/index.html`]) assert.ok(existsSync(join(dist, rel)), `${rel} is not built`)
  }
  const sitemap = page('sitemap.xml')
  // Azerbaijani and Russian pages wait for a native speaker's read, like the rest of those sites: noindex, no sitemap
  for (const dir of ['az/', 'ru/']) {
    assert.ok(!sitemap.includes(`/${dir}news/`), `the sitemap lists /${dir}news/`)
    assert.match(page(`${dir}news/${SLUG}/index.html`), /<meta name="robots" content="noindex, follow"/, `${dir}news/${SLUG}/ is indexable`)
  }
  for (const path of ['/news/', '/en/news/', `/news/${SLUG}/`, `/en/news/${SLUG}/`]) {
    assert.ok(sitemap.includes(`<loc>https://buztech.ge${path}</loc>`), `the sitemap misses ${path}`)
  }
})

test('news list: a card per article with its photo, date and link', () => {
  for (const dir of DIRS) {
    const list = page(`${dir}news/index.html`)
    const main = list.slice(list.indexOf('<main'), list.indexOf('</main>'))
    assert.match(main, new RegExp(`<a[^>]*href="/${dir}news/${SLUG}/"`), `${dir}news/: no link to the article`)
    assert.match(main, /<time[^>]*datetime="2026-11-18"/i, `${dir}news/: no date`)
    assert.match(main, new RegExp(`<img[^>]*src="/news/${SLUG}/plants-480\\.webp"`), `${dir}news/: no cover photo`)
    assert.match(main, /<img(?=[^>]*\bwidth="\d+")(?=[^>]*\bheight="\d+")(?=[^>]*\balt="[^"]+")[^>]*>/, `${dir}news/: the photo needs width, height and alt`)
  }
})

test('news article: title, date, the Report.az link at the top and the end, questions in bold, photos credited', () => {
  for (const dir of DIRS) {
    const article = page(`${dir}news/${SLUG}/index.html`)
    const main = article.slice(article.indexOf('<main'), article.indexOf('</main>'))
    const where = `${dir}news/${SLUG}/`
    assert.match(main, /<time[^>]*datetime="2026-11-18"/i, `${where}: no date`)
    const links = [...main.matchAll(/<a[^>]*href="([^"]+)"[^>]*>/g)].filter((l) => l[1] === ORIGINAL).map((l) => l[0])
    assert.equal(links.length, 3, `${where}: the original should be linked three times (byline, side box on wide screens, end)`)
    for (const link of links) assert.match(link, /target="_blank"[^>]*rel="noopener noreferrer"|rel="noopener noreferrer"[^>]*target="_blank"/, `${where}: ${link}`)
    const questions = [...main.matchAll(/<p[^>]*data-news-q[^>]*>/g)].map((q) => q[0])
    assert.equal(questions.length, 6, `${where}: ${questions.length} questions, the interview has 6`)
    for (const q of questions) assert.match(q, /font-extrabold/, `${where}: a question is not bold`)
    const photos = [...main.matchAll(/<figure[\s\S]*?<\/figure>/g)].map((f) => f[0])
    assert.equal(photos.length, 3, `${where}: ${photos.length} photos, expected the cover and two in the text`)
    for (const f of photos) assert.match(f, /<figcaption[^>]*>[\s\S]*Report\.az[\s\S]*<\/figcaption>/, `${where}: a photo without its credit`)
    assert.match(main, new RegExp(`<a[^>]*href="/${dir}news/"`), `${where}: no link back to the list`)
  }
})

test('news article: shared links preview with its own title, description and a 1200x630 picture', () => {
  for (const dir of DIRS) {
    const article = page(`${dir}news/${SLUG}/index.html`)
    const head = article.slice(article.indexOf('<head>'), article.indexOf('</head>'))
    const meta = (prop) => head.match(new RegExp(`<meta property="${prop}" content="([^"]*)"`))?.[1]
    const where = `${dir}news/${SLUG}/`
    assert.equal(meta('og:type'), 'article', `${where}: og:type`)
    assert.equal(meta('og:image'), `https://buztech.ge/news/${SLUG}/share.jpg`, `${where}: og:image`)
    assert.equal(meta('og:image:width'), '1200')
    assert.equal(meta('og:image:height'), '630')
    assert.ok(meta('og:image:alt'), `${where}: no og:image:alt`)
    assert.equal(meta('article:published_time'), '2026-11-18')
    const title = head.match(/<title>([^<]*)<\/title>/)?.[1]
    assert.match(meta('og:title') ?? '', /BUZ Tech/, `${where}: og:title is not the article's`)
    assert.equal(meta('og:title'), title, `${where}: og:title differs from the title`)
    assert.ok(existsSync(join(dist, 'news', SLUG, 'share.jpg')), 'share.jpg is not built')
    // the article's picture replaces the site's default one (vite.config.ts), it is not a second choice
    for (const prop of ['og:image', 'og:image:width', 'og:image:height']) {
      assert.equal(head.match(new RegExp(`property="${prop}"`, 'g'))?.length, 1, `${where}: ${prop} appears more than once`)
    }
    assert.equal(head.match(/name="twitter:card"/g)?.length, 1, `${where}: twitter:card appears more than once`)
  }
  // pages that are not articles stay websites
  assert.match(page('index.html'), /<meta property="og:type" content="website"/)
  assert.doesNotMatch(page('news/index.html'), /og:type" content="article"/)
})

test('news is linked from the header bar (from 1270px), the phone menu and the footer, in every language', () => {
  for (const [lang, dir] of [['ge', ''], ['en', 'en/'], ['az', 'az/'], ['ru', 'ru/']]) {
    const home = page(`${dir}index.html`)
    const footer = home.match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? ''
    const phone = home.match(/<div[^>]*id="mobile-nav"[\s\S]*?<\/nav>/)?.[0] ?? ''
    const bar = home.match(/<nav[^>]*lg:flex[^>]*>[\s\S]*?<\/nav>/)?.[0] ?? ''
    const href = `href="/${dir}news/"`
    const listed = true
    assert.equal(footer.includes(href), listed, `${lang}: footer link to News`)
    assert.equal(phone.includes(href), listed, `${lang}: phone menu link to News`)
    // the Georgian bar needs 1250px with News, plus 15px for a Windows scrollbar (owner, 17 December 2026: "a separate section for news"); below that it
    // is in the footer, as Help is below 1150px
    const barLink = bar.match(new RegExp(`<a[^>]*${href}[^>]*>`))?.[0]
    assert.equal(Boolean(barLink), listed, `${lang}: header bar link to News`)
    if (barLink) assert.match(barLink, /max-\[1270px\]:hidden/, `${lang}: News in the bar should wait for 1270px`)
  }
  const css = readFileSync(join(dist, 'assets', readdirSync(join(dist, 'assets')).find((f) => f.endsWith('.css'))), 'utf8')
  assert.match(css, /max-\\\[1270px\\\]\\:hidden/, 'the 1270px rule is not in the CSS')
})

test('news: the language menu goes to the same article in each language', () => {
  const ge = page(`news/${SLUG}/index.html`)
  assert.match(ge, new RegExp(`href="/en/news/${SLUG}/"`), 'Georgian article: no link to the English one')
  assert.match(ge, new RegExp(`href="/az/news/${SLUG}/"`), 'Georgian article: no link to the Azerbaijani one')
  assert.match(ge, new RegExp(`href="/ru/news/${SLUG}/"`), 'Georgian article: no link to the Russian one')
  assert.match(page(`en/news/${SLUG}/index.html`), new RegExp(`href="/news/${SLUG}/"`), 'English article: no link to the Georgian one')
})

test('news text keeps the copy rules', async () => {
  const strings = (v) =>
    typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(strings) : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []
  const price = /(?<![ა-ჿ])(ლარ|დოლარ)|\bGEL\b|₾|\$|€/
  for (const lang of ['ge', 'en', 'az', 'ru']) {
    const { news } = await import(`../src/news/${lang}.ts`)
    for (const s of strings(news)) {
      const where = `${lang}: "${s.slice(0, 70)}"`
      assert.doesNotMatch(s, /[–—]/, `${where} has a long dash`)
      assert.ok(!s.includes('BUZ Group'), `${where} says BUZ Group`)
      assert.ok(!s.includes('BUZ TECH'), `${where}: the name is written BUZ Tech`)
      // his title as the original gives it, CCO (owner, 17 December 2026; it replaced "regional director")
      assert.doesNotMatch(s, /regional director|რეგიონულ(ი|მა) დირექტორ/i, `${where}: his title is CCO, as in the original`)
      assert.doesNotMatch(s, price, `${where} names a price`)
      if (lang === 'az') assert.doesNotMatch(s, /[Ѐ-ӿ]/, `${where} has a Russian letter`)
      if (lang === 'ge') {
        assert.doesNotMatch(s, /[Ѐ-ӿ]/, `${where} has a Russian letter`)
        assert.doesNotMatch(s, /[A-Za-z0-9.]-[ა-ჿ]/, `${where}: a Latin word and its Georgian ending need U+2011`)
        assert.ok(!s.includes('გამოწერ'), `${where}: licences are ლიცენზიები, not გამოწერა`)
        assert.ok(!s.includes('გინდათ'), `${where}: say გსურთ, not გინდათ`)
      }
    }
    const a = news.articles[SLUG]
    assert.match(a.byline, /\(CCO\)/, `${lang}: the byline gives his title, CCO`)
    assert.equal(a.body.filter((b) => 'q' in b).length, 6, `${lang}: the interview has 6 questions`)
  }
})

test('news pages: Deep Teal stays off text (4.1:1 on white is short of AA), and the pull quote is not read twice', () => {
  for (const rel of DIRS.flatMap((dir) => [`${dir}news/index.html`, `${dir}news/${SLUG}/index.html`])) {
    const html = page(rel)
    const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'))
    // an element in Deep Teal may hold an icon or the large quote marks, never words (buz-tech-design: icons, borders, rings)
    for (const m of main.matchAll(/<(?!svg|path)(\w+)[^>]*class="[^"]*\btext-deep-teal\b[^"]*"[^>]*>([^<]*)/g)) {
      assert.match(m[2], /^[\s„“”]*$/, `${rel}: "${m[2].trim()}" is set in Deep Teal`)
    }
    for (const q of main.matchAll(/<blockquote[^>]*>/g)) {
      assert.match(q[0], /aria-hidden="true"/, `${rel}: the pull quote repeats the text and should be hidden from screen readers`)
    }
  }
})
