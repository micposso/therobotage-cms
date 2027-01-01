# RXDP enrollment operations

The Railway frontend serves `/learn/rxdp`. Default settings keep the interest list open. The cohort starts February 9, 2027. The shared catalog lists all eight Tuesdays through March 30, 7:30–10 p.m. ET. January 19 and February 2 are free previews. Turn on checkout only after checking prices, requirements, terms, provider settings and actual availability.

## Database and consent

Apply `lms/supabase/migrations/00027_rxdp_consent.sql` after migrations 24–26, before releasing the frontend. The existing Academy Supabase client uses `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_ACADEMY_INTEREST_SERVICE_KEY`. Preserve the historical RPDP program, cohort, version and offer identifiers. New canonical and historical localized source paths are accepted. Existing transactional course confirmations retain the configured Resend sender.

Community membership is its own explicit signup in the same Supabase service. The optional project checkbox permits contact about publication only. Both use `academy_contact_permissions`, keyed by normalized email, purpose and consent version, with source and database timestamp. Course interest and its optional general-marketing selection remain in their existing table. For a withdrawal, set the appropriate purpose row’s `withdrawn_at`. Honor these withdrawals and the email provider’s suppression/unsubscribe list before sending anything. Do not import existing registrants, contacts or downloaders into a community audience. Confirm the specific excerpts, wording, attribution and channels before future publication. Disclose any relevant fellowship or incentive alongside a testimonial. [FTC guidance](https://www.ftc.gov/business-guidance/resources/consumer-reviews-testimonials-rule-questions-answers)

## Founding cohort launch review

Keep `RXDP_ENROLLMENT_STATE=interest` and `RXDP_CHECKOUT_READY=false` until founder review of the local preview, rates, terms, required tools, accessibility, tax treatment and account readiness. Confirm any rules for nonpayment, rescheduling and jurisdiction with the founder and legal reviewer. Verify the publication date on the Terms page before release.

1. Verify the live hosted Stripe link and matching `RXDP_STRIPE_DEPOSIT_LINK_ID` in the dashboard. Require one $50 USD deposit per checkout, participant email collection and a shared limit of 11 completed paid reservations across both rates. Reconcile prior sales and deactivate legacy full-tuition links. Five separately selected fellowships need no payment.
2. Set `RXDP_DEPOSIT_URL` and independently verify `RXDP_DEMO_RSVP_URL` for the free January 19 preview. Check the final destination after redirects. Never use Stripe for previews. After human verification, record the lowercase SHA-256 of each exact URL in `RXDP_DEPOSIT_VERIFIED_SHA256` or `RXDP_DEMO_RSVP_VERIFIED_SHA256`. These hashes detect configuration changes. They cannot verify a provider account, price, redirects or availability.
3. Provide bilingual `RXDP_TOOL_REQUIREMENTS_AND_COSTS` and `RXDP_ACCESSIBILITY_OPTIONS` covering software, accounts, devices, additional costs and accessible alternatives. Confirm all eight sessions and course details.
4. After approval, apply migrations 00028 through 00030 in sequence if pending. Configure the existing signed endpoint `/api/stripe/rxdp` for checkout.session.completed and checkout.session.async_payment_succeeded. Set `RXDP_STRIPE_MODE=live`, `RXDP_STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY` and verified `EMAIL_FROM_RESEARCH`. Historical tier IDs are only for legacy receipts. Test duplicate delivery with the mocked webhook suite.
5. Activate with `RXDP_ENROLLMENT_STATE=paid` and `RXDP_CHECKOUT_READY=true`. Optional `RXDP_ENROLLMENT_CUTOFF` requires an ISO timestamp with offset. At capacity, disable the Stripe link and set `RXDP_CAPACITY_REACHED=true`. For manual closure set state to `closed`. The website cannot enforce limits on shared direct links.

## Reconciliation

Count successful deposits by unique session in `rxdp_deposits`. The analytics event `rpdp_reserve_cta_click` measures intent only. Monitor webhook failures and replay failed deliveries. Reconcile refunds in Stripe. Verify student eligibility and any existing founding offer manually. Send a customer-specific Stripe invoice for confirmed tuition less $50 ($449 professional or $200 eligible student at standard rates), due February 5, 2027. No automatic charge. Confirm payment before sending onboarding details.
