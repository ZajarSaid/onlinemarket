# Design system direction (pre-migration baseline)

> The former forest/serif implementation is recorded below for historical reference. Phase 2 has replaced its runtime tokens with the chocolate foundation. For the approved target visual identity and phase gates, use [DESIGN.md](../DESIGN.md) and [migration plan](design/MIGRATION.md). Apply only the approved migration phase. The public storefront, catalog, owner sign-in, dashboard and management screens now use the new visual identity through Phase 6; Phase 7 source/automated review is complete, with live browser acceptance pending.

A compact fashion catalog focused on product photography. Use warm neutral canvas surfaces, ink text and a restrained forest accent. Storefront listings use image-led layouts and clear price and availability. The owner workspace uses the same typography and colour roles with tighter spacing, table-led views and a quiet navigation rail. Align both interfaces to shared edges, use flat surfaces for structure and reserve elevation for overlays.

## Tokens

| Role | Candidate |
| --- | --- |
| Canvas / surface / ink / muted ink | #FAF8F4 / #FFFFFF / #22211F / #595550 |
| Primary / on-primary / focus | #254B3B / #FFFFFF / #245B9B |
| Divider / input boundary | #DDD8D0 / #817A71. Use the lighter rule for decoration and the darker boundary where control recognition depends on it. |
| Success / attention / danger | #216044 / #805014 / #992E35 paired with labels or icons |
| Type | Instrument Serif for display headings, Inter for UI and body. Use limited weights, fallback fonts and tabular figures for prices, counts and dates. |
| Display / heading / body / metadata | 40–64 / 24–32 / 16 / 14 px. Body line height 1.5 and prose measure around 65 characters. Keep mobile form input text at 16 px. |
| Spacing | 4, 8, 12, 16, 24, 32, 48, 64 px. Use 16 px mobile gutters and 24–40 px wider gutters. Constrain main content to ~1280 px. |
| Radius and elevation | 6 px controls, 8 px media, 12 px overlays. Align nested radii with padding where visible. Use restrained shadows for overlays. |
| State motion | 120 ms control feedback and up to 200 ms for a short disclosure. Honor reduced motion and avoid autoplay. |

Use semantic CSS custom properties mapped through Tailwind v4 theme tokens. Check rendered pairs for WCAG 2.2 AA, including 4.5:1 for normal text and 3:1 for relevant control boundaries and graphics. Treat all listed colours as candidates until tested in their final pairings. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)

## Layout and component behaviour

- At narrow widths start with one product column wherever two cause clipping, then adapt to two, three and four as product tiles fit. Use a 4:5 tile image with purposeful crop and preserve access to the full image in the gallery. Use owner-supplied, licensed product photography with descriptive alt text and responsive sources.
- Product detail stacks gallery, title and price, variant selector, contact options and moderated discussion. Use two aligned columns where comfortable. Keep WhatsApp the prominent contact action, with call and share available as secondary actions. Show selected colour and size in text and reflect variant price and stock immediately.
- Use a compact browse toolbar, filter disclosure on smaller widths, and visible filter summary with clear action. Validate URL navigation and back/forward. In admin, collapse the navigation into a labelled menu on narrow screens and keep row actions reachable via responsive tables or stacked rows.
- Reuse shadcn primitives where helpful for dialogs, forms and menus. Keep buttons, links, text inputs, swatches, status labels, pagination, pending states and focus rings consistent. Every surface covers empty, loading, error, success and applicable disabled states. Empty search offers filter reset. Failed edits preserve form input, and confirmations identify the affected record.
- Preserve natural reading order, visible focus, native control semantics and keyboard completion. Restore focus from dialogs, announce submission feedback and result counts, and target 44 px touch controls where space permits. Verify 320 px reflow, 200% zoom, long names and translated labels. Owner analytics include readable chart labels and table equivalents.

## Installed design instructions

Read the relevant global instructions under C:/Users/hp/.agents/skills. No project-local skills were present at inspection.

| Exact skill | Installed instruction file | Application during approved phases |
| --- | --- | --- |
| better-interface | `C:\Users\hp\.agents\skills\better-interface\SKILL.md` | Scope each review to real user flows and prioritize findings by impact across the design domains. |
| better-ui | `C:\Users\hp\.agents\skills\better-ui\SKILL.md` | Align icons optically, keep surface treatment consistent, gate hover effects and contain overlay scrolling. |
| better-layout | `C:\Users\hp\.agents\skills\better-layout\SKILL.md` | Group with spacing, maintain shared edges, protect reading order and check layout under narrow widths and long content. |
| better-typography | `C:\Users\hp\.agents\skills\better-typography\SKILL.md` | Use a small semantic scale, bounded measure, deliberate wrap and tabular pricing and dashboard figures. |
| better-colors | `C:\Users\hp\.agents\skills\better-colors\SKILL.md` | Create semantic roles and verify contrast for rendered foreground, background and focus pairings. |
| better-accessibility | `C:\Users\hp\.agents\skills\better-accessibility\SKILL.md` | Verify keyboard and screen-reader flows, labels, focus management, live messages, reflow and reduced motion. |
| better-motion | `C:\Users\hp\.agents\skills\better-motion\SKILL.md` | Keep transitions short and functional, with reduced-motion alternatives. |
| better-writing | `C:\Users\hp\.agents\skills\better-writing\SKILL.md` | Use consistent vocabulary, plain labels and actionable errors or empty states. |

Also discovered build-design, explain-interface, interface-review, break, state-machine and variant. Their workflows apply when there is a reference design, effect, interface change or component to inspect. No UI was rendered in Phase 1. Review the applicable supporting references when implementing or auditing each surface.

## Storefront navigation and footer

The header marks the current catalog section and animates the underline and press state over 120 to 150 ms. Hover effects apply to hover-capable pointers, and the active and focus cues remain visible with reduced motion. The forest footer uses the store name and description, catalog links, privacy, and a back-to-top anchor. Its Contact section shows the call and WhatsApp links configured in Store settings and disappears when both numbers are blank.

### Phone layouts

The owner navigation uses a compact grid on narrow screens. Product and category rows reserve space for the Edit action while names wrap. Search uses its own row on phones, and catalog saves, photo uploads and guest submissions use full-width actions. Analytics keeps its table inside a focusable scroll region.

Check the storefront, product detail and signed-in owner pages at 320px and 390px, then check tablet and desktop widths. Include long store, category and product names, an expanded filter panel, a selected photo filename, and a populated analytics table.

The welcome phone step is optional for browsing. Product pages show either Add phone number or a single private inquiry form. The owner uses Inquiries for new and earlier messages.

## Customer notifications

The owner composer uses the existing chocolate controls and WhatsApp role, a two-column preview and a stacked phone layout. See [notification setup and limitations](notifications.md).
