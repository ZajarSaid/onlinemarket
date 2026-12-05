# OnlineMarketApp

Build a single-vendor fashion catalog. Guests browse and contact the seller, and the owner manages products and inquiries. Phase 1 is documentation only. Wait for explicit architecture approval before initializing the app or writing features.

Use a TypeScript Next.js App Router modular monolith, standard AlwaysData PostgreSQL, Prisma ORM 7.9 with `@prisma/adapter-pg`, Cloudinary and TZS. Host the app on Vercel. Use `DATABASE_URL` with separate AlwaysData databases and credentials for development and production. The project path is `D:\Projects\OnlineMarket`.

Read [requirements](docs/REQUIREMENTS.md), [architecture](docs/ARCHITECTURE.md), [database design](docs/DATABASE.md), [design system](docs/DESIGN_SYSTEM.md) and [roadmap](docs/ROADMAP.md). The open decisions in the requirements govern the proposed defaults.

Before each approved phase, inspect the existing implementation and document scope, affected modules and dependencies, architectural and security implications, and acceptance criteria. Use the installed design skills mapped in the design system. Follow the modular boundaries, validate server inputs and authorize every protected operation. Preserve public visibility rules and private contact details. Keep changes in scope. After each phase, run lint, type checking and relevant tests, verify responsive flows where applicable, update these documents, and report changes, results, limitations and next work.
