# Requirements

Final Phase 1 architecture review | 6 December 2026

OnlineMarketApp gives a single clothing and accessories business a searchable storefront and an owner workspace. The first categories are Bags, Shorts and Trousers. The owner can add more categories. Customers arrange purchases, payment and delivery directly with the seller.

| Actor | MVP capabilities | Acceptance |
| --- | --- | --- |
| Guest | Browse categories, search, filter and open product details with gallery, prices, colours, optional sizes and stock | Browsing requires no account. Category, availability and colour filters work with search. An optional size filter uses the same matching variant as the other variant filters. |
| Guest | WhatsApp, call and share a product | WhatsApp opens a URL-encoded message with product title, canonical URL and selected options when applicable. A phone link opens the dialer. Share supports the native sheet where available and a copy-link fallback. |
| Guest | Submit a public comment for moderation or send a private inquiry using name and phone | Product page shows approved comments and public owner replies only. Submission confirms receipt and explains the expected next step. |
| Owner | Manage categories, products, variants, images and business contacts | Categories are dynamic. Products support draft, publish, hide and archive. Product and variant stock are independent of publication. A setting controls public visibility of sold-out products. |
| Owner | Review, approve, hide and reply to comments and follow up on inquiries | Moderation shows the private phone to an authenticated administrator. Owner replies appear only with approved comments. Private inquiries remain in the owner workspace. |
| Owner | Review interactions and trends | Dashboard includes product and category views, WhatsApp and call clicks, shares, searches, accepted comments and inquiries, and top products by views and contacts. Each metric has a definition in the architecture. |

MVP exclusions include customer accounts, carts, checkout, online payments, orders, quantity tracking, multi-vendor features, delivery tracking and financial or sales reporting.

## Confirmed technical decisions

| Decision | Baseline |
| --- | --- |
| Directory / project name | `D:\Projects\OnlineMarket` / OnlineMarketApp |
| Architecture / framework | Modular monolith, Next.js App Router and TypeScript |
| Database / ORM | AlwaysData PostgreSQL, Prisma ORM 7.9 with `@prisma/adapter-pg` |
| Development / production | Local Next.js development with a dedicated AlwaysData database / Vercel Node.js with a separate AlwaysData production database. Use environment-scoped `DATABASE_URL` values. |
| Images / currency | Cloudinary for new product photos, with existing local photos retained / TZS |

## Decisions by phase

| When needed | Decision | Proposed default |
| --- | --- | --- |
| Before Phase 2 | Approve the architecture explicitly | Confirm the defaults in this review. The working directory is confirmed. Git metadata is absent in the current workspace. Confirm the intended Git remote only before connecting or pushing to one. |
| Before Phase 3 | Who can administer and how access is recovered | One operator-provisioned owner, email/password and database-backed sessions. Confirm who can verify the owner and execute password recovery. Defer MFA until after the MVP. |
| Before Phase 4 | Catalog and price rules | One category per product, optional size, colour required per variant, base price plus optional override, global sold-out display enabled by default. Confirm category cardinality, size and colour conventions, archive policy, and draft-image confidentiality. |
| Before Phase 5 | Brand assets, copy, language, local formatting | Working visual direction in the design system. Propose English initially and Africa/Dar_es_Salaam for local times. Currency is TZS. Confirm logo, photos, name, storefront language and business contact details. |
| Before Phase 6 | Comment and inquiry policies | Public display name and body with explicit disclosure, owner public reply on comments, owner follow-up offline for inquiries. Confirm moderation workflow and notification needs. |
| Before Phase 6 public submissions | Contact and moderation data | Confirm collection purpose, privacy notice, customer contact retention, deletion requests and audit retention. Use synthetic submissions until approved. |
| Before Phase 7 public tracking | Analytics retention and notice | Propose 90 days of events. Confirm the tracking disclosure and any applicable consent requirements before enabling collection. |
| Before production | Deployment details | Confirm a commercial Vercel plan, region placement, AlwaysData plan, database connection budget, TLS reachability and backup recovery window, separate preview data, quotas and a scheduled-job budget. |

Assume a modest catalog and interaction volume. Confirm launch traffic and image volumes before fixing provider limits.
