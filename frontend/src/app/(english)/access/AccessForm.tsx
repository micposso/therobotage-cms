'use client'

import { startTransition, useActionState, useEffect, useRef } from 'react'
import { joinWaitlist } from '@/app/actions/joinWaitlist'
import { uiText } from '@/lib/i18n/messages'
import type { Locale } from '@/lib/i18n/routing'
import { trackRpdp } from '@/lib/rpdp-analytics'
import { rpdpConfirmation, utmFields, type RpdpQuery } from '@/lib/rpdp-registration'
import styles from './access.module.css'

type Props = { locale: Locale; buttonLabel?: string; describedBy?: string; source?: string } & (
  | { interest?: 'academy' | 'rdp'; rpdp?: never }
  | { interest: 'community' | 'project_followup'; source: string; rpdp?: never }
  | { interest: 'rpdp'; rpdp: { source: string; query: RpdpQuery } }
)

export default function AccessForm({ locale, interest = 'academy', buttonLabel = 'Get Academy Updates', describedBy, rpdp, source }: Props) {
  const [state, action, pending] = useActionState(joinWaitlist, { success: false })
  const started = useRef(false)
  const t = (text: string) => uiText(text, locale)

  useEffect(() => {
    if (interest !== 'rpdp') return
    if (state.error) trackRpdp(locale, { event: 'rpdp_interest_form_error' })
    if (state.success) {
      const promotional_eligibility = state.quote?.founding === true
      trackRpdp(locale, { event: 'rpdp_interest_form_success', promotional_eligibility })
      trackRpdp(locale, { event: 'rpdp_promotional_eligibility', promotional_eligibility })
    }
  }, [locale, interest, state])

  const permission = interest === 'community' || interest === 'project_followup'
  if (state.success && permission) return <p role="status">{t(interest === 'community' ? 'You have joined TheRobotAge Community.' : 'Your permission to follow up has been recorded.')}</p>
  if (state.success && !rpdp) return <p role="status">{t("You're on the list. Check your inbox for confirmation. Joining does not reserve a seat.")}</p>

  const nameInput = <input name="name" type="text" autoComplete="name" aria-label={t(rpdp ? 'Full name' : 'Your name')}
    placeholder={rpdp ? undefined : t('Your name')} className={styles.input} maxLength={254}
    required={Boolean(rpdp)} pattern={rpdp ? '.*\\S.*' : undefined} />
  const emailInput = <input name="email" type="email" autoComplete="email" required aria-label={t(rpdp || permission ? 'Email address' : 'Your email')}
    placeholder={rpdp || permission ? undefined : t('Your email')} className={styles.input} maxLength={254} />

  const projectPermission = <>
    <p>{t('Your coursework is used for teaching and assessment. With your separate permission, TheRobotAge may feature selected project excerpts or feedback on its website, in email, or on social media. We will confirm the material and attribution with you before publication. You retain ownership of your original work. Declining promotional use does not affect enrollment, assessment, or fellowship eligibility.')}</p>
    <label className={styles.checkbox}><input type="checkbox" name="project_followup" required={interest === 'project_followup'} />
      {t('You may contact me about featuring my project or feedback. Publication requires my approval.')}
    </label>
  </>
  const form = !state.success && <form action={action} className={styles.form}
    aria-describedby={describedBy}
    onSubmit={rpdp ? event => {
      event.preventDefault()
      if (pending) return
      // Dispatch manually after hydration so React keeps the fields on a failed write.
      const data = new FormData(event.currentTarget)
      startTransition(() => action(data))
    } : undefined}
    onFocus={rpdp ? () => {
      if (started.current) return
      started.current = true
      trackRpdp(locale, { event: 'rpdp_interest_form_start' })
    } : undefined}
    onInvalid={rpdp ? event => {
      const firstInvalid = event.currentTarget.querySelector(':invalid')
      if (event.target === firstInvalid) trackRpdp(locale, { event: 'rpdp_interest_form_error' })
    } : undefined}>
    <input name="interest" type="hidden" value={interest} />
    <input name="locale" type="hidden" value={locale} />
    {rpdp ? <>
      <input name="source_page" type="hidden" value={rpdp.source} />
      {utmFields.map(field => {
        const value = rpdp.query[field]
        const first = typeof value === 'string' ? value : value?.[0]
        return first ? <input key={field} name={field} type="hidden" value={first.slice(0, 200)} /> : null
      })}
      <label>{t('Full name')}{nameInput}</label>
      <label>{t('Email address')}{emailInput}</label>
      <label>{t('Audience')}
        <select required name="audience" className={styles.input} defaultValue="">
          <option value="" disabled>{t('Select an audience')}</option>
          <option value="student">{t('Student')}</option>
          <option value="professional">{t('Professional')}</option>
        </select>
      </label>
    </> : permission ? <>
      <input name="source_page" type="hidden" value={source} />
      <label>{t('Email address')}{emailInput}</label>
      {interest === 'project_followup' && projectPermission}
    </> : <>{nameInput}{emailInput}</>}
    {!rpdp && state.error && <p role="alert">{t(state.error)}</p>}
    <button type="submit" disabled={pending} className={styles.submitButton}>{t(pending ? 'Sending...' : buttonLabel)}</button>
    {rpdp && <details>
      <summary>{t('Optional preferences and permissions')}</summary>
      <label>{t('Primary interest (optional)')}
        <select name="primary_interest" className={styles.input} defaultValue="">
          <option value="">{t('No selection')}</option>
          <option value="design">{t('Design')}</option>
          <option value="product">{t('Product Management')}</option>
          <option value="research">{t('Research/HRI')}</option>
          <option value="other">{t('Other')}</option>
        </select>
      </label>
      <label className={styles.checkbox}>
        <input type="checkbox" name="marketing_consent" />
        {t('Send me additional TheRobotAge news and program updates (optional).')}
      </label>
      {projectPermission}
    </details>}
  </form>

  if (!rpdp) return form
  return <>
    {form}
    <div role="alert" className={styles.feedback}>{state.error && t(state.error)}</div>
    <div role="status" className={styles.feedback}>
      {state.success && state.quote && rpdpConfirmation(state.quote, locale, t).map(line => <p key={line}>{line}</p>)}
    </div>
  </>
}
