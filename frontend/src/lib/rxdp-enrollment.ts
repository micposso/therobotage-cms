/** Evaluate only on the server. Return the public information appropriate to the current state. */
export type Enrollment = { state: 'interest' | 'closed' } | {
  state: 'paid'
  paymentDetails: string
  accessibility: string
  requirements: string
  terms: string
  cutoff: number | null
  tiers: { audience: 'professional' | 'student'; stripe?: string; paypal?: string }[]
}

type Settings = Record<string, string | undefined>
const launch = Date.parse('2026-11-30T00:00:00-05:00')

function httpsUrl(value?: string) {
  if (!value?.startsWith('https://') || /[\\\s]/.test(value) || !URL.canParse(value)) return
  const url = new URL(value)
  if (url.protocol === 'https:' && !url.username && !url.password && !url.port) return url
}

function providerUrl(value: string | undefined, provider: 'stripe' | 'paypal') {
  const url = httpsUrl(value)
  if (!url || url.search || url.hash) return
  if (provider === 'stripe' && url.hostname === 'buy.stripe.com' && /^\/[a-zA-Z0-9]+$/.test(url.pathname)) return url.href
  if (provider === 'paypal' && ['paypal.com', 'www.paypal.com'].includes(url.hostname) && /^\/ncp\/payment\/[A-Za-z0-9]+$/.test(url.pathname)) return url.href
}

export function rxdpEnrollment(env: Settings, now = Date.now()): Enrollment {
  const rawCutoff = env.RXDP_ENROLLMENT_CUTOFF
  const cutoff = rawCutoff ? Date.parse(rawCutoff) : null
  if (env.RXDP_ENROLLMENT_STATE === 'closed' || env.RXDP_CAPACITY_REACHED === 'true') return { state: 'closed' }
  if (rawCutoff && (!/(Z|[+-]\d\d:\d\d)$/.test(rawCutoff) || !Number.isFinite(cutoff))) return { state: 'interest' }
  if (cutoff !== null && now >= cutoff) return { state: 'closed' }
  const paymentDetails = env.RXDP_DEPOSIT_AND_BALANCE_TERMS?.trim()
  const accessibility = env.RXDP_ACCESSIBILITY_OPTIONS?.trim()
  const requirements = env.RXDP_TOOL_REQUIREMENTS_AND_COSTS?.trim()
  const terms = httpsUrl(env.RXDP_TERMS_REFUND_URL)
  if (env.RXDP_ENROLLMENT_STATE !== 'paid' || env.RXDP_CHECKOUT_READY !== 'true' || now < launch ||
    !paymentDetails || !accessibility || !requirements || !terms) return { state: 'interest' }
  const stripeReady = env.RXDP_STRIPE_MODE !== 'test' && env.RXDP_STRIPE_WEBHOOK_SECRET?.startsWith('whsec_') &&
    env.NEXT_PUBLIC_SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY && env.RESEND_API_KEY && env.EMAIL_FROM_RESEARCH &&
    env.RXDP_STRIPE_PROFESSIONAL_LINK_ID !== env.RXDP_STRIPE_STUDENT_LINK_ID
  const tiers = (['professional', 'student'] as const).map(audience => ({
    audience,
    stripe: stripeReady && /^plink_[A-Za-z0-9]+$/.test(env['RXDP_STRIPE_' + audience.toUpperCase() + '_LINK_ID'] ?? '')
      ? providerUrl(env['RXDP_STRIPE_' + audience.toUpperCase() + '_URL'], 'stripe') : undefined,
    paypal: providerUrl(env['RXDP_PAYPAL_' + audience.toUpperCase() + '_URL'], 'paypal'),
  })).filter(tier => tier.stripe || tier.paypal)
  if (!tiers.length) return { state: 'interest' }
  return { state: 'paid', paymentDetails, accessibility, requirements, terms: terms.href, cutoff, tiers }
}
