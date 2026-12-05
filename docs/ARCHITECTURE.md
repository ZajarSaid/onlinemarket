# Architecture

## Application boundaries

Use one Next.js App Router application with two layouts and one PostgreSQL database. Public Server Components call catalog read services directly. Client Components handle gallery controls, share, interactive filters and client-only charts. Forms in the owner workspace use Server Actions. Route Handlers serve authentication and event ingestion. All write entry points call the same module services, with Zod parsing at the boundary and business invariants checked inside the services.

Feature modules own domain rules and repositories. Repositories own Prisma queries and transaction participation. Public reads return explicit projections with eligible records only. Keep Prisma, auth, Cloudinary and environment schemas in server-only modules. The validation schemas that are safe for the browser may be reused by client forms. Route components receive typed DTOs. Admin mutations and audit rows commit together when they affect the database.

| Access | Paths | Purpose |
| --- | --- | --- |
| Public | /, /products, /products/[slug], /categories, /categories/[slug] | Home, discover and filter, product detail, category index and category listings |
| Public utilities | /privacy, /sitemap.xml, /robots.txt | Data collection notice and public discovery metadata |
| Public API | POST /api/events | Validated first-party interaction events |
| Admin entry | /admin/login, /api/auth/[...all] | Owner sign-in and required auth endpoints |
| Authenticated | /admin, /admin/categories, /admin/categories/new, /admin/categories/[id]/edit | Workspace and category management |
| Authenticated | /admin/products, /admin/products/new, /admin/products/[id]/edit | Product, image and variant management |
| Authenticated | /admin/comments, /admin/inquiries, /admin/settings, /admin/analytics | Moderation, inquiry follow-up, business details and analytics |

Proposed folder tree for approved implementation.

```text
src/
  app/
    (storefront)/
    admin/
      login/
      (protected)/
    api/
      auth/[...all]/
      events/
  components/
    ui/
    storefront/
    admin/
  modules/
    catalog/
    business/
    engagement/
    analytics/
    audit/
  server/
    auth/
    db/
    images/
    rate-limit/
    env/
  generated/prisma/
  styles/
prisma/
  migrations/
prisma.config.ts
tests/
docs/
```

Start with server-rendered public routes and request-time visibility checks. Apply a shared public visibility predicate to search, product detail, category listings, sitemap, social metadata and public comments. Return 404 for ineligible direct links. Introduce public caching only with tested invalidation on publication, variant stock, category visibility, moderation and settings changes. Admin and private responses use request-specific data and avoid shared caches. Query parameters represent browse filters, sorting and bounded pagination. Use PostgreSQL for catalog search with a bounded, parameterized case-insensitive match over product names and descriptions initially. Evaluate trigram or full-text indexes with realistic data before adding them.

## Deployment and database access

Run local development against a dedicated AlwaysData PostgreSQL development database. Run production on Vercel's Node.js runtime against a separate AlwaysData production database. Vercel previews use non-production credentials and synthetic data only. Keep DATABASE_URL server-only and scope it by environment. Connect through standard PostgreSQL on the account hostname and direct port 5432, using pg and @prisma/adapter-pg. Confirm verified TLS from the developer machine and a Vercel preview using the real provider hostname and trusted CA. Resolve any TLS or remote access restrictions before deployment. [AlwaysData PostgreSQL](https://help.alwaysdata.com/en/docs/web-hosting/databases/postgresql/)

Reuse a small pg pool per warm instance with bounded connection and idle timeouts. Budget connections across concurrent Vercel instances and leave headroom for migrations and operations. AlwaysData documents a 50-connection limit per user on Public Cloud. Confirm the account limit and load-test before changing pool settings. Use a commercial Vercel plan for the storefront. [AlwaysData PostgreSQL](https://help.alwaysdata.com/en/docs/web-hosting/databases/postgresql/) · [Vercel terms](https://vercel.com/legal/terms)

Provision the databases and users in AlwaysData's administration panel. Scope each user to its environment. Prefer separate runtime and migration users where the provider supports durable grants. The migration user needs schema DDL and ownership of the objects it alters. Verify the runtime user's CRUD and sequence access after migrations and panel changes. AlwaysData can reapply panel-managed grants over manual changes, so verify effective privileges with the actual account before relying on finer-grained controls. Keep migration credentials out of the deployed runtime. [AlwaysData permissions](https://help.alwaysdata.com/en/docs/web-hosting/databases/postgresql/#permissions)

Use the same DATABASE_URL variable name in the app and Prisma CLI, with the correct credentials injected into each process. Run prisma migrate dev against development only. If the shared host does not permit automatic shadow creation, provision a separate disposable AlwaysData database and set datasource.shadowDatabaseUrl in prisma.config.ts from SHADOW_DATABASE_URL for development. Check that the shadow URL targets a different database from both app databases, since Prisma resets the shadow schema. Run prisma migrate deploy as a controlled release command with production migration credentials. It needs no shadow database. [Prisma shadow database](https://www.prisma.io/docs/orm/v7/prisma-migrate/understanding-prisma-migrate/shadow-database)

## Dependency compatibility

Plan on Node.js 24 LTS, npm with a committed lockfile, Next.js 16, React and React DOM 19.2 on matching patched versions, TypeScript 5.9 in strict mode, and the same AlwaysData-supported PostgreSQL major version for development and production. Use supported modern browsers. Check registry dist-tags and advisory status at Phase 2, pin the resolved patches and require a clean peer resolution, build and database smoke test. Official documentation and published release listings support the design-time pairing. Direct npm registry access from this workspace was unavailable during Phase 1. Exact patch metadata, install resolution and runtime checks belong to Phase 2.

| Component | Proposed integration | Compatibility basis |
| --- | --- | --- |
| Next.js 16 / React 19.2 | App Router, Node.js runtime, matching React and React DOM | Node 24 clears Next.js minimum. Verify React peers of the chosen stable Next.js patch. [Next.js installation](https://nextjs.org/docs/app/getting-started/installation) |
| Prisma ORM 7.9 | Pin prisma, @prisma/client and @prisma/adapter-pg to 7.9.0. Use pg 8, ESM, prisma-client with explicit generated output, PrismaPg, and prisma.config.ts for migrations with explicit environment loading. | Prisma 7 supports Node 24 and requires a driver adapter for this setup. Use Prisma CLI generation and migration validation before the DB smoke test. [Prisma v7 guide](https://www.prisma.io/docs/guides/upgrade-prisma-orm/v7) · [Prisma Client 7.9.0 release listing](https://newreleases.io/project/npm/%40prisma/client/release/7.9.0) · [PostgreSQL adapter 7.9.0 release listing](https://newreleases.io/project/npm/%40prisma/adapter-pg/release/7.9.0) |
| Tailwind CSS 4 / shadcn/ui | Tailwind v4 CSS theme tokens and PostCSS integration. Generate only needed primitives with the stable shadcn CLI. | shadcn documents React 19 and Tailwind v4 support. Review transitive peers of each selected primitive. [shadcn Tailwind v4](https://ui.shadcn.com/docs/tailwind-v4) |
| Zod 4 | Shared input contracts where safe, with strict TS | Zod 4 is stable and tested with TS 5.5+. [Zod](https://zod.dev/) |
| Better Auth, stable release | Proposed for owner credentials, Prisma PostgreSQL adapter, DB sessions and TOTP | Official Prisma 7 and Next.js guides document integration. Phase 3 gates the exact adapter pairing, enrollment, recovery, revocation and closed sign-up. [Prisma adapter](https://better-auth.com/docs/adapters/prisma) · [Next.js integration](https://better-auth.com/docs/integrations/next) |
| Cloudinary 2.x Node SDK | Stable patched SDK, server-only signed uploads | Official SDK supports Node.js and signed upload flows. [Cloudinary](https://cloudinary.com/documentation/node_image_and_video_upload) |
| Recharts 3 | Client-only chart island with matched react-is if the chosen package requires it | Check exact React and react-is peer ranges for the selected patch. Test a responsive chart inside the admin layout. [Recharts package](https://www.npmjs.com/package/recharts) |

## Security and operations

- Provision the owner using an operator-controlled process and disable public signup. Require password and TOTP before every new owner session can access any protected operation. Disable trusted-device bypass, public sign-up and self-service resets for the MVP. Use HTTPS, secure HttpOnly cookies, appropriate SameSite and bounded expiry, session revocation on credential or MFA changes, trusted origins and rate limiting on authentication. Resolve a valid session and owner authorization within every protected read, action and route handler. Layout checks are for navigation and UX.
- Give the owner one-time backup codes to keep offline. If the owner loses access to all factors, a designated operator verifies identity out of band and uses an audited runbook to revoke sessions and stale factors. Require a fresh password and TOTP enrollment before granting access again. Confirm recovery authority before Phase 3 and test both paths with the stable adapter. [Better Auth MFA](https://better-auth.com/docs/plugins/2fa)
- Validate and bound every input server-side. Treat comments and replies as plain text. Use a honeypot, check public display names and bodies for apparent contact details, and require the moderator to review both before approval. Use trusted platform request metadata for the keyed rate-limit identifier. Reject or send suspected spam to moderation, and limit bursts by route and short-lived keyed network identifier through a shared store across replicas. PostgreSQL counters with atomic increments and expiry are the default starting point. Add a challenge if measured abuse justifies it.
- Store customer numbers only in private records. Restrict projections, avoid phone numbers in analytics, URLs and log payloads, and mask them in review lists. Audit contact-detail reveals, moderation and changes to catalog, contacts and credentials using record IDs and safe summaries. Protect backups, connection strings, encryption keys and signing credentials with provider secrets and least-privilege DB roles, with separate runtime and migration access.
- Accept authenticated uploads one image at a time through a Node Route Handler. Start with a 4 MB total request cap including multipart overhead under the stable Vercel limit. Validate real product photos before adding a signed direct upload path. Start with server-mediated signed upload and raster allowlists using decoded type and dimensions, provider limits and server-owned asset identifiers. Choose the actual upload cap below the deployment ingress limit. Reserve the server-owned asset ID and a durable pending cleanup row before upload. Attach the asset and resolve pending cleanup in one DB transaction. Use an idempotent, secret-protected scheduled cleanup job with database claims and an in-flight grace period. Application hide and CDN delivery are separate. [Vercel function limits](https://vercel.com/docs/functions/limitations) · [Vercel cron](https://vercel.com/docs/schedules/cron-jobs/manage-cron-jobs) Failed attachments and deletions use durable cleanup records and idempotent retry. Restrict image rendering to the configured account. Use authenticated Cloudinary delivery if draft imagery requires confidentiality. Confirm media access and purge semantics before launch.
- Return actionable validation errors and generic unexpected errors with correlation identifiers. Use structured logs without sensitive payloads. Verify access controls, cache behavior, account recovery, scheduled cleanup and backups in staging. [OWASP Next.js](https://cheatsheetseries.owasp.org/cheatsheets/Nextjs_Security_Cheat_Sheet.html) · [OWASP logging](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)

## Analytics definitions

| Event | Count when |
| --- | --- |
| Product view / category view | Eligible detail or category screen renders in the browser. Count once per client navigation using an event ID to deduplicate delivery retries. Prefetch generates no event. |
| WhatsApp / call click | Visitor activates the corresponding link. Counts express contact intent. |
| Share | Native share resolves or copying the product link succeeds. A native share resolution does not establish delivery. |
| Search | A visitor executes a nonempty search. Store no raw search terms initially. |
| Comment / inquiry | Valid submission commits. Use distinct event types and a submission-specific idempotency key. |

Browser events are best effort and anonymous. Use server timestamps, a bounded event schema, eligible entity validation, throttling and retry deduplication. Public event ingestion accepts browser event types only. For dashboard date ranges, bucket by business timezone and compute most-viewed and most-contacted products (WhatsApp plus call clicks) from the same data. Begin with indexed aggregate queries. Label counts as recorded interactions. Provide tabular equivalents for charts. Write submission events with accepted submissions in Phase 6. Add browser events and reporting in Phase 7. Propose a rolling 90-day event window, enforced by bounded scheduled deletes and dashboard date limits. Finalize tracking disclosure before browser collection. Submission events retain no contact fields or submission foreign key so contact deletion does not erase anonymous counts before event expiry.
