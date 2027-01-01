import Nav from '@/components/Nav/Nav'
import PageHero from '@/components/PageHero/PageHero'
import Footer from '@/components/Footer/Footer'
import styles from './terms.module.css'

export const metadata = {
  title: 'Terms of Use — The Robot Age',
  description: 'The terms and conditions governing use of The Robot Age platform.',
  openGraph: {
    title: 'Terms of Use — The Robot Age',
    description: 'The terms and conditions governing use of The Robot Age platform.',
    images: [{ url: '/images/home.png', alt: 'The Robot Age' }],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/images/home.png'],
  },
}

export default function TermsPage() {
  const requirements = process.env.RXDP_TOOL_REQUIREMENTS_AND_COSTS?.trim()
  const accessibility = process.env.RXDP_ACCESSIBILITY_OPTIONS?.trim()
  return (
    <>
      <Nav pinned />
      <PageHero
        eyebrow="Legal"
        title="Terms of Use"
        subtitle="The terms and conditions governing your use of The Robot Age platform."
        imageSrc="/images/placeholder.jpg"
      />
      <section className={styles.content}>
        <div className="container-fluid">
          <div className={styles.inner}>

            <p className={styles.updated}>Last updated: December 31, 2026</p>

            <p><a href="#rxdp-refunds">Jump to the RXDP refund policy</a></p>

            <h2>1. Acceptance of Terms</h2>
            <p>By accessing or using The Robot Age platform, you agree to be bound by these Terms of Use and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from using or accessing this site.</p>

            <h2>2. Use License</h2>
            <p>Permission is granted to temporarily access the materials on The Robot Age platform for personal, non-commercial use only. This is the grant of a license, not a transfer of title, and under this license you may not modify or copy the materials, use the materials for any commercial purpose, or transfer the materials to another person.</p>

            <h2>3. Course Enrollment and Access</h2>
            <p>Upon enrollment in a course or certification program, you are granted a limited, non-exclusive, non-transferable license to access and view the course content for your personal educational use. You may not share your account credentials or allow others to access course content through your account.</p>

            <h2>4. Intellectual Property</h2>
            <p>All content on this platform — including text, graphics, course materials, and certifications — is the property of The Robot Age and is protected by applicable intellectual property laws. You may not reproduce, distribute, or create derivative works without our express written permission.</p>

            <h2>5. User Conduct</h2>
            <p>You agree not to use the platform in any way that is unlawful, harmful, or offensive, or that interferes with other users&apos; access to the platform. We reserve the right to terminate access for any user who violates these terms.</p>

            <h2>6. Certifications</h2>
            <p>Credentials issued by The Robot Age are awarded upon successful completion of program requirements. Credentials remain the property of The Robot Age and may be revoked if obtained through misrepresentation or fraudulent means.</p>

            <h2>7. Disclaimer</h2>
            <p>The materials on The Robot Age platform are provided on an &quot;as is&quot; basis. The Robot Age makes no warranties, expressed or implied, and hereby disclaims all other warranties including implied warranties of merchantability or fitness for a particular purpose.</p>

            <h2>8. Limitation of Liability</h2>
            <p>In no event shall The Robot Age or its principals be liable for any damages arising out of the use or inability to use the materials on this platform, even if The Robot Age has been notified of the possibility of such damage.</p>

            <h2>9. Changes to Terms</h2>
            <p>We reserve the right to modify these terms at any time. We will provide notice of significant changes by updating the date at the top of this page. Your continued use of the platform after any changes constitutes your acceptance of the new terms.</p>

            <h2 id="rxdp" className={styles.anchor}>RXDP Enrollment, Payments and Refunds</h2>
            <p>The RXDP founding cohort begins February 9, 2027. A $50 reservation deposit is applied toward the participant's confirmed tuition. The remaining tuition balance is due February 5, 2027.</p>
            <p><strong>Tuition and reservations.</strong> The founding cohort has 16 seats, including 11 paid places and five fellowships. The deposit counts toward tuition and is not an extra fee. Standard professional tuition is $499 USD ($449 remaining). Eligible student tuition is $250 USD ($200 remaining) after enrollment verification. Selecting Student at checkout does not confirm eligibility. TheRobotAge honors eligible existing founding offers after manual verification.</p>
            <p>A deposit reserves a paid seat. After confirming the deposit and tuition eligibility, TheRobotAge sends confirmation and an individual Stripe invoice for the remaining balance at the verified rate. There is no automatic second charge. Paying the balance completes enrollment. Participants then receive onboarding details.</p>
            <p><strong>Fellowships.</strong> The five fellowship places are awarded through a separate selection process and require no deposit. Joining the interest list does not reserve a seat.</p>
            <p><strong>Course requirements and accessibility.</strong> {requirements && accessibility
              ? <>{requirements} {accessibility}</>
              : 'We’ll confirm required software, accounts, device costs and accessible alternatives before accepting deposits.'} For questions, contact <a href="mailto:hello@therobotage.com">hello@therobotage.com</a>.</p>
            <h3 id="rxdp-refunds" className={styles.anchor}>Withdrawal and refund policy</h3>
            <p>Participants may withdraw and receive a full refund of all payments <strong>through February 5, 2027, at 11:59 p.m. Eastern Time</strong>.</p>
            <p><strong>From February 6 through February 8</strong>, tuition paid beyond the $50 reservation deposit will be refunded.</p>
            <p><strong>Once the program begins on February 9</strong>, voluntary withdrawals are generally nonrefundable, except where required by law or approved under exceptional circumstances.</p>
            <p><strong>If TheRobotAge cancels the program</strong>, all payments will be refunded.</p>
            <p>Contact <a href="mailto:hello@therobotage.com">hello@therobotage.com</a> to request a refund.</p>

            <h2>10. Contact</h2>
            <p>If you have any questions about these Terms of Use, please contact us at <a href="mailto:hello@therobotage.com">hello@therobotage.com</a>.</p>

          </div>
        </div>
      </section>
      <Footer />
    </>
  )
}
