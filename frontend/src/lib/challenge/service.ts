import { createClient } from '@supabase/supabase-js'
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

export function mode() {
  if (process.env.CHALLENGE_PAUSED === 'true') return 'disabled'
  const m = process.env.CHALLENGE_DELIVERY_MODE
  if (m === 'test') return m
  if (m === 'live' && process.env.NODE_ENV === 'production' && process.env.RAILWAY_ENVIRONMENT_NAME === 'production') return m
  return 'disabled'
}
export const allowlist = () => (process.env.CHALLENGE_TEST_EMAILS || '').toLowerCase().split(',').map(x=>x.trim()).filter(Boolean)
export function required(name:string) {
  const value = process.env[name]?.trim()
  if (!value) throw new Error('Missing configuration: '+name)
  return value
}
const boundedFetch: typeof fetch = (url, options) => fetch(url, {...options, cache:'no-store',signal:AbortSignal.timeout(8000)})
export async function rpc<T>(op:string,p:Record<string,unknown>):Promise<T> {
  const jwt = required('SUPABASE_CHALLENGE_SERVICE_KEY')
  const db = createClient(required('NEXT_PUBLIC_SUPABASE_URL'),process.env.SUPABASE_PUBLISHABLE_KEY || required('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY'),{
    accessToken:async()=>jwt, global:{fetch:boundedFetch},
  })
  const {data,error} = await db.rpc('challenge_'+op,{p})
  if (error) throw new Error('Challenge database operation failed: '+op)
  return data as T
}
function key(purpose:string) {
  const secret = required('CHALLENGE_TOKEN_SECRET')
  if (secret.length<32) throw new Error('Invalid token configuration')
  return createHmac('sha256',secret).update(purpose).digest()
}
export function sign(id:string,purpose:string) {
  return id+'.'+createHmac('sha256',key(purpose)).update(id).digest('base64url')
}
export function verify(token:string,purpose:string) {
  if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\.[A-Za-z0-9_-]{43}$/.test(token)) return null
  const id = token.split('.')[0]
  return timingSafeEqual(Buffer.from(token),Buffer.from(sign(id,purpose))) ? id : null
}
export const hash = (s:string) => createHash('sha256').update(s).digest('hex')
export function seal(body:string) {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm',key('outbox'),iv)
  const encrypted = Buffer.concat([cipher.update(body,'utf8'),cipher.final()])
  return Buffer.concat([iv,cipher.getAuthTag(),encrypted]).toString('base64')
}
export function open(payload:string) {
  const bytes = Buffer.from(payload,'base64')
  const cipher = createDecipheriv('aes-256-gcm',key('outbox'),bytes.subarray(0,12))
  cipher.setAuthTag(bytes.subarray(12,28))
  return Buffer.concat([cipher.update(bytes.subarray(28)),cipher.final()]).toString('utf8')
}
