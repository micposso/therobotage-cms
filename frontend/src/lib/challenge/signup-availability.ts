import 'server-only'
import { edition } from './schedule'
import { allowlist, mode, rpc } from './service'

export async function signupAvailable() {
  const lane = mode()
  if (lane === 'disabled' || (lane === 'test' && !allowlist().length)) return false
  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM_RESEARCH ||
      !process.env.MAILING_ADDRESS || !process.env.RESEND_WEBHOOK_SECRET ||
      (process.env.CHALLENGE_TOKEN_SECRET || '').length < 32) return false
  try {
    return await rpc<boolean>('available', { edition, mode: lane })
  } catch {
    return false
  }
}
