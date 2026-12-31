# Customer notifications
1. Audit — welcome saves a cookie. No existing marketing permissions. Preserve skip and inquiry privacy.
2. Foundation — add isolated subscription, campaign and attempt tables. Require unique Tanzanian mobile numbers, explicit consent, suppression and transactional claims.
3. UI — protected admin navigation and responsive native dialogs using existing tokens and controls. Check preview, counts, confirmation and keyboard access.
4. Delivery — Twilio SMS and approved WhatsApp content, authenticated QStash batches and signed status callbacks. Test mode must never enqueue.
5. Verification — lint, typecheck, tests, migration and responsive checks. No real sends or deployment.

## Operation

The confirmed AlwaysData development database has migration 20261231000000_notifications. For other development targets, review pending migrations before applying them. Generate the Prisma client. Open /admin/notifications as the owner. Development mode supports composition, preview, history and drafts. It never queues test sends. The optional Cloudinary upload is a real upload even in preview mode. Existing local images can be previewed but cannot be sent. Cloudinary attachments must be publicly accessible. Remove unused uploads manually.

The welcome checkbox covers SMS and WhatsApp together. Only canonical +255 mobile numbers beginning with 6 or 7 qualify. Recent means the last 30 days. Duplicate opt-ins leave original timestamps and suppression intact. There is no phone ownership verification or automatic re-enrollment. The private unsubscribe link opens a confirmation page. Its POST suppresses both channels. Treat links as secrets and redact query strings from logs. Review consent text, number ownership controls, retention, pricing and sender compliance before enabling live traffic.

## Live configuration

Use a public HTTPS BETTER_AUTH_URL without a trailing slash. Supply server-only values from .env.example. Use the Twilio account SID and Auth Token, a [Tanzania-compatible sender](https://www.twilio.com/en-us/guidelines/tz/sms) for SMS and an approved WhatsApp sender in E.164 format without the whatsapp prefix. Approve [Twilio Content templates](https://www.twilio.com/docs/content/send-templates-created-with-the-content-template-builder) with body “OnlineMarket: {{1}}” and a second line “Unsubscribe: {{2}}”. The media template also needs an approved image header using {{3}} for the HTTPS image URL. Check rendered template and variable restrictions with the provider before activation. Set TWILIO_TEXT_SID and optionally TWILIO_IMAGE_SID to corresponding HX identifiers. No fixed cost is assumed.

Set QSTASH_TOKEN and a separate random NOTIFICATION_JOB_SECRET of at least 32 characters. Use the default QStash endpoint. The queue forwards only a campaign ID and a bearer secret to /api/notifications/jobs. Never publish the secret. Set NOTIFICATIONS_LIVE=true only after a controlled staging review. Each manual send freezes membership and queues batches of ten. Recheck consent before each dispatch. Refresh history to monitor. Resume requeues outstanding work after a queue interruption. Conditional claims prevent simultaneous workers sending the same attempt.

Twilio sends [signed form callbacks](https://www.twilio.com/docs/usage/security) to /api/notifications/status?id=<attempt UUID>. Preserve the exact external URL through proxies. Sent counts attempts marked sent or delivered. Delivered includes read confirmations and records callback receipt time. Failed counts failed attempts including earlier retries. History uses the latest attempt per subscriber. Only definite failures qualify for up to two owner retries, after processing ends. Suppressions never count as deliveries. Unconfirmed accepted, unknown or interrupted sending attempts stay processing. Reconcile them with provider logs manually before any further action. History and member lists currently load in full.

## Checks

Isolated PostgreSQL accepted the migration and de-duplicated a subscriber insert. An isolated Edge component fixture with mock actions exercised selection, typing, confirmation and escape at 1280, 375 and 320 px. No horizontal overflow. The confirmed AlwaysData development database passed verified TLS and Prisma status checks after deployment of the single pending migration. A rollback-only transaction exercised all three new tables and left zero records. A separate signed-in Edge run against the built Next.js app and disposable TLS PostgreSQL verified guest restrictions, optional consent, duplicate normalization, owner login, SMS draft persistence, mobile WhatsApp editing, local product image selection and removal, history, audience changes and opt-out suppression. Live sending stayed disabled and no delivery attempts were created by the workflow. Live Twilio, QStash and Cloudinary uploads remain unverified.

Lint, type checking, 75 tests and the production build passed. Isolated SQL checks also verified exclusive claims, unique attempts and preservation of suppression after a duplicate signup.
