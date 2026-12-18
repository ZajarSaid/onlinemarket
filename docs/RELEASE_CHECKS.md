# OnlineMarket V1 release checks

## Local verification on 19 December 2026

- ESLint, Prisma validation, TypeScript and all 60 tests passed.
- Windows denied creation of the Prisma junction during the default Turbopack build. The Webpack production build passed. The default build script is unchanged.
- Run `node tests/release-smoke.mjs` after building. The nine checks use a temporary loopback port with a deliberately unavailable database. Four owner routes redirected guests to sign-in, both media write routes rejected anonymous requests, feedback GET returned 405 and invalid feedback and legacy comment requests returned 400.
- An isolated PostgreSQL-compatible migration replay using PGlite verified historical comment copying, private replies, inquiry links, optional contact, duplicate suppression, throttling, confirmed deletion and retention. Owner identity and Next cache invalidation were simulated for the isolated action tests.
- Chrome component preview with sample content covered 320px and desktop layouts, carousel navigation, variant and photo dialogs, dismissal and feedback fields. The actual admin session, Cloudinary and hosted database were outside this preview.

## Before release

1. Verify the target environment and a restorable backup. Check `npx prisma migrate status` against development. Review pending entries. The two feature migrations in order are `20261218000000_variant_images` and `20261219000000_private_feedback`.
2. Pause old writers and scheduled cleanup. Apply reviewed pending migrations with `npx prisma migrate deploy` on the approved database. Check status again, then run `npm run db:check`. Follow [database checks](DATABASE.md) to compare record counts, prices, inquiry links, feedback and replies. Keep old public comment routes offline throughout cutover.
3. Use the project Node 24 runtime. Run `npm ci`, `npm run db:validate`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and the route checks. If local Windows junction creation is blocked, use `npm run build -- --webpack` for local compilation. Verify the actual deployment build separately.
4. Check the environment-specific origin, authentication secret, database TLS, Cloudinary folder and credentials, and cron secret. Use disposable development products for real owner create, edit, replace and delete checks. Confirm a gallery image survives variant removal, Cloudinary cleanup completes and an inquiry prevents product deletion. Check touch gestures and keyboard focus on the actual pages.
5. Submit private feedback with and without contact. Verify owner-only access, no public page or API exposure, and deletion after confirmation. Check the inquiry workflow separately. Purge older product caches, verify the deployed public pages and resume scheduled jobs. For recovery follow DATABASE.md. Production changes require separate authorization.
