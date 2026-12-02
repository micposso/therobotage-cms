import test from 'node:test'
import assert from 'node:assert/strict'
import { testModule } from './test-module.mjs'
const { rxdpCheckout } = await import(await testModule(new URL('../src/lib/rxdp-checkout.ts', import.meta.url)))
const complete = {
  RXDP_PAYMENT_READY: 'true', RXDP_ENROLLMENT_CONFIRMED: 'true',
  RXDP_ENROLLMENT_TERMS_URL: 'https://therobotage.com/terms',
  RXDP_ENROLLMENT_DETAILS_URL: 'https://therobotage.com/learn/rxdp',
  RXDP_STRIPE_PROFESSIONAL_URL: 'https://buy.stripe.com/professional',
  RXDP_STRIPE_STUDENT_URL: 'https://buy.stripe.com/student',
  RXDP_PAYPAL_PROFESSIONAL_URL: 'https://www.paypal.com/ncp/payment/professional',
  RXDP_PAYPAL_STUDENT_URL: 'https://www.paypal.com/ncp/payment/student',
}
test('checkout fails closed until every provider link, detail, and explicit readiness flag is present', () => {
  assert.equal(rxdpCheckout({}).ready, false)
  assert.equal(rxdpCheckout(complete).ready, true)
  for (const key of Object.keys(complete)) assert.equal(rxdpCheckout({ ...complete, [key]: '' }).ready, false, key)
})
test('checkout rejects insecure, forged, credential-bearing, and provider-homepage URLs', () => {
  for (const url of ['javascript:alert(1)', 'http://buy.stripe.com/a', 'https://buy.stripe.com.evil.test/a', 'https://user:secret@buy.stripe.com/a', 'https://buy.stripe.com/']) {
    assert.equal(rxdpCheckout({ ...complete, RXDP_STRIPE_PROFESSIONAL_URL: url }).ready, false, url)
  }
  assert.equal(rxdpCheckout({ ...complete, RXDP_PAYPAL_STUDENT_URL: 'https://buy.stripe.com/a' }).ready, false)
})
