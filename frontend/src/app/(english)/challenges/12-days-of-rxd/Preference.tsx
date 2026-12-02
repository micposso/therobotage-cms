import PageHero from '@/components/PageHero/PageHero'
import cards from '@/components/Certification/Certification.module.css'
import academy from '../../learn/learn.module.css'
import TokenForm from './TokenForm'
import { ConfirmedEvent } from './Actions'
import { editionPath } from './presentation'
import styles from './challenge.module.css'

export default function Preference({ operation, status, trackConfirmation = false }: { operation: 'confirm' | 'unsubscribe'; status: string; trackConfirmation?: boolean }) {
  const confirm = operation === 'confirm'
  const complete = confirm ? ['confirmed', 'already'].includes(status) : status === 'unsubscribed'
  const ended = confirm && status === 'ended'
  const invalid = status === 'invalid'
  const error = status === 'error'
  const title = complete ? (confirm ? 'Your subscription is confirmed' : 'You’re unsubscribed') :
    ended ? 'The 2026 edition has ended' : invalid ? 'This email link is invalid or expired' : error ? 'Your request could not be saved' :
    confirm ? 'Confirm your challenge emails' : 'Unsubscribe from challenge emails'
  const subtitle = complete ? (confirm ? 'Explore the available briefs in the 2026 calendar.' : 'Daily challenge emails for the 2026 edition have stopped.') :
    ended ? 'All twelve challenges are available in the archive.' :
    error ? 'Reopen the link from your email and try again.' :
    invalid ? (confirm ? 'Visit the edition calendar to request a new confirmation while signup is open.' : 'Open the preference link in a recent challenge email to try again.') :
    confirm ? 'Confirm that you want a welcome email and the remaining daily challenges for the 2026 edition.' :
      'Use the button below to stop emails for the 2026 edition. Your other email preferences are separate.'
  return <>
    <PageHero compact eyebrow="12 Days of Robot Experience Design · Email preferences" title={title} subtitle={subtitle} />
    <div className={academy.container}><section className={academy.section}>
      {!complete && !ended && !invalid && !error && <>
        <noscript><p>Enable JavaScript to use the private link from your challenge email.</p></noscript>
        <TokenForm operation={operation} />
      </>}
      {trackConfirmation && <ConfirmedEvent />}
      <div className={styles.actions}><a className={cards.headerCta} href={editionPath}>Explore the 2026 calendar</a></div>
    </section></div>
  </>
}
