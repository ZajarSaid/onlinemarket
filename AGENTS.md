# OnlineMarketApp

Build a single-vendor fashion catalog. Guests browse and contact the seller, and the owner manages products and inquiries. Phases 6 through 8 are approved. New uploads use local server disk during development. Defer Cloudinary setup, WhatsApp integration and deployment.

Use a TypeScript Next.js App Router modular monolith, standard AlwaysData PostgreSQL, Prisma ORM 7.9 with `@prisma/adapter-pg`, Cloudinary and TZS. Host the app on Vercel. Use `DATABASE_URL` with separate AlwaysData databases and credentials for development and production. The project path is `D:\Projects\OnlineMarket`.

Read [requirements](docs/REQUIREMENTS.md), [architecture](docs/ARCHITECTURE.md), [database design](docs/DATABASE.md), [design system](docs/DESIGN_SYSTEM.md) and [roadmap](docs/ROADMAP.md). The open decisions in the requirements govern the proposed defaults.

Before each approved phase, inspect the existing implementation and document scope, affected modules and dependencies, architectural and security implications, and acceptance criteria. Use the installed design skills mapped in the design system. Follow the modular boundaries, validate server inputs and authorize every protected operation. Preserve public visibility rules and private contact details. Keep changes in scope. After each phase, run lint, type checking and relevant tests, verify responsive flows where applicable, update these documents, and report changes, results, limitations and next work.


## Chocolate design migration

- For UI work, read [DESIGN.md](DESIGN.md), [migration plan](docs/design/MIGRATION.md) and the reference image at `docs/design/OnlineMarket E-Commerce Design System.png` alongside the original product and architecture documents.
- DESIGN.md is the target visual authority; the legacy design-system document describes the pre-migration baseline. Implement only the approved migration phase. Phase 1 is documentation only; do not change runtime styling until Phase 2 is approved.
- Discover and read installed better-interface, better-ui, better-layout and applicable better-colors, better-typography, better-accessibility, better-motion and better-writing instructions and relevant supporting guides.
- Use existing Tailwind v4 semantic CSS variables and shadcn primitives; keep one runtime source of truth and avoid arbitrary theme hex, duplicate palettes or new UI dependencies. Preserve intentional status and WhatsApp brand roles; test contrast and responsive layouts.
- Adapt visual reference to single-vendor clothing catalog in TZS. No customer accounts, shopping carts, payments, orders, multi-seller features, social authentication or other unsupported functionality. Preserve catalog, media, filters, inquiries/comments, contact settings, owner authorization and APIs.
- Verify branch and working tree before every phase; preserve user changes. Do not switch branches, commit, push or merge without explicit approval. Report source and rendered verification separately.
<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
