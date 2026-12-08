# Phases 6–8 delivery

Both product forms accept Tanzanian mobile numbers in local or international format. Local numbers are converted to international format before storage. Invalid entries identify the field to correct. During the signed-out smoke test, try both formats and verify that an incomplete number shows a phone-specific error.

New product photos now use Cloudinary. Follow the [Cloudinary setup](cloudinary.md) for new uploads. The local-storage notes below describe the original Phase 6–8 delivery.


Phase 6 adds guest inquiries, moderated comments, owner replies and a data-use notice. Customer contact details remain in the owner workspace. Only explicitly approved comment text and owner replies enter the public projection. Submission and engagement counts are written in the same database transaction.

Phase 7 adds limited first-party aggregate analytics, time filters and product rankings. No raw searches, phone numbers or persistent visitor IDs enter analytics. Phase 8 focuses on media decoding and access, data validation, rate limits, retention, owner authorization, keyboard-friendly form controls, and verification.

## Development setup

- Apply the checked-in migrations to your AlwaysData development database with `npx prisma migrate deploy`.
- Run `npm run dev` and follow the Cloudinary setup for new uploads. Back up `.data/product-images` alongside the development database if you need to preserve existing local photos.
- Set the optional store phone under Store settings to display a call button. Save a public WhatsApp number in international format to show the floating button and footer chat link. On a narrow storefront page, verify that the floating button opens a chat with the saved number. Clear the number and confirm both chat links disappear.
- Create and publish a product. Send an inquiry and a comment while signed out. Check the private inbox, approve the comment after reviewing public text, add an owner reply, and check the product page and analytics. Sign out again and verify owner routes redirect. On a narrow screen, check the upload form, filters, inquiry fields and the analytics table with keyboard and zoom.

## Data use and maintenance

Submissions and recorded interactions use a 90-day retention default. The authenticated catalog maintenance route also prunes expired engagement data and rate windows in bounded batches. On Vercel set CRON_SECRET for the scheduled job. When running locally, call the same route with the configured Bearer token to run cleanup. The maintenance job must run regularly for retention to take effect. Analytics are descriptive counts, not unique visitors or sales. Phone clicks record an attempted contact, not a completed call.

Existing local photos are tied to the machine that uploaded them. Cloudinary now handles new uploads. See [Cloudinary product photos](cloudinary.md).

## Verification

Lint, TypeScript, Prisma validation and 23 automated tests passed. Disposable PostgreSQL 18 applied the full migration chain and passed the engagement constraints, rate-cap and submission/reply deletion checks. Webpack compiled and type-checked, but the workspace denied a prerender write under .next. Live AlwaysData and responsive browser checks remain pending in this workspace. Do not treat the development disk image store as a production deployment solution.
