'use client'

import { createContext, useContext, useSyncExternalStore, type ReactNode } from 'react'
import { rpdpProgram } from '@/lib/certifications'
import { uiText } from '@/lib/i18n/messages'
import type { Locale } from '@/lib/i18n/routing'
import {
  formatRpdpTuition, rpdpFoundingPrices, isRpdpPromotionActive, rpdpAudiences, rpdpCampaign,
  rpdpInvitationWindow, rpdpNoSeat, rpdpPrices, type RpdpQuery,
} from '@/lib/rpdp-registration'
import type { rxdpCheckout } from '@/lib/rxdp-checkout'
import AccessForm from '../../access/AccessForm'
import cohort from '@/components/FoundingCohort/FoundingCohort.module.css'
import certification from '@/components/Certification/Certification.module.css'
import styles from './RpdpPage.module.css'

const OfferActive = createContext(false)
const foundingLabel = 'Join the Founding Cohort List'
const generalLabel = 'Join the February Cohort List'
export const rpdpSignup = 'founding-cohort-list'

function subscribeToOfferClock(update: () => void) {
  let timer: number
  const sync = () => {
    window.clearTimeout(timer)
    const now = Date.now()
    const next = [rpdpCampaign.startsAt, rpdpCampaign.endsBefore].map(Date.parse).find(time => time > now)
    if (next !== undefined) timer = window.setTimeout(sync, Math.min(next - now, 2_147_483_647))
    update()
  }
  sync()
  window.addEventListener('pageshow', sync)
  window.addEventListener('focus', sync)
  document.addEventListener('visibilitychange', sync)
  return () => {
    window.clearTimeout(timer)
    window.removeEventListener('pageshow', sync)
    window.removeEventListener('focus', sync)
    document.removeEventListener('visibilitychange', sync)
  }
}

export function RpdpOfferState({ active, children }: { active: boolean; children: ReactNode }) {
  // The clock updates display only. The database decides eligibility when accepting a submission.
  const current = useSyncExternalStore(subscribeToOfferClock, isRpdpPromotionActive, () => active)
  return <OfferActive.Provider value={active && current}>{children}</OfferActive.Provider>
}

export function RpdpSignupLink({ locale, placement }: { locale: Locale; placement: 'hero' | 'mobile' }) {
  const active = useContext(OfferActive)
  return <a className={cohort.cta} href={`#${rpdpSignup}`} data-rpdp-cta={placement}>
    {uiText(active ? 'Get the Founding Rate' : generalLabel, locale)}
  </a>
}

export function RpdpOfferPanel({ locale, source, query, checkout }: { locale: Locale; source: string; query: RpdpQuery; checkout: ReturnType<typeof rxdpCheckout> }) {
  const active = useContext(OfferActive)
  const t = (text: string) => uiText(text, locale)
  const label = active ? foundingLabel : generalLabel

  return <aside id={rpdpSignup} tabIndex={-1} aria-labelledby="rpdp-signup-title" className={styles.signup}>
    <h2 id="rpdp-signup-title" className={certification.courseTitle}>{t(label)}</h2>
    <p className={styles.formNote}>{t('Target start')} · {t(rpdpProgram.targetStart)}</p>
    {active && <p className={styles.promotion}>{t('Save $100 professional / $51 student with founding tuition')}</p>}
    <dl className={`${cohort.pricing} ${styles.prices}`}>
      {rpdpAudiences.map(audience => <div key={audience}>
        <dt><strong>{t(audience === 'professional' ? 'Professional' : 'Student')}{audience === 'student' && '*'}</strong></dt>
        {active && <dd className={cohort.priceMeta}>{t('Founding tuition')} <strong>{formatRpdpTuition(rpdpFoundingPrices[audience], locale)}</strong></dd>}
        <dd className={cohort.priceMeta}>{t('Planned standard tuition')} <span className={styles.standardPrice}>{formatRpdpTuition(rpdpPrices[audience], locale)}</span></dd>
      </div>)}
    </dl>
    <p className={`${styles.formNote} ${styles.enrollmentFootnote}`}>* {t('Proof of enrollment required.')}</p>
    {checkout.ready ? <section aria-label={t('Paid enrollment')}>
      <p>{t('Standard tuition checkout. If you have a preserved founding offer, use your individual enrollment invitation to retain your recorded rate.')}</p>
      <p><a href={checkout.detailsUrl!}>{t('Confirmed enrollment details')}</a> · <a href={checkout.termsUrl!}>{t('Enrollment terms')}</a></p>
      {rpdpAudiences.map(audience => <p key={audience}>
        <strong>{t(audience === 'professional' ? 'Professional' : 'Student')}</strong>{' · '}
        <a href={`/learn/rxdp/checkout/stripe?audience=${audience}`}>{t('Continue to Stripe')}</a>{' · '}
        <a href={`/learn/rxdp/checkout/paypal?audience=${audience}`}>{t('Continue to PayPal')}</a>
      </p>)}
    </section> : <p className={styles.formNote}>{t('Paid enrollment is not open. Register your interest below; no payment is collected.')}</p>}
    <AccessForm locale={locale} interest="rpdp" buttonLabel={label} rpdp={{ source, query }} />
  </aside>
}

export function RpdpOfferFaqCopy({ locale, part }: { locale: Locale; part: 'question' | 'answer' }) {
  const active = useContext(OfferActive)
  const t = (text: string) => uiText(text, locale)
  if (part === 'question') return t(active ? 'What does joining the founding list secure?' : 'What does joining the list secure?')
  const intlLocale = locale === 'es' ? 'es-US' : 'en-US'
  const finalMinute = Date.parse(rpdpCampaign.endsBefore) - 60_000
  const date = new Intl.DateTimeFormat(intlLocale, { dateStyle: 'long', timeZone: rpdpCampaign.timeZone }).format(finalMinute)
  const time = new Intl.DateTimeFormat(intlLocale, { timeStyle: 'short', timeZone: rpdpCampaign.timeZone })
    .format(finalMinute).replace('PM', 'p.m.')
  const terms = t(rpdpInvitationWindow).replace('{days}', String(rpdpCampaign.invitationDays))
  const facts = t('Paid cohort: maximum {capacity} participants, with up to {places} student-rate places. Includes {reviews} individual milestone reviews and final project assessment.')
    .replace('{capacity}', String(rpdpProgram.capacity))
    .replace('{reviews}', String(rpdpProgram.milestoneWeeks.length))
    .replace('{places}', String(rpdpProgram.studentPlaces))

  const deadline = t('Join by {date}, at {time} New York time to preserve the founding tuition for the {cohort} cohort.')
    .replace('{date}', date).replace('{time}', time).replace('{cohort}', t(rpdpProgram.targetStart))
  const registration = active ? `${deadline} ${terms}` : t('We’ll use your registration to share enrollment details for the February cohort.')
  return <><p>{registration}</p><p>{t(rpdpNoSeat)}</p><p>{facts}</p></>
}
