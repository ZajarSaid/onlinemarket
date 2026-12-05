# Implementation roadmap

## Phase gates

Phase 1 establishes requirements, architecture, schema, route plan, design system and compatibility evidence. Architecture approval is required to start Phase 2. Documentation review applies in Phase 1. Build, lint, type checks, automated tests and responsive verification begin when the respective tooling or surfaces exist.

Each phase starts with repo inspection, affected modules and dependencies, implementation proposal, security considerations and the acceptance evidence below. Finish each phase with results, limitations, file changes and document updates.

| Phase | Work and boundaries | Acceptance evidence |
| --- | --- | --- |
| 1. Planning | Document the product, architecture, database, risks, design and unresolved decisions. | All six documents exist and agree on scope. Proposed dependencies have design-time evidence and explicit verification gates. |
| 2. Foundation and design system | Initialize App Router, TypeScript, npm lockfile, lint, Tailwind and selected shadcn primitives. Configure server-only env validation and Prisma 7.9. Establish tokens and base layouts. | Clean install without peer overrides, Prisma generation and validation, successful migration and query against the AlwaysData development database, including a dedicated shadow database if required, lint/type/build pass, token and base controls verified on narrow and wide screens. |
| 3. Owner authentication | Integrate stable auth adapter, owner provisioning, password and MFA, sign-out and recovery. Add protected shell. | Guests cannot read admin data or call protected mutations. Owner completes enrollment, sign-in, backup-code recovery, operator recovery and revocation in an isolated test environment. Exercise auth rate limits. |
| 4. Catalog management | Build categories, product lifecycle, lightweight variants, image pipeline, business settings and audit entries. | Owner edits and publishes a sample catalog. Concurrency, price/stock constraints, signed image cleanup and admin audit events pass integration checks. |
| 5. Public storefront | Build home, catalog, filters, category pages, product pages and discovery metadata. | Guest browsing works with sharable filters, deliberate empty states and responsive gallery. Direct links, sitemap and social metadata honor visibility. |
| 6. Communication and moderation | Add contextual WhatsApp, call and share flows. Implement guest submissions, transactional submission analytics, moderation, owner replies and private inquiry management. Publish privacy notice before collecting public data. | Guest submissions are throttled and pending by default for comments. Public HTML, payloads, caches and logs expose no customer numbers. Moderation and reply visibility pass end-to-end tests. |
| 7. Analytics | Add validated browser event ingestion and scheduled event expiry. Verify transactional submission events from Phase 6. Build date filters, trend views and rankings with Recharts and table equivalents. | Fixtures produce expected counts, retry duplicates are excluded, category and product attribution are correct, and metrics are labeled as interactions. |
| 8. Security, testing and performance | Audit authorization, cookies, database roles, rate limits, uploads, retention and cache boundaries. Exercise accessibility and optimize query/image performance. | Critical public and admin flows pass integration and browser tests. Verify keyboard, screen reader, small-screen and zoom use. Record representative query and page performance. |
| 9. Deployment and documentation | Configure Vercel production and preview environments, isolated AlwaysData databases, controlled migrations, backups, retention schedules, monitoring and owner handover. | A non-production Vercel deployment passes TLS, connection-budget and migration smoke checks. A restore drill passes. Owner confirms brand, catalog, contact channels, recovery and privacy settings before public launch. |

Prefer focused tests for publication and stock combinations, same-variant filters, private-data projections, admin authorization, atomic audit writes, media retries and event idempotency. Start with real PostgreSQL for database constraints and browser coverage for workflows crossing module boundaries.

## Phase 2 status

Architecture approval received. The workspace now contains the App Router storefront shell, shared UI primitives and semantic Tailwind tokens, module boundaries, and the server-only Prisma PostgreSQL foundation. The Prisma schema intentionally contains only the generator and datasource until later phases define application models. There is no feature migration to apply yet.

For local setup, install dependencies with npm, copy `.env.example` to `.env`, and set the AlwaysData development `DATABASE_URL`. Run `npm run db:validate` and `npm run db:check`. The latter performs a read-only Prisma query and checks the connection negotiated TLS. Configure a separate shadow database when a development migration needs one and automatic shadow creation is unavailable. Keep production credentials out of local development.

Eight token contrast tests passed. A fallback lint and TypeScript syntax pass used existing local tooling. npm registry DNS failed and the offline cache was incomplete. A clean install, lockfile, Prisma generation and validation, full type checking, a production build, and rendered responsive checks remain pending. The live database check also requires a development connection URL. Phase 3 remains gated on foundation verification and explicit user approval.
