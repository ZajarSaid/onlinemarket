# Phases 4 and 5 delivery

Phase 4 adds PostgreSQL catalog records and constraints, owner category and product management, variants, settings, audit events and Cloudinary media. Every admin read and mutation uses the existing owner guard. Product and media edits that affect publish readiness share an explicit product row lock. The owner retains one category per product, optional sizes, colour per variant, price overrides, and sold-out visibility on by default.

Phase 5 adds publicly visible catalog reads, URL-based search and filters, category and product routes, metadata and sitemap. A shared predicate controls normal browsing and direct URLs. Hidden categories and products stay out of all public projections.

The home and Products pages share the catalog browser and its existing server-side visibility rules. On the first unfiltered page, catalogs with at least five visible products show the four newest by first publication above All Products. Search, filters, sorting and later pages show the catalog results directly. This uses the existing paginated read and product cards with no new dependencies or schema changes.

Use server-mediated signed Cloudinary uploads and server-owned asset IDs. The upload path accepts raster photos. Cloudinary delivery URLs for uploaded assets are public by design, including when a product is a draft or hidden, if someone already has the URL. Product visibility in the storefront is controlled independently. Use only approved product photography. WhatsApp, call and share flows, contact forms, moderation and engagement analytics are later scope.

Acceptance checks include hostile public route reads, concurrent changes to publish readiness, price and stock constraints, stock-aware variant filtering and prices, owner access, loss-free upload cleanup, and narrow-screen storefront and owner forms. Use isolated development data for hosted verification.

## Development setup and smoke test

The product editor allows permanent deletion when the product has no saved inquiries or comments. The owner-only catalog action locks the product and removes the product, linked analytics events, variants and photo records, queues photo cleanup, and records an audit entry in one transaction. Products with saved messages can be archived. Verify deletion with a disposable product that has views but no messages, then verify that a product with a saved message shows the archive prompt. No schema change is required.

The owner uses Set as cover in the product photo editor. The catalog action moves the selected photo to the front under the existing product lock. Other photos keep their relative order, and uploads append under the same lock. To verify, add three photos, choose the third as cover, and check the storefront card and gallery.

1. Apply the checked-in migrations to the AlwaysData development database from a terminal that can reach it with `npx prisma migrate deploy`. The catalog migration adds Bags, Shorts and Trousers.
2. Use licensed raster photos under 3 MB. New photos are decoded, converted to WebP and uploaded to Cloudinary. See [Cloudinary product photos](cloudinary.md) for configuration, migration and cleanup.
3. Sign in, edit a category, create a draft in Products, set its TZS price, add an image with alternative text, and publish. Add optional colour and size combinations. Use Store settings for the public phone/WhatsApp numbers and sold-out visibility. Business contacts are optional.
4. Open `/products` without signing in. Try category, colour, size, stock and price filters. Verify that changing a variant changes the price and availability. Hide the product or its category and confirm the detail URL returns 404 and the product is absent from the sitemap. Sign out and confirm `/admin` redirects to sign-in.
5. Set a separate `CRON_SECRET` on Vercel for the scheduled `/api/jobs/catalog-media` cleanup. Removing a photo immediately detaches it from the product; the job removes the provider asset and requests CDN invalidation. A failed or interrupted upload can be reclaimed after the grace period. Check the cleanup endpoint’s result after initial deployment.
6. With five or more visible products, open the home and Products pages on a narrow and wide screen. Check that the four newest publications appear above All Products. Search, apply a filter, and open a later page to confirm the arrivals section disappears. With at most four visible products, confirm only All Products appears.

Products are archived through publication status and can be restored by changing that status. Category slugs stay fixed after creation. Product URLs are generated from the name when creating a draft or renaming an unpublished product. Duplicate slugs get a numeric suffix. Product URLs stay fixed after first publication. Browse text search and public visibility run in PostgreSQL. Variant and price filters, price sorting and pagination run in the server over the eligible rows for modest catalog sizes.

## Verification results

Lint, TypeScript, Prisma validation and 17 tests passed. The complete migration chain and catalog price, variant uniqueness, and currency constraints passed on disposable PostgreSQL 18. Webpack compiled and type-checked with an isolated worker configuration, then the Windows sandbox blocked the prerender output write under .next. AlwaysData is unreachable from the agent workspace. Live Cloudinary uploads and browser checks remain to be verified from the development environment.
