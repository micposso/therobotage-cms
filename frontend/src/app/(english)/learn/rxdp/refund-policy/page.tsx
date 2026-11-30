import Link from 'next/link'
import Footer from '@/components/Footer/Footer'
import Nav from '@/components/Nav/Nav'
import PageHero from '@/components/PageHero/PageHero'
import styles from '../../../terms/terms.module.css'

export const metadata = {
  title: 'RXDP enrollment and refund policy | The Robot Age',
  description: 'Tuition refund information for the Spring 2027 Robot Experience Design Practitioner cohort.',
}

export default function RxdpRefundPolicyPage() {
  return (
    <>
      <Nav pinned />
      <PageHero
        eyebrow="Robot Experience Design Practitioner"
        title="Enrollment and refund policy"
        subtitle="Spring 2027 cohort · Starts February 2, 2027"
        imageSrc="/images/placeholder.jpg"
      />
      <section className={styles.content}>
        <div className="container-fluid">
          <div className={styles.inner}>
            <h2>Try the first live class</h2>
            <p>You can withdraw for any reason and receive a full refund through <strong>Monday, February 8, 2027, at 11:59 p.m. Eastern Time</strong>. This gives you time after the February 2 class to decide whether the cohort fits your goals.</p>
            <p>The same deadline applies to professional, student, and founding tuition. We return the amount you paid, including any tax collected, to your original payment method. We cover the processing fees.</p>
            <h2>How to request your refund</h2>
            <p>Email <a href="mailto:hello@therobotage.com?subject=Spring%202027%20RXDP%20refund">hello@therobotage.com</a> with your name and the email address used at checkout. Tell us you want to withdraw from the Spring 2027 RXDP cohort. The time you send your email determines whether you meet the deadline. We’ll confirm by email when we issue the refund.</p>
            <p>After the deadline, tuition is nonrefundable for participant withdrawals or missed classes, except where applicable law requires otherwise. If an emergency prevents you from continuing, you can contact us to discuss your circumstances.</p>
            <h2>If we cancel or change the schedule</h2>
            <p>If The Robot Age cancels the cohort, we’ll automatically issue a full refund. If we postpone the start or change the regular class day or time, you may keep your place or withdraw for a full refund. Email us within seven calendar days of our schedule-change notice to choose the refund. This option also applies after February 8.</p>
            <p>The <Link href="/terms">Terms of Use</Link> cover access to course materials and the requirements for earning a certificate.</p>
            <p><Link href="/learn/rxdp">Return to the RXDP course</Link></p>
          </div>
        </div>
      </section>
      <Footer />
    </>
  )
}
