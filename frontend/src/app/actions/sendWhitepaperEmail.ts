'use server'

import { Resend } from 'resend'
import { emailHtml } from '@/lib/emailTemplate'
import { createWhitepaperToken } from '@/lib/whitepaper-access'

const FROM_ADDRESS = process.env.EMAIL_FROM_RESEARCH ?? 'onboarding@resend.dev'

// Contact lookup, creation and delivery share Resend's account rate limit.
async function withRateLimitRetry<T extends { error: { name: string } | null }>(request: () => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    const result = await request()
    if (result.error?.name !== 'rate_limit_exceeded' || attempt >= 2) return result
    await new Promise(resolve => setTimeout(resolve, 1100 * (attempt + 1)))
  }
}

export async function sendWhitepaperEmail(
  prevState: { success: boolean; error?: string } | null,
  formData: FormData
): Promise<{ success: boolean; error?: string; downloadUrl?: string }> {
  const value = formData.get('email')
  const email = typeof value === 'string' ? value.trim().toLowerCase() : ''

  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { success: false, error: 'Please enter a valid email address.' }
  }

  try {
    const resend = new Resend(process.env.RESEND_API_KEY)
    // Preserve existing unsubscribe preferences; create only missing contacts.
    const existing = await withRateLimitRetry(() => resend.contacts.get({ email }))
    if (existing.error && existing.error.name !== 'not_found') {
      return { success: false, error: 'We could not save your signup. Please try again.' }
    }
    if (!existing.data) {
      const saved = await withRateLimitRetry(() => resend.contacts.create({ email, unsubscribed: false }))
      if (saved.error || !saved.data?.id) {
        return { success: false, error: 'We could not save your signup. Please try again.' }
      }
    }
    const downloadUrl = `/api/download/whitepaper?token=${createWhitepaperToken()}`
    const WHITEPAPER_URL = new URL(downloadUrl, process.env.NEXT_PUBLIC_SITE_URL ?? 'https://therobotage.com').toString()
    const { error: sendError } = await withRateLimitRetry(() => resend.emails.send({
      from: FROM_ADDRESS,
      to: email,
      bcc: 'mike@therobotage.com',
      subject: 'Robot Experience Design, v2.0 — your copy',
      html: emailHtml(`
        <h1 style="font-family:Arial,sans-serif;font-weight:400;font-size:24px;letter-spacing:-0.02em;line-height:1.15;color:#0D0D0D;margin:0 0 20px;">
          Robot Experience<br/>Design, v2.0
        </h1>

        <p style="font-family:Georgia,serif;font-size:15px;line-height:1.75;color:#2A2A28;margin:0 0 16px;">
          Your copy is ready. Save it somewhere you'll actually find it.
        </p>
        <p style="font-family:Georgia,serif;font-size:15px;line-height:1.75;color:#2A2A28;margin:0 0 32px;">
          The framework maps the key decision points where non-engineering teams shape deployment outcomes — and where most of those decisions go wrong. Version 2.0 adds a readiness assessment tool for mixed human-robot environments.
        </p>

        <table cellpadding="0" cellspacing="0" style="margin:0 0 40px;">
          <tr>
            <td style="background:#9b5152;">
              <a href="${WHITEPAPER_URL}"
                 style="display:inline-block;padding:14px 28px;font-family:Arial,sans-serif;font-size:12px;font-weight:500;letter-spacing:0.08em;color:#ffffff;text-decoration:none;">
                Download the white paper →
              </a>
            </td>
          </tr>
        </table>

        <hr style="border:none;border-top:1px solid #e0e0e0;margin:0 0 32px;" />

        <p style="font-family:Arial,sans-serif;font-size:11px;text-transform:uppercase;letter-spacing:0.15em;color:#9b5152;margin:0 0 14px;">
          About The Robot Age
        </p>
        <p style="font-family:Georgia,serif;font-size:15px;line-height:1.75;color:#2A2A28;margin:0 0 16px;">
          The Robot Age is a robot literacy platform for designers, product managers, marketers, and operations leads who work in environments where robots are already deployed. The premise is straightforward: you don't need to understand how robots are built to make better decisions about how they're used, designed around, and introduced to the people who work beside them.
        </p>
        <p style="font-family:Georgia,serif;font-size:15px;line-height:1.75;color:#2A2A28;margin:0 0 32px;">
          The credentials, frameworks, and research we publish are built for non-engineers — to give you the vocabulary and mental models to do your job well in a workplace that has changed.
        </p>
        <p style="font-family:Georgia,serif;font-size:15px;line-height:1.75;color:#2A2A28;margin:0;">
          Explore Robot Literacy, hands-on Live Robot Lab experiences, and the Academy’s two professional pathways: RXDP for robot experience design and RDP for deployment. Find current programs at
          <a href="https://therobotage.com/learn" style="color:#9b5152;text-decoration:none;">The Robot Age Academy</a>,
          or reply to this email with any questions.
        </p>
      `),
    }))

    if (sendError) {
      console.error('sendWhitepaperEmail error:', sendError)
      return { success: false, error: 'Something went wrong. Please try again.' }
    }

    return { success: true, downloadUrl }
  } catch (err) {
    console.error('sendWhitepaperEmail exception:', err)
    return { success: false, error: 'Something went wrong. Please try again.' }
  }
}
