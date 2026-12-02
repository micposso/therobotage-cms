import { bulkEmailHtml, emailHtml, escapeHtml } from '../emailTemplate'
import { siteOverview } from '../site'
import { basePath, days, edition } from './schedule'
import { required, sign } from './service'

export type Job = {
  id:string; subscription:string; logical_key:string; email:string; token_id:string; snapshot:string
  expires_at:string; kind:'confirm'|'daily'|'welcome'; day:number; payload:string|null; attempts:number
}
export function message(j:Job) {
  const origin = siteOverview.url
  const hub = origin+basePath+'/'+edition
  const series = '12 Days of Robot Experience Design'
  const day = j.kind==='daily' ? days[j.day-1] : days.filter(d=>Date.parse(d.releaseAt)<=Date.parse(j.snapshot)).at(-1)
  const dayUrl = day ? hub+'/day-'+String(day.number).padStart(2,'0') : hub
  const unsubToken = sign(j.subscription,'unsubscribe')
  const preferences = origin+basePath+'/unsubscribe#token='+unsubToken
  let action = 'Open the challenge'
  let url = dayUrl
  let subject:string
  let paragraphs:string[]
  if (j.kind==='confirm') {
    subject = 'Confirm your '+edition+' challenge emails'
    url = origin+basePath+'/confirm#token='+sign(j.token_id,'confirm')
    action = 'Confirm my subscription'
    const expiry = new Intl.DateTimeFormat('en-US',{dateStyle:'medium',timeStyle:'short',timeZone:'America/New_York'}).format(new Date(j.expires_at))
    paragraphs = [`You requested the remaining ${edition} challenges in ${series}. Confirm by ${expiry} Eastern. If you did not request these emails, you can ignore this message.`]
  } else if (j.kind==='welcome') {
    subject = 'Welcome to '+series+' '+edition
    paragraphs = [day ? `Start with Day ${day.number}, “${day.title}”. Earlier briefs are in the archive.` :
      'Day 1 opens '+new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',dateStyle:'long',timeStyle:'short'}).format(new Date(days[0].releaseAt))+' Eastern.',
      'Try a two-minute response or spend 15–20 minutes on the exercise. No robot or coding required.']
  } else {
    if (!day) throw new Error('Invalid challenge day')
    subject = `Day ${day.number} of 12: ${day.title}`
    paragraphs = [day.scenario,day.question,'Take two minutes to respond, or 15–20 minutes for the optional exercise.']
  }
  const body = `<h1 style="font:400 24px Arial,sans-serif">${escapeHtml(subject)}</h1>`+
    paragraphs.map(line=>`<p style="font:15px/1.75 Georgia,serif">${escapeHtml(line)}</p>`).join('')+
    `<p><a style="display:inline-block;padding:14px 28px;background:#9b5152;color:white;font:14px Arial,sans-serif" href="${url}">${action}</a></p>`
  const recurring = j.kind!=='confirm'
  const address = recurring ? required('MAILING_ADDRESS') : ''
  return {
    from:required('EMAIL_FROM_RESEARCH'),to:[j.email],subject,
    html:recurring ? bulkEmailHtml(body+`<p><a href="${hub}">Browse the challenge archive</a></p>`,{unsubscribeUrl:preferences,reason:'You confirmed email updates for the '+edition+' edition.'}) : emailHtml(body),
    text:[subject,...paragraphs,action+' — '+url,...(recurring ? ['Archive — '+hub,'Unsubscribe from this edition — '+preferences,address] : []),'The Robot Age · therobotage.com'].join('\n\n'),
    ...(recurring ? {headers:{'List-Unsubscribe':'<'+origin+'/api/challenge/one-click?token='+unsubToken+'>','List-Unsubscribe-Post':'List-Unsubscribe=One-Click'}} : {}),
    tags:[{name:'challenge_job',value:j.id}],
  }
}
