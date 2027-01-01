'use client'

import { createContext, useCallback, useContext, useSyncExternalStore, type ReactNode } from 'react'
import type { Enrollment } from '@/lib/rxdp-enrollment'
import { trackRpdp } from '@/lib/rpdp-analytics'
import { uiText } from '@/lib/i18n/messages'
import type { Locale } from '@/lib/i18n/routing'
import {
  formatRpdpTuition, rpdpAudiences,
  rpdpPrices, type RpdpQuery,
} from '@/lib/rpdp-registration'
import AccessForm from '../../access/AccessForm'
import cohort from '@/components/FoundingCohort/FoundingCohort.module.css'
import certification from '@/components/Certification/Certification.module.css'
import styles from './RpdpPage.module.css'

const Checkout = createContext<Enrollment>({ state: 'interest' })
const ask = 'Ask about enrollment'
const fellowships = 'The five fellowships have a separate selection process. No deposit is required.'
const noSeat = 'Submitting the interest form does not reserve a seat.'

export const rpdpSignup = 'founding-cohort-list'

function subscribeToOfferClock(update: () => void, cutoff?: number | null) {
  let timer: number
  const sync = () => {
    window.clearTimeout(timer)
    const now = Date.now()
    if (cutoff && cutoff > now) timer = window.setTimeout(sync, Math.min(cutoff - now, 2_147_483_647))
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

export function RpdpOfferState({ enrollment, children }: { enrollment: Enrollment; children: ReactNode }) {
  const cutoff = enrollment.state === 'paid' ? enrollment.cutoff : null
  const subscribe = useCallback((update: () => void) => subscribeToOfferClock(update, cutoff), [cutoff])
  const closed = useSyncExternalStore(subscribe, () => cutoff !== null && Date.now() >= cutoff, () => false)
  return <Checkout.Provider value={closed ? { state: 'closed' } : enrollment}>{children}</Checkout.Provider>
}

export function RpdpSignupLink({ locale, placement }: { locale: Locale; placement: 'hero' | 'card' | 'faq' | 'mobile' }) {
  const enrollment = useContext(Checkout)
  const t = (text: string) => uiText(text, locale)
  if (placement === 'mobile') return <a className={cohort.cta} href={`#${rpdpSignup}`} data-rpdp-cta="mobile">
    {t('View tuition and enrollment')}
  </a>
  const label = t('Reserve my seat — $50 deposit')
  return <div className={styles.reserve}>
    {enrollment.state === 'paid'
      ? <a href={enrollment.deposit} target="_blank" rel="noopener noreferrer" className={cohort.cta} data-rpdp-cta={placement}
          onClick={() => trackRpdp(locale, { event: 'rpdp_reserve_cta_click', placement })}>{label}</a>
      : <button type="button" disabled className={cohort.cta}>{label}</button>}
    {placement === 'hero' && <a className={`${cohort.cta} ${styles.curriculumCta}`} href="#curriculum">{t('Explore the curriculum')}</a>}
    {enrollment.state !== 'paid' && <span>{t(enrollment.state === 'closed' ? 'Enrollment closed' : 'Deposits are not open yet.')}</span>}
    {placement !== 'hero' && <a href="/terms#rxdp">{t('Enrollment terms and refund policy')}</a>}
    {placement === 'faq' && <a href="#rxdp-interest" onClick={() => {
      const form = document.getElementById('rxdp-interest')?.closest('details')
      if (form) form.open = true
    }}>{t(ask)}</a>}
  </div>
}

export function RpdpOfferPanel({ locale, source, query, demo }: { locale: Locale; source: string; query: RpdpQuery; demo?: string }) {
  const t = (text: string) => uiText(text, locale)
  const enrollment = useContext(Checkout)
  const demoLabel = t('Join the free demo — January 19')
  return <aside id={rpdpSignup} tabIndex={-1} aria-labelledby="rpdp-signup-title" className={styles.signup}>
    <h2 id="rpdp-signup-title" className={certification.courseTitle}>{t('February 9, 2027 cohort')}</h2>
    <p>{t('8 live Tuesdays · 7:30–10 p.m. ET · 36 total learning hours')}</p>
    <p>{t('Founding cohort: 16 seats total — 11 paid and 5 fellowships.')}</p>
    <dl className={styles.prices}>
      {rpdpAudiences.map(audience => <div key={audience}>
        <dt>{t(audience === 'professional' ? 'Professional' : 'Eligible student')}</dt>
        <dd><strong>{formatRpdpTuition(rpdpPrices[audience], locale)}</strong></dd>
      </div>)}
    </dl>
    <RpdpSignupLink placement="card" locale={locale} />
    <div className={styles.offerDetails}>
      {demo ? <a href={demo} target="_blank" rel="noopener noreferrer">{demoLabel}</a> : <><strong>{demoLabel}</strong><p>{t('RSVP is not available yet.')}</p></>}
      <p>{t('January 19 and February 2, 2027 · 7:30 p.m. ET')}</p>
    </div>
    <details className={styles.offerDetails}>
      <summary id="rxdp-interest">{t(ask)}</summary>
      <p>{t(noSeat)}</p>
      <AccessForm locale={locale} interest="rpdp" buttonLabel={ask} rpdp={{ source, query }} />
    </details>
    {enrollment.state === 'paid' && <details><summary>{t('Optional project permission')}</summary><AccessForm interest="project_followup" source={source} locale={locale} buttonLabel="Save permission" /></details>}
  </aside>
}

export function RpdpOfferFaqCopy({ locale }: { locale: Locale }) {
  const t = (text: string) => uiText(text, locale)
  return <><p>{t(noSeat)}</p><p>{t(fellowships)}</p></>
}

export function RxdpCommunity({ locale, source }: { locale: Locale; source: string }) {
  return <section aria-labelledby="rxdp-community-title">
    <h2 id="rxdp-community-title" className={certification.courseTitle}>{uiText('TheRobotAge Community', locale)}</h2>
    <p>{uiText('A community for professionals exploring how their skills can contribute to robotics. Examine robot experiences, share projects, and learn from practitioners through email updates and a monthly online session.', locale)}</p>
    <p>{uiText('Join independently of course enrollment or general marketing updates.', locale)}</p>
    <AccessForm interest="community" locale={locale} source={source} buttonLabel="Join the community" />
  </section>
}
