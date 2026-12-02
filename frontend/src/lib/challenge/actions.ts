import { basePath, edition, finalRelease } from './schedule'
import { allowlist, hash, mode, rpc, verify } from './service'
import { dispatch } from './dispatch'
import { utmFields } from '../rpdp-registration'
type Result = {status:string;job?:string}
const limitedText = (form:FormData,key:string) => String(form.get(key) || '').trim()
export async function signup(form:FormData,ip:string):Promise<Result> {
  if (Date.now()>=Date.parse(finalRelease)) return {status:'ended'}
  const email = limitedText(form,'email').toLowerCase()
  const name = limitedText(form,'first_name')
  if (form.get('company_website')) return {status:'requested'}
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length>254 || name.length>80) return {status:'invalid'}
  const lane = mode()
  if (lane==='disabled') return {status:'error'}
  if (lane==='test' && !allowlist().includes(email)) return {status:'error'}
  const utm = Object.fromEntries(utmFields.map(k=>[k,limitedText(form,k).slice(0,200)]).filter(([,v])=>v))
  return rpc<Result>('signup',{email,name,edition,mode:lane,end:finalRelease,source:form.get('source')==='hub'?'hub':'edition',
    rxdp:form.get('rxdp_opt_in')==='on',utm,ip:hash(ip+(process.env.JOB_ALERT_IP_SALT || ''))})
}
export async function act(request:Request,kind:'signup'|'confirm'|'unsubscribe') {
  const path = basePath+'/'+(kind==='signup'?edition:kind)
  let result:Result
  try {
    const form = await request.formData()
    if (kind==='signup') result=await signup(form,request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown')
    else {
      const id = verify(limitedText(form,'token'),kind)
      if (!id) result={status:'invalid'}
      else if (kind==='unsubscribe') result={status:await rpc('unsubscribe',{id}) ? 'unsubscribed':'invalid'}
      else result=await rpc('confirm',{id,mode:mode(),end:finalRelease})
    }
    if (result.job) await dispatch(result.job).catch(()=>console.error('Challenge job awaits scheduled retry'))
  } catch {result={status:'error'}}
  return new Response(null,{status:303,headers:{Location:path+'?status='+result.status+(kind==='signup'?'#signup':''),'Cache-Control':'no-store','Referrer-Policy':'no-referrer'}})
}
