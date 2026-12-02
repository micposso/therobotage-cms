# Operating the 2026 RXD challenge

The permanent hub is `/challenges/12-days-of-rxd`. The 2026 archive and its twelve `day-NN` pages render on request. Research links to the initiative. Readers can use the briefs while mail is paused. The form appears when the edition is accepting signups and its services are configured.

## Schedule and content

Edit `frontend/src/lib/challenge/briefs.json` and `schedule.ts` together. The latter uses Temporal calendar dates in America/New_York, sets 9 a.m. releases and computes each following local midnight separately. The web server checks the release instant on every request. The worker uses the same schedule against database time. Deploy schedule edits to both services together before the affected releases. Already attempted messages retain their original content. The final release closes enrollment, including outstanding confirmation links. Existing daily jobs expire at midnight Eastern. Polling every fifteen minutes determines when an eligible notification is attempted.

For a new year, retain the 2026 content module and route, create the new edition’s module and year route, and register its own settings row with both switches off. Point its signup, activation, template and worker calls at its edition ID and calendar, preserving the 2026 archive. Update the initiative hub to link both archives. Start the new edition with zero subscriptions.

## Production setup

1. Apply `lms/supabase/migrations/00029_challenge_delivery.sql` in a transaction using the existing LMS migration workflow or protected SQL editor after the existing migrations. This creates the private challenge schema, a scoped PostgREST role, and restricted RPCs. Production Academy permissions gain the separate `rxdp_updates` purpose. Registration, pricing, checkout and job preferences remain independently scoped.
2. Configure both Railway services with the existing Supabase URL and publishable key, plus a project-signed scoped JWT carrying the `challenge_service` role in `SUPABASE_CHALLENGE_SERVICE_KEY`. Use the same high-entropy `CHALLENGE_TOKEN_SECRET` (at least 32 random bytes) on both. Changing it invalidates existing action links and prevents reading queued request payloads. Store keys in protected environment variables.
3. Reuse `RESEND_API_KEY` with Contacts read and email send access, verified `EMAIL_FROM_RESEARCH`, `JOB_ALERT_IP_SALT`, and actual company `MAILING_ADDRESS`. Links target the production site from `src/lib/site.ts`. Configure the Resend endpoint `https://therobotage.com/api/challenge/webhook` and set its signing secret in `RESEND_WEBHOOK_SECRET`. Select email.sent, delivered, delivery_delayed, failed, bounced, suppressed and complained. Disable provider click tracking for action links. Keep query strings out of reverse-proxy access logs for one-click requests.
4. Use the existing web service and root Railway config. Add a second service in the same project from the same repository and deployment branch, root directory `/`, custom config file `/railway.challenge.toml`, with no public networking. Its command runs `npm run challenge:dispatch` from `frontend` and exits. Railway schedules it with `*/15 * * * *` UTC. Each run claims at most 100 messages and stops claiming after four minutes. Backlog capacity depends on batch limits and account throttling.
5. For the controlled subscription set `CHALLENGE_DELIVERY_MODE=test` and `CHALLENGE_TEST_EMAILS` to your controlled inbox on both services. Run the protected SQL below. Use the actual form, confirm by pressing the button, inspect the welcome, and confirm at least one eligible later release and a duplicate worker run. Use a separate test project with shifted fixture dates for accelerated testing. A subscriber confirming after today's release gets the next release. Track accepted IDs and delivered receipts separately, inspect the controlled inbox, and test unsubscribe. Test subscribers stay in the test lane.
6. After checks, set `CHALLENGE_DELIVERY_MODE=live` on both production services, with Railway environment name `production`, `NODE_ENV=production`, and `CHALLENGE_PAUSED=false`. Switch the edition to live using the second statement below. New participants must confirm. No participant list is imported.

```sql
update challenge.settings set test_enabled=true where edition='2026';
-- After the controlled run
update challenge.settings set test_enabled=false, live_enabled=true where edition='2026';
```

## Pause and inspect

For an immediate database pause, set both enabled columns to false for the edition. Set `CHALLENGE_PAUSED=true` on both services for the global environment pause. A request already in flight at Resend can complete. The default disabled mode skips queue mutations and provider calls. The archive and unsubscribe remain accessible.

```sql
select edition, mode, kind, state, failure, count(*) from challenge.jobs
group by 1,2,3,4,5 order by 1,2,3,4,5;

select id, kind, day, attempts, first_attempt_at, retry_at, expires_at, provider_id
from challenge.jobs where state in ('failed','quarantined') order by snapshot desc;
select event, count(*) from challenge.receipts where processed_at is null group by event;
```

Run the scheduled command manually to retry due eligible work. It takes a short database lease, rechecks eligibility and global Resend preferences, and persists an encrypted request and stable provider key before sending. Retries preserve the exact payload. Leases recover after 90 seconds. A lost response retries within a conservative 23-hour window and the message expiry. Keep original job records, keys, timestamps and payloads intact. Accepted jobs await webhook reconciliation. Investigate quarantined jobs in Resend using message IDs, request history and the challenge_job tag before taking any manual action. Unmatched receipts can precede a send response or pertain to other mail on the domain. The SDK verifies events against the raw request body.

Confirmed course permission is available in the existing Academy permissions table under the normalized email and version. Check withdrawals, global preferences, and suppression when consuming it. The per-edition consent proof is the consumed confirmation record. The edition unsubscribe affects only the challenge. Bounces and complaints block challenge sends across editions.

## Verification and design

From `frontend`, run `npm run challenge:test`, `npm run challenge:dispatch` in disabled mode, `npm run typecheck`, `npm run lint` and `npm run build`. The integration suite runs actual migration/RPC code against isolated PostgreSQL (PGlite), with simulated HTTP provider responses and test time. It does not require production credentials.

The web composition uses Nav, Footer, PageHero, the Academy section layout, Certification buttons and headings, and JobAlertSignup form styles. The scoped calendar grid, daily brief, copy control and intentional token forms provide challenge-specific behavior. Typography and tokens come from SiteDocument, globals.css and the shared UI typography stylesheet. Emails reuse emailHtml and bulkEmailHtml. Desktop and mobile reference captures are in `output/12-days-of-rxd-2026/desktop-and-mobile-screenshots.zip`.

Provider references: [Railway cron](https://docs.railway.com/cron-jobs), [Resend idempotency](https://resend.com/docs/dashboard/emails/idempotency-keys), [Resend webhooks](https://resend.com/docs/webhooks/introduction), [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security).
