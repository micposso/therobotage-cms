import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import ts from 'typescript'
import Stripe from 'stripe'
import { testModule } from './test-module.mjs'

test('signed paid checkout persists before email, retries failed delivery and ignores repeats', async () => {
  const route = await readFile(new URL('../src/app/api/stripe/rxdp/route.ts', import.meta.url), 'utf8')
  const env = { RXDP_STRIPE_DEPOSIT_LINK_ID: 'plink_deposit', RXDP_STRIPE_WEBHOOK_SECRET: 'whsec_fixture', RXDP_STRIPE_PROFESSIONAL_LINK_ID: 'plink_pro',
    RXDP_STRIPE_STUDENT_LINK_ID: 'plink_stu', EMAIL_FROM_RESEARCH: 'academy@example.org', RESEND_API_KEY: 'fixture' }
  const rows = new Map()
  let selected
  let attempts = 0
  const table = {
    async upsert(row, options) {
      assert.equal(options.ignoreDuplicates, true)
      if (!rows.has(row.stripe_session_id)) rows.set(row.stripe_session_id, row)
      return {}
    },
    select: () => ({ eq: (_, id) => ({ single: () => ({ data: rows.get(id) }) }) }),
    update: changes => ({ eq: (_, id) => Object.assign(rows.get(id), changes) }),
  }
  const modules = {
    stripe: Stripe,
    '@supabase/supabase-js': { createClient: () => ({ from: name => { selected = name; return table } }) },
    resend: { Resend: class { emails = { send: (mail, options) => {
      if (selected === 'rxdp_deposits') {
        assert.match(mail.html, /not yet fully paid/)
        assert.match(mail.html, /February 5, 2027/)
        return { data: { id: 'deposit' } }
      }
      assert.ok(rows.has('cs_example'))
      assert.equal(options.idempotencyKey, 'rxdp-registration/cs_example')
      assert.match(mail.html, /February 9, 2027/)
      assert.match(mail.html, /Proof of enrollment/)
      return ++attempts === 1 ? { error: true } : { data: { id: 'ok' } }
    } } } },
  }
  for (const [name, path] of Object.entries({emailTemplate:'../src/lib/emailTemplate.ts',
    'rpdp-registration':'../src/lib/rpdp-registration.ts', certifications:'../../packages/ui/src/lib/certifications.ts'})) {
    modules['@/lib/' + name] = await import(await testModule(new URL(path, import.meta.url)))
  }
  const exports = {}
  const js = ts.transpileModule(route, {compilerOptions: {module:ts.ModuleKind.CommonJS, esModuleInterop:true}}).outputText
  new Function('require','exports','process',js)(name => modules[name], exports, {env})
  async function post(overrides = {}, secret = env.RXDP_STRIPE_WEBHOOK_SECRET, type = 'checkout.session.completed') {
    const payload = JSON.stringify({type, livemode:true, data:{object:{
      id:'cs_example', mode:'payment', payment_link:'plink_stu', currency:'usd', amount_total:19900,
      customer_details:{email:'Student@example.org'}, payment_status:'paid', ...overrides,
    }}})
    const signature = Stripe.webhooks.generateTestHeaderString({payload, secret})
    return (await exports.POST(new Request('https://example.org/api/stripe/rxdp',
      {method:'POST', body:payload, headers:{'stripe-signature':signature}}))).status
  }
  assert.equal(await post({}, 'incorrect'), 400)
  assert.equal(await post({payment_status:'unpaid'}), 204)
  assert.equal(await post({payment_link:'plink_unrelated'}), 204)
  assert.equal(await post({amount_total:1}), 422)
  assert.equal(rows.size, 0)
  assert.equal(await post({}, undefined, 'checkout.session.async_payment_succeeded'), 503)
  assert.equal(await post(), 204)
  assert.equal(await post(), 204)
  assert.equal(attempts, 2)
  assert.equal(rows.size, 1)
  assert.equal(rows.get('cs_example').email, 'student@example.org')
  const deposit = { id: 'cs_deposit', payment_link: 'plink_deposit', amount_total: 5000 }
  assert.equal(await post({ ...deposit, amount_total: 49900 }), 422)
  assert.equal(await post({ ...deposit, payment_status: 'unpaid' }), 204)
  assert.equal(rows.size, 1)
  assert.equal(await post(deposit), 204)
  assert.equal(selected, 'rxdp_deposits')
  assert.equal(await post(deposit), 204)
  assert.equal(rows.size, 2)
  assert.equal(rows.get('cs_deposit').audience, undefined)
})
