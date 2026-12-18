BEGIN;
LOCK TABLE "CustomerSubmission" IN ACCESS EXCLUSIVE MODE;

CREATE TABLE "VisitorFeedback" (
  "id" TEXT PRIMARY KEY,
  "requestKey" TEXT NOT NULL UNIQUE,
  "name" TEXT NOT NULL CHECK (btrim("name") <> ''),
  "contact" TEXT,
  "message" TEXT NOT NULL CHECK (btrim("message") <> ''),
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "legacySubmissionId" TEXT UNIQUE,
  "legacyProductId" TEXT,
  "legacyState" TEXT
);
CREATE INDEX "VisitorFeedback_createdAt_id_idx" ON "VisitorFeedback" ("createdAt", "id");

INSERT INTO "VisitorFeedback" ("id", "requestKey", "name", "contact", "message", "createdAt",
  "legacySubmissionId", "legacyProductId", "legacyState")
SELECT id, "requestKey", "privateName", NULLIF(phone, ''), message, "createdAt", id, "productId", state::text
FROM "CustomerSubmission" WHERE kind = 'COMMENT';

-- Keep original timestamps, names and replies. The private copy retains the historical product id.
ALTER TABLE "CustomerSubmission" ALTER COLUMN "productId" DROP NOT NULL;
UPDATE "CustomerSubmission" SET state = 'HIDDEN', "productId" = NULL WHERE kind = 'COMMENT';
ALTER TABLE "CustomerSubmission" ADD CONSTRAINT "CustomerSubmission_private_legacy_check"
  CHECK ((kind = 'INQUIRY' AND "productId" IS NOT NULL)
      OR (kind = 'COMMENT' AND "productId" IS NULL AND state = 'HIDDEN'));
-- Existing archived rows are exempt. Reject all new legacy comment writes, including from stale clients.
ALTER TABLE "CustomerSubmission" ADD CONSTRAINT "CustomerSubmission_inquiry_writes_only"
  CHECK (kind = 'INQUIRY') NOT VALID;
COMMIT;
