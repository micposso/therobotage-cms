// Server configuration only. No browser-supplied price, provider URL, or readiness flag is trusted.
export type CheckoutProvider = 'stripe' | 'paypal'
export type CheckoutAudience = 'professional' | 'student'
export function rxdpCheckout(env: Record<string, string | undefined> = process.env) {
  const hosted = (value: string | undefined, provider: CheckoutProvider) => {
    try {
      const url = new URL(value ?? '')
      const hosts = provider === 'stripe' ? ['buy.stripe.com'] : ['www.paypal.com', 'paypal.com']
      return url.protocol === 'https:' && hosts.includes(url.hostname) && !url.username && !url.password
        && url.pathname !== '/' ? url.href : null
    } catch { return null }
  }
  const publicUrl = (value: string | undefined) => {
    try { const url = new URL(value ?? ''); return url.protocol === 'https:' && !url.username && !url.password ? url.href : null } catch { return null }
  }
  const links = {
    stripe: { professional: hosted(env.RXDP_STRIPE_PROFESSIONAL_URL, 'stripe'), student: hosted(env.RXDP_STRIPE_STUDENT_URL, 'stripe') },
    paypal: { professional: hosted(env.RXDP_PAYPAL_PROFESSIONAL_URL, 'paypal'), student: hosted(env.RXDP_PAYPAL_STUDENT_URL, 'paypal') },
  }
  const termsUrl = publicUrl(env.RXDP_ENROLLMENT_TERMS_URL)
  const detailsUrl = publicUrl(env.RXDP_ENROLLMENT_DETAILS_URL)
  const ready = env.RXDP_PAYMENT_READY === 'true' && env.RXDP_ENROLLMENT_CONFIRMED === 'true'
    && Boolean(termsUrl && detailsUrl) && Object.values(links).every(group => Object.values(group).every(Boolean))
  return { ready, links, termsUrl, detailsUrl }
}
