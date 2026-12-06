import { getDatabase } from "@/server/db/client";
import { getSettings } from "@/modules/catalog/store";
import { publicProductWhere } from "@/modules/catalog/public";
import { clientEvent } from "@/modules/engagement/validation";
import { allowEngagement, engagementResponse, sameOrigin, smallJson } from "@/server/engagement-request";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return engagementResponse(403, "Invalid origin.");
  const result = clientEvent.safeParse(await smallJson(request));
  if (!result.success) return engagementResponse(400, "Invalid interaction.");
  const input = result.data;

  try {
    const db = getDatabase();
    const settings = await getSettings();
    const outcome = await db.$transaction(async (tx) => {
      if (!await allowEngagement(tx, "event", request, 90, 1)) return 429;
      let productId: string | null = null;
      let categoryId: string | null = null;
      if ("productSlug" in input) {
        const product = await tx.product.findFirst({
          where: { ...publicProductWhere(settings.showSoldOut), slug: input.productSlug },
          select: { id: true, categoryId: true },
        });
        if (!product) return 404;
        productId = product.id;
        categoryId = product.categoryId;
      } else if (input.categorySlug) {
        const category = await tx.category.findFirst({
          where: { isVisible: true, slug: input.categorySlug },
          select: { id: true },
        });
        if (!category) return 404;
        categoryId = category.id;
      }

      await tx.interactionEvent.createMany({
        data: { eventKey: "client:" + input.key, type: input.type, source: "CLIENT", productId, categoryId },
        skipDuplicates: true,
      });
      return 204;
    });
    return new Response(null, { status: outcome, headers: { "Cache-Control": "no-store" } });
  } catch {
    return engagementResponse(503, "Could not save the interaction.");
  }
}
