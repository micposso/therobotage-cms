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
const foundingLabel = 'Join the Founding Cohort List'
const generalLabel = 'Join the February Cohort List'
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
  const active = useContext(OfferActive)
  const { state } = useContext(Checkout)
  return <a className={cohort.cta} href={`#${rpdpSignup}`} data-rpdp-cta={placement}>
    {uiText(state === 'closed' ? 'Enrollment closed' : state === 'paid' ? 'Enroll in RXDP' : active ? foundingLabel : generalLabel, locale)}
  </a>
}

export function RpdpOfferPanel({ locale, source, query }: { locale: Locale; source: string; query: RpdpQuery }) {
  const active = useContext(OfferActive)
  const t = (text: string) => uiText(text, locale)
  const enrollment = useContext(Checkout)
  const label = active ? foundingLabel : generalLabel
  const title = enrollment.state === 'paid' ? 'Enroll in RXDP' : enrollment.state === 'closed' ? 'Enrollment closed' : label

  return <aside id={rpdpSignup} tabIndex={-1} aria-labelledby="rpdp-signup-title" className={styles.signup}>
    <h2 id="rpdp-signup-title" className={certification.courseTitle}>{t(title)}</h2>
    <p className={styles.formNote}>{enrollment.state === 'paid' ? enrollment.schedule : <>{t('Start date')} · {t(rpdpProgram.startLabel)}</>}</p>
    {enrollment.state === 'interest' && <p className={styles.formNote}>{t('Enrollment launch target: Cyber Monday, November 30, 2026 (New York time).')}</p>}
    <dl className={`${cohort.pricing} ${styles.prices}`}>
      {rpdpAudiences.map(audience => <div key={audience}>
        <dt><strong>{t(audience === 'professional' ? 'Professional' : 'Student')}{audience === 'student' && '*'}</strong></dt>
        <dd className={cohort.priceMeta}>{t('Founding community rate')} <strong>{formatRpdpTuition(rpdpFoundingPrices[audience], locale)}</strong></dd>
        <dd className={cohort.priceMeta}>{t('Standard tuition')} <span className={styles.standardPrice}>{formatRpdpTuition(rpdpPrices[audience], locale)}</span></dd>
      </div>)}
    </dl>
    <p className={`${styles.formNote} ${styles.enrollmentFootnote}`}>* {t('Proof of enrollment required.')}</p>
    <p className={styles.formNote}>{t('Community rates are for career-panel registrants, expressed-interest contacts, RXD-paper downloaders and eligible founding-list members. Discounts cannot be combined.')}</p>
    <p className={styles.formNote}>{t('People who join by November 30, 2026 at 11:59 p.m. New York time preserve the founding rate for seven days after receiving a complete enrollment invitation, subject to capacity.')}</p>
    <p className={styles.formNote}>{t('Selected career-panel participants who demonstrated interest may receive a separate fellowship invitation.')}</p>
    {enrollment.state === 'paid' && <>
      <p>{enrollment.requirements}</p>
      <p><a href={enrollment.terms}>{t('Enrollment terms and refund policy')}</a></p>
      <p>{t('Public checkout uses standard tuition. Eligible participants receive private enrollment instructions.')}</p>
      {enrollment.tiers.map(({ audience, stripe, paypal }) => <div key={audience}>
        <h3>{t(audience === 'student' ? 'Student' : 'Professional')}</h3>
        {stripe && <p><a className={cohort.cta} href={stripe}>{t('Enroll in RXDP')} · {t(audience === 'student' ? 'Student' : 'Professional')} · Stripe</a></p>}
        {paypal && <p><a className={cohort.cta} href={paypal}>{t('Enroll in RXDP')} · {t(audience === 'student' ? 'Student' : 'Professional')} · PayPal</a></p>}
      </div>)}
      <details><summary>{t('Optional project permission')}</summary><AccessForm interest="project_followup" source={source} locale={locale} buttonLabel="Save permission" /></details>
    </>}
    {enrollment.state === 'interest' && <p className={styles.formNote}>{t(rpdpNoSeat)}</p>}
    {(enrollment.state === 'interest' || (enrollment.state === 'paid' && (active || enrollment.tiers.length < rpdpAudiences.length))) && <AccessForm locale={locale} interest="rpdp" buttonLabel={label} rpdp={{ source, query }} />}
    {enrollment.state === 'closed' && <p>{t('Enrollment for this live cohort is closed.')}</p>}
  </aside>
}

export function RpdpOfferFaqCopy({ locale, part }: { locale: Locale; part: 'question' | 'answer' }) {
  const enrollment = useContext(Checkout)
  const t = (text: string) => uiText(text, locale)
  if (part === 'question') return t(enrollment.state === 'closed' ? 'Is enrollment closed?' : enrollment.state === 'paid'
    ? 'How do I enroll and when does the cohort meet?' : 'Is enrollment open, and what does joining the list secure?')
  return <><p>{enrollment.state === 'paid' ? enrollment.schedule : t(enrollment.state === 'closed'
    ? 'Enrollment for this live cohort is closed.' : 'Interest registration is open. The cohort starts February 2, 2027. Session times will be shared before paid enrollment.')}</p>
    {enrollment.state === 'paid' && <p>{t('Public checkout uses standard tuition. Eligible participants receive private enrollment instructions.')}</p>}
    <p>{t('People who join by November 30, 2026 at 11:59 p.m. New York time preserve the founding rate for seven days after receiving a complete enrollment invitation, subject to capacity.')}</p>
    <p>{t(rpdpNoSeat)}</p>
    <p>{t('Paid cohort: maximum {capacity} participants, with up to {places} student-rate places. Includes {reviews} individual milestone reviews and final project assessment.')
      .replace('{capacity}', String(rpdpProgram.capacity)).replace('{places}', String(rpdpProgram.studentPlaces)).replace('{reviews}', String(rpdpProgram.milestoneWeeks.length))}</p></>
}

export function RxdpCommunity({ locale, source }: { locale: Locale; source: string }) {
  return <section aria-labelledby="rxdp-community-title">
    <h2 id="rxdp-community-title" className={certification.courseTitle}>{uiText('TheRobotAge Community', locale)}</h2>
    <p>{uiText('A community for professionals exploring how their skills can contribute to robotics. Examine robot experiences, share projects, and learn from practitioners through email updates and a monthly online session.', locale)}</p>
    <p>{uiText('Join independently of course enrollment or general marketing updates.', locale)}</p>
    <AccessForm interest="community" locale={locale} source={source} buttonLabel="Join the community" />
  </section>
}
