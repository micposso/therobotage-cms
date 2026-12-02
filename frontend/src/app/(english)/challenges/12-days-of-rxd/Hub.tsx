import Link from 'next/link'
import PageHero from '@/components/PageHero/PageHero'
import alerts from '@/components/JobAlerts/JobAlertSignup.module.css'
import cards from '@/components/Certification/Certification.module.css'
import academy from '../../learn/learn.module.css'
import { utmFields } from '@/lib/rpdp-registration'
import { signupAvailable } from '@/lib/challenge/signup-availability'
import { days } from '@/lib/challenge/calendar'
import { CourseLink } from './Actions'
import ChallengeRobotType from './ChallengeRobotType'
import ChallengeArtwork from './ChallengeArtwork'
import { requestTime, dayPath, displayDate, editionPath, field, intro, opening, title, type Query } from './presentation'
import styles from './challenge.module.css'

const messages: Record<string, string> = {
  requested: 'Request received. If your address is eligible, look for a confirmation link in your inbox.',
  invalid: 'Check that your email address is complete and your first name is 80 characters or fewer.',
  limited: 'Please wait before requesting another confirmation email.',
  error: 'We couldn’t save your request. Please try again later.',
  ended: 'The 2026 series has ended. All twelve challenges are available below.',
}
function Signup({ query, source }: { query: Query; source: string }) {
  const status = field(query, 'status')
  return <section id="signup" className={academy.section} aria-labelledby="signup-title">
    <h2 id="signup-title" className={alerts.headline}>Email me the daily challenges</h2>
    <p className={alerts.body}>Confirm your email to receive a welcome message and the remaining 2026 challenges as they open. You can unsubscribe from this edition at any time.</p>
    {messages[status] && <p role={status === 'requested' ? 'status' : 'alert'} className={styles.notice}>{messages[status]}</p>}
    <form className={styles.form} method="post" action="/api/challenge/signup">
      <input type="hidden" name="source" value={source} />
      {utmFields.map(key =>
        <input key={key} type="hidden" name={key} value={field(query, key).slice(0, 200)} />)}
      <div className={alerts.honeypot} aria-hidden="true"><label>Company website<input name="company_website" tabIndex={-1} autoComplete="off" /></label></div>
      <label className={alerts.field}><span>Email (required)</span>
        <input name="email" type="email" autoComplete="email" required maxLength={254} className={alerts.input} />
      </label>
      <label className={alerts.field}><span>First name (optional)</span>
        <input name="first_name" autoComplete="given-name" maxLength={80} className={alerts.input} />
      </label>
      <label className={alerts.checkboxField}><input name="rxdp_opt_in" type="checkbox" className={alerts.checkbox} />
        Also send me RXDP course updates.</label>
      <button className={alerts.submit} type="submit">Email me the daily challenges</button>
    </form>
  </section>
}

export default async function Hub({ query, initiative = false }: { query: Query; initiative?: boolean }) {
  const now = requestTime()
  const available = days.filter(day => Date.parse(day.releaseAt) <= now)
  const current = available.at(-1)
  const ended = available.length === days.length
  const accepting = !ended && await signupAvailable()
  return <>
    {/* The challenge hub carousel uses square corners and no image border. */}
    <PageHero rotationControl eyebrow={initiative ? 'TheRobotAge challenges' : 'TheRobotAge challenges · 2026 edition'} title={title} subtitle={intro}>
      <div className={styles.heroDetails}>
        <p>{ended
          ? 'Work through the free challenges at your own pace. No robot or coding experience needed.'
          : <>Take the free challenge for a chance to earn a place in the <CourseLink inline />. No robot or coding experience needed.</>}</p>
        <div className={styles.actions}>
          {current && !ended && <a href={dayPath(current.number)} className={cards.headerCta}>Try today’s challenge</a>}
          <a href={dayPath(1)} className={cards.headerCta}>Start with Day 1</a>
          {accepting && <a href="#signup" className={cards.courseCtaSecondary}>Email me the daily challenges</a>}
        </div>
      </div>
    </PageHero>
    <div className={academy.container}>
      <section className={academy.section} aria-labelledby="calendar">
        <header className={academy.sectionHeader}>
          <h2 id="calendar" className={cards.headline}>{ended ? '2026 challenge archive' : '2026 challenge calendar'}</h2>
          {initiative && <Link className={styles.editionLink} href={editionPath}>Visit the 2026 edition →</Link>}
        </header>
        <ol className={styles.calendar}>
          {days.map(day => {
            const open = Date.parse(day.releaseAt) <= now
            return <li key={day.number}><a className={styles.dayCard} href={dayPath(day.number)}>
              <ChallengeArtwork artwork={day.artwork} thumbnail />
              <span className={styles.cardTop}><span className={`${cards.courseMeta} ${styles.dayPill}`}>Day {String(day.number).padStart(2, '0')}</span>
                <span className={open ? styles.available : styles.upcoming}>{open ? 'Available' : 'Upcoming'}</span></span>
              <h3 className={`${cards.courseTitle} ${styles.courseTitle}`}>{day.title}</h3>
              <ChallengeRobotType robot={day.robot} />
              <p className={styles.preview}>{day.preview}</p>
              <time className={styles.challengeDate} dateTime={day.releaseAt}>{open ? displayDate(day.releaseAt) : 'Opens on ' + opening(day.releaseAt)}</time>
            </a></li>
          })}
        </ol>
      </section>
      {ended ? <section id="signup" className={academy.section}><h2 className={alerts.headline}>Continue at your own pace</h2>
        <p className={alerts.body}>All twelve briefs are open. Choose any day in the archive, or explore the assessed Robot Experience Design program.</p><CourseLink />
      </section> : accepting ? <Signup query={query} source={initiative ? 'hub' : 'edition'} /> :
        <section id="signup" className={academy.section}>
          <h2 className={alerts.headline}>Email signup is currently unavailable</h2>
          <p className={alerts.body}>You can still read every available challenge in the calendar.</p>
          <CourseLink />
        </section>}
    </div>
  </>
}
