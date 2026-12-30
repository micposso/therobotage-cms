# RXDP enrollment operations

The Railway frontend serves `/learn/rxdp`. Default settings keep the interest list open. November 30, 2026, New York time is the earliest paid launch. The cohort starts February 9, 2027. The shared catalog lists all eight Tuesdays through March 30, 7:30–10 p.m. ET. January 19 and February 2 are free previews. Turn on checkout only after checking prices, requirements, terms, provider settings and actual availability.

## Database and consent

Apply `lms/supabase/migrations/00027_rxdp_consent.sql` after migrations 24–26, before releasing the frontend. The existing Academy Supabase client uses `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_ACADEMY_INTEREST_SERVICE_KEY`. Preserve the historical RPDP program, cohort, version and offer identifiers. New canonical and historical localized source paths are accepted. Existing transactional course confirmations retain the configured Resend sender.

Community membership is its own explicit signup in the same Supabase service. The optional project checkbox permits contact about publication only. Both use `academy_contact_permissions`, keyed by normalized email, purpose and consent version, with source and database timestamp. Course interest and its optional general-marketing selection remain in their existing table. For a withdrawal, set the appropriate purpose row’s `withdrawn_at`. Honor these withdrawals and the email provider’s suppression/unsubscribe list before sending anything. Do not import existing registrants, contacts or downloaders into a community audience. Confirm the specific excerpts, wording, attribution and channels before future publication. Disclose any relevant fellowship or incentive alongside a testimonial. [FTC guidance](https://www.ftc.gov/business-guidance/resources/consumer-reviews-testimonials-rule-questions-answers)

## Provider setup

| Tier | Public standard, USD | Private founding, USD | Fixed reduction, USD |
| --- | ---: | ---: | ---: |
| Professional | 499 | 399 | 100 |
| Student, proof required | 250 | 199 | 51 |

1. Activate Stripe and create two live one-time USD Payment Links at the standard prices. Set a fixed-amount, product-restricted discount per tier. Turn on promotion codes for those links if issuing private codes. Verify each recipient and issue a customer-restricted or individually controlled private invitation with limited redemptions. Disallow stacking. Set each expiry relative to receipt of the complete invitation. Never use a single public Cyber Monday expiry for all invites. Verify student enrollment evidence before confirming their place. Cards and wallets depend on device and eligibility. Offer Klarna only after provider approval for this business and purchase. [Payment Links](https://docs.stripe.com/payment-links) · [Promotions](https://docs.stripe.com/payment-links/promotions) · [Klarna requirements](https://docs.stripe.com/payments/klarna/compliance)
2. To offer PayPal with a U.S. Stripe account, activate a separate PayPal business route and create standard hosted links for both tiers offered there. Set and verify private pricing separately in PayPal. When its controls cannot enforce the recipient-specific amount and expiry, use an individual invoice and cancel it when the window ends. Stripe codes have no effect there. [Stripe PayPal availability](https://support.stripe.com/questions/paypal-payment-method-availability) · [PayPal Payment Links](https://www.paypal.com/us/business/accept-payments/payment-links)
3. Verify career-panel registration, expressed interest, RXD-paper download, or the saved founding-list eligibility against the appropriate existing records. People joining through December 4 at 11:59 p.m. New York time retain the rate. The exclusive cutoff is December 5 at 05:00 UTC. Review December 1–4 records for standard prices assigned under the earlier cutoff before sending invitations. Record when the complete invitation was received, then allow seven days, subject to actual places. Honor earlier eligible records even when the older schema has no saved price. Avoid overlapping discounts. Fellowships are separate invitations for selected career-panel participants.
4. Confirm the schedule including time zone, required accounts, tool costs, device requirements, student-proof process, assessment requirements, terms and refund policy. Verify the actual inventory against the published maximum of 16 participants (11 paid and 5 fellowships) including up to four student-rate places. Allocate provider-side payment limits across every public/private route, accounting for pending invitations and independent providers. Deactivate hosted links at the cutoff or when allocated inventory is exhausted, including previously shared links. Close or reconcile individual tier/provider links in their dashboards when capacity changes.
5. For PayPal and manual exceptions, reconcile successful payment in the corresponding provider dashboard, including amount, currency, purchaser, completed status and student proof before confirming enrollment. The site does not treat a browser return, email submission or client-side price as proof. [Stripe post-payment handling](https://docs.stripe.com/payment-links/post-payment)

## Stripe registration and confirmation

Apply migration 00028_rxdp_paid_registrations.sql in the cohort Supabase project before activating Stripe. Deploy the frontend and register https://therobotage.com/api/stripe/rxdp in Stripe Workbench for both checkout.session.completed and checkout.session.async_payment_succeeded.

Set RXDP_STRIPE_WEBHOOK_SECRET to the endpoint signing secret in Railway. Set RXDP_STRIPE_PROFESSIONAL_LINK_ID and RXDP_STRIPE_STUDENT_LINK_ID to the distinct plink_ IDs of the same standard payment links used by the website. The endpoint uses the signed Checkout Session, without a Stripe API key. Use fixed USD pricing, quantity one and the documented provider-controlled discounts. Collect the participant email address at checkout.

Confirm NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY and EMAIL_FROM_RESEARCH are configured on the server and the sender domain is verified. A paid session writes a registration before sending a transactional email with the existing The Robot Age template. Each session has a unique database key and a persistent email delivery timestamp. Check Stripe webhook deliveries for errors and replay failed events after resolving storage or delivery problems. Reconcile refunds, repeat purchases and student proof in the provider dashboard. An email confirms receipt of the registration and payment.

Exercise test-mode links and a test signing secret on staging with a separate database and test recipient. Set RXDP_STRIPE_MODE=test there. In production use live links, their live IDs, a live signing secret and RXDP_STRIPE_MODE=live. Confirm one registration and one confirmation on event replay before enabling public checkout.

## Railway settings

| Variable | Value |
| --- | --- |
| `RXDP_ENROLLMENT_STATE` | `interest` (default), `paid`, or `closed` |
| `RXDP_CHECKOUT_READY` | `true` only after completing provider and business checks, otherwise `false` |
| `RXDP_DEPOSIT_AND_BALANCE_TERMS` | Public deposit, remaining balance and payment deadlines for each rate |
| `RXDP_ACCESSIBILITY_OPTIONS` | Public alternatives for tools and participation, with contact instructions |
| `RXDP_TOOL_REQUIREMENTS_AND_COSTS` | Actual accounts, device requirements and all additional required costs |
| `RXDP_TERMS_REFUND_URL` | Public HTTPS URL containing approved course and refund terms |
| `RXDP_STRIPE_PROFESSIONAL_URL`, `RXDP_STRIPE_STUDENT_URL` | Live HTTPS buy.stripe.com Payment Links for standard tuition |
| `RXDP_PAYPAL_PROFESSIONAL_URL`, `RXDP_PAYPAL_STUDENT_URL` | Optional standard HTTPS paypal.com/ncp/payment links |
| `RXDP_ENROLLMENT_CUTOFF` | Actual closing instant in ISO 8601 with explicit offset or Z, if configured |
| `RXDP_CAPACITY_REACHED` | `true` when verified enrollment reaches cohort capacity, otherwise `false` |

Public links must contain no credentials, query parameters, discount codes or fragments. A disabled configuration or missing required enrollment details supplies no checkout links. Each tier opens only when it has a valid provider URL. The interest list remains available when a tier has no checkout link. Keep the webhook signing secret in server-only settings. Apply changes through the existing Railway release workflow. Set state to closed and disable provider links when closing the cohort.
