import { Resend } from 'resend'
import { rpc, required } from '@/lib/challenge/service'
export async function POST(request:Request) {
  const id=request.headers.get('svix-id') || ''
  let event
  try {
    event=new Resend(required('RESEND_API_KEY')).webhooks.verify({payload:await request.text(),
      headers:{id,timestamp:request.headers.get('svix-timestamp') || '',signature:request.headers.get('svix-signature') || ''},
      webhookSecret:required('RESEND_WEBHOOK_SECRET')})
  } catch {return new Response(null,{status:400})}
  if (!('email_id' in event.data)) return new Response(null,{status:204})
  const events:Record<string,string>={'email.delivered':'delivered','email.complained':'complaint','email.delivery_delayed':'delayed',
    'email.failed':'failed','email.suppressed':'suppressed','email.sent':'accepted'}
  const kind=event.type==='email.bounced' ? (event.data.bounce.type.toLowerCase()==='permanent'?'permanent_bounce':'bounce') : events[event.type]
  if (!kind) return new Response(null,{status:204})
  try {
    await rpc('event',{id,provider:event.data.email_id,at:event.created_at,event:kind,job:'tags' in event.data ? event.data.tags?.challenge_job : undefined})
    return new Response(null,{status:204})
  } catch {return new Response(null,{status:503})}
}
