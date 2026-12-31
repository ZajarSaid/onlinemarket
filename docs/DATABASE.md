# Database design

Logical schema for standard AlwaysData PostgreSQL with Prisma 7.9 and the PostgreSQL driver adapter. Use separate development and production databases, preferably on the same provider-supported PostgreSQL major version. Use UUIDs for application entities, stable unique slugs for public URLs and timezone-aware timestamps in UTC. Use the authentication adapter's canonical IDs and schema for its own records. Required relationships are foreign keys. Operational records carry createdAt and updatedAt where mutable.

| Entity | Principal fields and relationships |
| --- | --- |
| Category | id, unique normalized slug, name, optional description, isVisible, sortOrder, timestamps. One category has many products. |
| Product | id, categoryId, unique normalized slug, name, description, publicationState (DRAFT, PUBLISHED, HIDDEN, ARCHIVED), availability (AVAILABLE, SOLD_OUT), basePrice Decimal(12,2), publishedAt, archivedAt, timestamps. |
| ProductVariant | id, productId, colourLabel, colourKey, optional colourHex, optional sizeLabel, required sizeKey (empty when absent), optional priceOverride Decimal(12,2), availability, timestamps. Unique (productId, colourKey, sizeKey). |
| ProductImage | id, productId, unique provider asset ID and unique public ID, optional stored HTTPS delivery URL, version, format, width, height, alt text, sortOrder, createdAt. First ordered image is the cover. |
| BusinessSettings | Fixed singleton key, name, description, public call and WhatsApp numbers in E.164, currency fixed to TZS, timeZone, showSoldOut, updatedAt. |
| CustomerSubmission | id, productId, kind (COMMENT, INQUIRY), unique submission key, private name and normalized phone, message, optional public display name, state (PENDING, APPROVED, HIDDEN for comments, NEW, RESOLVED for inquiries), moderatedBy or handledBy (optional owner FK), reviewedAt, timestamps. |
| CommentReply | id, unique submissionId, ownerId, message, timestamps. One editable owner reply per comment. Validate parent kind in the service and enforce state eligibility on public reads. |
| InteractionEvent | id, unique eventKey, eventType, optional productId/categoryId, occurredAt, source (CLIENT or SERVER). Store no contact fields, persistent visitor identifiers raw search terms or submission foreign key. Use opaque submission event keys and snapshot category attribution for product events. |
| AuditLog | id, actorId, action, targetType, targetId, safe metadata, createdAt. Append only via application permissions and retention policy. |
| MediaCleanup | unique reserved provider public ID, optional provider asset ID, status, attempts, nextAttemptAt, lastErrorCode, timestamps. Failed writes and intentional removals can be retried without reattaching assets. |
| RateLimitWindow | route scope, short-lived keyed subject hash, windowStart, count, expiresAt. Unique (scope, subject hash, windowStart). |
| Auth | Owner User and library-managed Session, Account and Verification records. Retain the earlier TOTP schema for migration compatibility. MVP authorization checks the owner slot and accepts sessions created by the current password sign-in flow. |

## Catalog rules

- Category is visible when its own flag allows it. Product eligibility requires a visible category and PUBLISHED state. If showSoldOut is off, eligibility additionally requires effective availability. When sold-out products are visible, show a textual stock label and allow questions. Hiding stock or category rows does not rewrite the underlying publication status.
- Effective stock for a product without variants is its own availability. For a product with variants, the product's SOLD_OUT overrides every variant. Otherwise, the product is available if any variant is available. A selected variant uses its price override or the base price. Listing prices use the minimum effective price among available options, falling back to all options for fully sold-out products. Use “From” when the options used for the listing price differ. Variant filters match within one variant row. Price filters use the displayed starting price unless changed in requirements.
- Validate publish readiness in a transaction. Require a category, positive price and at least one image with alt text. Preserve publish readiness on subsequent edits. Serialize catalog edits that can affect publishability, including deletion of the final image. Keep publication and availability editable independently. Hold public slugs stable after first publication unless redirects are introduced. Preserve category references through hide, or reassign products before deletion. Archive products to preserve submissions and analytics. Use restrictive deletes on business history and account attribution.
- Add PostgreSQL CHECK constraints for positive prices, valid singleton key, TZS currency, positive image dimensions, nonnegative sort position and allowed submission kind/state combinations. Require suitable product/category references for each event type. Use app validation in addition to SQL constraints. Require a display name for approved comments. Break image position ties by stable ID. A different currency would require an explicit migration.
- Candidate indexes include Product(categoryId, publicationState, publishedAt), Product(publicationState, publishedAt, id), ProductVariant(productId, availability), ProductImage(productId, sortOrder), CustomerSubmission(kind, state, createdAt) and (productId, kind, state, createdAt), InteractionEvent(eventType, occurredAt) and (productId, eventType, occurredAt), AuditLog(actorId, createdAt), MediaCleanup(status, nextAttemptAt) and RateLimitWindow(expiresAt). Validate query plans and prune redundant indexes before production.

Deleting a submission removes its reply in the same operation. Anonymous events and redacted audit records follow their respective retention policies. Add an occurredAt index if expiry scans need it.

Create migrations against the AlwaysData development database using the development migration user's DATABASE_URL. If automatic shadow creation is unavailable, provision a disposable third database and set SHADOW_DATABASE_URL in prisma.config.ts for development only. Its user must be able to replay migrations and reset the shadow schema. Keep both application databases out of the shadow role's grants where practical. Use reviewed SQL for constraints that require it. Apply committed migrations with prisma migrate deploy using production migration credentials for the release command only. In staging, verify an empty-database migration, representative seeds, invalid-row rejection, required referential behavior and backup restoration. Keep sample photos and submissions synthetic.

### Phase 3 variant migration

Apply 20261218000000_variant_images before running the updated application. Verify the target, backup and pending migrations first. The transaction adds ProductVariant.name and a one-to-one VariantImage with unique variantId, assetId and publicId. Existing colour and size keys are preserved. Backfilled names combine colour and size. An inherited price becomes an explicit snapshot of the product base price, so later base price edits no longer change that variant. Leave unknown sizes and images empty until the owner completes them. The API requires all fields on save, including a retained or new photo. Legacy rows remain readable.

Compare variant counts and prices before and after. Review rows without a size or image before considering stricter constraints. Avoid reverting to an older cleanup worker while variant images exist. For recovery, pause writes, preserve new image identifiers and restore the verified pre-migration snapshot if required. Do not drop media records to roll back.

## Phase 5 feedback migration

Apply 20261219000000_private_feedback after the variant migration. Back up first, pause writes and retention jobs and check the target. The migration locks CustomerSubmission while copying every historical comment to VisitorFeedback using its original ID, private name, phone, message, request key and submission time. Historical product ID and state are retained in private metadata. Source comments are hidden and detached, preserving original display names and replies. The inquiry-only write check intentionally exempts archived rows. Product IDs remain required for inquiries.

Verify feedback copy counts, timestamps and private fields against the source. Check zero approved records and unchanged inquiry links and reply counts before resuming traffic. In a failure keep public discussion disabled and restore from the verified backup only with an approved recovery plan. Never re-enable the old public comment code against a restored database. Confirmed feedback deletion removes both copies and any reply in one transaction. The existing 90-day cleanup applies to both tables from original creation time.

Private product inquiries use the existing customer submission record and the number from a 30-day encrypted browser cookie. No guest account or marketing table. Older visitor feedback remains owner-only under Earlier messages and follows existing retention.

## Customer notifications

Subscriber stores unique normalized phones, consent and suppression. Campaign holds a revision and audience. Delivery is unique per campaign, subscriber and attempt. See [notification setup and limitations](notifications.md).
