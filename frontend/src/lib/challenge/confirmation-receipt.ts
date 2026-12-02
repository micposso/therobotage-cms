import { sign, verify } from './service'

export const confirmationCookie = 'rxd_challenge_confirmed'
export const receiptLifetimeSeconds = 120
const minute = 60_000

// Purpose and time bucket are covered by the MAC. The UUID is random and
// identifies only this redirect. Analytics receives neither the cookie nor ID.
export function issueReceipt(nonce: string, now = Date.now()) {
  const bucket = Math.floor(now / minute)
  return bucket + ':' + sign(nonce, 'confirmed-redirect/' + bucket)
}

export function validReceipt(value: string | undefined, now = Date.now()) {
  if (!value || !/^\d{8,12}:[a-z0-9._-]+$/i.test(value)) return false
  const [bucket, token] = value.split(':')
  const age = now - Number(bucket) * minute
  if (age < 0 || age > receiptLifetimeSeconds * 1000) return false
  if ((process.env.CHALLENGE_TOKEN_SECRET || '').length < 32) return false
  return Boolean(verify(token, 'confirmed-redirect/' + bucket))
}
