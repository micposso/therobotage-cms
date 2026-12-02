import test from 'node:test'
import assert from 'node:assert/strict'
const base = process.env.CATALOG_TEST_URL
for (const prefix of ['', '/es']) test(`RXDP route, campaign redirect, pricing, and unchecked permissions: ${prefix || 'en'}`, { skip: !base }, async () => {
  for (const suffix of ['', '/curriculum']) {
    const r = await fetch(`${base}${prefix}/learn/rpdp${suffix}?utm_source=test&utm_campaign=rxdp`, { redirect: 'manual' })
    assert.equal(r.status, 308)
    const target = new URL(r.headers.get('location'), base)
    assert.equal(target.pathname, `${prefix}/learn/rxdp`)
    assert.equal(target.searchParams.get('utm_source'), 'test')
    assert.equal(target.searchParams.get('utm_campaign'), 'rxdp')
    assert.equal(target.hash, suffix ? '#curriculum' : '')
  }
  const r = await fetch(`${base}${prefix}/learn/rxdp?utm_source=test`)
  assert.equal(r.status, 200)
  const html = await r.text()
  assert.ok(html.includes(`href="https://therobotage.com${prefix}/learn/rxdp"`))
  assert.match(html, /RXDP/)
  assert.match(html, /\$499/); assert.match(html, /\$250/)
  assert.doesNotMatch(html, /href="\/learn\/rxdp\/checkout\//)
  for (const name of ['community_consent', 'project_contact_consent', 'marketing_consent']) {
    const input = html.match(new RegExp(`<input[^>]*name="${name}"[^>]*>`))?.[0]
    assert.ok(input, name)
    assert.doesNotMatch(input, /checked|required/)
  }
  for (const id of ['rpdp-program', 'founding-cohort-list', 'why-robotics-now', 'curriculum', 'what-you-will-learn', 'capstone', 'tools-and-technology', 'career-paths', 'completion-requirements', 'faq']) {
    assert.ok(html.includes(`id="${id}"`), id)
  }
  const scripts = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(m=>JSON.parse(m[1]))
  const course = scripts.find(s=>s['@type']==='Course')
  assert.match(course.name, /RXDP/)
  assert.equal(course.timeRequired, 'PT36H')
})
test('disabled checkout routes never redirect to a provider or imply payment success', { skip: !base }, async () => {
  for (const provider of ['stripe', 'paypal']) for (const audience of ['professional', 'student']) {
    const r = await fetch(`${base}/learn/rxdp/checkout/${provider}?audience=${audience}`, { redirect: 'manual' })
    assert.equal(r.status, 503)
    assert.equal(r.headers.get('location'), null)
    assert.equal(r.headers.get('cache-control'), 'no-store')
  }
  assert.equal((await fetch(`${base}/learn/rxdp/checkout/stripe?audience=forged`)).status, 404)
})
test('sitemap publishes the new canonical route in both languages', { skip: !base }, async () => {
  const html = await (await fetch(`${base}/sitemap.xml`)).text()
  for (const prefix of ['', '/es']) assert.ok(html.includes(`${prefix}/learn/rxdp`))
  assert.doesNotMatch(html, /\/learn\/rpdp/)
})
