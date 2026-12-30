'use client'

import { createContext, useCallback, useContext, useSyncExternalStore, type ReactNode } from 'react'
import type { Enrollment } from '@/lib/rxdp-enrollment'
import { rpdpProgram } from '@/lib/certifications'
import { uiText } from '@/lib/i18n/messages'
import type { Locale } from '@/lib/i18n/routing'
import {
  formatRpdpTuition, rpdpFoundingPrices, isRpdpPromotionActive, rpdpAudiences, rpdpCampaign,
  rpdpNoSeat, rpdpPrices, type RpdpQuery,
} from '@/lib/rpdp-registration'
import AccessForm from '../../access/AccessForm'
import cohort from '@/components/FoundingCohort/FoundingCohort.module.css'
import certification from '@/components/Certification/Certification.module.css'
import styles from './RpdpPage.module.css'

const Checkout = createContext<Enrollment>({ state: 'interest' })
const OfferActive = createContext(false)
const foundingLabel = 'Join the list for founding tuition'
const generalLabel = 'Request enrollment details'
const foundingTerms = 'Registered by December 4, 2026 at 11:59 p.m. ET? Your founding rate lasts seven days after your complete invitation arrives, subject to availability. If your December 1–4 confirmation shows standard tuition, email hello@therobotage.com before paying.'
const seats = '16 seats total · 11 paid and 5 fellowship seats'
export const rpdpSignup = 'founding-cohort-list'

function subscribeToOfferClock(update: () => void, cutoff?: number | null) {
  let timer: number
  const sync = () => {
    window.clearTimeout(timer)
    const now = Date.now()
    const deadlines = [Date.parse(rpdpCampaign.startsAt), Date.parse(rpdpCampaign.endsBefore)]
    if (cutoff) deadlines.push(cutoff)
    const next = deadlines.filter(time => time > now).sort((a, b) => a - b)[0]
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

export function RpdpOfferState({ active, enrollment, children }: { active: boolean; enrollment: Enrollment; children: ReactNode }) {
  // The clock updates display only. The database decides eligibility when accepting a submission.
  const cutoff = enrollment.state === 'paid' ? enrollment.cutoff : null
  const subscribe = useCallback((update: () => void) => subscribeToOfferClock(update, cutoff), [cutoff])
  const current = useSyncExternalStore(subscribe, isRpdpPromotionActive, () => active)
  const closed = useSyncExternalStore(subscribe, () => cutoff !== null && Date.now() >= cutoff, () => false)
  return <Checkout.Provider value={closed ? { state: 'closed' } : enrollment}><OfferActive.Provider value={active && current}>{children}</OfferActive.Provider></Checkout.Provider>
}

export function RpdpSignupLink({ locale, placement }: { locale: Locale; placement: 'hero' | 'mobile' }) {
  const { state } = useContext(Checkout)
  return <a className={cohort.cta} href={`#${rpdpSignup}`} data-rpdp-cta={placement}>
    {uiText(state === 'closed' ? 'Enrollment closed' : state === 'paid' ? 'Reserve a paid seat · February 9' : generalLabel, locale)}
  </a>
}

export function RpdpOfferPanel({ locale, source, query }: { locale: Locale; source: string; query: RpdpQuery }) {
  const active = useContext(OfferActive)
  const t = (text: string) => uiText(text, locale)
  const enrollment = useContext(Checkout)
  const label = active ? foundingLabel : generalLabel
  const title = enrollment.state === 'paid' ? 'Reserve a paid seat · February 9' : enrollment.state === 'closed' ? 'Enrollment closed' : 'February 9, 2027 cohort'

  return <aside id={rpdpSignup} tabIndex={-1} aria-labelledby="rpdp-signup-title" className={styles.signup}>
    <h2 id="rpdp-signup-title" className={certification.courseTitle}>{t(title)}</h2>
    <p className={styles.pitch}>{t('One portfolio case study. Three individual reviews with Michael Posso.')}</p>
    <p className={styles.formNote}>{t('8 Tuesdays · 7:30–10 p.m. ET')}</p>
    <dl className={styles.prices}>
      {rpdpAudiences.map(audience => <div key={audience}>
        <dt>{t(audience === 'professional' ? 'Professional' : 'Student')}</dt>
        <dd><strong>{formatRpdpTuition(rpdpPrices[audience], locale)}</strong></dd>
      </div>)}
    </dl>
    {enrollment.state === 'interest' && <p className={styles.formNote}>{t('Get details by email. No charge or seat reservation.')}</p>}
    {enrollment.state === 'paid' && <p>{t(rpdpProgram.calendar)}</p>}
    {enrollment.state === 'paid' && <>
      <p>{enrollment.paymentDetails}</p>
      <p>{enrollment.requirements}</p>
      <p>{enrollment.accessibility}</p>
      <p><a href={enrollment.terms}>{t('Enrollment terms and refund policy')}</a></p>
      <p>{t('Public checkout uses standard tuition. Eligible participants receive private enrollment instructions.')}</p>
      {enrollment.tiers.map(({ audience, stripe, paypal }) => <div key={audience}>
        <h3>{t(audience === 'student' ? 'Student' : 'Professional')}</h3>
        {stripe && <p><a className={cohort.cta} href={stripe}>{t('Reserve a paid seat · February 9')} · {t(audience === 'student' ? 'Student' : 'Professional')} · Stripe</a></p>}
        {paypal && <p><a className={cohort.cta} href={paypal}>{t('Reserve a paid seat · February 9')} · {t(audience === 'student' ? 'Student' : 'Professional')} · PayPal</a></p>}
      </div>)}
      <details><summary>{t('Optional project permission')}</summary><AccessForm interest="project_followup" source={source} locale={locale} buttonLabel="Save permission" /></details>
    </>}
    {(enrollment.state === 'interest' || (enrollment.state === 'paid' && (active || enrollment.tiers.length < rpdpAudiences.length))) && <AccessForm locale={locale} interest="rpdp" buttonLabel={label} rpdp={{ source, query }} />}
    <details className={styles.offerDetails}>
      <summary>{t('Class dates and refund policy')}</summary>
      <p>{t(rpdpProgram.calendar)}</p>
      {enrollment.state === 'interest' && <p>{t('Deposit and balance deadlines will be confirmed before payment.')}</p>}
      <a href="/learn/rxdp/refund-policy">{t('Full refund through February 8, 2027 at 11:59 p.m. ET. Read the terms.')}</a>
    </details>
    <details className={styles.offerDetails}>
      <summary>{t('Discounts and fellowships')}</summary>
      <p>{t('Student tuition requires proof of enrollment.')}</p>
      <p>{t('Founding community rate')} · {t('Professional')} {formatRpdpTuition(rpdpFoundingPrices.professional, locale)} · {t('Student')} {formatRpdpTuition(rpdpFoundingPrices.student, locale)}</p>
      <p>{t('Community rates are for career-panel registrants, expressed-interest contacts, RXD-paper downloaders and eligible founding-list members. Discounts cannot be combined.')}</p>
      <p>{t(foundingTerms)}</p>
      <p>{t(seats)}</p>
      <p>{t('Selected career-panel participants may receive a fellowship invitation. Email us for updates on how to apply.')} <a href="mailto:hello@therobotage.com?subject=RXDP%20fellowship">hello@therobotage.com</a></p>
    </details>
  </aside>
}

export function RpdpOfferFaqCopy({ locale, part }: { locale: Locale; part: 'question' | 'answer' }) {
  const enrollment = useContext(Checkout)
  const t = (text: string) => uiText(text, locale)
  if (part === 'question') return t(enrollment.state === 'closed' ? 'Is enrollment closed?' : enrollment.state === 'paid'
    ? 'How do I enroll and when does the cohort meet?' : 'Is enrollment open, and what does joining the list secure?')
  return <><p>{enrollment.state === 'paid' ? t(rpdpProgram.calendar) : t(enrollment.state === 'closed'
    ? 'Enrollment for this live cohort is closed.' : 'Request enrollment details to get instructions by email when paid registration opens.')}</p>
    {enrollment.state === 'paid' && <p>{t('Public checkout uses standard tuition. Eligible participants receive private enrollment instructions.')}</p>}
    <p>{t(foundingTerms)}</p>
    <p>{t('Email hello@therobotage.com by February 8, 2027 at 11:59 p.m. ET for a full refund. Fellowship application details are pending. Contact us for updates or to discuss accessibility needs before paying.')}</p>
    <p>{t(rpdpNoSeat)}</p>
    <p>{t(seats)}</p></>
}

export function RxdpCommunity({ locale, source }: { locale: Locale; source: string }) {
  return <section aria-labelledby="rxdp-community-title">
    <h2 id="rxdp-community-title" className={certification.courseTitle}>{uiText('TheRobotAge Community', locale)}</h2>
    <p>{uiText('A community for professionals exploring how their skills can contribute to robotics. Examine robot experiences, share projects, and learn from practitioners through email updates and a monthly online session.', locale)}</p>
    <p>{uiText('Join independently of course enrollment or general marketing updates.', locale)}</p>
    <AccessForm interest="community" locale={locale} source={source} buttonLabel="Join the community" />
  </section>
}
