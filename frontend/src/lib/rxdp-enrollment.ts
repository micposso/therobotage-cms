import { createHash } from 'node:crypto'

export type Enrollment = { state: 'interest' | 'closed' } | {
  state: 'paid'
  deposit: string
  accessibility: string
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
  const accessibility = env.RXDP_ACCESSIBILITY_OPTIONS?.trim()
  const requirements = env.RXDP_TOOL_REQUIREMENTS_AND_COSTS?.trim()
  if (!deposit || !/^https:\/\/(buy|book)\.stripe\.com\/[a-zA-Z0-9]{20,}$/.test(deposit.href) ||
    /test|fake|example|placeholder/i.test(deposit.pathname)) return { state: 'interest' }

  // Preview a reviewed hosted checkout locally without enabling production enrollment.
  if (process.env.NODE_ENV === 'development' && env.RXDP_PREVIEW_DEPOSIT === 'true')
    return { state: 'paid', deposit: deposit.href, accessibility: accessibility ?? '', requirements: requirements ?? '', cutoff }

  if (
    env.RXDP_ENROLLMENT_STATE !== 'paid' || env.RXDP_CHECKOUT_READY !== 'true' ||
    !accessibility || !requirements || env.RXDP_STRIPE_MODE !== 'live' ||
    !/^plink_[A-Za-z0-9]+$/.test(env.RXDP_STRIPE_DEPOSIT_LINK_ID ?? '') ||
    !env.RXDP_STRIPE_WEBHOOK_SECRET?.startsWith('whsec_') || !env.NEXT_PUBLIC_SUPABASE_URL ||
    !env.SUPABASE_SERVICE_ROLE_KEY || !env.RESEND_API_KEY || !env.EMAIL_FROM_RESEARCH) return { state: 'interest' }
  return { state: 'paid', deposit: deposit.href, accessibility, requirements, cutoff }
}
