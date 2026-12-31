# Requirements

Final Phase 1 architecture review | 6 December 2026

OnlineMarketApp gives a single clothing and accessories business a searchable storefront and an owner workspace. The first categories are Bags, Shorts and Trousers. The owner can add more categories. Customers arrange purchases, payment and delivery directly with the seller.

| Actor | MVP capabilities | Acceptance |
| --- | --- | --- |
| Guest | Browse categories, search, filter and open product details with gallery, prices, colours, optional sizes and stock | Browsing requires no account. Category, availability and colour filters work with search. An optional size filter uses the same matching variant as the other variant filters. |
| Guest | WhatsApp, call and share a product | WhatsApp opens a URL-encoded message with product title, canonical URL and selected options when applicable. A phone link opens the dialer. Share supports the native sheet where available and a copy-link fallback. |
| Guest | Leave private feedback at /feedback or send a private product inquiry | Feedback requires a name and message with optional phone or email. Inquiries require name, phone and product. Neither is published. |
| Owner | Manage categories, products, variants, images and business contacts | Categories are dynamic. Products support draft, publish, hide and archive. Product and variant stock are independent of publication. A setting controls public visibility of sold-out products. |
| Owner | Read and delete private feedback and follow up on product inquiries | Comments shows private feedback newest first. Deletion requires confirmation. Only inquiries support new and resolved states. |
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
| Confirmed | Visitor feedback | One private feedback form, no approval or publishing. Preserve historical replies privately. Keep inquiries separate. |
| Before Phase 6 public submissions | Contact and moderation data | Confirm collection purpose, privacy notice, customer contact retention, deletion requests and audit retention. Use synthetic submissions until approved. |
| Before Phase 7 public tracking | Analytics retention and notice | Propose 90 days of events. Confirm the tracking disclosure and any applicable consent requirements before enabling collection. |
| Before production | Deployment details | Confirm a commercial Vercel plan, region placement, AlwaysData plan, database connection budget, TLS reachability and backup recovery window, separate preview data, quotas and a scheduled-job budget. |

Assume a modest catalog and interaction volume. Confirm launch traffic and image volumes before fixing provider limits.
Approved storefront change — browsing stays public. Require welcome phone entry before writing a private product inquiry. No customer accounts, phone ownership verification or marketing enrollment. Only available products qualify for Latest Products. Full catalog retains the owner visibility setting.
Inquiries are the sole written channel. Retire general feedback and preserve old messages in the owner inbox.
Approved browsing update supersedes previous customer filter requirements. Store, product list and category pages use newest-first browsing with search and pagination. Ignore legacy size, colour and sort query values. Keep product variant selection.

## Customer notifications

Promotions require explicit optional consent on the welcome screen. Skipping, saving a number and making inquiries alone grant no consent. See [notification setup and limitations](notifications.md).
