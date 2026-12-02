import assert from 'node:assert/strict'
import { before, after, test } from 'node:test'
import { readFile } from 'node:fs/promises'
import { randomUUID, createHmac } from 'node:crypto'
import { PGlite } from '@electric-sql/pglite'
import { act } from '../src/lib/challenge/actions'
import { dispatch, run } from '../src/lib/challenge/dispatch'
import { schedule, edition } from '../src/lib/challenge/schedule'
import { sign } from '../src/lib/challenge/service'
import { POST as webhook } from '../src/app/api/challenge/webhook/route'

const db = new PGlite()
const realFetch = global.fetch
const email = 'test@example.test'
const mockTime = Date.parse('2026-12-05T17:00:00Z')
const originalNow = Date.now
const tomorrow = () => new Date(mockTime+86400000).toISOString()
let outage=false, dropResponse=false, unsubscribed=false
const sends:{body:string;key:string;id:string}[]=[]
async function call(op:string,p:Record<string,unknown>) {
  const res=await db.query<{value:unknown}>('select public.challenge_'+op+'($1::jsonb) as value',[JSON.stringify(p)])
  return res.rows[0].value
}
async function scalar(sql:string) {
  return (await db.query<{v:string}>(sql)).rows[0].v
}
before(async()=>{
  Object.assign(process.env,{NEXT_PUBLIC_SUPABASE_URL:'https://db.example.test',SUPABASE_PUBLISHABLE_KEY:'test',
    SUPABASE_CHALLENGE_SERVICE_KEY:'test',RESEND_API_KEY:'test',CHALLENGE_TOKEN_SECRET:'x'.repeat(36),
    CHALLENGE_DELIVERY_MODE:'test',CHALLENGE_TEST_EMAILS:email,CHALLENGE_PAUSED:'false',
    EMAIL_FROM_RESEARCH:'sender@example.test',MAILING_ADDRESS:'Fixture address',RESEND_WEBHOOK_SECRET:'whsec_'+Buffer.from('test secret').toString('base64')})
  await db.exec('create role anon; create role authenticated; create role authenticator; create role service_role; create table public.job_alert_subscribers(email text,status text);')
  await db.exec(`create table public.academy_contact_permissions(email text, purpose text check(purpose in ('community','project_followup')),
    version text, source_page text, granted_at timestamptz, withdrawn_at timestamptz, primary key(email,purpose,version));`)
  await db.exec(await readFile('../lms/supabase/migrations/00029_challenge_delivery.sql','utf8'))
  await db.exec('update challenge.settings set test_enabled=true,live_enabled=true')
  Date.now=()=>mockTime
  global.fetch=async(input,options)=>{
    const url=new URL(String(input))
    if(url.hostname==='db.example.test') {
      if(outage) return Response.json({code:'XX000',message:'fixture'},{status:500})
      const op=url.pathname.split('challenge_')[1]
      const {p}=JSON.parse(String(options?.body))
      // Use actual database time in the isolated database, independent of the campaign's year.
      if(p.end) p.end=tomorrow()
      return Response.json(await call(op,p))
    }
    if(url.pathname.startsWith('/contacts/')) return Response.json({unsubscribed})
    assert.equal(url.href,'https://api.resend.com/emails')
    const key=new Headers(options?.headers).get('idempotency-key')!
    const id=sends.find(s=>s.key===key)?.id || randomUUID()
    sends.push({key,body:String(options?.body),id})
    if(dropResponse) throw new Error('Connection closed after acceptance')
    return Response.json({id})
  }
})
after(async()=>{global.fetch=realFetch;Date.now=originalNow;await db.close()})
async function submit(kind:'signup'|'confirm'|'unsubscribe',fields:Record<string,string>) {
  const response=await act(new Request('https://example.test',{method:'POST',body:new URLSearchParams(fields)}),kind)
  return new URL(response.headers.get('location')!, 'https://example.test').searchParams.get('status')
}
test('New York release and end-of-day boundaries include Day 12',()=>{
  assert.equal(schedule[0].releaseAt,'2026-12-01T14:00:00Z')
  assert.equal(schedule[11].expiresAt,'2026-12-13T05:00:00Z')
})
test('private tables and privileged RPCs reject anonymous and authenticated access',async()=>{
  for(const role of ['anon','authenticated']){
    await db.exec('set role '+role)
    await assert.rejects(db.exec('select * from challenge.contacts'),/permission denied/)
    await assert.rejects(db.exec("select public.challenge_claim('{}')"),/permission denied/)
    await db.exec('reset role')
  }
})
test('persistent signup, expiry, cooldown, activation and late eligibility',async()=>{
  assert.equal(await submit('signup',{email:'no'}),'invalid')
  outage=true
  assert.equal(await submit('signup',{email}),'error')
  outage=false
  assert.equal(await submit('signup',{email:'outside@example.test'}),'error')
  assert.equal(await submit('signup',{email,rxdp_opt_in:'on'}),'requested')
  assert.equal(await submit('signup',{email}),'requested')
  assert.equal(sends.length,1)
  const tokenId=await scalar('select id as v from challenge.confirmations')
  const token=sign(tokenId,'confirm')
  await db.exec("update challenge.confirmations set expires_at=now()-interval '1 second'")
  assert.equal(await submit('confirm',{token}),'invalid')
  await db.exec("update challenge.confirmations set expires_at=now()+interval '1 day'")
  assert.equal(await submit('confirm',{token}),'confirmed')
  assert.equal(await submit('confirm',{token}),'already')
  assert.equal(await submit('signup',{email}),'requested')
  assert.equal(sends.length,2)
  assert.match(JSON.parse(sends[1].body).text,/Start with Day 5/)
  assert.equal(await scalar('select purpose as v from public.academy_contact_permissions'),'rxdp_updates')
  const dates=await db.query<{v:string;snapshot:string}>("select activated_at as v, activated_at - interval '1 minute' as snapshot from challenge.subscriptions")
  const release=dates.rows[0].snapshot
  const editionPoll={mode:'test',edition,allowlist:[email],schedule:[{number:5,releaseAt:release,expiresAt:tomorrow()}]}
  assert.equal(await call('poll',editionPoll),0)
  assert.ok(await scalar('select rxdp_consented_at as v from challenge.contacts'))
  // Advance relative to activation for the next release, without altering actual campaign dates.
  await db.exec("update challenge.subscriptions set activated_at=now()-interval '2 hours'")
  assert.equal(await call('poll',{...editionPoll,schedule:[{number:6,releaseAt:release,expiresAt:tomorrow()}]}),1)
  assert.equal(await call('poll',{...editionPoll,schedule:[{number:6,releaseAt:release,expiresAt:tomorrow()}]}),0)
})
test('concurrent callers, uncertain acceptance, immutable retry and early webhook reconciliation',async()=>{
  dropResponse=true
  const concurrent=await Promise.all([dispatch(),dispatch()])
  assert.deepEqual(concurrent.sort(),['dispatch_uncertain','empty'])
  const first=sends.at(-1)!
  assert.match(JSON.parse(first.body).subject,/Day 6 of 12/)
  const at=await scalar("select first_attempt_at::text as v from challenge.jobs where kind='daily'")
  await db.exec("update challenge.jobs set retry_at=now() where kind='daily'")
  dropResponse=false
  await call('event',{id:'early',event:'delivered',provider:first.id,at:new Date().toISOString()})
  assert.equal(await dispatch(),'accepted')
  assert.deepEqual(first,sends.at(-1))
  assert.equal(await scalar("select first_attempt_at::text as v from challenge.jobs where kind='daily'"),at)
  assert.equal(await scalar("select state as v from challenge.jobs where kind='daily'"),'delivered')
  assert.equal(await dispatch(),'empty')
})
async function queueDay(n:number) {
  await call('poll',{mode:'test',edition,allowlist:[email],schedule:[{number:n,releaseAt:new Date(mockTime-3000).toISOString(),expiresAt:tomorrow()}]})
}
test('expired and uncertain work, mode isolation, global and edition preferences',async()=>{
  await queueDay(7)
  await db.exec("update challenge.jobs set state='claimed',first_attempt_at=now()-interval '25 hours' where day=7")
  await queueDay(8)
  assert.equal(await scalar('select state as v from challenge.jobs where day=7'),'quarantined')
  await db.exec("update challenge.jobs set expires_at=now()-interval '1 minute' where day=8")
  await queueDay(9)
  assert.equal(await scalar('select state as v from challenge.jobs where day=8'),'expired')
  process.env.CHALLENGE_TEST_EMAILS=''
  assert.equal(await dispatch(),'empty')
  process.env.CHALLENGE_TEST_EMAILS=email
  process.env.CHALLENGE_DELIVERY_MODE='live'
  process.env.RAILWAY_ENVIRONMENT_NAME='preview'
  assert.deepEqual(await run(),{mode:'disabled',sent:0})
  process.env.CHALLENGE_DELIVERY_MODE='disabled'
  assert.equal(await dispatch(),'disabled')
  process.env.CHALLENGE_DELIVERY_MODE='test'
  unsubscribed=true
  assert.equal(await dispatch(),'global_unsubscribe')
  unsubscribed=false
  await queueDay(10)
  const sub=await scalar('select id as v from challenge.subscriptions')
  const token=sign(sub,'unsubscribe')
  assert.equal(await submit('unsubscribe',{token}),'unsubscribed')
  assert.equal(await submit('unsubscribe',{token}),'unsubscribed')
  assert.equal(await dispatch(),'empty')
  await db.exec("update challenge.confirmations set created_at=now()-interval '1 hour'")
  assert.equal(await submit('signup',{email}),'requested')
  assert.equal(await scalar('select status as v from challenge.subscriptions'),'pending')
  const tokenId=await scalar('select id as v from challenge.confirmations order by generation desc limit 1')
  assert.equal(await submit('confirm',{token:sign(tokenId,'confirm')}),'confirmed')
  assert.ok(await scalar('select rxdp_consented_at as v from challenge.contacts'))
  assert.equal(await scalar("select count(*)::text as v from challenge.jobs where kind='welcome'"),'2')
})
test('signed webhook rejects invalid signatures, deduplicates and preserves permanent suppression',async()=>{
  const provider=sends[0].id
  async function signed(id:string,type:string,valid=true) {
    const at=Math.floor(Date.now()/1000)
    const body=JSON.stringify({type,created_at:new Date().toISOString(),data:{email_id:provider}})
    const signature=createHmac('sha256','test secret').update(id+'.'+at+'.'+body).digest('base64')
    return webhook(new Request('https://example.test',{method:'POST',body,headers:{
      'svix-id':id,'svix-timestamp':String(at),'svix-signature':'v1,'+(valid?signature:'invalid')}}))
  }
  assert.equal((await signed('e1','email.complained',false)).status,400)
  assert.equal((await signed('e1','email.complained')).status,204)
  assert.equal((await signed('e1','email.complained')).status,204)
  assert.equal((await signed('e2','email.delivered')).status,204)
  assert.equal(await scalar("select count(*)::text as v from challenge.receipts where event_id='e1'"),'1')
  assert.equal(await scalar('select status as v from challenge.subscriptions'),'suppressed')
  assert.equal(await dispatch(),'empty')
  Date.now=()=>Date.parse(schedule[11].releaseAt)
  assert.equal(await submit('signup',{email}),'ended')
})
