import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'
import { Resend } from 'resend'
import { emailHtml } from '@/lib/emailTemplate'
import { rpdpPrices, rpdpFoundingPrices } from '@/lib/rpdp-registration'
import { rpdpProgram } from '@/lib/certifications'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  const secret = process.env.RXDP_STRIPE_WEBHOOK_SECRET
  if (!secret) return new Response(null, { status: 503 })
  let event: Stripe.Event
  try {
    event = Stripe.webhooks.constructEvent(await request.text(), request.headers.get('stripe-signature') ?? '', secret)
  } catch {
    return new Response(null, { status: 400 })
  }
  if (event.type !== 'checkout.session.completed' && event.type !== 'checkout.session.async_payment_succeeded')
    return new Response(null, { status: 204 })
  const session = event.data.object
  const link = session.payment_link
  if (event.livemode !== (process.env.RXDP_STRIPE_MODE !== 'test') || session.payment_status !== 'paid' ||
    session.mode !== 'payment' || typeof link !== 'string') return new Response(null, { status: 204 })
  const deposit = link === process.env.RXDP_STRIPE_DEPOSIT_LINK_ID
  if (deposit && !event.livemode) return new Response(null, { status: 204 })
  const audience = deposit ? null : link === process.env.RXDP_STRIPE_PROFESSIONAL_LINK_ID ? 'professional'
    : link === process.env.RXDP_STRIPE_STUDENT_LINK_ID ? 'student' : null
  if (!deposit && !audience) return new Response(null, { status: 204 })
  const email = session.customer_details?.email?.trim().toLowerCase()
  const amount = session.amount_total
  const prices: number[] = audience ? [rpdpPrices[audience], rpdpFoundingPrices[audience]] : [5000]
  if (!email || !amount || session.currency !== 'usd' ||
    !prices.includes(amount - (session.total_details?.amount_tax ?? 0)))
    return new Response('Check RXDP checkout pricing or customer details.', { status: 422 })

  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
  const table = db.from(deposit ? 'rxdp_deposits' : 'rxdp_paid_registrations')
  const write = await table.upsert({
    stripe_session_id: session.id, stripe_payment_link: link, ...(audience ? { audience } : {}), email,
    full_name: session.customer_details?.name, amount_paid_minor: amount, currency: session.currency,
  }, { onConflict: 'stripe_session_id', ignoreDuplicates: true })
  if (write.error) return new Response(null, { status: 503 })
  const saved = await table.select('confirmation_sent_at').eq('stripe_session_id', session.id).single()
  if (saved.error) return new Response(null, { status: 503 })
  if (saved.data.confirmation_sent_at) return new Response(null, { status: 204 })

  const sender = process.env.EMAIL_FROM_RESEARCH
  if (!sender || !process.env.RESEND_API_KEY) return new Response(null, { status: 503 })
  const sent = await new Resend(process.env.RESEND_API_KEY).emails.send({
    from: sender, to: email, subject: deposit ? 'RXDP · $50 reservation deposit received' : `Your RXDP registration — ${rpdpProgram.startLabel}`,
    html: emailHtml(deposit
      ? `<h1>RXDP reservation confirmed</h1><p>We received your $50 deposit for ${rpdpProgram.startLabel}. It counts toward tuition. Your enrollment is not yet fully paid.</p>
        <p>After verifying eligibility, we’ll send your individual Stripe invoice. Pay the balance by February 5, 2027. There is no automatic second charge.</p>
        <p><a href="https://therobotage.com/terms#rxdp">Terms and refunds</a> · hello@therobotage.com</p>`
      : `<h1>Your RXDP registration</h1><p>We received your payment for Robot Experience Design Practitioner. Your live online cohort starts <strong>${rpdpProgram.startLabel}</strong>.</p><p>${rpdpProgram.classTime} · ${rpdpProgram.calendar}</p>
      ${audience === 'student' ? '<p>Proof of enrollment is required for student tuition.</p>' : ''}
      <p><a href="https://therobotage.com/learn/rxdp">View the course and curriculum</a></p>`),
  }, { idempotencyKey: `rxdp-registration/${session.id}` })
  if (sent.error || !sent.data?.id) return new Response(null, { status: 503 })
  const marked = await table.update({ confirmation_sent_at: new Date().toISOString() }).eq('stripe_session_id', session.id)
  return new Response(null, { status: marked.error ? 503 : 204 })
}
