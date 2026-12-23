# OnlineMarket design system — Chocolate and warm gray

Status: design migration implemented through Phase 7 source and automated review; live browser acceptance remains pending. See [migration roadmap](docs/design/MIGRATION.md).

## Reference and scope

The customer experience migration uses [welcome](docs/design/modern-onboarding.png) and [storefront](docs/design/storefront.png) for guest pages. The optional welcome flow supersedes the earlier exclusion of onboarding. Keep the original reference for owner screens.

Phase 2 scopes cream, ivory and milk surfaces, fluid section gaps and panel padding to `.customer-canvas`. Reuse the page container, surface cards, Button, ButtonLink, Input and controlClassName. Keep stock labels visible alongside green and red tints.

Phase 3 uses the portrait panel of `modern-onboarding.png`. Reserve the portrait area before loading. Phase 4 uses a separate generated wide photograph at `public/images/marketing/storefront-hero.webp`. Shop Now links to the catalog filters. New labels use a 14-day publication window. Category links use visible catalog records. Contact Us prefers the configured WhatsApp number and falls back to calling the store. Both welcome links navigate to `/store` without form submission. A one-year first-party cookie remembers a skip when storage is available. The Product updates navigation link and footer link to `/welcome` for repeat visits. Keep the subscription controls disabled until Phase 5 connects consent capture and withdrawal.

Authoritative visual reference: [OnlineMarket E-Commerce Design System.png](docs/design/OnlineMarket%20E-Commerce%20Design%20System.png) (actual filename on disk). Use it for appearance, not functionality. Reproduce its warm off-white dotted canvas, chocolate accents, quiet gray text, modern sans-serif headings, rounded image-led cards, compact navigation and dashboard tiles, and softly illustrated auth panel. Adapt to the existing single-owner clothing catalog; not a marketplace.

Guests browse and contact the seller without accounts. Keep existing catalog, images, variants, search, colour/size filters, sorting, inquiries, comments, settings and WhatsApp/call/share paths; prices remain TZS. No cart, checkout, payments, orders, ratings/favourites, seller directory, customer registration, social sign-in or onboarding flows. Use actual inventory and interaction metrics, never reference mock sales figures.

## Palette and semantic roles

The user-created [palette](src/lib/theme/colors.ts) is the input to the migration. Preserve its raw values; accessibility requires additional semantic roles. CSS remains the runtime source of truth; the TS palette becomes a reference/compatibility export or a generated mirror with drift tests, not a competing styling API. Prefer existing Tailwind semantic utilities.

| Role / CSS variable | Runtime hex | Use |
|---|---|---|
| primary | #6B3E2E | Main CTA, active nav, link |
| primary-hover | #4E2D20 | Hover/pressed, dark footer, emphasis |
| primary-soft | #D7B7A8 | Tint, illustration, badge background with dark text |
| background | #FBFAF9 | Dotted page canvas |
| surface | #F8F6F4 | Cards, panels |
| surface-raised / primary-foreground | #FFFFFF | Raised controls / text on chocolate |
| foreground | #292524 | Headings and body |
| muted-foreground | #4B4B4B | Secondary text, placeholders and metadata |
| decorative-muted | #9CA3AF | Non-essential decoration only |
| muted | #EFE9E5 | Secondary control surface |
| border | #E7E5E4 | Nonessential separators |
| input | #6B625D | Essential input/control outline |
| ring | #6B3E2E | Focus on light surfaces; white on chocolate |
| success | #166534 | Positive status text on dotted canvas; raw #15803D retained in reference palette |
| warning | #92400E | Attention status text on dotted canvas; raw #B45309 retained in reference palette |
| destructive | #B91C1C | Errors and destructive actions (stronger than raw #DC2626) |
| whatsapp / whatsapp-hover |  #15803D / #166534 | Explicit service brand exception, centralize token in Phase 2 |

Measured candidate contrasts (sRGB relative luminance, no transparency): white on primary 8.92:1; white on dark 12.21:1; text on surface 14.07:1; secondary on canvas 8.37:1; dark chocolate on light chocolate 6.53:1; primary on surface 8.28:1. Raw muted on canvas 2.44:1 and border on surface 1.16:1 are unsuitable for text and essential boundaries respectively. Raw error on surface 4.48:1 narrowly fails; use the darker role. The darker success and warning roles maintain contrast at the darkest dot pixels. Recheck all final rendered pairs, gradients, success/warning surfaces, focus indicators and disabled states; target 4.5:1 body/control text, 3:1 large text and essential non-text indicators. Status always includes text/icon, not hue alone.

## Typography

Use installed Inter Variable for both display and body, matching the reference's Inter/Manrope direction without adding Manrope. Replace the Instrument Serif display role only after Phase 2 approval; remove unused font imports once consumers are migrated. System sans fallback. Default 400 body, 500 labels, 600 section/product titles, 700 hero/dashboard headings. Semantic size guidance: hero 32–48px responsive (1.1 line-height), page 24–32 (1.2), section 20–24 (1.25), card title 16–18 (1.3), body 16 (1.5), small/metadata 13–14 (1.5), mobile inputs 16. Use rem/clamp, restrained negative heading tracking, balanced short headings, 60–75ch prose, tabular prices/counts/dates. Never force long names onto one line.

## Canvas and surfaces

Dotted background is a single reusable CSS utility: radial-gradient using a low-opacity chocolate dot (~0.7px radius), transparent beyond 1px, repeated on a 12–16px grid over canvas. Tune visually against reference; avoid pattern directly behind dense text or form controls. Solid cards/tables block the pattern. Hero/login decorative abstract warm shapes or licensed clothing artwork only; no embedded screenshot, fake product data or image-based text. Use 8–10px controls, 12px media, 14–16px cards, 20px major shell/panel; concentric nesting where appropriate. Soft layered warm-neutral shadow for elevation, borders for structure. Avoid heavy outlines on every decorative surface, glass effects, excessive gradients and animation.

Spacing scale 4/8/12/16/24/32/48/64px. Start with 16px phone gutters and 24–40px wider, existing 1280px public container. Align shared edges; use at least twice the within-group gap between groups where practical.

## Components and screens

- Button/ButtonLink: solid chocolate primary, neutral secondary, outlined/quiet actions, danger distinct; visible focus, pending/disabled, 44px minimum target. Use existing CVA/Slot; no new component library.
- Input/select/textarea: same boundary/radius/label/error/hint treatments, 16px mobile text. Preserve native semantics, autocomplete and form fields; do not add unsupported actions.
- Cards: image-led product cards (4:5 crop and full gallery access), real title and TZS price, labelled availability; category tiles, metric cards, status badges. No fake rating or cart icons. Keep images/alt text and variable data.
- Navigation: compact wordmark from configured store name, Home/Products/Categories; clear active underline, search remains wired to existing query flow. Footer dark chocolate with existing store description, contacts, privacy, back-to-top. WhatsApp floating green icon remains conditionally shown from settings; safe-area clearance.
- Home: warm rounded hero with existing store name/description and browse CTA, actual category tiles, Latest Arrivals before All Products. No carousel required. Catalog filter disclosure and sort stay intuitive with count/reset and pagination.
- Detail: gallery and details side by side when space allows; stacked on mobile. Selected variant, actual price/availability, contact/share, comments and private inquiry forms with existing visibility and privacy.
- Owner login: dotted centered split panel on wide screens, decorative welcome area and actual email/password form; stack or omit decoration on mobile. No registration/social/forgot-password link unless supported by separately approved backend flow. Keep operator recovery.
- Admin: cream sidebar on desktop, compact labelled navigation on mobile, chocolate active state, welcome heading, rounded existing category/product/published count tiles, real analytics and actionable links. Group forms and photo/variant editors, readable lists, moderation disclosures, settings and audit history. No imaginary orders or sales chart. Keep management actions and safeguards.
- Icons: consistent outline style, currentColor, meaningful accessible names for controls and hidden decorative SVGs. Use existing inline SVG/native controls instead of installing icons by default.
- Motion: 120–150ms colour/press feedback, 200ms maximum routine disclosure; only animate needed properties, hover-capable pointers, reduced-motion alternatives.

## Responsive and acceptance rules

Mobile-first 320/390px, tablet 768px, desktop 1024/1440px; also 200% zoom, long store/product/category names, long contact numbers and filenames. One product column at very narrow width, two only if cards fit, three/four wider. Stack detail and auth, wrap toolbar, no horizontal page scroll. Tables may scroll in labelled focusable regions; keep actions reachable. No fixed elements obscuring focus or submissions. Preserve DOM reading order, skip link, keyboard activation, visible focus, live feedback, labeled inputs and error recovery. Check empty/loading/error/success, sold-out, hidden contact and reduced-motion states. Reference is the visual benchmark, functional tests are the regression gate.
