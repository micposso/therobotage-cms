import assert from 'node:assert/strict'
import test from 'node:test'
import { createHash } from 'node:crypto'
import { demoRsvp, rxdpEnrollment } from '../src/lib/rxdp-enrollment.ts'
import { isRpdpPromotionActive, rpdpPrices, rpdpFoundingPrices, rpdpSources } from '../src/lib/rpdp-registration.ts'

const launch = Date.parse('2026-11-30T00:00:00-05:00')
const settings = {
  RXDP_STRIPE_WEBHOOK_SECRET: 'whsec_fixture', RXDP_STRIPE_DEPOSIT_LINK_ID: 'plink_deposit', RXDP_STRIPE_MODE: 'live',
  NEXT_PUBLIC_SUPABASE_URL: 'https://example.org', SUPABASE_SERVICE_ROLE_KEY: 'fixture', RESEND_API_KEY: 'fixture', EMAIL_FROM_RESEARCH: 'academy@example.org',
  RXDP_ENROLLMENT_STATE: 'paid', RXDP_CHECKOUT_READY: 'true',
  RXDP_ACCESSIBILITY_OPTIONS: 'alternatives', RXDP_TOOL_REQUIREMENTS_AND_COSTS: 'published costs',
  RXDP_DEPOSIT_URL: 'https://buy.stripe.com/' + 'a'.repeat(23),
}
const digest = value => createHash('sha256').update(value).digest('hex')
settings.RXDP_DEPOSIT_VERIFIED_SHA256 = digest(settings.RXDP_DEPOSIT_URL)
test('one reviewed deposit destination, no fallback to legacy tiers', () => {
  assert.equal(rxdpEnrollment(settings).deposit, settings.RXDP_DEPOSIT_URL)
  for (const key of Object.keys(settings))
    assert.equal(rxdpEnrollment({ ...settings, [key]: '' }).state, 'interest', key)
  for (const value of ['https://buy.stripe.com/test_abc', 'https://buy.stripe.com/fake', settings.RXDP_DEPOSIT_URL + '?code=abc', 'https://example.org/checkout']) {
    assert.equal(rxdpEnrollment({ ...settings, RXDP_DEPOSIT_URL: value, RXDP_DEPOSIT_VERIFIED_SHA256: digest(value) }).state, 'interest')
  }
})
test('RSVP approval is bound to the exact non-Stripe URL', () => {
  const url = 'https://therobotage.com/demo'
  const check = value => demoRsvp({ RXDP_DEMO_RSVP_URL: value, RXDP_DEMO_RSVP_VERIFIED_SHA256: digest(value) })
  assert.equal(check(url), url)
  assert.equal(check(settings.RXDP_DEPOSIT_URL), undefined)
  assert.equal(demoRsvp({ RXDP_DEMO_RSVP_URL: url }), undefined)
})
test('explicit closure, verified capacity, and timezone-aware cutoff close checkout', () => {
  for (const config of [{ RXDP_ENROLLMENT_STATE: 'closed' }, { RXDP_CAPACITY_REACHED: 'true' }, { RXDP_ENROLLMENT_CUTOFF: new Date(launch).toISOString() }])
    assert.equal(rxdpEnrollment({ ...settings, ...config }, launch).state, 'closed')
  assert.equal(rxdpEnrollment({ ...settings, RXDP_ENROLLMENT_CUTOFF: '2027-01-01T12:00' }, launch).state, 'interest')
})
test('founding offer ends at New York midnight, with the published tuition and compatible source routes', () => {
  const end = Date.parse('2026-12-05T00:00:00-05:00')
  assert.equal(isRpdpPromotionActive(end - 1), true)
  assert.equal(isRpdpPromotionActive(end), false)
  assert.equal(rpdpPrices.professional - rpdpFoundingPrices.professional, 10000)
  assert.equal(rpdpPrices.student - rpdpFoundingPrices.student, 5100)
  for (const route of ['/learn/rpdp', '/learn/rxdp', '/es/learn/rpdp', '/es/learn/rxdp'])
    assert.ok(rpdpSources.includes(route))
})
