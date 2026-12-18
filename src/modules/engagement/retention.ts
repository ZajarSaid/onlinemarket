import "server-only";
import { getDatabase } from "@/server/db/client";

export const retentionDays = 90;
const batchSize = 2000;

export async function pruneEngagement(now = new Date()) {
  const cutoff = new Date(now.getTime() - retentionDays * 86_400_000);
  return getDatabase().$transaction(async (tx) => {
    const feedback = await tx.$executeRaw`
      DELETE FROM "VisitorFeedback" WHERE id IN (
        SELECT id FROM "VisitorFeedback" WHERE "createdAt" < ${cutoff} ORDER BY "createdAt", id LIMIT ${batchSize}
      )
    `;
    const submissions = await tx.$executeRaw`
      DELETE FROM "CustomerSubmission" WHERE id IN (
        SELECT id FROM "CustomerSubmission" WHERE "createdAt" < ${cutoff} ORDER BY "createdAt", id LIMIT ${batchSize}
      )
    `;
    const interactions = await tx.$executeRaw`
      DELETE FROM "InteractionEvent" WHERE id IN (
        SELECT id FROM "InteractionEvent" WHERE "occurredAt" < ${cutoff} ORDER BY "occurredAt", id LIMIT ${batchSize}
      )
    `;
    const rateWindows = await tx.$executeRaw`
      DELETE FROM "RateLimitWindow" WHERE ("scope", "subjectHash", "windowStart") IN (
        SELECT "scope", "subjectHash", "windowStart" FROM "RateLimitWindow" WHERE "expiresAt" < ${now} ORDER BY "expiresAt" LIMIT ${batchSize}
      )
    `;
    return { feedback, submissions, interactions, rateWindows };
  });
}
