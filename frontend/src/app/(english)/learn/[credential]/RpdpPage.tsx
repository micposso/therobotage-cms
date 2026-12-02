import type { ReactNode } from 'react'
import Link from 'next/link'
import Caret from '@/components/Caret'
import Nav from '@/components/Nav/Nav'
import Footer from '@/components/Footer/Footer'
import PageHero from '@/components/PageHero/PageHero'
import Image from '@/components/MediaImage'
import { academyPrograms, rpdpIndependentHours, rpdpLearningHours, rpdpLiveHours, rpdpModules, rpdpProgram } from '@/lib/certifications'
import { imageAsset, imageUrl } from '@/lib/image-assets'
import { contentHref } from '@/lib/i18n/localize'
import { uiText } from '@/lib/i18n/messages'
import { pageMetadata } from '@/lib/i18n/page-metadata'
import type { Locale } from '@/lib/i18n/routing'
import { rxdpCheckout } from '@/lib/rxdp-checkout'
import { rpdpInvitation, type RpdpQuery } from '@/lib/rpdp-registration'
import AboutInstructor from '@/components/AboutInstructor/AboutInstructor'
import { michaelBioPath, michaelLinkedIn } from '@/lib/michael-posso'
import { siteOverview } from '@/lib/site'
import certification from '@/components/Certification/Certification.module.css'
import academy from '../learn.module.css'
import credential from './CredentialPage.module.css'
import styles from './RpdpPage.module.css'
import policy from '../../policy/policy.module.css'
import { rpdpCopy as copy } from './rpdp-content'
import RpdpInteractions from './RpdpInteractions'
import { RpdpOfferFaqCopy, RpdpOfferPanel, RpdpOfferState, RpdpSignupLink } from './RpdpOffer'
import learningPhoto from '../../../../../public/images/academy/rpdp-feature.webp'
import storyboardPhoto from '../../../../../public/images/academy/rpdp-storyboard.webp'

const program = academyPrograms[0]
const sectionPhotoSizes = '(max-width: 767px) 92vw, (max-width: 991px) 33vw, (max-width: 1440px) calc(35vw - 140px), 364px'
const bannerPath = '/images/academy/rpdp-humanoid-inspection.webp'
const heroImages = [
  bannerPath,
  '/images/academy/rpdp-doorway.webp',
  '/images/academy/rpdp-feature.webp',
  '/images/academy/rpdp-program.webp',
  '/images/academy/rpdp-storyboard.webp',
].map(path => imageUrl(path))
const bannerAlt = 'A designer inspects a humanoid robot’s wrist as the robot looks toward him.'
const route = '/learn/rxdp'
const assessmentWeights = [20, 25, 25, 15, 15]

export function rpdpMetadata(locale: Locale) {
  const title = `${rpdpProgram.name} (${rpdpProgram.program}) | TheRobotAge Academy`
  const description = 'An eight-week assessed certificate program. Design and test how people interact with a robot, then turn your work into a portfolio case study.'
  const image = {
    url: imageUrl('/images/academy/rpdp-designers-social.jpg'),
    width: 1200, height: 630, type: 'image/jpeg',
    alt: 'Two product designers review robot interaction sketches beside a prototype.',
  }
  return pageMetadata({
    title: { absolute: title }, description,
    openGraph: { title, description, images: [image] },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  }, route, locale)
}

function Section({ title, id, intro, headingList, image, children }: {
  title: ReactNode; id?: string; intro?: string | string[]; headingList?: ReactNode; image?: ReactNode; children: ReactNode
}) {
  return <section id={id} className={academy.section}>
    <div className={styles.sectionColumns}>
      <header className={styles.sectionHeading}>
        <h2 className={certification.headline}>{title}</h2>
        {intro && (Array.isArray(intro) ? intro : [intro]).map(paragraph =>
          <p key={paragraph} className={credential.overviewText}>{paragraph}</p>
        )}
        {headingList}
      </header>
      <div>{image ?? children}</div>
    </div>
    {image && children}
  </section>
}

function FeatureGrid({ items, locale }: { items: readonly (readonly [string, string])[]; locale: Locale }) {
  return <div className={styles.features}>
    {items.map(([title, body]) => <article key={title} className={`${academy.stack} ${styles.feature}`}>
      <h3 className={certification.courseTitle}>{uiText(title, locale)}</h3>
      <p className={certification.trackDescription}>{uiText(body, locale)}</p>
    </article>)}
  </div>
}

function TextList({ items, locale }: { items: readonly string[]; locale: Locale }) {
  return <ul className={styles.caretList} role="list">
    {items.map(item => <li key={item}>
      <Caret className={styles.caret} />
      {uiText(item, locale)}
    </li>)}
  </ul>
}

export default function RpdpPage({ locale, query, active }: { locale: Locale; query: RpdpQuery; active: boolean }) {
  const t = (text: string) => uiText(text, locale)
  const href = (path: string) => contentHref(path, locale)
  const intlLocale = locale === 'es' ? 'es-US' : 'en-US'
  const percent = new Intl.NumberFormat(intlLocale, { style: 'percent' })
  const weeklyTime = t('One {live}-hour live session and about {independent} hours of independent work each week.')
    .replace('{live}', new Intl.NumberFormat(intlLocale).format(rpdpProgram.weeklyLiveHours))
    .replace('{independent}', String(rpdpProgram.weeklyIndependentHours))
  const feedback = t(copy.feedback)
    .replace('{weeks}', new Intl.ListFormat(intlLocale).format(rpdpProgram.milestoneWeeks.map(String)))
    .replace('{final}', String(rpdpProgram.weeks))
  const course = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: `${t(program.name)} (${rpdpProgram.program})`,
    courseCode: `${rpdpProgram.program} v${rpdpProgram.version}`,
    url: new URL(href(route), siteOverview.url).href,
    description: t(program.description),
    provider: { '@type': 'Organization', name: 'TheRobotAge', url: siteOverview.url },
    educationalCredentialAwarded: t('RXDP educational completion credential'),
    timeRequired: `PT${rpdpLearningHours}H`,
    hasCourseInstance: {
      '@type': 'CourseInstance',
      name: t(rpdpProgram.targetStart),
      courseMode: t(rpdpProgram.format),
      duration: `P${rpdpProgram.weeks}W`,
      courseWorkload: weeklyTime,
    },
  }

  return <>
    <Nav pinned />
    <main id="rpdp-program" className={styles.page}>
      <RpdpOfferState active={active}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(course).replace(/</g, '\\u003c') }} />
      <PageHero eyebrow={<><strong>{t(rpdpProgram.name)}</strong> ({rpdpProgram.program})</>}
        title={locale === 'en' ? <>Design how people<br />{' '}interact with robots.</> : t(copy.title)}
        subtitle={t(copy.intro)}
        images={heroImages} backgroundSlides={{ firstSlideAlt: t(bannerAlt) }}
        imageWrapClassName={`${certification.trackImage} ${styles.heroImage}`}>
        <div className={styles.heroDetails}>
          <p className={credential.overviewText}>{t(program.overview)}</p>
          <ul className={`${credential.pills} ${styles.badges}`}>
            {[`${rpdpProgram.weeks} weeks`, `${rpdpLearningHours} hours`, program.format, rpdpProgram.targetStart, 'No robotics programming required', 'Portfolio capstone'].map(item =>
              <li key={item} className={credential.pill}>{t(item)}</li>)}
          </ul>
          <div className={certification.courseCardBottom}>
            <RpdpSignupLink locale={locale} placement="hero" />
            <a className={certification.headerCta} href="#curriculum">{t('Explore Curriculum')}</a>
          </div>
        </div>
      </PageHero>

      <div className={`${academy.container} ${styles.columns}`}>
        <RpdpOfferPanel locale={locale} source={href(route)} query={query} checkout={rxdpCheckout()} />

        <div className={styles.content}>
          <Section title={t('Why learn robot experience design?')} id="why-robotics-now">
            <p className={credential.overviewText}>{t('Robot experience design connects product thinking, interaction design, human-robot interaction, culturally aware behavior, evaluation, and governance. You will practice making robot intent understandable and giving people usable ways to recover and take control.')}</p>
            <p className={credential.overviewText}>{t('RXD is TheRobotAge’s Robot Experience Design framework. RXDP is the assessed program and credential built around applying it. The program does not guarantee employment, a particular job title, or professional licensure.')}</p>
          </Section>
          <Section title={t(copy.audienceTitle)} headingList={<TextList items={copy.audienceRoles} locale={locale} />}>
            <p className={credential.overviewText}>{t(copy.experience)}</p>
            <p className={credential.overviewText}>{t(copy.programApproach)}</p>
          </Section>
          <Section title={t('How the program works')}>
            <ul className={styles.caretList} role="list">
              {[t('RXDP is an assessed certificate program. You develop one case study throughout the program.'),
                weeklyTime, feedback, t(copy.delivery)].map(item => (
                <li key={item}><Caret className={styles.caret} />{item}</li>
              ))}
            </ul>
          </Section>
          <Section id="what-you-will-learn" title={t(copy.skillsTitle)} intro={t(copy.skillsIntro)}
            image={
              <Image src={imageAsset('/images/academy/rpdp-feature.webp', learningPhoto)}
                alt="" className={styles.sectionPhoto} placeholder="blur" loading="lazy"
                sizes={sectionPhotoSizes} />
            }>
            <FeatureGrid items={copy.skills} locale={locale} />
          </Section>
          <Section title={t('Eight-week curriculum')} id="curriculum" intro={`${rpdpProgram.program} v${rpdpProgram.version}`}>
            <div className={`${policy.overview} ${styles.curriculumHours}`}>
              {([
                ['Learning hours', rpdpLearningHours],
                ['Hours of live instruction', rpdpLiveHours],
                ['Hours of independent study', rpdpIndependentHours],
              ] as const).map(([label, hours]) => <dl key={label} className={`${policy.overviewMetric} ${policy.overviewHighlight}`}>
                <dt>{t(label)}</dt><dd>{hours}</dd>
              </dl>)}
            </div>
            <div className={credential.moduleList}>
              {rpdpModules.map(module => <details key={module.number} data-rpdp-week={module.number} className={styles.module}>
                <summary>
                  <span className={`${credential.moduleTitle} ${styles.weekLabel}`}>
                    {t('Week')} {module.number} <span aria-hidden="true">|</span>
                  </span>
                  <span className={credential.moduleTitle}>{t(module.title)}</span>
                  <Caret className={styles.caret} />
                </summary>
                <div className={styles.moduleBody}>
                  <p>{t(module.description)}</p>
                  <dl>
                    {[
                      ['Topics', module.topics], ['Tools', module.tools],
                      ['Weekly deliverable', module.deliverable], ['Time allocation', weeklyTime],
                    ].map(([label, value]) => <div key={label}><dt>{t(label)}</dt><dd>{t(value)}</dd></div>)}
                  </dl>
                </div>
              </details>)}
            </div>
            <a className={certification.headerCta} href="#capstone" data-rpdp-capstone>{t('Explore the capstone')}</a>
          </Section>
          <Section title={locale === 'en' ? <>Build a robotics<br />{' '}product experience for your portfolio.</> : t(copy.capstoneTitle)} id="capstone" intro={t(copy.capstone)}
            image={
              <Image src={imageAsset('/images/academy/rpdp-storyboard.webp', storyboardPhoto)}
                alt={t('A designer reviews three sketches of a delivery robot approaching a crate, stopping, and flashing an amber light as a person reaches for the crate.')}
                className={styles.sectionPhoto} placeholder="blur" loading="lazy"
                sizes={sectionPhotoSizes} />
            }>
            <FeatureGrid items={copy.tracks} locale={locale} />
            <section className={styles.deliverables} aria-labelledby="final-deliverables">
              <h3 id="final-deliverables" className={certification.courseTitle}>{t('Final deliverables')}</h3>
              <div className={styles.deliverableColumns}>
                <TextList items={copy.finalDeliverables} locale={locale} />
                <div>
                  <p className={credential.overviewText}><strong>{t(copy.capstoneRequirements)}</strong></p>
                  <p className={credential.overviewText}><strong>{t(copy.hardware)}</strong></p>
                </div>
              </div>
            </section>
          </Section>
          <Section id="tools-and-technology" title={t('Tools and technology')} intro={[t(copy.prototype), t(copy.simulator)]}>
            <TextList items={[
              'Blender — hands-on assembly and modification of a prepared modular robot kit.',
              'ElevenLabs — core hands-on voice and delivery prototyping.',
              'Figma/FigJam — product requirements, interaction states, interfaces, and recovery flows.',
              'Hugging Face — curated, appropriately licensed asset source; document license and attribution.',
              'NVIDIA Isaac Sim — guided instructor demonstrations and scenario analysis.',
            ]} locale={locale} />
          </Section>
          <Section id="cultural-behavior" title={t('RXD Cultural Behavior Canvas')} intro={t('Culturally aware behavior is assessed within the existing interaction and inclusive design criterion. Apply contextual evidence and behavior alternatives across all six RXD dimensions; culture is not a seventh dimension.')}>
            <p className={credential.overviewText}>{t('For each dimension, record the people and setting, evidence and assumptions, proposed behavior, accessible alternatives and user choice, risks, and an evaluation plan. Separate actual observations from untested proposals, and revise assumptions when evidence changes.')}</p>
            <FeatureGrid locale={locale} items={[
              ['Signal Clarity', 'Specify language, tone, and multimodal cues; test whether people understand the intended message.'],
              ['Spatial Legibility', 'Specify approach, passing, and waiting behavior; test personal-space and accessibility assumptions in context.'],
              ['Perceived Presence', 'Consider form, gaze, voice, and formality; evaluate comfort without assuming one preference for an entire community.'],
              ['Failure Transparency', 'Explain limitations and uncertainty in understandable language, with a non-voice alternative.'],
              ['Interaction Fit', 'Offer context-appropriate language and interaction choices; check task fit and avoid stereotypes.'],
              ['Recovery Design', 'Provide clear refusal, retry, and human handoff paths; evaluate apology and escalation choices.'],
            ]} />
          </Section>
          <Section id="instructor-example" title={t('Instructor-created example: office delivery robot')} intro={t('Illustrative teaching example created by the instructor. This is a proposed design and evaluation plan, not student work or evidence of tested results.')}>
            <TextList locale={locale} items={[
              'Scenario: a robot delivers a package in a shared office, approaches a recipient, and encounters a blocked route or a misunderstood request.',
              'Proposed behavior: announce intent with visual and voice cues, offer language and non-voice choices, wait at a context-appropriate distance, and ask before continuing.',
              'Recovery proposal: explain a blocked path, offer an accessible retry or human handoff, and allow the recipient to decline.',
              'Planned evaluation: use a controlled prototype to examine comprehension, approach distance, task completion, refusal, and recovery across the six RXD dimensions. Record observations and limitations only after testing.',
            ]} />
          </Section>
          <Section id="career-paths" title={t(copy.careerTitle)}>
            <FeatureGrid items={copy.careers} locale={locale} />
            <Link className={`${certification.headerCta} ${styles.jobsButton}`} href={href('/jobs')} target="_blank" rel="noopener noreferrer">
              {t('Explore jobs in robotics')}
            </Link>
          </Section>
          <Section title={t(copy.credentialTitle)} intro={t(copy.credential)}>
            <h3 className={certification.courseTitle}>{t('Assessment model')}</h3>
            <dl className={credential.specCard}>
              {copy.assessment.map((criterion, index) => <div className={styles.assessmentRow} key={criterion}>
                <dt>{t(criterion)}</dt>
                <dd>{percent.format(assessmentWeights[index] / 100)}</dd>
              </div>)}
            </dl>
          </Section>
          <Section id="completion-requirements" title={t('Completion requirements')}>
            <TextList items={copy.completion} locale={locale} />
            <p className={credential.overviewText}>{t(copy.disclaimer)}</p>
          </Section>
          <AboutInstructor profile={copy.instructor} compact>
            <Link href={href(michaelBioPath)} className={certification.headerCta}>{t('Read Michael’s full bio')}</Link>
            <a href={michaelLinkedIn} className={certification.headerCta}>{t('Michael on LinkedIn')}</a>
          </AboutInstructor>
          <Section id="faq" title={t('Frequently asked questions')}>
            {([
              ['Who is the program designed for?', `${t(program.audience)} ${t(copy.experience)}`],
              ['Do I need robotics or programming experience?', t('No prior robotics or programming experience is required.')],
              ['Do I need to own a robot?', t(copy.hardware)],
              ['What will I produce?', t(program.overview)],
              ['How much time should I plan each week?', weeklyTime],
              ['What individual feedback is included?', feedback],
              ['What does joining the founding list secure?', <RpdpOfferFaqCopy key="offer" locale={locale} part="answer" />],
              ['When will the schedule and tool requirements be confirmed?', t(rpdpInvitation)],
              ['What credential will I receive?', t(copy.credential)],
              ['Is culturally aware behavior assessed?', t('Yes. Your Cultural Behavior Canvas, behavior alternatives, and evaluation rationale are assessed within the existing interaction and inclusive design criterion across all six RXD dimensions.')],
              ['Is payment open?', t('See the enrollment panel for current availability. Paid enrollment requires confirmed checkout, schedule, tools and costs, and enrollment terms. Joining the interest list does not reserve a seat.')],
              ['Is community participation required?', t('No. TheRobotAge Community is a separate voluntary opt-in for email updates and a monthly online session. It is not required for enrollment or assessment.')],
            ] as const).map(([question, answer]) => <details key={question} className={`${styles.module} ${styles.faq}`}>
              <summary><span className={credential.moduleTitle}>{question === 'What does joining the founding list secure?'
                ? <RpdpOfferFaqCopy locale={locale} part="question" /> : t(question)}</span>
                <Caret className={styles.caret} />
              </summary>
              <div className={styles.moduleBody}>{typeof answer === 'string' ? <p>{answer}</p> : answer}</div>
            </details>)}
          </Section>
          <Link className={credential.backLink} href={href('/learn')}>{t('← Back to Academy')}</Link>
        </div>
      </div>
      <RpdpInteractions locale={locale} />
      </RpdpOfferState>
    </main>
    <Footer />
  </>
}
