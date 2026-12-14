# Implementation roadmap

## Phase gates

Phase 1 establishes requirements, architecture, schema, route plan, design system and compatibility evidence. Architecture approval is required to start Phase 2. Documentation review applies in Phase 1. Build, lint, type checks, automated tests and responsive verification begin when the respective tooling or surfaces exist.

Each phase starts with repo inspection, affected modules and dependencies, implementation proposal, security considerations and the acceptance evidence below. Finish each phase with results, limitations, file changes and document updates.

| Phase | Work and boundaries | Acceptance evidence |
| --- | --- | --- |
| 1. Planning | Document the product, architecture, database, risks, design and unresolved decisions. | All six documents exist and agree on scope. Proposed dependencies have design-time evidence and explicit verification gates. |
| 2. Foundation and design system | Initialize App Router, TypeScript, npm lockfile, lint, Tailwind and selected shadcn primitives. Configure server-only env validation and Prisma 7.9. Establish tokens and base layouts. | Clean install without peer overrides, Prisma generation and validation, successful migration and query against the AlwaysData development database, including a dedicated shadow database if required, lint/type/build pass, token and base controls verified on narrow and wide screens. |
| 3. Owner authentication | Integrate the auth adapter, operator provisioning, email/password sign-in, sign-out, owner authorization and operator recovery. Defer MFA until after the MVP. | Guests cannot read admin data or call protected mutations. Verify owner sign-in, sign-out and session revocation. |
| 4. Catalog management | Build categories, product lifecycle, lightweight variants, image pipeline, business settings and audit entries. | Owner edits and publishes a sample catalog. Concurrency, price/stock constraints, signed image cleanup and admin audit events pass integration checks. |
| 5. Public storefront | Build home, catalog, filters, category pages, product pages and discovery metadata. | Guest browsing works with sharable filters, deliberate empty states and responsive gallery. Direct links, sitemap and social metadata honor visibility. |
| 6. Communication and moderation | Add call and share controls. Defer WhatsApp. Implement guest submissions, transactional submission analytics, moderation, owner replies and private inquiry management. Publish privacy notice before collecting public data. | Guest submissions are throttled and pending by default for comments. Public HTML, payloads, caches and logs expose no customer numbers. Moderation and reply visibility pass end-to-end tests. |
| 7. Analytics | Add validated browser event ingestion and scheduled event expiry. Verify transactional submission events from Phase 6. Build date filters, a daily activity view and product rankings with accessible counts. | Fixtures produce expected counts, retry duplicates are excluded, category and product attribution are correct, and metrics are labeled as interactions. |
| 8. Security, testing and performance | Audit authorization, cookies, database roles, rate limits, uploads, retention and cache boundaries. Exercise accessibility and optimize query/image performance. | Critical public and admin flows pass integration and browser tests. Verify keyboard, screen reader, small-screen and zoom use. Record representative query and page performance. |
| 9. Deployment and documentation | Configure Vercel production and preview environments, isolated AlwaysData databases, controlled migrations, backups, retention schedules, monitoring and owner handover. | A non-production Vercel deployment passes TLS, connection-budget and migration smoke checks. A restore drill passes. Owner confirms brand, catalog, contact channels, recovery and privacy settings before public launch. |

Prefer focused tests for publication and stock combinations, same-variant filters, private-data projections, admin authorization, atomic audit writes, media retries and event idempotency. Start with real PostgreSQL for database constraints and browser coverage for workflows crossing module boundaries.

## Phase 2 status

Architecture approval received. The workspace now contains the App Router storefront shell, shared UI primitives and semantic Tailwind tokens, module boundaries, and the server-only Prisma PostgreSQL foundation. The Prisma schema intentionally contains only the generator and datasource until later phases define application models. There is no feature migration to apply yet.

For local setup, install dependencies with npm, copy `.env.example` to `.env`, and set the AlwaysData development `DATABASE_URL`. Run `npm run db:validate` and `npm run db:check`. The latter performs a read-only Prisma query and checks the connection negotiated TLS. Configure a separate shadow database when a development migration needs one and automatic shadow creation is unavailable. Keep production credentials out of local development.

Eight token contrast tests passed. A fallback lint and TypeScript syntax pass used existing local tooling. npm registry DNS failed and the offline cache was incomplete. A clean install, lockfile, Prisma generation and validation, full type checking, a production build, and rendered responsive checks remain pending. The live database check also requires a development connection URL. Phase 3 remains gated on foundation verification and explicit user approval.

## Phase 3 owner operations

The MVP uses one operator-provisioned owner, email and password, and database-backed sessions. The server checks the current owner record and a session created by an eligible password sign-in before allowing access to `/admin` or protected operations. The public auth route allows sign-in and sign-out. MFA and enrollment are deferred until after the MVP.

### Set up development

1. Set `DATABASE_URL` to the isolated AlwaysData development database and verify it with `npm run db:check`.
2. Set `BETTER_AUTH_URL` to the exact browser origin, normally `http://localhost:3000`. Generate `BETTER_AUTH_SECRET` with `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"` and keep it stable. Production requires its own HTTPS origin, credentials and auth secret.
3. Apply the checked-in migrations with `npx prisma migrate deploy` against development. If there is no owner, run `npm run auth:owner -- provision` from a private terminal. The operator supplies their name, the owner email and the display name. The command shows the generated password once.
4. Run `npm run dev` and open `/admin/login`. Use the owner email and password. Existing owners keep their credentials and sign in again after the migration. Only sessions created by the new password sign-in flow qualify for access. Existing MFA records are retained for the MVP transition, with MFA endpoints inactive.

### Recover the owner password

A designated operator verifies the owner out of band and pauses application traffic to drain in-flight auth requests. Run `npm run auth:owner -- recover` in a private terminal. The command issues a new password, revokes sessions, clears prior authentication challenges and records the operator in the same transaction. Resume traffic and sign in with the new password.

Add `--custom-password` after `provision` or `recover` to enter and confirm a password of 8–128 characters through hidden terminal prompts. Provisioning requires an empty owner slot. Recovery requires the currently registered owner email.

### Verification checklist

Confirm anonymous access redirects to sign-in, incorrect credentials fail, the owner can sign in, public signup is unavailable, and sign-out revokes access. Test against the AlwaysData development database before deployment.

## Phase 4 and Phase 5 implementation

Owner catalog management and the guest storefront are implemented. See [catalog delivery](catalog-delivery.md) for development setup, the hosting configuration and verification steps. Apply the catalog migration to the development database before using these routes. See [Cloudinary product photos](cloudinary.md) for the current upload flow.

## Phases 6 through 8 implementation

Local media, guest submissions, moderation and aggregate analytics are implemented under the approved MVP scope. See [engagement delivery](engagement-delivery.md) for setup, retention, deployment limits and smoke checks. The floating WhatsApp button and footer link use the public number in Store settings. Cloudinary uploads were subsequently integrated. See [Cloudinary product photos](cloudinary.md).

## Owner workspace follow-up

Keep desktop navigation visible and mobile navigation in flow. Use catalog variant rules for stock badges and existing private review actions for resolving and reopening inquiries. Require explicit confirmation for inbox deletion. Only owners may delete empty categories. Remove linked analytics and audit the deletion atomically using existing Prisma relations. Reject linked products and preserve private messages. No schema or dependency changes.

### Deletion confirmation

Use one native modal in the shared owner form for products, photos, variants, categories, comments and inquiries. Keep the server confirmation contract and existing safeguards. Cancel and Escape must leave data untouched. Check accessible names, narrow screens, reduced motion and pending actions. No new dependencies.

### Sticky owner header

Keep the protected layout header above scrolling content, aligned with the desktop sidebar. Reserve space for focused controls and keep mobile account actions compact. No changes to authentication or dependencies.

### Owner catalog simplification
Category and variant actions and photo uploads must accept simplified forms, preserve owner checks and existing category links, and require no migration. Show the first ordered photo before View at mobile and desktop widths using existing media delivery.
