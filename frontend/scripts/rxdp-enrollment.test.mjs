import assert from 'node:assert/strict'
import test from 'node:test'
import { rxdpEnrollment } from '../src/lib/rxdp-enrollment.ts'
import { isRpdpPromotionActive, rpdpPrices, rpdpFoundingPrices, rpdpSources } from '../src/lib/rpdp-registration.ts'

const launch = Date.parse('2026-11-30T00:00:00-05:00')
const settings = {
  RXDP_STRIPE_WEBHOOK_SECRET: 'whsec_fixture', RXDP_STRIPE_PROFESSIONAL_LINK_ID: 'plink_pro', RXDP_STRIPE_STUDENT_LINK_ID: 'plink_stu',
  NEXT_PUBLIC_SUPABASE_URL: 'https://example.org', SUPABASE_SERVICE_ROLE_KEY: 'fixture', RESEND_API_KEY: 'fixture', EMAIL_FROM_RESEARCH: 'academy@example.org',
  RXDP_ENROLLMENT_STATE: 'paid', RXDP_CHECKOUT_READY: 'true',
  RXDP_DEPOSIT_AND_BALANCE_TERMS: 'payment details', RXDP_ACCESSIBILITY_OPTIONS: 'alternatives', RXDP_TOOL_REQUIREMENTS_AND_COSTS: 'published costs',
  RXDP_TERMS_REFUND_URL: 'https://example.org/terms',
  RXDP_STRIPE_PROFESSIONAL_URL: 'https://buy.stripe.com/abc123',
  RXDP_STRIPE_STUDENT_URL: 'https://buy.stripe.com/def456',
}
test('interest is the default and incomplete checkout stays inactive', () => {
  assert.equal(rxdpEnrollment({}, launch).state, 'interest')
  assert.equal(rxdpEnrollment(settings, launch - 1).state, 'interest')
  for (const key of Object.keys(settings).filter(key => !key.startsWith('RXDP_STRIPE_')))
    assert.equal(rxdpEnrollment({ ...settings, [key]: '' }, launch).state, 'interest', key)
  for (const value of ['https:buy.stripe.com/abc', 'https://buy.stripe.com.evil.org/q', 'http://buy.stripe.com/link', 'https://buy.stripe.com/test_abc', 'https://secret@buy.stripe.com/x', 'https://buy.stripe.com/link?prefilled_promo_code=private'])
    assert.equal(rxdpEnrollment({ ...settings, RXDP_STRIPE_STUDENT_URL: value, RXDP_STRIPE_PROFESSIONAL_URL: '' }, launch).state, 'interest')
})
test('paid enrollment exposes only validated provider links for the matching tier', () => {
  const paypal = 'https://www.paypal.com/ncp/payment/EXAMPLE'
  const paid = rxdpEnrollment({ ...settings, RXDP_PAYPAL_STUDENT_URL: paypal }, launch)
  assert.equal(paid.state, 'paid')
  assert.deepEqual(paid.tiers, [
    { audience: 'professional', stripe: settings.RXDP_STRIPE_PROFESSIONAL_URL, paypal: undefined },
    { audience: 'student', stripe: settings.RXDP_STRIPE_STUDENT_URL, paypal },
  ])
  const invalidOptional = rxdpEnrollment({ ...settings, RXDP_PAYPAL_STUDENT_URL: 'https://example.com/pay' }, launch)
  assert.equal(invalidOptional.state, 'paid')
  assert.equal(invalidOptional.tiers[1].paypal, undefined)
  const professionalOnly = rxdpEnrollment({ ...settings, RXDP_STRIPE_STUDENT_URL: '' }, launch)
  assert.deepEqual(professionalOnly.tiers.map(tier => tier.audience), ['professional'])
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
