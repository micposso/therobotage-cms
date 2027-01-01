import { createHash } from 'node:crypto'

export type Enrollment = { state: 'interest' | 'closed' } | {
  state: 'paid'
  deposit: string
  requirements: string
  cutoff: number | null
}

type Settings = Record<string, string | undefined>

// Pin each independently reviewed destination. Changing a URL invalidates its approval.
function verified(value?: string, digest?: string) {
  if (!value || !URL.canParse(value) || createHash('sha256').update(value).digest('hex') !== digest) return
  const url = new URL(value)
  if (url.protocol !== 'https:' || url.username || url.password || url.port || url.href !== value) return
  return url
}

export function demoRsvp(env: Settings) {
  const url = verified(env.RXDP_DEMO_RSVP_URL, env.RXDP_DEMO_RSVP_VERIFIED_SHA256)
  if (url && url.hostname.includes('.') && !/stripe|example|localhost|\.(test|invalid|local)$/i.test(url.hostname)) return url.href
}

export function rxdpEnrollment(env: Settings, now = Date.now()): Enrollment {
  const rawCutoff = env.RXDP_ENROLLMENT_CUTOFF
  const cutoff = rawCutoff ? Date.parse(rawCutoff) : null
  if (env.RXDP_ENROLLMENT_STATE === 'closed' || env.RXDP_CAPACITY_REACHED === 'true') return { state: 'closed' }
  if (rawCutoff && (!/(Z|[+-]\d\d:\d\d)$/.test(rawCutoff) || !Number.isFinite(cutoff))) return { state: 'interest' }
  if (cutoff !== null && now >= cutoff) return { state: 'closed' }
  const deposit = verified(env.RXDP_DEPOSIT_URL, env.RXDP_DEPOSIT_VERIFIED_SHA256)
  const requirements = env.RXDP_TOOL_REQUIREMENTS_AND_COSTS?.trim()
  if (!deposit || !/^https:\/\/(buy|book)\.stripe\.com\/[a-zA-Z0-9]{20,}$/.test(deposit.href) ||
    /test|fake|example|placeholder/i.test(deposit.pathname)) return { state: 'interest' }

  // Stripe confirms deposits. An explicit pause still takes precedence over a verified link.
  if ((env.RXDP_ENROLLMENT_STATE && env.RXDP_ENROLLMENT_STATE !== 'paid') ||
    env.RXDP_CHECKOUT_READY === 'false' || env.RXDP_STRIPE_MODE === 'test') return { state: 'interest' }
  return { state: 'paid', deposit: deposit.href, requirements: requirements ?? '', cutoff }
}
