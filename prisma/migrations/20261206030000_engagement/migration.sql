-- CreateEnum
CREATE TYPE "SubmissionKind" AS ENUM ('COMMENT', 'INQUIRY');

-- CreateEnum
CREATE TYPE "SubmissionState" AS ENUM ('PENDING', 'APPROVED', 'HIDDEN', 'NEW', 'RESOLVED');

-- CreateEnum
CREATE TYPE "EngagementEventType" AS ENUM ('PRODUCT_VIEW', 'CATEGORY_VIEW', 'SEARCH', 'PHONE_CLICK', 'SHARE', 'COMMENT_SUBMITTED', 'INQUIRY_SUBMITTED');

-- CreateEnum
CREATE TYPE "EventSource" AS ENUM ('CLIENT', 'SERVER');

-- CreateTable
CREATE TABLE "CustomerSubmission" (
    "id" TEXT NOT NULL,
    "requestKey" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "kind" "SubmissionKind" NOT NULL,
    "state" "SubmissionState" NOT NULL,
    "privateName" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "displayName" TEXT,
    "message" TEXT NOT NULL,
    "reviewedById" TEXT,
    "reviewedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "CustomerSubmission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommentReply" (
    "id" TEXT NOT NULL,
    "submissionId" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "CommentReply_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InteractionEvent" (
    "id" TEXT NOT NULL,
    "eventKey" TEXT NOT NULL,
    "type" "EngagementEventType" NOT NULL,
    "source" "EventSource" NOT NULL,
    "productId" TEXT,
    "categoryId" TEXT,
    "occurredAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InteractionEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RateLimitWindow" (
    "scope" TEXT NOT NULL,
    "subjectHash" TEXT NOT NULL,
    "windowStart" TIMESTAMPTZ(3) NOT NULL,
    "count" INTEGER NOT NULL,
    "expiresAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "RateLimitWindow_pkey" PRIMARY KEY ("scope","subjectHash","windowStart")
);

-- CreateIndex
CREATE UNIQUE INDEX "CustomerSubmission_requestKey_key" ON "CustomerSubmission"("requestKey");

-- CreateIndex
CREATE INDEX "CustomerSubmission_kind_state_createdAt_idx" ON "CustomerSubmission"("kind", "state", "createdAt");

-- CreateIndex
CREATE INDEX "CustomerSubmission_productId_kind_state_createdAt_idx" ON "CustomerSubmission"("productId", "kind", "state", "createdAt");

-- CreateIndex
CREATE INDEX "CustomerSubmission_createdAt_idx" ON "CustomerSubmission"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "CommentReply_submissionId_key" ON "CommentReply"("submissionId");

-- CreateIndex
CREATE UNIQUE INDEX "InteractionEvent_eventKey_key" ON "InteractionEvent"("eventKey");

-- CreateIndex
CREATE INDEX "InteractionEvent_occurredAt_idx" ON "InteractionEvent"("occurredAt");

-- CreateIndex
CREATE INDEX "InteractionEvent_type_occurredAt_idx" ON "InteractionEvent"("type", "occurredAt");

-- CreateIndex
CREATE INDEX "InteractionEvent_productId_occurredAt_idx" ON "InteractionEvent"("productId", "occurredAt");

-- CreateIndex
CREATE INDEX "RateLimitWindow_expiresAt_idx" ON "RateLimitWindow"("expiresAt");

-- AddForeignKey
ALTER TABLE "CustomerSubmission" ADD CONSTRAINT "CustomerSubmission_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomerSubmission" ADD CONSTRAINT "CustomerSubmission_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommentReply" ADD CONSTRAINT "CommentReply_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "CustomerSubmission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommentReply" ADD CONSTRAINT "CommentReply_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InteractionEvent" ADD CONSTRAINT "InteractionEvent_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InteractionEvent" ADD CONSTRAINT "InteractionEvent_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


ALTER TABLE "CustomerSubmission" ADD CONSTRAINT "CustomerSubmission_kind_state_check" CHECK (
  ("kind" = 'COMMENT' AND "state" IN ('PENDING', 'APPROVED', 'HIDDEN') AND "displayName" IS NOT NULL AND btrim("displayName") <> '')
  OR ("kind" = 'INQUIRY' AND "state" IN ('NEW', 'RESOLVED') AND "displayName" IS NULL)
);
ALTER TABLE "InteractionEvent" ADD CONSTRAINT "InteractionEvent_scope_check" CHECK (
  ("type" IN ('PRODUCT_VIEW', 'PHONE_CLICK', 'SHARE', 'COMMENT_SUBMITTED', 'INQUIRY_SUBMITTED') AND "productId" IS NOT NULL AND "categoryId" IS NOT NULL)
  OR ("type" = 'CATEGORY_VIEW' AND "productId" IS NULL AND "categoryId" IS NOT NULL)
  OR ("type" = 'SEARCH' AND "productId" IS NULL)
);
ALTER TABLE "InteractionEvent" ADD CONSTRAINT "InteractionEvent_source_check" CHECK (
  ("source" = 'SERVER') = ("type" IN ('COMMENT_SUBMITTED', 'INQUIRY_SUBMITTED'))
);
ALTER TABLE "RateLimitWindow" ADD CONSTRAINT "RateLimitWindow_count_check" CHECK ("count" > 0);
