import "server-only";
import { getDatabase } from "@/server/db/client";
import type { EngagementEventType } from "@/generated/prisma/client";

export const eventLabels = {
  PRODUCT_VIEW: "Product views",
  CATEGORY_VIEW: "Category views",
  SEARCH: "Searches",
  PHONE_CLICK: "Call clicks",
  SHARE: "Shares",
  COMMENT_SUBMITTED: "Historical product comments",
  INQUIRY_SUBMITTED: "Inquiries submitted",
} satisfies Record<EngagementEventType, string>;

const dayMs = 86_400_000;
const darOffset = 3 * 60 * 60 * 1000;

export function reportRange(value?: string) {
  return value === "7" ? 7 : value === "90" ? 90 : 30;
}

export function darReportStart(days: number, now = new Date()) {
  return new Date(Math.floor((now.getTime() + darOffset) / dayMs) * dayMs - darOffset - (days - 1) * dayMs);
}

export async function engagementReport(days: number) {
  const from = darReportStart(days);
  const db = getDatabase();
  const [totals, daily, topProducts, feedback] = await Promise.all([
    db.interactionEvent.groupBy({ by: ["type"], where: { occurredAt: { gte: from } }, _count: { _all: true } }),
    db.$queryRaw<{ date: string; count: number }[]>`
      SELECT to_char("occurredAt" AT TIME ZONE 'Africa/Dar_es_Salaam', 'YYYY-MM-DD') AS date, count(*)::int AS count
      FROM "InteractionEvent" WHERE "occurredAt" >= ${from} GROUP BY 1 ORDER BY 1 DESC
    `,
    db.$queryRaw<{ id: string; name: string; views: number; calls: number; count: number }[]>`
      SELECT p.id, p.name, count(*) FILTER (WHERE e.type = 'PRODUCT_VIEW')::int AS views,
        count(*) FILTER (WHERE e.type = 'PHONE_CLICK')::int AS calls, count(*)::int AS count
      FROM "InteractionEvent" e JOIN "Product" p ON p.id = e."productId"
      WHERE e."occurredAt" >= ${from}
      GROUP BY p.id, p.name ORDER BY count DESC, p.name, p.id LIMIT 10
    `,
    db.visitorFeedback.count({ where: { createdAt: { gte: from }, legacySubmissionId: null } }),
  ]);
  return { feedback, totals: new Map(totals.map((entry) => [entry.type, entry._count._all])), daily, topProducts };
}
