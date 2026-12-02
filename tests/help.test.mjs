// Help: the publish list (src/help/manifest.ts). No runtime imports there, so Node loads the TypeScript directly.
import { test } from 'node:test'
import assert from 'node:assert/strict'

const m = await import('../src/help/manifest.ts')

test('help: an article is built only where it is published', () => {
  const art = m.helpArticles.find((a) => a.slug === 'licence-expiry')
  const saved = { ...art.published }
  art.published.ge = true; art.published.en = false
  assert.deepEqual(m.helpLangs('licence-expiry', false), ['ge'])
  // other articles may be live: only this one must drop out of English
  assert.ok(!m.publishedSlugs('en', false).includes('licence-expiry'), 'English still lists the article')
  assert.ok(m.publishedSlugs('ge', false).includes('licence-expiry'), 'Georgian lost the article')
  assert.deepEqual(m.publishedSlugs('az', true), [])
  assert.ok(m.helpLangs('licence-expiry', true).includes('en'), 'a drafts build leaves the English draft out')
  art.published = saved
})

const { renewalEvent } = await import('../src/help/renewalEvent.ts')
const base = { today: '2026-11-24', now: new Date('2026-11-24T10:00:00Z'), title: 'Microsoft 365: ლიცენზიის განახლება 2027-03-01', details: 'BUZ Tech: +995 599 13 77 23, info-ge@buz-cloud.com, https://buztech.ge/contact/' }

test('renewal: a reminder 30 days before, in a calendar file and a Google link', () => {
  const e = renewalEvent({ ...base, renewal: '2027-03-01' })
  assert.equal(e.ok, true)
  assert.equal(e.remindOn, '2027-01-30')
  assert.match(e.ics, /DTSTART;VALUE=DATE:20270130\r\n/)
  assert.match(e.ics, /DTEND;VALUE=DATE:20270131\r\n/)
  assert.match(e.ics, /UID:renewal-20270301@buztech\.ge\r\n/)
  assert.match(e.ics, /DTSTAMP:20261124T100000Z\r\n/)
  assert.match(e.ics, /BEGIN:VALARM\r\n[\s\S]*TRIGGER:PT9H/)
  assert.match(e.ics, /^BEGIN:VCALENDAR\r\n[\s\S]*END:VCALENDAR\r\n$/)
  assert.match(e.googleHref, /^https:\/\/calendar\.google\.com\/calendar\/render\?action=TEMPLATE&/)
  assert.match(e.googleHref, /dates=20270130%2F20270131|dates=20270130\/20270131/)
  assert.equal(new URL(e.googleHref).searchParams.get('text'), base.title)
})

test('renewal: a date less than 30 days away reminds today; past and impossible dates make no event', () => {
  assert.equal(renewalEvent({ ...base, renewal: '2026-12-04' }).remindOn, '2026-11-24')
  assert.equal(renewalEvent({ ...base, renewal: '2026-11-24' }).remindOn, '2026-11-24', 'renewing today still reminds today')
  assert.deepEqual(renewalEvent({ ...base, renewal: '2026-11-01' }), { ok: false, reason: 'past' })
  assert.deepEqual(renewalEvent({ ...base, renewal: '2027-02-30' }), { ok: false, reason: 'invalid' })
  assert.deepEqual(renewalEvent({ ...base, renewal: '' }), { ok: false, reason: 'invalid' })
})

test('renewal: text is escaped for the calendar file', () => {
  const { ics } = renewalEvent({ ...base, renewal: '2027-03-01', details: 'a, b; c\\d\ne' })
  assert.ok(ics.replace(/\r\n /g, '').includes('DESCRIPTION:a\\, b\\; c\\\\d\\ne\r\n'), ics)
})

test('renewal: Georgian text folds at 75 octets without breaking a letter', () => {
  const { ics } = renewalEvent({ ...base, renewal: '2027-03-01', details: 'განახლებამდე დაგვიკავშირდით. '.repeat(8) })
  for (const line of ics.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75, `line too long: ${line}`)
  const unfolded = ics.replace(/\r\n /g, '')
  assert.ok(unfolded.includes('განახლებამდე დაგვიკავშირდით. '.repeat(8).trim()), 'folding changed the text')
  assert.ok(!unfolded.includes('\uFFFD'))
})
