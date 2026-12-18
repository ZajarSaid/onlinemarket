import { z } from "zod";

const text = (max: number) => z.string().trim().min(1).max(max);
const phone = z.string().trim().transform((value) => value.replace(/[() .-]/g, ""))
  .transform((value) => value.replace(/^0([67]\d{8})$/, "+255$1"))
  .pipe(z.string().regex(/^\+?[1-9]\d{7,14}$/));

const submission = {
  message: text(1500),
  requestKey: z.uuid(),
  website: z.string().max(100).optional(),
};

export const guestSubmission = z.object({
  ...submission, kind: z.literal("INQUIRY"), privateName: text(100), phone, productSlug: text(80),
});

export const visitorFeedback = z.strictObject({
  ...submission,
  name: text(100),
  contact: z.string().trim().max(254).pipe(z.union([z.literal(""), z.email(), phone])).optional(),
});

export const clientEvent = z.discriminatedUnion("type", [
  z.object({ type: z.enum(["PRODUCT_VIEW", "PHONE_CLICK", "SHARE"]), key: z.uuid(), productSlug: text(80) }),
  z.object({ type: z.literal("CATEGORY_VIEW"), key: z.uuid(), categorySlug: text(80) }),
  z.object({ type: z.literal("SEARCH"), key: z.uuid(), categorySlug: text(80).optional() }),
]);
