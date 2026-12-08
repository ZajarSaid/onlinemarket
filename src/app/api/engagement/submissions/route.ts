import { getDatabase } from "@/server/db/client";
import { getSettings } from "@/modules/catalog/store";
import { publicProductWhere } from "@/modules/catalog/public";
import { guestSubmission, hasPublicContact } from "@/modules/engagement/validation";
import { allowEngagement, engagementResponse, sameOrigin, smallJson } from "@/server/engagement-request";

const accepted = "Thanks. Your submission was received.";
const fieldErrors: ReadonlyMap<string, string> = new Map([
  ["privateName", "Enter your name (up to 100 characters)."],
  ["phone", "Enter a valid phone number, such as 0712 345 678 or +255 712 345 678."],
  ["displayName", "Enter a public display name (up to 50 characters)."],
  ["message", "Enter a message (up to 1,500 characters)."],
]);

export async function POST(request: Request) {
  if (!sameOrigin(request)) return engagementResponse(403, "Submit from the storefront.");
  const result = guestSubmission.safeParse(await smallJson(request));
  if (!result.success) {
    const field = result.error.issues[0]?.path[0];
    const message = typeof field === "string" ? fieldErrors.get(field) : undefined;
    return engagementResponse(400, message ?? "Could not read your submission. Refresh the page and try again.");
  }
  const input = result.data;
  if (input.website) return engagementResponse(200, accepted);
  if (input.kind === "COMMENT" && (hasPublicContact(input.displayName) || hasPublicContact(input.message))) {
    return engagementResponse(400, "Keep phone numbers and email addresses out of public comments.");
  }

  try {
    const db = getDatabase();
    const settings = await getSettings();
    const outcome = await db.$transaction(async (tx) => {
      if (!await allowEngagement(tx, "submission", request, 6, 15)) return 429;
      const product = await tx.product.findFirst({
        where: { ...publicProductWhere(settings.showSoldOut), slug: input.productSlug },
        select: { id: true, categoryId: true },
      });
      if (!product) return 404;
      const comment = input.kind === "COMMENT";
      const inserted = await tx.customerSubmission.createMany({
        data: {
          requestKey: input.requestKey,
          productId: product.id,
          kind: input.kind,
          state: comment ? "PENDING" : "NEW",
          privateName: input.privateName,
          phone: input.phone,
          displayName: comment ? input.displayName : null,
          message: input.message,
        },
        skipDuplicates: true,
      });
      if (inserted.count) {
        await tx.interactionEvent.create({ data: {
          eventKey: "submission:" + input.requestKey,
          type: comment ? "COMMENT_SUBMITTED" : "INQUIRY_SUBMITTED",
          source: "SERVER",
          productId: product.id,
          categoryId: product.categoryId,
        } });
      }
      return 200;
    });
    if (outcome === 429) return engagementResponse(429, "Too many submissions. Try again later.");
    if (outcome === 404) return engagementResponse(404, "This product is no longer in the public catalog.");
    return engagementResponse(200, accepted);
  } catch {
    return engagementResponse(503, "Could not save your submission. Please try again.");
  }
}
