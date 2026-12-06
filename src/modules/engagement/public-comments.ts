import "server-only";
import { getDatabase } from "@/server/db/client";
import { publicProductWhere } from "@/modules/catalog/public";
import { getSettings } from "@/modules/catalog/store";

export async function visibleComments(slug: string) {
  const settings = await getSettings();
  return getDatabase().customerSubmission.findMany({
    where: {
      kind: "COMMENT",
      state: "APPROVED",
      product: { ...publicProductWhere(settings.showSoldOut), slug },
    },
    select: { id: true, displayName: true, message: true, reply: { select: { message: true } } },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: 20,
  });
}
