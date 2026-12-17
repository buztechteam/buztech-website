// Assertions over the built site in dist/. Run with `npm test` (builds first).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const dist = fileURLToPath(new URL('../dist/', import.meta.url))

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
  )
}

/** Absolute paths of every built HTML page. */
export function pages() {
  return walk(dist).filter((f) => f.endsWith('.html'))
}

/** Contents of dist/<rel>. */
export function html(rel) {
  return readFileSync(join(dist, rel), 'utf8')
}

/** The built CSS bundle text. */
export function css() {
  return walk(join(dist, 'assets'))
    .filter((f) => f.endsWith('.css'))
    .map((f) => readFileSync(f, 'utf8'))
    .join('\n')
}

const rel = (abs) => relative(dist, abs).replaceAll('\\', '/')

// "/en/about/" → "en/about/index.html"; "/favicon.svg" → "favicon.svg"
function targetFile(path) {
  const p = path.replace(/^\//, '')
  return p === '' || p.endsWith('/') ? `${p}index.html` : p
}

const ids = (page) => new Set([...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))

/** Address prefix of each language's pages in dist/. */
const LANG_DIRS = ['', 'en/', 'az/', 'ru/']
/** True for a dist/ path in the Georgian (root) version. */
const isGeorgian = (relPath) => !/^(en|az|ru)\//.test(relPath)
// The suite runs against a normal build, or a Help drafts build (VITE_HELP_DRAFTS=1 npm test); it reads the same flag.
const DRAFTS = process.env.VITE_HELP_DRAFTS === '1'
const helpManifest = await import('../src/help/manifest.ts')
/** Help pages built in this build: each language's published articles, plus its index when it has any. */
const helpPageCount = ['ge', 'en'].map((l) => helpManifest.publishedSlugs(l, DRAFTS).length).reduce((sum, n) => sum + (n ? n + 1 : 0), 0)
const newsManifest = await import('../src/news/manifest.ts')
/** News pages: each language's published articles, plus its list when it has any. */
const newsPageCount = ['ge', 'en', 'az', 'ru'].map((l) => newsManifest.publishedNews(l).length).reduce((sum, n) => sum + (n ? n + 1 : 0), 0)

test('every page is built: 9 pages in four languages, the 404s, and the published Help and News pages', () => {
  // 9 pages in each of Georgian, English, Azerbaijani and Russian (the plan quiz is the ninth), plus the four 404 pages
  assert.equal(pages().length, 40 + helpPageCount + newsPageCount)
})

test('every built page has exactly one h1', () => {
  for (const file of pages()) {
    const count = (readFileSync(file, 'utf8').match(/<h1[\s>]/g) ?? []).length
    assert.equal(count, 1, `${rel(file)} has ${count} <h1>`)
  }
})

const GATE =
  "<script>if(document.visibilityState==='visible'&&matchMedia('(prefers-reduced-motion: no-preference)').matches)document.documentElement.classList.add('motion')</script>"

test('pre-rendered pages carry the motion gate but never the motion class', () => {
  for (const file of pages()) {
    const page = readFileSync(file, 'utf8')
    const head = page.slice(page.indexOf('<head>'), page.indexOf('</head>'))
    assert.ok(head.includes(GATE), `${rel(file)}: gate script missing from <head>`)
    assert.doesNotMatch(page, /<html[^>]*class="[^"]*\bmotion\b/, `${rel(file)}: <html> has the motion class`)
  }
})

test('arrivals only run under .motion', () => {
  const c = css()
  assert.match(c, /\.motion \[data-arrive\]/)
  assert.match(c, /@keyframes arrive/)
  // the hero art waits for its script only under .motion, and shows anyway if it never runs
  assert.match(c, /\.motion \[data-hero-art\]:not\(\[data-live\]\)\s*\{[^}]*opacity:\s*0[^}]*animation/)
  assert.doesNotMatch(c, /(^|[{},;])\s*\[data-hero-art\][^{]*\{[^}]*opacity:\s*0/, 'hero art hidden without .motion')
})

test('the home hero pre-renders the logo at rest', () => {
  for (const lang of LANG_DIRS) {
    const page = html(`${lang}index.html`)
    const art = page.slice(page.indexOf('data-hero-art'), page.indexOf('</svg>', page.indexOf('data-hero-art')))
    assert.ok(art.length > 0, `${lang}index.html has no hero art`)
    assert.equal(count(art, /data-hl="(bar|dot|gear)"/g), 7, `${lang}index.html: hero logo pieces missing`)
    assert.doesNotMatch(art, /\s(mask|clip-path)="url/, `${lang}index.html: hero logo starts masked`)
  }
})

test('reduced motion and page transitions are declared', () => {
  const c = css()
  assert.match(c, /@view-transition\s*\{\s*navigation:\s*auto/)
  const reduced = [...c.matchAll(/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{/g)].map((m) =>
    c.slice(m.index, m.index + 400),
  )
  assert.ok(reduced.some((block) => /navigation:\s*none/.test(block)), 'no navigation:none under reduced motion')
})

const count = (text, re) => (text.match(re) ?? []).length

test('every page has an arrival at its top', () => {
  for (const file of pages()) {
    assert.ok(count(readFileSync(file, 'utf8'), /\sdata-arrive[=\s>]/g) >= 1, `${rel(file)} has no data-arrive`)
  }
})

test('content below the top can reveal', () => {
  assert.ok(count(html('index.html'), /\sdata-reveal[=\s>]/g) >= 8, 'home has fewer than 8 data-reveal')
  for (const lang of LANG_DIRS) {
    const page = html(`${lang}contact/index.html`)
    const form = page.slice(page.indexOf('<form'), page.indexOf('</form>'))
    assert.ok(form.length > 0, `${lang}contact has no <form>`)
    assert.equal(count(form, /\sdata-reveal[=\s>]/g), 0, `${lang}contact form has data-reveal`)
  }
})

test('no reveal state is baked into HTML', () => {
  for (const file of pages()) {
    assert.doesNotMatch(readFileSync(file, 'utf8'), /data-in\b|reveal-ready/, `${rel(file)} has reveal state`)
  }
})

test('reveal hidden state is gated', () => {
  assert.ok(css().includes('.reveal-ready [data-reveal]:not([data-in])'))
})

test('the footer year is fixed at build time', () => {
  // computed in the browser it would differ from the pre-rendered year after New Year (hydration mismatch)
  const js = walk(join(dist, 'assets'))
    .filter((f) => f.endsWith('.js'))
    .map((f) => readFileSync(f, 'utf8'))
    .join('\n')
  assert.doesNotMatch(js, /getFullYear\(/)
  const year = new Date().getFullYear()
  for (const file of pages()) {
    // React separates adjacent text with <!-- --> markers
    const text = readFileSync(file, 'utf8').replaceAll('<!-- -->', '')
    assert.ok(text.includes(`© ${year} `), `${rel(file)}: no © ${year}`)
  }
})

test('nothing loops', () => {
  assert.doesNotMatch(css(), /\binfinite\b/)
})

test('printing never hides unrevealed content', () => {
  const c = css()
  const at = c.indexOf('.reveal-ready [data-reveal]:not([data-in])')
  const media = c.slice(c.lastIndexOf('@media', at), at)
  assert.match(media, /^@media screen and/, `hidden state not screen-only: ${media}`)
})

/** The blocks (at-rules and nesting selectors) that enclose position `at` in the minified CSS, outermost first. */
function enclosingBlocks(c, at) {
  const stack = []
  let start = 0
  for (let i = 0; i < at; i++) {
    if (c[i] === '{') {
      stack.push(c.slice(start, i))
      start = i + 1
    } else if (c[i] === '}') {
      stack.pop()
      start = i + 1
    } else if (c[i] === ';') start = i + 1
  }
  return stack
}

test('lift effects only apply on hover-capable devices and with motion allowed', () => {
  const c = css()
  // rules that set --tw-translate-y on :hover (also group-hover's ":hover *)")
  const lifts = [...c.matchAll(/:hover(?: \*\))?\{[^}]*--tw-translate-y:/g)]
  assert.ok(lifts.length > 0, 'no hover lift rules found')
  for (const m of lifts) {
    const blocks = enclosingBlocks(c, m.index)
    const rule = c.slice(Math.max(0, m.index - 80), m.index + 60)
    assert.ok(blocks.some((b) => b.includes('hover:hover')), `lift outside (hover:hover): ${rule}`)
    assert.ok(blocks.some((b) => b.includes('prefers-reduced-motion:no-preference')), `lift outside motion-safe: ${rule}`)
  }
})

test('menus are always rendered, closed by visibility', () => {
  for (const file of pages()) {
    const page = readFileSync(file, 'utf8')
    for (const id of ['products-menu', 'mobile-nav']) {
      const tag = page.match(new RegExp(`<[a-z]+[^>]*\\sid="${id}"[^>]*>`))?.[0]
      assert.ok(tag, `${rel(file)}: #${id} missing`)
      assert.match(tag, /\sdata-open="false"/, `${rel(file)}: #${id} not data-open="false"`)
      // neither the hidden attribute nor a bare `hidden` class (display:none cannot fade)
      assert.doesNotMatch(tag, /[\s"]hidden[\s>="]/, `${rel(file)}: #${id} is display:none`)
    }
  }
})

test('header can show a shadow', () => {
  assert.match(css(), /\[data-scrolled=true\][^{]*\{[^}]*box-shadow/)
})

test('the slimmer header keeps the page still and tucks away only below lg', () => {
  // the 1rem the bar loses comes back as margin, so the content below never jumps
  assert.match(css(), /\[data-scrolled=true\][^{]*\{[^}]*margin-bottom/)
  assert.match(css(), /\[data-tucked=true\]/)
  assert.doesNotMatch(css(), /@media \(width >= 64rem\)[^@]*\[data-tucked=true\]/)
})

test('the header logo runs its light only when pointed at, never with reduced motion', () => {
  assert.equal(count(html('index.html'), /data-logo-run/g), 3, 'header logo should carry one light per wing')
  assert.match(css(), /prefers-reduced-motion:\s*no-preference\)\s*\{[^@]*\.logo-live\[data-play\]/)
  assert.match(css(), /\[data-logo-run\][^{]*\{[^}]*opacity:\s*0/)
})

test('the header logo text turns white when pointed at', () => {
  assert.ok(html('index.html').includes('group-hover/logo:fill-white'), 'header wordmark lacks the hover class')
  assert.ok(css().includes(String.raw`group-hover\/logo\:fill-white`), 'CSS lacks the hover rule')
})

test('the hero intro starts before its fallback shows the logo', () => {
  const source = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8')
  const start = Number(source('src/components/HeroLogo.tsx').match(/INTRO_LATEST_START_MS = (\d+)/)?.[1])
  const fallback = Number(source('src/index.css').match(/hero-art-fallback 0s ([\d.]+)s/)?.[1]) * 1000
  assert.ok(start > 0 && start < fallback, `intro may start at ${start}ms, fallback shows the logo at ${fallback}ms`)
})

test('selected text is Brand Teal', () => {
  assert.match(css(), /::selection\s*\{[^}]*background-color:\s*var\(--color-brand-teal\)/)
})

const headersBlock = () => {
  const lines = html('_headers').split(/\r?\n/)
  const start = lines.findIndex((l) => l.trim() === '/*')
  assert.ok(start >= 0, '_headers has no /* block')
  const block = []
  for (const line of lines.slice(start + 1)) {
    if (!/^\s/.test(line)) break
    block.push(line.trim())
  }
  return block
}
const csp = () => headersBlock().find((l) => l.startsWith('Content-Security-Policy:')) ?? ''

test('search engines get Georgian and English; Azerbaijani, Russian and 404 pages say noindex', () => {
  assert.ok(!headersBlock().some((l) => l.startsWith('X-Robots-Tag')), '_headers hides every file from search engines')
  const robotsMeta = (file) => readFileSync(file, 'utf8').match(/<meta name="robots" content="([^"]*)"/)?.[1] ?? ''
  const indexable = []
  for (const file of pages()) {
    const r = rel(file)
    if (/^(az|ru)\//.test(r) || r.endsWith('404.html')) assert.match(robotsMeta(file), /noindex/, `${r} should stay out of search`)
    else {
      assert.equal(robotsMeta(file), '', `${r} must be indexable`)
      indexable.push(r)
    }
  }
  const locs = [...html('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
  assert.equal(locs.length, indexable.length, `sitemap.xml lists ${locs.length} addresses, ${indexable.length} pages are indexable`)
  for (const loc of locs) assert.match(loc, /^https:\/\/buztech\.ge\/(?!az\/|ru\/)/, `sitemap.xml lists ${loc}`)
  const robots = html('robots.txt')
  assert.match(robots, /User-agent: \*\r?\nAllow: \//, 'robots.txt must let every crawler in')
  assert.doesNotMatch(robots, /Disallow/, 'robots.txt blocks a crawler')
  assert.match(robots, /Sitemap: https:\/\/buztech\.ge\/sitemap\.xml/, 'robots.txt does not point to the sitemap')
  const home = html('index.html')
  assert.match(home, /"@type":"WebSite","name":"BUZ Tech"/, 'the home page does not name the site for search results')
  assert.match(home, /"@type":"Organization"[^<]*"url":"https:\/\/buztech\.ge\/"/, 'the Organization data has no url')
  assert.ok(headersBlock().some((l) => /^Strict-Transport-Security: max-age=\d{7,}/.test(l)), '_headers lacks HSTS')
})

test('security headers are published', () => {
  const block = headersBlock().join('\n')
  for (const h of [
    'X-Content-Type-Options: nosniff',
    'Referrer-Policy: strict-origin-when-cross-origin',
    'X-Frame-Options: DENY',
  ]) {
    assert.ok(block.includes(h), `missing ${h}`)
  }
  const permissions = headersBlock().find((l) => l.startsWith('Permissions-Policy:')) ?? ''
  for (const p of ['camera=()', 'microphone=()', 'geolocation=()']) assert.ok(permissions.includes(p), `Permissions-Policy lacks ${p}`)
  for (const d of [
    "default-src 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    'https://api.web3forms.com',
    'https://static.cloudflareinsights.com',
    'https://cloudflareinsights.com',
  ]) {
    assert.ok(csp().includes(d), `CSP lacks ${d}`)
  }
})

test('CSP allows exactly the inline gate script', () => {
  const gate = html('index.html').match(/<script>([\s\S]*?)<\/script>/)?.[1]
  assert.ok(gate, 'no inline gate script in index.html')
  const hash = createHash('sha256').update(gate).digest('base64')
  assert.ok(csp().includes(`'sha256-${hash}'`), `CSP lacks 'sha256-${hash}'`)
  for (const file of pages()) {
    for (const [, attrs, body] of readFileSync(file, 'utf8').matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g)) {
      if (/\ssrc=/.test(attrs ?? '') || /type="application\/ld\+json"/.test(attrs ?? '')) continue
      assert.equal(body, gate, `${rel(file)}: unexpected inline script`)
    }
  }
})

test('form fields are length-limited', () => {
  for (const lang of LANG_DIRS) {
    const page = html(`${lang}contact/index.html`)
    for (const [id, max] of [['company', 120], ['email', 254], ['phone', 40], ['message', 2000]]) {
      const tag = page.match(new RegExp(`<(?:input|textarea)[^>]*\\sid="${id}"[^>]*>`))?.[0] ?? ''
      // React renders maxLength="…"; HTML attribute names are case-insensitive
      assert.match(tag, new RegExp(`\\smaxlength="${max}"`, 'i'), `${lang}contact #${id} lacks maxlength=${max}`)
    }
  }
})

test('wrangler is pinned', () => {
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
  assert.equal(pkg.devDependencies?.wrangler, '4.154.0')
})

test('internal links resolve', () => {
  const broken = []
  for (const file of pages()) {
    const page = readFileSync(file, 'utf8')
    for (const [, url] of page.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
      if (!url.startsWith('#') && !(url.startsWith('/') && !url.startsWith('//'))) continue
      const [pathAndQuery, anchor] = url.split('#')
      const path = pathAndQuery.split('?')[0]
      const target = path === '' ? rel(file) : targetFile(path)
      if (!existsSync(join(dist, target))) {
        broken.push(`${rel(file)}: ${url} (no ${target})`)
        continue
      }
      if (anchor && target.endsWith('.html') && !ids(html(target)).has(anchor)) {
        broken.push(`${rel(file)}: ${url} (no id "${anchor}")`)
      }
    }
  }
  assert.deepEqual(broken, [])
})

/** Visible text and attribute values of a built page, without tags (so class names never match). */
const text = (page) => page.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ')

test('retired addresses redirect to built pages', () => {
  const rules = html('_redirects')
    .split(/\r?\n/)
    .filter((line) => line.trim() && !line.trim().startsWith('#'))
    .map((line) => line.trim().split(/\s+/))
  const from = new Map(rules.map(([source, target, status]) => [source, { target, status }]))
  for (const lang of ['', '/en']) {
    for (const [old, now] of [['licensing', 'microsoft-365'], ['servers', 'it-equipment'], ['networking', 'it-equipment'], ['workspaces', 'ideahub']]) {
      for (const source of [`${lang}/${old}`, `${lang}/${old}/`]) {
        const rule = from.get(source)
        assert.ok(rule, `no redirect for ${source}`)
        assert.equal(rule.target, `${lang}/${now}/`, `${source} goes to ${rule.target}`)
        assert.equal(rule.status, '301', `${source} is not permanent`)
        assert.ok(existsSync(join(dist, targetFile(rule.target))), `${source} → ${rule.target}, which is not built`)
      }
    }
  }
})

test('only Microsoft and Huawei are named', () => {
  // the owner has no approval to name other vendors, distributors or clients; the Microsoft wording is "CSP partner".
  // A News article is someone's own words, quoted as published (owner, 17 December 2026: the Report.az interview names
  // HPE, Dell, Fortinet and Sophos): its page and its text chunk are skipped, nothing else. The News list is checked.
  // News text chunks are named news-… (vite.config.ts)
  const quoted = new Set(walk(join(dist, 'assets')).filter((f) => /^news-/.test(rel(f).replace(/^assets\//, ''))))
  for (const [lang, dir] of [['ge', ''], ['en', 'en/'], ['az', 'az/'], ['ru', 'ru/']]) {
    for (const slug of newsManifest.publishedNews(lang)) quoted.add(join(dist, `${dir}news/${slug}/index.html`))
  }
  const unapproved =
    /\b(Dell|HPE|Lenovo|Zyxel|TP-Link|MUK|ERC|PowerEdge|ProLiant|ThinkSystem|ThinkPad|Solution Partner|Telasi|TBC|Evex|Borjomi|Likani|Enterprise Georgia|Financial Monitoring|Azergold|AZAL|Azerbaijan Airlines|AgroDairy|Netwrix|HT Solutions|AWS)\b|თელასი|თიბისი|ევექსი|ბორჯომი|აწარმოე საქართველოში|ფინანსური მონიტორინგის/
  const js = walk(join(dist, 'assets')).filter((f) => f.endsWith('.js'))
  for (const file of [...pages(), ...js].filter((f) => !quoted.has(f))) {
    const found = readFileSync(file, 'utf8').match(unapproved)
    assert.equal(found, null, `${rel(file)} names ${found?.[0]}`)
  }
})

test('no prices or reply times are promised', () => {
  // A News article quotes someone's words as published: its "today" is not a reply time (the Report.az interview says
  // "сегодня", "bu gün"). Prices are checked there too.
  const quoted = new Set(
    ['ge', 'en', 'az', 'ru'].flatMap((l) => newsManifest.publishedNews(l).map((slug) => join(dist, `${l === 'ge' ? '' : `${l}/`}news/${slug}/index.html`))),
  )
  const price = /\d+\s?(₾|GEL|USD|EUR|AZN|₼|manat|₽|руб|\$)|[₾$€₼₽]\s?\d/i
  const replyTime = /დღესვე|\btoday\b|сегодня|bu gün|24 hours|same day/i
  for (const file of pages()) {
    const page = text(readFileSync(file, 'utf8'))
    const found = page.match(price) ?? (quoted.has(file) ? null : page.match(replyTime))
    assert.equal(found, null, `${rel(file)}: "${found?.[0]}"`)
  }
})

test('visible text uses a hyphen, not an em dash', () => {
  // the owner's preference (October 2026)
  for (const file of pages()) {
    const page = readFileSync(file, 'utf8')
    const head = page.match(/<title>[^<]*|content="[^"]*"/g)?.join(' ') ?? ''
    assert.ok(!text(page).includes('—') && !head.includes('—'), `${rel(file)} has an em dash`)
  }
})

test('one CTA wording in each language', () => {
  assert.ok(html('index.html').includes('შეთავაზების მიღება'), 'Georgian home lacks შეთავაზების მიღება')
  assert.ok(html('contact/index.html').includes('შეთავაზების მოთხოვნა'), 'the Georgian form button lacks შეთავაზების მოთხოვნა')
  for (const file of pages()) assert.ok(!readFileSync(file, 'utf8').includes('მიიღეთ ფასი'), `${rel(file)} still says მიიღეთ ფასი`)
  // English, Azerbaijani and Russian follow the Georgian change (owner, 19 November 2026: "whatever sounds more native")
  for (const [lang, cta, formButton] of [['en/', 'Get a quote', 'Request a quote'], ['az/', 'Təklif alın', 'Təklif istəyin'], ['ru/', 'Получить предложение', 'Запросить предложение']]) {
    assert.ok(html(`${lang}index.html`).includes(cta), `${lang}home lacks ${cta}`)
    assert.ok(html(`${lang}contact/index.html`).includes(formButton), `${lang}contact: the form button lacks ${formButton}`)
  }
  for (const file of pages()) {
    const page = readFileSync(file, 'utf8')
    for (const old of ['Get a price', 'Qiymət alın', 'Получить цену']) assert.ok(!page.includes(old), `${rel(file)} still says ${old}`)
  }
})

test('headings never skip a level', () => {
  for (const file of pages()) {
    let previous = 0
    for (const [, level] of readFileSync(file, 'utf8').matchAll(/<h([1-6])[\s>]/g)) {
      const n = Number(level)
      assert.ok(n <= previous + 1, `${rel(file)}: <h${n}> after <h${previous}>`)
      previous = n
    }
  }
})

test('"How we work" appears only on Services', () => {
  for (const file of pages()) {
    const page = readFileSync(file, 'utf8')
    const steps = count(page, /How we work|როგორ ვმუშაობთ|Necə işləyirik|Как мы работаем/g)
    assert.equal(steps, /(^|\/)services\/index\.html$/.test(rel(file)) ? 1 : 0, `${rel(file)} has ${steps} "How we work"`)
  }
})

test('every price link pre-selects an option of the form', () => {
  for (const lang of LANG_DIRS) {
    const options = new Set([...html(`${lang}contact/index.html`).matchAll(/<option value="([^"]*)"/g)].map((m) => m[1]))
    for (const file of pages().filter((f) => (lang ? rel(f).startsWith(lang) : isGeorgian(rel(f))))) {
      for (const [, product] of readFileSync(file, 'utf8').matchAll(/\?product=([^"&#]+)/g)) {
        assert.ok(options.has(product), `${rel(file)}: ?product=${product} is not a form option`)
      }
    }
  }
})

test('placeholders keep text contrast', () => {
  // Navy at 70% or more on white stays above 4.5:1 (Tailwind's own base rule is overridden by these classes)
  const rules = [...css().matchAll(/\.placeholder\\:[^{]*::placeholder\{color:[^}]*?(\d+)%/g)]
  assert.ok(rules.length > 0, 'no placeholder colour found')
  for (const [rule, pct] of rules) assert.ok(Number(pct) >= 70, `faint placeholder: ${rule}`)
})

test('About shows the event photos, small and without photo metadata', () => {
  for (const page of LANG_DIRS.map((lang) => `${lang}about/index.html`)) {
    const section = html(page).match(/<section[^>]*\sid="events"[\s\S]*?<\/section>/)?.[0]
    assert.ok(section, `${page} has no events section`)
    const imgs = [...section.matchAll(/<img\s[^>]*>/g)].map((m) => m[0])
    assert.equal(imgs.length, 4, `${page} shows ${imgs.length} event photos`)
    for (const img of imgs) {
      assert.match(img, /\salt="[^"]+"/, `${page}: a photo has no description`)
      assert.match(img, /\sloading="lazy"/, `${page}: a photo loads before it is needed`)
      assert.match(img, /\swidth="\d+"/, `${page}: a photo has no width`)
      assert.match(img, /\sheight="\d+"/, `${page}: a photo has no height`)
      const files = [...(img.match(/\ssrcset="([^"]*)"/i)?.[1] ?? '').matchAll(/(\/\S+)\s+\d+w/g)].map((m) => m[1])
      assert.ok(files.length >= 2, `${page}: a photo has no sizes to choose from`)
      for (const f of files) {
        const path = join(dist, targetFile(f))
        assert.ok(existsSync(path), `${page}: ${f} is not built`)
        const bytes = readFileSync(path)
        assert.ok(bytes.length < 150_000, `${f} is ${bytes.length} bytes`)
        // iPhone photos carry where they were taken; none of it may reach the site
        for (const marker of ['Exif', 'EXIF', 'XMP ']) assert.equal(bytes.includes(marker), false, `${f} carries ${marker} metadata`)
      }
    }
  }
})

test('every language has its own lang, og:locale, 404 page and language menu', () => {
  const codes = { '': ['ka', 'ka_GE'], 'en/': ['en', 'en_US'], 'az/': ['az', 'az_AZ'], 'ru/': ['ru', 'ru_RU'] }
  for (const [dir, [lang, locale]] of Object.entries(codes)) {
    for (const page of [`${dir}index.html`, `${dir}services/index.html`, `${dir}404.html`]) {
      const text = html(page)
      assert.match(text, new RegExp(`<html lang="${lang}"`), `${page} is not lang=${lang}`)
      assert.match(text, new RegExp(`og:locale" content="${locale}"`), `${page} lacks og:locale ${locale}`)
    }
    const menu = html(`${dir}services/index.html`).match(/<div[^>]*id="lang-menu"[\s\S]*?<\/ul>/)?.[0] ?? ''
    for (const [other, target] of [['ka', '/services/'], ['en', '/en/services/'], ['az', '/az/services/'], ['ru', '/ru/services/']]) {
      assert.match(menu, new RegExp(`href="${target}"[^>]*hreflang="${other}"|hreflang="${other}"[^>]*href="${target}"`, 'i'), `${dir}services: the menu has no ${other} link to ${target}`)
    }
  }
})

test('with a site address, Georgian and English pages point to each other for search engines, and only to each other', () => {
  const home = html('index.html')
  // hreflang links are written only when VITE_SITE_URL is set
  if (!/rel="canonical"/.test(home)) return
  for (const file of pages().filter((f) => !f.endsWith('404.html'))) {
    const text = readFileSync(file, 'utf8')
    const alternates = [...text.matchAll(/<link rel="alternate" hreflang="([^"]+)"/g)].map((m) => m[1]).sort()
    // a Help article names only the languages it is published in
    const slug = rel(file).match(/help\/([^/]+)\/index\.html$/)?.[1]
    const helpOnly = slug && helpManifest.helpLangs(slug, DRAFTS).map((l) => (l === 'ge' ? 'ka' : l))
    if (/^(az|ru)\//.test(rel(file))) assert.deepEqual(alternates, [], `${rel(file)} has hreflang links`)
    else if (helpOnly) assert.deepEqual(alternates, [...helpOnly, 'x-default'].sort(), `${rel(file)} hreflang`)
    else assert.deepEqual(alternates, ['en', 'ka', 'x-default'], `${rel(file)} hreflang`)
  }
})

test('Azerbaijani and Russian show the Baku office and none of the Georgian company facts', () => {
  const georgianOnly = [/405291786/, /\bGEL\b/, /₾/, /Paliashvili|ფალიაშვილ/, /\+995|995599137723/, /facebook\.com|linkedin\.com/, /\bƏDV\b|\bНДС\b|\bVAT\b/]
  for (const file of pages().filter((f) => /^(az|ru)\//.test(rel(f)))) {
    const text = readFileSync(file, 'utf8')
    for (const pattern of georgianOnly) assert.doesNotMatch(text, pattern, `${rel(file)} shows ${pattern}`)
    // The Privacy page names who receives a price request: the Tbilisi inbox, in every language
    if (!rel(file).includes('privacy/')) {
      assert.doesNotMatch(text, /LLC BUZ Tech Georgia|info-ge@/, `${rel(file)} names the Georgian company`)
    }
  }
  for (const dir of ['az/', 'ru/']) {
    const contact = html(`${dir}contact/index.html`)
    assert.match(contact, /tel:\+994708608986/, `${dir}contact has no Baku phone`)
    assert.match(contact, /wa\.me\/994708608986/, `${dir}contact has no Baku WhatsApp`)
    assert.match(contact, /mailto:info@buz-cloud\.com/, `${dir}contact has no Baku email`)
    assert.match(html(`${dir}privacy/index.html`), /info-ge@buz-cloud\.com/, `${dir}privacy no longer names the inbox requests reach`)
  }
})

test('Georgian and English keep the Tbilisi office; English Contact also shows Baku', () => {
  for (const file of pages().filter((f) => isGeorgian(rel(f)) || rel(f).startsWith('en/'))) {
    const text = readFileSync(file, 'utf8')
    assert.match(text, /tel:\+995599137723/, `${rel(file)} has no Tbilisi phone`)
    const baku = /\+994|info@buz-cloud\.com/.test(text)
    assert.equal(baku, rel(file) === 'en/contact/index.html', `${rel(file)} ${baku ? 'shows' : 'lacks'} the Baku office`)
  }
  assert.match(html('index.html'), /405291786/, 'the Georgian site lost its tax ID')
})

test('Georgian keeps a Latin word and its Georgian ending together (Microsoft\u2011ის)', () => {
  for (const file of pages().filter((f) => isGeorgian(rel(f)))) {
    const text = readFileSync(file, 'utf8').replace(/<script[\s\S]*?<\/script>/g, '')
    const split = text.match(/[A-Za-z0-9]-[\u10D0-\u10FF]+/)?.[0]
    assert.equal(split, undefined, `${rel(file)}: "${split}" can break at its hyphen; write it with U+2011`)
  }
})

test('pages that open with price buttons mark them, so the phone bar waits', () => {
  for (const page of ['index.html', 'microsoft-365/index.html', 'it-equipment/index.html', 'en/index.html']) {
    assert.match(html(page), /\sdata-hero-cta[=\s>]/, `${page} has no data-hero-cta`)
  }
  assert.doesNotMatch(html('contact/index.html'), /\sdata-hero-cta[=\s>]/, 'Contact has no price buttons above the form')
})

test('About lets tender teams request company documents, in every language', () => {
  for (const lang of LANG_DIRS) {
    assert.match(html(`${lang}about/index.html`), new RegExp(`href="/${lang}contact/\\?product=documents"`), `${lang}about has no documents link`)
  }
})

test('the price form sends through Web3Forms: the build carries an access key', () => {
  const js = walk(join(dist, 'assets'))
    .filter((f) => f.endsWith('.js'))
    .map((f) => readFileSync(f, 'utf8'))
    .join('\n')
  assert.ok(js.includes('https://api.web3forms.com/submit'), 'the Web3Forms endpoint is missing from the bundle')
  assert.match(
    js,
    /[`"'][0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}[`"']/,
    'no Web3Forms key in the build (.env.production), so the form would only open the email app',
  )
})

test('the price form marks only the phone field as optional, in every language', () => {
  for (const lang of LANG_DIRS) {
    const page = html(`${lang}contact/index.html`)
    const label = (id) => page.match(new RegExp(`<label for="${id}"[^>]*>([\\s\\S]*?)</label>`))?.[1] ?? ''
    assert.match(label('phone'), /\(/, `${lang}contact: the phone label lost its optional mark`)
    for (const id of ['product', 'quantity', 'message']) {
      assert.ok(label(id), `${lang}contact has no ${id} label`)
      assert.doesNotMatch(label(id), /\(/, `${lang}contact: the ${id} label still says optional`)
    }
  }
})

test('every page loads Cloudflare Web Analytics, and the privacy page says so', () => {
  for (const file of pages()) {
    assert.match(
      readFileSync(file, 'utf8'),
      /<script[^>]+src="https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js"[^>]+data-cf-beacon="[^"]*token/,
      `${rel(file)} has no analytics script (VITE_CF_ANALYTICS_TOKEN in .env.production)`,
    )
  }
  for (const lang of LANG_DIRS) {
    assert.match(html(`${lang}privacy/index.html`), /Cloudflare Web Analytics/, `${lang}privacy does not mention the analytics`)
  }
})

test('Georgian copy: no comma after "მაგ.", and no word mixing Georgian and Russian letters', () => {
  for (const lang of ['ge', 'en', 'az', 'ru']) {
    const text = readFileSync(new URL(`../src/i18n/${lang}.ts`, import.meta.url), 'utf8')
    assert.doesNotMatch(text, /მაგ.,/, `src/i18n/${lang}.ts: "მაგ." takes no comma`)
    const mixed = text.match(/[ა-ჿ]+[Ѐ-ӿ][Ѐ-ӿა-ჿ]*|[Ѐ-ӿ]+[ა-ჿ][Ѐ-ӿა-ჿ]*/g)
    assert.equal(mixed, null, `src/i18n/${lang}.ts mixes Georgian and Russian letters: ${mixed}`)
  }
})

test('the price form fields have outlines of at least 3:1 (Navy at 50% or more)', () => {
  for (const lang of LANG_DIRS) {
    const fields = html(`${lang}contact/index.html`).match(/<(?:input|select|textarea)\b[^>]*class="[^"]*"/g) ?? []
    const styled = fields.filter((f) => /border-navy\/\d+/.test(f))
    assert.ok(styled.length >= 6, `${lang}contact: only ${styled.length} styled fields`)
    for (const f of styled) {
      const pct = Number(f.match(/border-navy\/(\d+)/)[1])
      assert.ok(pct >= 50, `${lang}contact: faint field outline border-navy/${pct}`)
    }
  }
})

test('without JavaScript the form keeps its fields out of the address bar and offers the email address', () => {
  for (const lang of LANG_DIRS) {
    const page = html(`${lang}contact/index.html`)
    assert.match(page.match(/<form[^>]*>/)?.[0] ?? '', /\smethod="post"/i, `${lang}contact form is not POST`)
    assert.match(page, /<noscript>.*?href="mailto:[^"]+@buz-cloud\.com".*?<\/noscript>/s, `${lang}contact has no email link without JavaScript`)
  }
})

test('the Products arrow does not animate with reduced motion', () => {
  const arrows = [...html('index.html').matchAll(/<svg[^>]*class="[^"]*size-4 transition-transform[^"]*"/g)].map((m) => m[0])
  assert.ok(arrows.length > 0, 'no menu arrows found')
  for (const arrow of arrows) assert.match(arrow, /motion-reduce:transition-none/)
})

test('the Microsoft 365 page offers Dynamics 365, and the form can ask for it, in every language', () => {
  for (const lang of LANG_DIRS) {
    const page = html(`${lang}microsoft-365/index.html`)
    assert.match(page, /<h3[^>]*>Dynamics 365<\/h3>/, `${lang}microsoft-365 has no Dynamics 365 card`)
    assert.match(page, new RegExp(`href="/${lang}contact/\\?product=dynamics"`), `${lang}microsoft-365 has no Dynamics 365 price link`)
    assert.match(html(`${lang}contact/index.html`), /<option value="dynamics"/, `${lang}contact has no Dynamics 365 option`)
  }
})

test('Georgian and English name the Baku company wherever ISO appears', () => {
  assert.match(html('index.html'), /\bISO\b/, 'the Georgian site no longer shows ISO')
  for (const file of pages().filter((f) => isGeorgian(rel(f)) || rel(f).startsWith('en/'))) {
    const text = readFileSync(file, 'utf8')
    if (/\bISO\b/.test(text)) assert.match(text, /BUZ Tech LLC, (Baku|ბაქო)/, `${rel(file)} shows ISO without its holder`)
  }
})

/** Source text of a project file (for behaviour that only shows after JavaScript runs). */
const source = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8')
/** The label text of a form field on a built Contact page. */
const fieldLabel = (page, id) =>
  page.match(new RegExp(`<label for="${id}"[^>]*>([\\s\\S]*?)</label>`))?.[1].replace(/<[^>]+>/g, '').trim() ?? ''

test('a tender-documents request hides the quantity field and gets its own placeholder, hint and next steps', () => {
  const contact = source('src/components/Contact.tsx')
  // hidden, not removed, so what was typed survives a change of choice; a documents request doesn't send it
  assert.match(contact, /<div hidden=\{documents\}>\s*<label htmlFor="quantity"/, 'the quantity field is not hidden for documents')
  assert.match(contact, /const quantity = documents \? '' :/, 'a documents request still sends the quantity')
  assert.match(contact, /documents \? c\.placeholders\.documents : c\.placeholders\.message/, 'documents keep the price placeholder')
  assert.match(contact, /documents \? c\.next\.documentsSteps : c\.next\.steps/, 'documents keep the offer and invoice steps')
  assert.match(contact, /id="documents-hint"/, 'documents get no hint about which documents exist')
  for (const lang of ['ge', 'en', 'az', 'ru']) {
    const steps = source(`src/i18n/${lang}.ts`).match(/documentsSteps: \[([\s\S]*?)\]/)?.[1] ?? ''
    assert.ok(steps.trim(), `src/i18n/${lang}.ts has no documents steps`)
    assert.doesNotMatch(
      steps,
      /invoice|ინვოის|შეთავაზ|offer|təklif|sifariş|предложени|заказ/i,
      `src/i18n/${lang}.ts: the documents steps still promise an offer or an invoice`,
    )
  }
  // without a pre-selected product (the pre-rendered page) the quantity field is there
  for (const lang of LANG_DIRS) {
    assert.match(html(`${lang}contact/index.html`), /<input[^>]*\sid="quantity"/, `${lang}contact lost its quantity field`)
  }
})

test('the thank-you panel shows back the email and the phone, under a still Deep Teal check', () => {
  const contact = source('src/components/Contact.tsx')
  const list = contact.slice(contact.indexOf('{sent && ('), contact.indexOf('</dl>'))
  for (const field of ['company', 'email', 'phone', 'product', 'quantity']) {
    assert.ok(list.includes(`[c.fields.${field}, sent.${field}]`), `the thank-you list lacks the ${field}`)
  }
  assert.match(list, /\.filter\(\(\[, value\]\) => value\)/, 'an empty answer (no phone) is not left out')
  const mark = contact.match(/<span[^>]*data-sent-mark[^>]*>/)?.[0] ?? ''
  assert.match(mark, /text-deep-teal/, 'the success mark is not Deep Teal')
  assert.doesNotMatch(mark, /animate|transition|data-reveal/, 'the success mark moves')
})

test('the privacy page lists the "how many" field among what the form collects', () => {
  for (const lang of LANG_DIRS) {
    const label = fieldLabel(html(`${lang}contact/index.html`), 'quantity').toLowerCase()
    assert.ok(label, `${lang}contact has no quantity label`)
    assert.ok(text(html(`${lang}privacy/index.html`)).toLowerCase().includes(label), `${lang}privacy does not mention "${label}"`)
  }
})

test('English writes "e.g." without a comma', () => {
  assert.doesNotMatch(source('src/i18n/en.ts'), /e\.g\.,/, 'src/i18n/en.ts has "e.g.,"')
  for (const file of pages().filter((f) => rel(f).startsWith('en/'))) {
    assert.doesNotMatch(readFileSync(file, 'utf8'), /e\.g\.,/, `${rel(file)} has "e.g.,"`)
  }
})

test('the product select is as tall as the text fields beside it', () => {
  for (const lang of LANG_DIRS) {
    const select = html(`${lang}contact/index.html`).match(/<select[^>]*\sid="product"[^>]*>/)?.[0] ?? ''
    assert.match(select, /\sclass="[^"]*\bh-12\.5\b/, `${lang}contact: the select has no fixed 50px height`)
  }
  assert.ok(css().includes('.h-12\\.5{'), 'no CSS for h-12.5')
})

test('Georgian source keeps every Latin word and its Georgian ending together, also in text shown only after sending', () => {
  const split = source('src/i18n/ge.ts').match(/[A-Za-z0-9]-[ა-ჿ]+/)?.[0]
  assert.equal(split, undefined, `src/i18n/ge.ts: "${split}" can break at its hyphen; write it with U+2011`)
})

test('About puts the Microsoft CSP partnership first, then one events gallery that holds one Huawei eKit photo', () => {
  // owner, 19 November 2026: the eKit event was not important enough for a section of its own; one photo stays
  for (const lang of LANG_DIRS) {
    const page = html(`${lang}about/index.html`)
    const csp = page.indexOf('id="microsoft-csp"')
    const events = page.indexOf('id="events"')
    assert.ok(csp > 0 && events > csp, `${lang}about: Microsoft CSP does not come before the events gallery`)
    const cspSection = page.slice(csp, page.indexOf('</section>', csp))
    assert.match(cspSection, new RegExp(`href="/${lang}contact/\\?product=documents"`), `${lang}about: the CSP block has no documents request`)
    assert.ok(!page.includes('id="huawei-ekit"'), `${lang}about: Huawei eKit has its own section again`)
    const gallery = page.slice(events, page.indexOf('</section>', events))
    assert.match(gallery, /\/events\/ekit-guests-960\.webp/, `${lang}about: the gallery has no eKit photo`)
    assert.ok(!gallery.includes('ekit-certificates'), `${lang}about: the second eKit photo is back`)
  }
})

test('the About photo row has previous and next buttons for phones and tablets, named in each language', () => {
  // owner, 19 November 2026: a button that goes to the next photo, not only swiping
  for (const lang of LANG_DIRS) {
    const gallery = html(`${lang}about/index.html`).match(/<section[^>]*\sid="events"[\s\S]*?<\/section>/)?.[0] ?? ''
    assert.match(gallery, /<div[^>]*\sid="events-row"[^>]*\srole="region"/, `${lang}about: the row has no id for its buttons`)
    const buttons = [...gallery.matchAll(/<button\s[^>]*>/g)].map((m) => m[0])
    assert.equal(buttons.length, 2, `${lang}about: ${buttons.length} arrow buttons`)
    for (const b of buttons) {
      assert.match(b, /\saria-controls="events-row"/, `${lang}about: an arrow button does not name the row`)
      assert.match(b, /\saria-label="[^"]+"/, `${lang}about: an arrow button has no name`)
      assert.doesNotMatch(b, /\sdisabled(=|\s|>)/, `${lang}about: an arrow button is disabled, so it would drop keyboard focus`)
    }
    // the page starts at the first photo: "previous" is off, "next" is on
    assert.match(buttons[0], /\saria-disabled="true"/, `${lang}about: "previous" works at the first photo`)
    assert.match(buttons[1], /\saria-disabled="false"/, `${lang}about: "next" is off at the first photo`)
  }
})

test('the About photo row scrolls with a keyboard: a focusable region named after its heading', () => {
  for (const lang of LANG_DIRS) {
    const section = html(`${lang}about/index.html`).match(/<section[^>]*\sid="events"[\s\S]*?<\/section>/)?.[0] ?? ''
    const heading = section.match(/<h2[^>]*>([^<]*)<\/h2>/)?.[1]
    const row = section.match(/<div[^>]*\srole="region"[^>]*>/)?.[0] ?? ''
    assert.match(row, /\stabindex="0"/, `${lang}about: the photo row cannot take focus`)
    assert.ok(heading && row.includes(`aria-label="${heading}"`), `${lang}about: the photo row is not named "${heading}"`)
    assert.match(row, /\boverflow-x-auto\b/, `${lang}about: the region is not the row that scrolls`)
  }
})

test('Home: the price button leads the Microsoft 365 teaser, and the people section asks visitors to get in touch', () => {
  for (const lang of LANG_DIRS) {
    const page = html(`${lang}index.html`)
    // the hero has its own price button; the teaser's is the last one on the page
    const at = page.lastIndexOf('?product=m365')
    const teaser = page.slice(page.lastIndexOf('<section', at), page.indexOf('</section>', at))
    const price = teaser.match(new RegExp(`<a href="/${lang}contact/\\?product=m365"[^>]*>`))?.[0] ?? ''
    assert.match(price, /bg-brand-teal/, `${lang}home: the Microsoft 365 price button is not the filled one`)
    const compare = teaser.match(new RegExp(`<a href="/${lang}microsoft-365/"[^>]*>`))?.[0] ?? ''
    assert.ok(compare, `${lang}home: no "Compare plans" button beside the price`)
    assert.doesNotMatch(compare, /bg-brand-teal/, `${lang}home: "Compare plans" is still filled`)
    const start = page.lastIndexOf('<section', page.indexOf('/team/irakli'))
    const people = page.slice(start, page.indexOf('</section>', start))
    assert.ok(people.indexOf('<h2') < people.indexOf('<img'), `${lang}home: the photos come before the heading`)
    assert.match(people, new RegExp(`href="/${lang}contact/"`), `${lang}home: the people section has no price request`)
    assert.match(people, /href="tel:/, `${lang}home: the people section has no phone`)
    assert.match(people, /href="https:\/\/wa\.me\//, `${lang}home: the people section has no WhatsApp`)
    assert.doesNotMatch(people, /href="\/[a-z/]*services\/"/, `${lang}home: the people section still sends visitors to Services`)
    for (const [, alt] of people.matchAll(/<img[^>]*\salt="([^"]*)"/g)) {
      assert.ok(!alt || !people.includes(`>${alt}</span>`), `${lang}home: a portrait repeats its caption "${alt}"`)
    }
  }
})

test('Home: the free licence audit sits under the Microsoft 365 panel, in the Services words, as the quieter button', () => {
  for (const lang of LANG_DIRS) {
    const page = html(`${lang}index.html`)
    const at = page.indexOf('id="home-audit"')
    assert.ok(at > 0, `${lang}home has no free audit block`)
    const teaser = page.lastIndexOf('?product=m365')
    assert.ok(teaser < at, `${lang}home: the audit block comes before the Microsoft 365 panel`)
    assert.equal(page.lastIndexOf('<section', at), page.lastIndexOf('<section', teaser), `${lang}home: the audit block is not in the Microsoft 365 section`)
    const block = page.slice(page.lastIndexOf('<article', at), page.indexOf('</article>', at))
    const button = block.match(new RegExp(`<a href="/${lang}contact/\\?product=audit"[^>]*>`))?.[0] ?? ''
    assert.ok(button, `${lang}home: the audit block has no audit request button`)
    assert.doesNotMatch(button, /bg-brand-teal/, `${lang}home: the audit button competes with the price button`)
    // The same words as the Services audit card, so Home makes no claim of its own.
    const services = html(`${lang}services/index.html`)
    const card = services.slice(services.indexOf('id="audit"'), services.indexOf('</article>', services.indexOf('id="audit"')))
    const title = card.match(/<h2[^>]*>([^<]+)<\/h2>/)?.[1]
    assert.ok(title && block.includes(`>${title}</h2>`), `${lang}home: the audit title differs from Services`)
    const points = [...card.matchAll(/<span class="min-w-0 break-words">([^<]+)<\/span>/g)].map((m) => m[1])
    assert.equal(points.length, 4, `${lang}services: expected 4 audit points`)
    for (const point of points) assert.ok(block.includes(`>${point}</span>`), `${lang}home: the audit block lacks "${point}"`)
  }
})

test('final review fixes (19 November 2026): quote wording, two service choices, named price links, a lighter language menu', () => {
  // "quote", not "price request", wherever the form is named (owner's wording of 19 November 2026)
  for (const [file, old] of [['src/i18n/ge.ts', 'ფასის მოთხოვნ'], ['src/i18n/en.ts', 'Price request'], ['src/i18n/en.ts', 'price-request']]) {
    assert.ok(!source(file).includes(old), `${file} still says ${old}`)
  }
  for (const lang of LANG_DIRS) {
    const contact = html(`${lang}contact/index.html`)
    for (const id of ['setup', 'support']) assert.match(contact, new RegExp(`<option value="${id}">`), `${lang}contact: no ${id} choice in the form`)
    const services = html(`${lang}services/index.html`)
    for (const id of ['setup', 'support']) assert.ok(services.includes(`contact/?product=${id}"`), `${lang}services: the ${id} column has no request link`)
    // each quiet price link names its product for screen readers
    const m365 = html(`${lang}microsoft-365/index.html`)
    assert.match(m365, /\?product=business-basic"[^>]*>[^<]+<span class="sr-only">: [^<]*Business Basic<\/span>/, `${lang}microsoft-365: the price links all read the same`)
    // the language menu stays out of the layout (and its fonts unloaded) until the button is first used
    const menu = html(`${lang}index.html`).match(/<div id="lang-menu"[^>]*>/)?.[0] ?? ''
    assert.match(menu, /class="[^"]*\bhidden\b/, `${lang}home: the language menu loads its fonts before anyone opens it`)
    // the hero's free-audit link lands on the Home audit card
    const home = html(`${lang}index.html`)
    assert.ok(home.includes('href="#audit"') && /<article[^>]*id="audit"/.test(home), `${lang}home: the hero's audit link misses the audit card`)
  }
  // the phone bar steps aside only when half of a page's own buttons is on screen
  assert.match(source('src/components/QuickContactBar.tsx'), /intersectionRatio >= 0\.5/, 'the phone bar hides on a sliver of the hero buttons')
})

test('the teal price band has its own heading, and the call to action only on its button', () => {
  for (const [lang, cta] of [['', 'შეთავაზების მიღება'], ['en/', 'Get a quote'], ['az/', 'Təklif alın'], ['ru/', 'Получить предложение']]) {
    const heading = html(`${lang}index.html`).match(/id="contact-band-title"[^>]*>([^<]*)</)?.[1] ?? ''
    assert.ok(heading && heading !== cta, `${lang}home: the band heading is "${heading}"`)
  }
})

test('the IdeaHub photo is WebP in two widths, without metadata, and the JPEG is gone', () => {
  for (const page of ['index.html', 'ideahub/index.html', 'en/index.html', 'en/ideahub/index.html']) {
    const img = html(page).match(/<img[^>]*ideahub-s2[^>]*>/)?.[0] ?? ''
    assert.match(img, /srcset="\/products\/ideahub-s2-480\.webp 480w, \/products\/ideahub-s2-800\.webp 800w"/i, `${page}: the IdeaHub photo has no srcset`)
    assert.match(img, /\ssizes="[^"]+"/, `${page}: the IdeaHub photo has no sizes`)
  }
  for (const width of [480, 800]) {
    const bytes = readFileSync(join(dist, `products/ideahub-s2-${width}.webp`))
    for (const marker of ['Exif', 'EXIF', 'XMP ']) assert.equal(bytes.includes(marker), false, `ideahub-s2-${width}.webp carries ${marker} metadata`)
  }
  assert.equal(existsSync(join(dist, 'products/ideahub-s2.jpg')), false, 'the unused JPEG is still published')
})

test('focus rings appear at once: the shared transition leaves outline-color out', () => {
  const soft = source('src/components/ui.ts').match(/const soft =\s*'([^']*)'/)?.[1] ?? ''
  assert.match(soft, /^transition-\[/, 'the shared transition does not list its properties')
  assert.doesNotMatch(soft, /outline/, 'the shared transition fades the focus ring')
  assert.match(css(), /\*,:before,:after\{outline-color:var\(--focus-color\)\}/, 'the outline colour is not pinned at rest')
})

test('phones: the Services audit card cannot widen the page, and the scrim below lg is stronger', () => {
  assert.match(html('services/index.html'), /id="audit"[^>]*class="[^"]*grid-cols-\[minmax\(0,1fr\)\]/, 'the audit card can grow wider than a phone')
  assert.match(source('src/components/SpecList.tsx'), /min-w-0 break-words/, 'a long checked item can widen the page')
  assert.match(html('about/index.html'), /max-lg:to-navy\/30/, 'the phone scrim still fades to Navy/10')
})

test('phones: scroll reveals never leave empty boxes, and the phone bar slides in rather than popping (19 November 2026)', () => {
  // the owner saw empty sections fill in late while scrolling on a phone
  const reveal = source('src/motion/reveal.ts')
  assert.match(reveal, /rootMargin: phone \? '0px' :/, 'on phones a block still waits until it is 15% up the screen')
  assert.match(reveal, /setProperty\('--n'/, 'a card that comes on screen alone still waits for its place in the row')
  assert.match(css(), /min\(var\(--i,\s*0\),\s*var\(--n,\s*0\)\)/, 'the reveal delay ignores what came on screen together')
  // the phone bar used to switch from display:none to shown, so it appeared out of nowhere
  const bar = source('src/components/QuickContactBar.tsx')
  assert.doesNotMatch(bar, /\[data-cta-in-view=true\]\]:hidden/, 'the phone bar still pops in')
  assert.match(bar, /motion-safe:transition-\[translate,opacity,visibility\]/, 'the phone bar does not slide')
  assert.match(bar, /\[data-cta-in-view=true\]\]:translate-y-full/, 'the phone bar does not rest below the screen')
})

test("Home: the people section has a mail button after the phone, with the office's address (20 November 2026)", () => {
  for (const lang of LANG_DIRS) {
    const email = lang === 'az/' || lang === 'ru/' ? 'info@buz-cloud.com' : 'info-ge@buz-cloud.com'
    const link = `href="mailto:${email}"`
    const home = html(`${lang}index.html`)
    const phone = home.indexOf('href="tel:', home.indexOf('https://wa.me/'))
    assert.ok(phone > 0 && home.indexOf(link) > phone, `${lang}home: no mail button after the people section's phone`)
    // footer + the people section; the teal band on other pages keeps three buttons, so it stays one row
    assert.equal(count(home, new RegExp(link, 'g')), 2, `${lang}home: the mail link is not in the people section`)
    assert.equal(count(html(`${lang}services/index.html`), new RegExp(link, 'g')), 1, `${lang}services: the band got a mail button`)
  }
})

test('the plan quiz has its own page in every language, starts at question 1 and names no price', () => {
  for (const lang of LANG_DIRS) {
    const page = html(`${lang}which-plan/index.html`)
    assert.match(page, /data-quiz-step="people"/, `${lang}which-plan: the quiz does not start at its first question`)
    assert.match(page, /<noscript>[\s\S]*microsoft-365\/[\s\S]*contact\/[\s\S]*<\/noscript>/, `${lang}which-plan: without JavaScript there is nothing to do`)
    assert.doesNotMatch(page.replace(/<script[\s\S]*?<\/script>/g, ''), /₾|GEL|\$|€|ლარ/, `${lang}which-plan names a price`)
  }
  const quiz = source('src/components/PlanQuiz.tsx')
  // keyboard and screen readers follow along: focus moves to the new question's heading, which reads the counter with it
  assert.match(quiz, /tabIndex=\{-1\}/)
  assert.match(quiz, /\.focus\(/)
})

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

test('Help: nothing is built or linked until an article is published, and never in Azerbaijani or Russian', () => {
  const m = helpManifest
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

test('Help pages: the question, the checked month, the stuck block, related links', async () => {
  const text = { ge: (await import('../src/help/ge.ts')).help, en: (await import('../src/help/en.ts')).help }
  const decode = (s) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  for (const lang of ['ge', 'en']) {
    const dir = lang === 'ge' ? '' : 'en/'
    const live = helpManifest.publishedSlugs(lang, DRAFTS)
    for (const slug of live) {
      const article = text[lang].articles[slug]
      const page = html(`${dir}help/${slug}/index.html`)
      const where = `${dir}help/${slug}`
      assert.equal(decode(page.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? ''), article.title, `${where}: the h1 is not the question`)
      assert.ok(page.includes(`data-checked="${article.checked}"`), `${where}: no checked month`)
      assert.match(page, /data-help-stuck[\s\S]*?mailto:/, `${where}: the stuck block has no mail button`)
      assert.ok(!page.includes('id="contact-band-title"'), `${where}: the contact band is still there`)
      for (const other of article.related.filter((r) => live.includes(r))) {
        assert.ok(page.includes(`href="/${dir}help/${other}/"`), `${where}: no link to ${other}`)
      }
    }
    if (live.length === 0) continue
    const index = html(`${dir}help/index.html`)
    for (const group of ['m365', 'equipment']) {
      const section = index.match(new RegExp(`data-help-group="${group}"[\\s\\S]*?</section>`))?.[0] ?? ''
      for (const a of helpManifest.helpArticles.filter((x) => x.group === group && live.includes(x.slug))) {
        assert.ok(section.includes(`href="/${dir}help/${a.slug}/"`), `${dir}help: ${a.slug} is not under ${group}`)
      }
    }
  }
})

test('Help: the renewal reminder - a labelled date, nothing to press until a date is picked, a file and a Google link', () => {
  const src = source('src/components/RenewalReminder.tsx')
  assert.match(src, /<input[^>]*type="date"/, 'no date field')
  const id = src.match(/<input[^>]*id=\{?["'`]?([\w-]+)/)?.[1]
  assert.ok(id && new RegExp(`<label[^>]*htmlFor=\\{?["'\`]${id}`).test(src), 'the date field has no label of its own')
  assert.ok((src.match(/disabled\b/g) ?? []).length >= 2, 'both actions must start disabled')
  assert.match(src, /new Blob\([^)]*type: 'text\/calendar/, 'the download is not a calendar file')
  assert.match(src, /\.ics\b/, 'the file has no .ics name')
  assert.match(src, /target="_blank"[^>]*rel="noopener noreferrer"|rel="noopener noreferrer"[^>]*target="_blank"/, 'the Google link must open in a new tab, safely')
  assert.match(src, /role="status"/, 'a past date is not announced')
  assert.match(source('src/components/Help.tsx'), /<RenewalReminder\b/, 'the reminder block renders nothing')
  for (const lang of ['ge', 'en']) {
    const dir = lang === 'ge' ? '' : 'en/'
    if (!helpManifest.publishedSlugs(lang, DRAFTS).includes('licence-expiry')) continue
    const page = html(`${dir}help/licence-expiry/index.html`)
    const box = page.match(/data-renewal-reminder[\s\S]*?<\/section>/)?.[0] ?? ''
    assert.match(box, /type="date"/, `${dir}help/licence-expiry: no date field`)
    assert.equal((box.match(/disabled=""/g) ?? []).length, 2, `${dir}help/licence-expiry: both actions should start disabled`)
  }
})

test('Help text keeps the copy rules, drafts included', async () => {
  // drafts too: an article waiting for the owner's review must not hide a breach
  const strings = (v) =>
    typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(strings) : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []
  const otherBrands = /\b(Dell|HP|Lenovo|Cisco|Apple|Samsung|Asus|Acer|Canon|Epson|Zoom|Google Meet)\b/
  // lari and dollar as words (not inside popular, პოპულარული), and the currency signs
  const price = /(?<![ა-ჿ])(ლარ|დოლარ)|\bGEL\b|₾|\$|€/
  for (const lang of ['ge', 'en']) {
    const { help } = await import(`../src/help/${lang}.ts`)
    for (const s of strings(help)) {
      const where = `${lang}: "${s.slice(0, 70)}"`
      assert.ok(!s.includes('—'), `${where} has an em dash (U+2014)`)
      assert.ok(!s.includes('BUZ Group'), `${where} says BUZ Group`)
      assert.doesNotMatch(s, price, `${where} names a price`)
      assert.doesNotMatch(s, otherBrands, `${where} names another brand`)
      if (lang === 'ge') {
        assert.doesNotMatch(s, /[Ѐ-ӿ]/, `${where} has a Russian letter`)
        assert.ok(!s.includes('მაგ.,'), `${where}: "მაგ." takes no comma`)
        assert.doesNotMatch(s, /[A-Za-z0-9]-[ა-ჿ]/, `${where}: a Latin word and its Georgian ending need U+2011`)
        // the site asks "გსურთ", never the casual "გინდათ" (owner, 2 December 2026)
        assert.ok(!s.includes('გინდათ'), `${where}: say გსურთ, not გინდათ`)
        // apps are "აპლიკაციები", as on the Microsoft 365 page; "პროგრამები" only in "მავნე პროგრამები" (owner, 2 December 2026)
        assert.doesNotMatch(s, /(?<!მავნე )პროგრამ/, `${where}: say აპლიკაციები, not პროგრამები`)
        // ნუ takes the present (ნუ წაშლით) or არ the optative (არ წაშალოთ), never ნუ with the aorist (ნუ წაშალეთ)
        assert.doesNotMatch(s, /ნუ [ა-ჿ]+ეთ(?![ა-ჿ])/, `${where}: ნუ with the aorist`)
      }
    }
    for (const [slug, article] of Object.entries(help.articles)) {
      for (const block of article.body) {
        if (!('link' in block)) continue
        const { href } = block.link
        const where = `${lang}: ${slug} links to ${href}`
        if (/^https?:/.test(href)) assert.match(href, /^https:\/\/(learn|support)\.microsoft\.com\//, `${where}: only Microsoft Learn or Support`)
        else assert.match(href, /^\/(en\/)?([a-z0-9-]+\/)*$/,`${where}: not a page of this site`)
      }
    }
  }
})

test('Help sits in the desktop header only from 1150px, where the Georgian header still fits (owner, 25 November 2026)', () => {
  for (const [lang, dir] of [['ge', ''], ['en', 'en/']]) {
    if (helpManifest.publishedSlugs(lang, DRAFTS).length === 0) continue
    const header = html(`${dir}index.html`).match(/<header[\s\S]*?<\/header>/)?.[0] ?? ''
    const links = [...header.matchAll(new RegExp(`<a[^>]*href="/${dir}help/"[^>]*>`, 'g'))].map((m) => m[0])
    assert.equal(links.length, 2, `${dir}: the header should link Help twice (bar and phone menu)`)
    assert.match(links[0], /max-\[1150px\]:hidden/, `${dir}: Help in the bar should wait for 1150px`)
    assert.doesNotMatch(links[1], /max-\[1150px\]:hidden/, `${dir}: the phone menu always lists Help`)
  }
  assert.match(css(), /max-\\\[1150px\\\]\\:hidden/, 'the 1150px rule is not in the CSS')
})

test('the price form says thank you only when the form service confirms the request (Gemini review, 2 December 2026)', () => {
  const contact = source('src/components/Contact.tsx')
  // Web3Forms can answer 200 with { success: false }: a request lost behind a thank-you screen is a lost lead
  assert.match(contact, /await res\.json\(\)/, 'the form never reads the service reply')
  assert.match(contact, /success === false/, 'the form ignores { success: false }')
})

test('the plan quiz keeps "+ Copilot" in the price request (Gemini review, 2 December 2026)', () => {
  assert.match(source('src/routes.ts'), /export const inquireHref = \([^)]*add\?: 'copilot'\)/, 'inquireHref cannot add Copilot')
  assert.match(source('src/components/PlanQuiz.tsx'), /inquireHref\(result\.plan, lang, result\.copilot \? 'copilot' : undefined\)/, 'the quiz price button drops Copilot')
  const contact = source('src/components/Contact.tsx')
  assert.match(contact, /\.get\('add'\) === 'copilot'/, 'the form never reads ?add=copilot')
  assert.match(contact, /t\.products\.copilot/, 'the form does not name Copilot in the message')
})

test('the quiz counter is read once: focus moves to the question, so it is no live region (Gemini review, 2 December 2026)', () => {
  assert.doesNotMatch(source('src/components/PlanQuiz.tsx'), /aria-live/)
})

test('the reminder file stays downloadable long enough for an iPhone (Gemini review, 2 December 2026)', () => {
  const delay = source('src/components/RenewalReminder.tsx').match(/setTimeout\(\(\) => URL\.revokeObjectURL\(url\), ([\d_]+)\)/)?.[1]
  assert.ok(delay, 'the download link is never released')
  assert.ok(Number(delay.replaceAll('_', '')) >= 40_000, `the file link is released after ${delay} ms; iPhones need longer`)
})

test('/home/ is no address: its 404 page hydrates as the 404 page (Gemini review, 2 December 2026)', () => {
  // Cloudflare answers /home/ with 404.html; if the client read it as Home, React would swap the 404 for the home page
  assert.match(source('src/routes.ts'), /parts\[0\] !== 'home'/)
})

test('the email-app fallback writes to the office of the page and an old status clears on the next try (Gemini review, 2 December 2026)', () => {
  const contact = source('src/components/Contact.tsx')
  assert.match(contact, /mailto:\$\{office\.email\}\?subject=/, 'the fallback writes to the Tbilisi inbox from the Baku pages')
  assert.doesNotMatch(contact, /mailto:\$\{site\.email\}/)
  const submit = contact.slice(contact.indexOf('const onSubmit'), contact.indexOf("setStatus('sending')"))
  assert.match(submit, /setStatus\('idle'\)/, 'an old error stays on screen when the next try fails a check')
})
