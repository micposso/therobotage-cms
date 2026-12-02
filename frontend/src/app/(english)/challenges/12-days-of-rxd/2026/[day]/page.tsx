import { notFound } from 'next/navigation'
import PageHero from '@/components/PageHero/PageHero'
import MediaImage from '@/components/MediaImage'
import Caret from '@/components/Caret'
import rxdp from '../../../../learn/[credential]/RpdpPage.module.css'
import { DIMENSIONS } from '@/lib/rxd/dimensions'
import cards from '@/components/Certification/Certification.module.css'
import academy from '../../../../learn/learn.module.css'
import { days } from '@/lib/challenge/calendar'
import { siteOverview } from '@/lib/site'
import ChallengeRobotType from '../../ChallengeRobotType'
import ChallengeArtwork from '../../ChallengeArtwork'
import { CopyLink, CourseLink } from '../../Actions'
import { requestTime, dayPath, editionPath, opening, pageMeta } from '../../presentation'
import styles from '../../challenge.module.css'

type Props = { params: Promise<{ day: string }> }
async function readDay(params: Props['params']) {
  const { day } = await params
  const brief = days.find(item => 'day-' + String(item.number).padStart(2, '0') === day)
  if (!brief) notFound()
  return brief
}

export async function generateMetadata({ params }: Props) {
  const day = await readDay(params)
  const released = Date.parse(day.releaseAt) <= requestTime()
  return pageMeta(`Day ${day.number} · ${day.title} | 12 Days of RXD 2026`,
    released ? day.question : `This Robot Experience Design challenge opens ${opening(day.releaseAt)}.`, dayPath(day.number))
}

export default async function DailyPage({ params }: Props) {
  const day = await readDay(params)
  const released = Date.parse(day.releaseAt) <= requestTime()
  const principle = DIMENSIONS.find(item => item.title === day.dimension)
  const path = dayPath(day.number)
  const shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(new URL(path, siteOverview.url).href)}`
  return <>
    <PageHero imageWrapClassName={`${cards.trackImage} ${styles.artworkHero}`} imageContent={<ChallengeArtwork artwork={day.artwork} />}
      eyebrow={<>2026 challenge · <span className={styles.dayPill}>Day {String(day.number).padStart(2, '0')}</span> of {days.length}</>} title={<span className={styles.challengeTitle}>{day.title}</span>}
      belowTitle={<>
        <ChallengeRobotType robot={day.robot} />
        <h2 className={`${cards.headline} ${styles.challengeTitle}`}>The Challenge</h2>
      </>}
      subtitle={day.preview}>
      <div className={styles.heroDetails}>
        <p><time className={styles.challengeDate} dateTime={day.releaseAt}>{released ? '' : 'Opens on '}{opening(day.releaseAt)}</time></p>
        <a href={editionPath} className={cards.headerCta}>2026 challenge calendar</a>
      </div>
    </PageHero>
    <div className={`${academy.container} ${styles.dailyBrief}`}>
      {principle && <section className={`${academy.section} ${academy.featureGrid}`} aria-labelledby="rxd-principle">
        <div className={styles.principleIdentity}>
          <p className={cards.eyebrow}>RXD principle</p>
          <h2 id="rxd-principle" className={`${cards.headline} ${styles.principleHeading}`}>
            <MediaImage src={principle.image} width={160} height={160} sizes="160px" alt="" />
            {principle.title}
          </h2>
        </div>
        <div className={styles.prose}>
          <h2 className={cards.headline}>{principle.description}</h2>
          <p>{principle.body}</p>
        </div>
      </section>}
      {released && <>
        <section className={`${academy.section} ${academy.featureGrid}`} aria-labelledby="problem">
          <h2 id="problem" className={cards.headline}>The problem</h2>
          <div className={styles.briefContent}>
            <p className={styles.lead}>{day.scenario}</p>
            <div className={styles.caseExample}>
              <h3>Real-world example</h3>
              <p>{day.context}</p>
              <ul className={`${rxdp.caretList} ${styles.sources}`} role="list">{day.sources.map(source => (
                <li key={source.url}>
                  <Caret className={rxdp.caret} />
                  <a className={styles.inlineLink} href={source.url} target="_blank" rel="noopener noreferrer">
                    {source.label} (opens in a new tab)
                  </a>
                </li>
              ))}</ul>
            </div>
          </div>
        </section>
        <section className={`${academy.section} ${academy.featureGrid}`} aria-labelledby="design-question">
          <h2 id="design-question" className={cards.headline}>How would you solve it?</h2>
          <div className={styles.briefContent}>
            <p className={styles.lead}>{day.question}</p>
            <div>
              <h3>Design constraints</h3>
              <ul className={rxdp.caretList} role="list">{day.constraints.map(constraint => (
                <li key={constraint}><Caret className={rxdp.caret} />{constraint}</li>
              ))}</ul>
            </div>
          </div>
        </section>
        <section className={`${academy.section} ${academy.featureGrid}`} aria-labelledby="your-solution">
          <h2 id="your-solution" className={cards.headline}>Your solution</h2>
          <div className={styles.briefContent}>
            <div><h3>Tools you can use</h3><p>{day.tools}</p></div>
            <div><h3>Two-minute response</h3><p>{day.quick}</p></div>
            <div><h3>Optional 15–20 minute exercise</h3><p>{day.exercise}</p></div>
            <div className={styles.reflection}><h3>Reflect</h3><p>What might someone misunderstand, and what would you change to make it clearer?</p></div>
          </div>
        </section>
        <section className={`${academy.section} ${academy.featureGrid}`} aria-labelledby="share-solution">
          <h2 id="share-solution" className={cards.headline}>Share your solution</h2>
          <div className={styles.briefContent}>
            <p>Post your Day {day.number} sketch, a short video, or a few lines explaining your design. What did you want the person interacting with the robot to understand?</p>
            <p>Tag <a className={styles.inlineLink} href="https://www.linkedin.com/company/therobotage/">TheRobotAge on LinkedIn</a> or <a className={styles.inlineLink} href="https://www.instagram.com/roboticsliteracy/">@roboticsliteracy on Instagram</a>. On TikTok, add <a className={styles.inlineLink} href="https://www.tiktok.com/tag/therobotage">#TheRobotAge</a> to your caption.</p>
            <div className={styles.actions}>
              <a className={cards.headerCta} href={shareUrl} target="_blank" rel="noopener noreferrer">Share on LinkedIn</a>
              <CopyLink path={path} />
            </div>
          </div>
        </section>
      </>}
      <div className={academy.section}>
        <nav className={styles.actions} aria-label="Daily challenges">
          {day.number > 1 && <a className={cards.headerCta} href={dayPath(day.number - 1)}>← Previous day</a>}
          {day.number < days.length && <a className={cards.headerCta} href={dayPath(day.number + 1)}>Next day →</a>}
          {!released && <CopyLink path={path} />}
        </nav>
        <div className={styles.heroDetails}><CourseLink /></div>
      </div>
    </div>
  </>
}
