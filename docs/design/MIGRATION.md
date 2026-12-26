# Chocolate design migration

### Compact mobile navigation

Below 640 px keep two rows with accessible search and contact controls, four visible links and optional expanded search. Check height, keyboard dismissal, sticky offsets and desktop continuity. Only the storefront header and presentation checks change. Retain the existing search parameters and public contact conditions with no new dependencies.

### Sticky storefront header

Keep both bars together in SiteHeader. Measure their combined height for anchor navigation and move the footer's return target to the storefront layout. Verify scrolling and anchor clearance at narrow and wide widths. No service, dependency, contact or authorization changes.

### Storefront delivery announcement

The approved header change uses the existing truck, React state and global CSS. Keep contact links stationary and preserve their visibility rules. No new dependencies, data access or authorization changes. Verify a continuous leftward loop, keyboard pause and resume, a single accessible message, static reduced motion and no page overflow on phones or desktop.

Phase 1 audit and Phase 2 foundation | 12 December 2026 | page migrations pending

## Baseline and findings

Scope: entire existing public storefront, owner login and protected workspace. Source audit, not a rendered UI approval or feature-branch diff review. Branch verified: feature/chocolate-design-system. Initial git status: untracked docs/design/ (reference is actually OnlineMarket E-Commerce Design System.png) and src/lib/theme/ (colors.ts). No tracked changes initially. Preserve both user assets. Root AGENTS.md and requirements, architecture, database, legacy design system and roadmap inspected. No global AGENTS.md or AGENTS.override.md at C:/Users/hp/.codex or ancestor instructions at D:/ or D:/Projects/; root is the only tracked AGENTS.md.

The existing Next.js App Router 16.5, React 19, TypeScript, Tailwind 4/PostCSS and shadcn New York config are sufficient. No tailwind.config is used; components.json points to src/styles/globals.css. Root layout imports Inter Variable, Instrument Serif and one global stylesheet. CSS :root + @theme inline already surface semantic utilities. Button uses CVA and Radix Slot; Input uses cn. The new TS palette is currently not wired into the CSS. Do not add a second provider, CSS-in-JS, framework, dark mode or new fonts.

| Priority | Source evidence / current state | Proposed change |
|---|---|---|
| High — systemic migration prerequisite | src/styles/globals.css:3–43 forest primary, blue ring, old neutrals, serif display and 6/8/12 radii; src/lib/theme/colors.ts newly supplied raw palette | Repoint semantic CSS variables in one place; preserve accessible roles and test contrast, not blind hex substitution. |
| High — candidate contrast risk (not current runtime defect) | colors.ts muted #9CA3AF and border #E7E5E4; measured 2.44:1 on canvas and 1.16:1 on surface respectively | Use decoration only, strong input outline and muted-foreground; see DESIGN.md. |
| Medium | src/app/layout.tsx:3–5 and font-display across storefront/admin; globals.css display clamp 40–64px | Single Inter family and responsive semantic hierarchy. |
| Medium | globals.css:55–110 base container/nav/footer; components/ui/button.tsx:6–16, input.tsx:9, admin/fields.tsx:15–24; repeated native select/textarea in browse/detail | Reuse shared primitive styling, add only necessary Card/Badge/Field or class helpers; unify form states. |
| Medium | storefront/page.tsx:14–25 hero is text-only; product-grid.tsx:6–24 image tiles with no enclosing card; category pages have flat rows/tiles | Rounded hero and product/category surface hierarchy retaining actual catalog and ordering. |
| Medium | catalog-browse.tsx:45–90 GET search, details disclosure, colour/size/sort and pagination; product-detail.tsx:14–48 gallery, selected variants and price; engagement.tsx:52–57 and guest-submission.tsx:38–53 | Responsive cards, clear controls and contact hierarchy; preserve URL/query behavior, gallery, live price, forms and privacy. |
| Medium | site-header.tsx:15–30 active links, site-footer.tsx:16–54 dark footer and fixed WhatsApp green utility | Refine nav/logo/spacing, retain public settings links and brand green as dedicated role. |
| Medium | admin/login/page.tsx:14–20 centered simple form; owner-sign-in.tsx:44–54 labelled email/password, pending/error | Split panel matching visual reference; retain credentials fields and sign-in fetch; no fake signup/recovery. |
| Medium | admin/(protected)/layout.tsx:10–19 top wrap/grid nav, no active style; page.tsx:15–22 three counts on flat row | Desktop sidebar with active route and compact phone navigation; actual category, product, published metric cards. |
| Medium | admin products/categories lists use divide-y grid rows; edit product page sections at lines 37–96, catalog-editors/fields/catalog-form/photo-upload | Group into quiet rounded panels; keep existing native forms, photo upload/replace/remove, variants, publishing and conditional deletion. |
| Medium | submission-inbox.tsx:38–72 private detail disclosure and filter/pagination; admin/settings/page.tsx:16–34; analytics/page.tsx:17–51 date nav, meter list and scroll table | Unified badges/status, filters and list/table surfaces; retain private boundaries, audit events and actual interaction metrics. |
| Low | catalog-editors.tsx:46 old green hex is a product swatch example (not a brand theme token); footer green button intentional; existing product photo movement | Update example only if clearer; never recolor user data; short reduced-motion safe effects. |

Mobile source evidence: existing 360px two-column product grid, 390px four-column owner nav, page-container clamp, wrapping rows and 44px controls provide a good start; need actual narrow-width/zoom checks for long labels, filter disclosure, photo filenames, fixed WhatsApp and tables. No claim of rendered pass. Accessibility source evidence: skip link, labels, focus ring, aria-current storefront, aria-live variant price, feedback roles, accessible gallery and scroll-region table already exist. Preserve and extend; verify all states in browser before declaring approval.

## Skills

Installed at C:/Users/hp/.agents/skills: better-interface (cross-domain source audit), better-ui (surface/radius/icon consistency and hover gating), better-layout (shared edges and responsive grouping), better-colors (semantic tokens and measured pairs), better-typography (single family and scale), better-accessibility (focus, labels, touch/reflow), better-motion (reduced motion) and better-writing (existing vocabulary and recovery copy). Also installed build-design, explain-interface, interface-review, break, state-machine, variant, find-skills, upskill and afk. Read applicable SKILL.md and supporting references before each implementation phase. No project-local skill directory discovered. This is a design migration plan, not a change review of a committed diff.

## Design migration phases (distinct from original MVP roadmap)

Every phase requires user approval before starting, inspect actual branch/status and read AGENTS.md, DESIGN.md, this plan, related requirements and local node_modules/next/dist/docs guides before source edits. Keep scope small and report checks and limitations. Do not switch, commit, push or merge without permission.

| Phase | Scope / files | Acceptance gate |
|---|---|---|
| 1 — Audit & plan (this phase) | DESIGN.md, docs/design/MIGRATION.md, AGENTS.md and legacy design-system cross-link only. | Actual reference and palette inspected; baseline status, risks, files and gates documented; no UI changes. |
| 2 — Foundation | src/styles/globals.css, src/app/layout.tsx, src/lib/theme/colors.ts, components.json only if necessary, components/ui/{button,input}.tsx, components/admin/fields.tsx, tests/design-tokens.test.mjs. Add small shared primitives only if reuse justified. | One CSS token system with chocolate/neutral roles, dotted utility, Inter scale, cards/radii and buttons/forms. Contrast tests across actual surfaces and TS/CSS consistency, keyboard/disabled/hover/reduced-motion. No broad page rewrite; capture baseline and after screenshots. |
| 3 — Storefront shell & home | src/app/(storefront)/layout.tsx and page.tsx, components/storefront/site-header.tsx, site-footer.tsx, product-grid.tsx and shared category cards. | Reference-like header, rounded hero, dynamic categories, Latest Arrivals then All Products; valid links, TZS, configured contacts, WhatsApp conditional, no cart etc. Verify phone/tablet/desktop. |
| 4 — Catalog & details | storefront products and categories routes, privacy page, catalog-browse.tsx, product-detail.tsx, engagement.tsx, guest-submission.tsx, product-grid.tsx. | Search/color/size/sort/pagination, empty/results/reset and back/forward; real price and availability, gallery and variant behavior; call/share and existing WhatsApp, comment and private inquiry success/error; visibility/PII intact. |
| 5 — Owner authentication & dashboard shell | admin/login/page.tsx, owner-sign-in.tsx, sign-out.tsx, admin/(protected)/layout.tsx and page.tsx; limited client nav island if needed. | Reference-like split login and sidebar/cards; unauthenticated redirect, failed and valid login, sign-out, no public enrollment; actual counts, active nav and accessible mobile layout. |
| 6 — Owner management | all protected products/categories new/edit/list routes, comments/inquiries/settings/analytics routes and components/admin/{catalog-editors,catalog-form,fields,photo-upload,submission-inbox}.tsx. | Simple consistent cards/forms/lists, existing CRUD, publication, variants, upload/replace/remove Cloudinary, delete restrictions, moderation/private contacts, settings/links, date ranges and real analytics. No new backend contract. |
| 7 — Final coherence & regression | UI-only inconsistencies found during checks, DESIGN.md, migrated design system docs, test evidence. | Compare each screen against reference, 320/390/768/1024/1440px + 200% zoom, long text, keyboard/reduced motion, all states. lint/typecheck/tests/build where safe; browser walkthrough with synthetic development data and no production writes. Record unresolved risks and seek approval before release/Git actions. |

Phase 2 foundation is intentionally global; old pages may temporarily inherit new tokens while leaf layouts are migrated. Avoid parallel old/new styles or duplicated constants. Do not touch Prisma schema/migrations, DB credentials, API routes, authorization or module services for a visual change. Keep server components server-side; no leak of private contacts/secrets into client code; preserve validation, media/visibility predicates, audit writes, session checks and query contracts. No new dependencies planned. If a necessary business change is discovered, isolate and ask first.

## Verification protocol

Run npm run lint, npm run typecheck, npm test after each phase; npm run build before final approval (when local environment permits). Existing catalog, cloudinary, engagement, owner-auth, design-tokens test suites are the regression baseline; extend design token checks rather than rewriting feature tests. Use local development only; no DB migration or remote deployment. Rendered visual/responsive, real auth and data integration checks are pending implementation review; this phase only assesses code and static reference. Document test command outcomes below.

### Phase 1 results

- npm run lint: passed.
- npm run typecheck: passed (Prisma generation, Next route types and TypeScript).
- npm test: passed, 26/26 tests, including existing token contrast tests (current theme, not proposed theme).
- No build or rendered browser walkthrough performed: visual implementation is explicitly deferred; runtime responsive and visual fidelity remain unverified.
- No tracked application, dependency, database or test files changed; no branch switch, commit, push or merge.

### Phase 2 — approved implementation scope

Before edits: branch feature/chocolate-design-system; Phase 1 documents and user reference/palette remain uncommitted. Use existing CSS/Tailwind, root font import and shared Button/Input/admin fields; centralize WhatsApp's existing brand color without altering its link. Add reusable surface utilities and contrast/drift tests. No page restructuring, new dependencies, server/API changes, auth/DB operations or new features. Acceptance: shared tokens and 44px controls, Inter, subtle dotted canvas, accessible semantic pairs, unchanged form contracts, lint/typecheck/tests and responsive preview where possible.

### Phase 2 implementation and verification

- Updated src/styles/globals.css: CSS-first chocolate roles, surface/raised colors, stronger control boundary, focus and status tokens, 14px reusable dotted-canvas, card radius/elevation, Inter display scale, preserved layout container. Root uses the canvas and Inter only; old serif import removed (package remains for now).
- Updated Button/ButtonLink variants and Input plus shared admin native select/textarea classes; retained prop and form semantics, 44px targets, hover/reduced-motion/disabled styling. Added reusable surface-card CSS utility for subsequent phases. No layout rewrite.
- Centralized existing WhatsApp colors and focus treatment in CSS; its configured number, conditional visibility and URL behavior remain untouched.
- TS reference palette retained unchanged except explanatory comment. Runtime CSS uses darker success/warning/error roles to maintain contrast over the dot pattern. Drift and contrast tests cover shared roles, surfaces, focus, WhatsApp and darkest dot pixels.
- Lint and typecheck passed; test suite passed 52/52 after final color adjustment. Tailwind PostCSS compilation passed and generated dotted-canvas, surface-card, bg-raised and bg-whatsapp.
- Default production build blocked by sandbox denial creating a Turbopack junction to pg. Local dev server started, but localhost HTTP request timed out and headless screenshot attempt produced no capture. Rendered baseline/after, narrow-screen interaction and screen-reader checks remain unverified; no claim of rendered acceptance.
- No changes to routes' business logic, auth, database, API, dependency manifests or migrations; branch retained, no commit/push/merge.

- Webpack fallback production build (npm run build -- --webpack): passed compilation, TypeScript, page data collection, generation of all 17 static pages, and route tracing. Final lint passed.

### Phase 3 — approved storefront scope

Before edits: feature/chocolate-design-system, prior foundation and documentation uncommitted. Use existing server-rendered homepage and public settings/category/catalog services, existing Link, Input, Button and semantic CSS roles. Update storefront header, shell, homepage, footer, product-grid and homepage latest-arrivals heading only; share small brand/category/icon primitives. Keep catalog query/filter/visibility contracts, actual TZS prices, media URLs, guest contact settings, no DB or API changes. Acceptance: usable Home/Products/Categories and global GET search, decorative fashion hero, true category tiles, latest arrivals then all products, valid card links and availability, responsive layouts and preserved conditional WhatsApp/call. No unsupported marketplace controls.

### Phase 3 implementation

- Storefront shell now uses a flexible min-height layout and rounded header with configured store name, original brand glyph, active Home/Categories/Products links and a compact responsive GET search using the existing /products?q= query. Global search starts a fresh catalog search; in-page filters continue as before.
- Homepage uses a responsive rounded warm-gradient hero with the configured name/description, original decorative bag/clothing SVG, browse and category anchors, dynamic category tiles with a generic fallback icon, plus Latest Arrivals before All Products. Up to four actual newest eligible products are shown even for a small nonempty catalog; no latest section on filtered or paginated views.
- Shared ProductGrid uses image-led rounded cards, actual category/title/TZS price and availability, descriptive alt text and the existing responsive Cloudinary/local media sources; missing images use a neutral placeholder. Cards remain one link each, without unsupported cart/favourite controls.
- Footer has matching brand mark, Home/Products/Categories links, icon-assisted configured contact links and back-to-top; WhatsApp visibility, number and URL unchanged. Source layouts checked for narrow widths, wrapping, keyboard-visible focus, reduced motion and semantic landmarks.
- Affected files: src/app/(storefront)/{layout,page}.tsx, src/components/storefront/{site-header,site-footer,product-grid,catalog-browse,store-icon,category-tiles,hero-art}.tsx and src/styles/globals.css. Catalog detail, filter semantics, category index, auth/admin, API, Prisma and dependencies unchanged.
- npm run lint, npm run typecheck and npm test passed (52/52). Tailwind PostCSS compiled. Synthetic React server-render smoke checks passed for card link/price/availability, category links, decorative art and conditional call/WhatsApp footer. No live data mutations.

- Webpack production build passed, including compilation, route types and page generation. Attempted the live browser preview against the locally started production server on port 3015; the in-app browser reported ERR_CONNECTION_TIMED_OUT. Actual rendered mobile/desktop and interaction walkthrough remain unverified. No branch switch, commit, push or merge.

### Phase 4 — approved catalog and detail scope

Before edits: feature/chocolate-design-system, existing uncommitted migration kept. Update public products/categories/slug/privacy routes and shared CatalogBrowse, ProductDetail, ProductContact, GuestSubmission, CategoryTiles and StoreIcon. Reuse semantic tokens and native forms. Preserve GET q/colour/size/sort/page, same-variant matching, pagination, listing visibility, media URLs, actual prices in TZS, form fields, idempotency and analytics, approved comment projections and private inquiry data. No database/service/auth/API changes, no new dependency. Acceptance: clear responsive filter panel and summary/reset, real cards and category text, keyboard-operable gallery and option selector, contact actions and separate labeled private/public submission states.

### Phase 4 implementation

- Products and category pages use rounded chocolate-neutral headings, shared category cards with optional existing descriptions, clear empty states and the existing catalog query.
- Search and filter toolbar uses shared native controls, a collapsible Colour/Size/Sort panel, explicit active-filter labels and reset/pagination. GET names, bounds, ordering, same-variant matching and result visibility remain unchanged. Added a meaningful link to other categories when an unfiltered category has no products.
- Detail route uses breadcrumb links, two responsive surface cards, image count/full-size link, selected thumbnail check, accessible photo controls, accurate TZS/variant price and stock, and grouped contact actions (call/share unchanged; existing global WhatsApp remains).
- Private inquiry and public comment forms have separate disclosures, explicit privacy cues, responsive fields, pending and success/error styling; their field names, payload, key, endpoint, validation and moderation logic are unchanged. Approved comments and replies remain the only public records. Privacy notice content unchanged, now in a readable card.
- npm run lint, npm run typecheck and npm test passed (52/52); direct Tailwind PostCSS compile passed; synthetic server-render smoke checks verified initial photo/variant/price, missing photo and sold-out fallback, distinct inquiry/comment fields, conditional call and category descriptions. No live database writes or service/API/auth/schema/dependency changes.

- Webpack production build passed compilation, type checking, all 17 static pages and route tracing. Prior localhost preview requests timed out in this sandbox; live mobile/desktop layout and real query/variant/submission interaction walkthrough remain unverified. No branch switch, commit, push or merge.

### Phase 5 — approved owner login and dashboard shell scope

Before edits: feature/chocolate-design-system, previous migration work retained. Change only owner login, protected layout/dashboard, owner sign-in/sign-out presentation and small shared owner-nav/icon/presentation components. Keep existing getOwnerSession/requireOwner, sign-in/sign-out endpoints, credential names, redirects, owner counts and every management route; no schema, service, dependency or enrollment changes. Acceptance: reference-inspired split login (stack on mobile), accessible password visibility and feedback, desktop nav rail/mobile grid with active states, responsive real metrics, management shortcuts, configured owner name and sign-out accessible. No sales/orders or unsupported features.

### Phase 5 implementation

- Owner login has a responsive split-panel layout, original decorative fashion art (hidden at narrow widths), OnlineMarket brand, labeled email/password controls, an accessible password visibility button defaulting to hidden, full-width sign-in and feedback. The existing form payload, API, redirect, session check and operator-managed recovery are retained; no signup/social or reset endpoint added.
- Protected layout now provides a rounded desktop navigation rail and responsive mobile grid, active route states (including nested edit/new pages), owner name and role in a header, existing sign-out and view-storefront actions. Layout still calls requireOwner before rendering; the client navigation receives no auth data.
- Dashboard uses the same three real queries (category count, product count, published-state count), with rounded metric cards, existing management quick links and an Add product call to action. No orders, sales, customer accounts, fake metrics or new analytics queries. Detailed management screens are left for Phase 6.
- Affected files: src/app/admin/login/page.tsx, src/app/admin/(protected)/{layout,page}.tsx, src/components/admin/{owner-navigation,owner-sign-in,sign-out}.tsx and shared storefront/store-icon.tsx.
- Lint, typecheck, Tailwind PostCSS and synthetic React rendering checks passed. Fixture checks include hidden password by default, existing credential fields, sign-out button and exact/nested navigation active state. Existing auth tests exercise signup denial, cross-origin rejection, successful password sign-in and sign-out revocation. No live data writes or changes to auth services, schema, APIs or dependencies.

- Phase 5 automated suite passed 52/52 and Webpack production build passed including route types and all 17 static pages. Live desktop/mobile and actual owner login/dashboard walkthrough remain unverified due to the earlier localhost preview timeouts in this sandbox. Branch retained; no commit, push or merge.

### Phase 6 — approved owner management scope

Before edits: feature/chocolate-design-system; prior migration work remains uncommitted. Update protected product/category list/new/edit, inbox, analytics and settings pages, shared CatalogForm, fields, PhotoUpload and editors. Reuse semantic surfaces and status labels; retain every form field, server action, upload endpoint, query, status, confirmation, privacy and owner authorization boundary. No new database/API/dependency changes. Acceptance: clear responsive management cards/forms, photo/variant controls and danger confirmations, moderation disclosure, actual interaction metrics and settings/audit history.

### Phase 6 implementation

- Added shared AdminHeading, EmptyPanel and StatusBadge components. Products list preserves actual categories, TZS price and publication state; category cards preserve visibility/count and edit actions. New/edit forms use rounded panels and back links.
- Product edit sections have clear details/publication/photo/variant hierarchy, existing photo and variant limits, image descriptions and replacement controls, explicit status/cover labels and separate destructive controls. Server-side deletion protection with saved submissions and required confirmations remain unchanged.
- CatalogForm adds semantic button variants, aria-busy and consistent result notices; PhotoUpload preserves raw multipart fields and endpoint with clearer upload state. No changes to action arguments, validation, form names or server operations.
- Comments/inquiries retain existing authorization, private disclosure, status filters, pagination, review/reply and removal actions, with new status badges and cards. Analytics uses actual recorded events, date-range controls, chocolate meter bars and accessible scrollable table; no sales or order metrics. Store settings groups existing public contact fields and visibility choice, retaining the audit history.
- Lint, typecheck, Tailwind PostCSS, and synthetic React-render checks passed. Fixture checks covered heading/back link, status badge, empty panel, destructive confirmation field and existing photo upload/replace fields. Source checked for responsive stacking/wrapping and keyboard states. No live data mutation, schema, auth, API or dependency change.

- All 52 automated tests passed. Webpack production build passed, including type checking and generation of all 17 static pages. Live management interactions and desktop/mobile browser screenshots remain unverified due to the earlier localhost preview restriction; Phase 7 must record this limitation if it persists. No branch switch, commit, push or merge.

### Phase 7 — approved final verification scope

Before edits: feature/chocolate-design-system, all prior migration changes retained; no backend/API/Prisma/dependency diffs. Review all migrated surfaces and shared semantic tokens, focus, long text, state cues, responsive grids and controls. Fix only final design/coherence defects; add reproducible presentation/contrast regression tests. Verify lint/typecheck/tests, Webpack build and browser layout where accessible. Do not modify services, data, auth or scope; no Git publication.

### Phase 7 — final audit and verification evidence

- Reviewed all source surfaces and shared semantic theme. No backend/API/schema/dependency changes relative to the branch baseline. Retained reference palette and existing business scope.
- Corrected nested public navigation aria-current, added safe-area scroll padding for the floating WhatsApp control to reduce focus obstruction, and expanded contrast coverage for muted status/action/input pairs. No unrelated redesign.
- Added tests/presentation.test.mjs and tests/ui-presentation.fixture.mjs: six reproducible server-render fixture checks for public navigation/search, category/product links and TZS, gallery/availability, contact settings/submission field privacy, owner sign-in/navigation, confirmation and photo upload contracts. The main suite now passes 58/58 (including the wrapper); the six child fixture tests pass independently.
- Lint and typecheck passed before the preview generator addition. The reference color drift and status-over-dot tests remain green; new muted-surface pairs pass.
- Added scripts/design-preview.mjs with no dependencies beyond the installed stack. Run node --import tsx scripts/design-preview.mjs from the project root to generate .data/design-preview/phase7.html (ignored, synthetic data only). The generator and its emitted inline script parse successfully. Open the file manually in a local browser and select a surface and width; the Check all widths button reports document horizontal overflow for four representative static component fixtures at 320/390/768/1024/1440 CSS px. This is not a live app or interaction test.
- Browser inspection of live localhost had timed out earlier; Phase 7 attempted the static local file and the in-app browser policy explicitly blocked file URLs. No workaround attempted. Rendered visual comparison, actual viewport result, keyboard-only and screen-reader walks, 200% zoom and live integration flows remain **not verified**. Do not consider the release gate passed solely on source/build tests.

### Remaining manual release gate

Use the isolated development environment with synthetic records only. Run npm run dev -- --webpack and open the local URL. Check home, catalog, category, detail, privacy, owner login/dashboard, products/categories list and edit, settings, comments/inquiries and analytics at 320/390/768/1024/1440 CSS px and 200% zoom. Verify long names/files, no page-level horizontal scroll, keyboard focus and reduced motion. Check query/back/forward, same-variant filters, price/stock, gallery, configured/blank contact links, submission validation and privacy, correct/incorrect login and signout, publication, Cloudinary add/replace/remove, variants, deletion safeguard, moderation and settings. Use disposable development fixtures for write tests; do not alter production or send customer messages. Record results before release approval.

- Final lint (including preview generator) and Webpack production build passed; compilation, TypeScript, page generation (17/17) and route tracing completed. git diff --check passed. All work remains on feature/chocolate-design-system; no branch switch, commit, push, merge, production deployment or database mutation.

### Welcome refresh
Use modern-onboarding.png for the optional phone screen and add Product updates to the shared storefront header. Reuse Next Image, existing controls and the explicit /welcome route. Both skip links must reach /store, and the preference cookie must never prevent a direct return. Keep consent unchecked and collection disabled. No account, database, API or dependency changes. Check narrow and wide layouts and navigation.
Verification for the delivery announcement — lint, typecheck and 67 tests passed. An isolated Edge render with sample phone data at 320, 390, 768 and 1440 px confirmed no horizontal overflow or contact overlap, pause/resume and reduced-motion fallback. Full storefront and physical devices were not tested.
Sticky header checks passed — lint, typecheck and 67 tests. Isolated Edge frames at 320, 390, 768 and 1440 px kept both bars at the top, cleared anchor targets and returned to scroll position zero. At 320 px the sample header wrapped to 285 px tall.
Isolated Edge preview — combined sticky height 133 px at 320, 375 and 390 px, with 44 px added when search opens. Focus and Escape return passed. Anchors cleared the header at all six widths through 1440 px. All 67 tests passed.
Mobile scroll behavior — limit the change to SiteHeader below 640 px. Keep the truck pinned, hide navigation on downward scroll and restore it on upward scroll or keyboard focus. Preserve layout, anchor offsets and desktop behavior. No new dependencies, data or authorization changes.
Scroll checks passed — lint, typecheck and 67 tests. Isolated Edge preview with standard and reduced motion at 320, 390, 640 and 1440 px verified pinned announcement, downward hide and upward reveal below 640 px, touch-through, focused search and unchanged desktop visibility.
Product grid badge clarification — prioritize Sold out over New using existing stock rules and status colors. Verify recent products with available and unavailable variants. Presentation and fixture changes only, no catalog, security or dependency changes.
Badge checks passed — lint, typecheck and 67 tests including storefront fixture coverage. Isolated Edge card previews at 320, 390 and 1440 px showed the correct top-left badges without clipping. Sold-out contrast measured 5.54 to 1.
Approved welcome showcase — replace the benefits strip with three visible mobile category photos, continuous leftward scrolling, pause and reduced-motion grid, then compact footer. Use a read-only catalog query restricted to visible categories and public in-stock product media. No category navigation in the strip, no indicators, no filter, contact, schema or dependency changes. Verify both entry routes, static semantics, looping and responsive layouts.
Welcome showcase verification — lint, type checking and 68 tests passed. Isolated Edge fixture at 320, 390, 768 and 1440 px confirmed leftward movement, aligned loop, no category links or focus targets, pause/resume and a static reduced-motion grid. Live database imagery was not checked.
Approved simplified browsing — remove customer filters and price sorting from catalog and search submissions. Preserve category navigation, search, anchors, pagination, inventory options and owner controls. Check stale URLs and small screens. No dependencies or authorization changes.
Seller category parity — use the public category order, retain visible names even without available product media and never substitute sample photos. Test text-only fallback, hidden category predicate and noninteractive rendering. No schema or permission change.
Welcome category imagery — prefer in-stock covers, then seller-visible sold-out covers from the same category, then a category icon and exact name. Preserve media visibility and noninteractive layout. No schema or dependency changes.
Revised welcome direction supersedes product covers. Use original representative artwork matched to public category names regardless of inventory. Keep private records and product media out of the welcome query. Unrecognized names retain an icon and the exact label.
Approved store banner — use the reviewed outfit still life in the store hero only, preserving the welcome portrait, copy, product anchor and live catalog. Verify mobile stack, desktop text clearance and image framing. No new dependency, data or authorization changes.
Store banner verification — lint, type checking and 69 tests passed. An isolated Edge render using the new local WebP and default description showed the complete outfit with readable text at 390, 768 and 1280 px. Live settings and Next image optimization were not tested.
