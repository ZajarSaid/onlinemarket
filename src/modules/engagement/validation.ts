import { z } from "zod";

const text = (max: number) => z.string().trim().min(1).max(max);
const phone = z.string().trim().transform((value) => value.replace(/[() .-]/g, ""))
  .transform((value) => value.replace(/^0([67]\d{8})$/, "+255$1"))
  .pipe(z.string().regex(/^\+?[1-9]\d{7,14}$/));

export const guestSubmission = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("COMMENT"), displayName: text(50), privateName: text(100), phone, message: text(1500), productSlug: text(80), requestKey: z.uuid(), website: z.string().max(100).optional() }),
  z.object({ kind: z.literal("INQUIRY"), privateName: text(100), phone, message: text(1500), productSlug: text(80), requestKey: z.uuid(), website: z.string().max(100).optional() }),
]);

export const clientEvent = z.discriminatedUnion("type", [
  z.object({ type: z.enum(["PRODUCT_VIEW", "PHONE_CLICK", "SHARE"]), key: z.uuid(), productSlug: text(80) }),
  z.object({ type: z.literal("CATEGORY_VIEW"), key: z.uuid(), categorySlug: text(80) }),
  z.object({ type: z.literal("SEARCH"), key: z.uuid(), categorySlug: text(80).optional() }),
]);

// Screen obvious contact details before moderation. The owner still reviews all public text.
export function hasPublicContact(value: string) {
  return /\b[^\s@]+@[^\s@]+\.[a-z]{2,}\b/i.test(value) || /(?:\d[\s().+-]*){8,}/.test(value);
}
