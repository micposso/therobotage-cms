import { randomUUID } from 'node:crypto'
import { message, type Job } from './email'
import { allowlist, hash, mode, open, required, rpc, seal } from './service'
import { edition, schedule } from './schedule'

async function provider(path:string, options:RequestInit={}) {
  return fetch('https://api.resend.com'+path,{...options,cache:'no-store',signal:AbortSignal.timeout(8000),
    headers:{Authorization:'Bearer '+required('RESEND_API_KEY'),...options.headers}})
}
function retryDelay(response:Response|undefined,attempts:number) {
  const after = response?.headers.get('retry-after')
  const seconds = after && !Number.isNaN(Number(after)) ? Number(after) : after ? (Date.parse(after)-Date.now())/1000 : 0
  return Math.ceil(Math.max(Number.isFinite(seconds) ? seconds : 0,Math.min(3600,30*2**Math.min(8,attempts))))
}
export async function dispatch(jobId?:string) {
  const lane = mode()
  if (lane==='disabled') return 'disabled'
  const owner = randomUUID()
  const job = await rpc<Job|null>('claim',{job:jobId,owner,mode:lane,edition,allowlist:allowlist()})
  if (!job) return 'empty'
  const finish = async (state:string,reason:string,delay=0,providerId?:string) => {
    await rpc('finish',{job:job.id,owner,state,reason,delay,provider:providerId})
    return reason
  }
  let response:Response|undefined
  // Persist a complete, encrypted request before network dispatch. A lost
  // acceptance response always retries these exact bytes under the original key.
  try {
    if (lane==='test' && !allowlist().includes(job.email)) return finish('cancelled','not_allowlisted')
    response = await provider('/contacts/'+encodeURIComponent(job.email))
    if (response.ok) {
      const contact = await response.json()
      if (contact.unsubscribed===true) return finish('cancelled','global_unsubscribe')
      if (contact.unsubscribed!==false) return finish('queued','unknown_preference',300)
    } else if (response.status!==404) {
      return finish('queued','contact_lookup_'+response.status,retryDelay(response,job.attempts))
    }
    const body = job.payload ? open(job.payload) : JSON.stringify(message(job))
    const saved = await rpc<string|null>('prepare',{job:job.id,owner,payload:job.payload || seal(body),hash:hash(body)})
    if (!saved) return 'ineligible'
    response = await provider('/emails',{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':job.logical_key},body:open(saved)})
    if (response.ok) {
      const {id} = await response.json()
      if (typeof id!=='string' || !id) throw new Error('Missing provider id')
      return finish('accepted','accepted',0,id)
    }
    if (response.status===409) {
      const {name} = await response.json()
      if (name!=='concurrent_idempotent_requests') return finish('quarantined','idempotency_conflict')
    } else if (![408,425,429].includes(response.status) && response.status<500) {
      return finish('failed','provider_'+response.status)
    }
    return finish('queued','provider_'+response.status,retryDelay(response,job.attempts))
  } catch {
    return finish('queued','dispatch_uncertain',retryDelay(response,job.attempts))
  }
}

export async function run() {
  const lane = mode()
  if (lane==='disabled') return {mode:'disabled',sent:0}
  const inserted = await rpc<number>('poll',{mode:lane,allowlist:allowlist(),edition,schedule})
  const deadline = Date.now()+240_000
  const counts:Record<string,number> = {}
  for (let i=0;i<100 && Date.now()<deadline;i++) {
    const result = await dispatch()
    if (result==='empty') break
    counts[result]=(counts[result]||0)+1
    if (result.includes('429') || result==='dispatch_uncertain') break
    await new Promise(resolve=>setTimeout(resolve,1100))
  }
  return {mode:lane,inserted,counts}
}
