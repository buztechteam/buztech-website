// The plan quiz's rule (src/quiz/plan.ts): which questions a visitor gets, and which plan they are given.
// The module has no runtime imports, so Node loads the TypeScript file directly.
import { test } from 'node:test'
import assert from 'node:assert/strict'

const q = await import('../src/quiz/plan.ts')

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
