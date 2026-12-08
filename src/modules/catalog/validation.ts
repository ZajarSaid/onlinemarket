import { z } from "zod";

export const identifier = z.uuid();
export const stock = z.enum(["AVAILABLE", "SOLD_OUT"]);
export const publication = z.enum(["DRAFT", "PUBLISHED", "HIDDEN", "ARCHIVED"]);
export const filterKey = (value: string) => value.trim().normalize("NFC").toLowerCase();
export const slugField = z.string().trim().min(1).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens in the URL slug.");
const price = z.string().trim().regex(/^\d{1,10}(?:\.\d{1,2})?$/, "Enter a TZS amount with at most two decimal places.").refine((value) => Number(value) > 0, "Price must be greater than zero.");
const sortOrder = z.coerce.number().int().min(0).max(9999);

export const categoryFields = z.object({
  name: z.string().trim().min(1).max(100),
  slug: slugField,
  description: z.string().trim().max(500),
  sortOrder,
  isVisible: z.boolean(),
});

export const productFields = z.object({
  name: z.string().trim().min(1).max(120),
  categoryId: identifier,
  description: z.string().trim().min(1).max(3000),
  basePrice: price,
  availability: stock,
});

export function productSlug(name: string, sequence = 1) {
  const suffix = sequence === 1 ? "" : `-${sequence}`;
  const base = name.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return (base.slice(0, 80 - suffix.length).replace(/-$/, "") || "product") + suffix;
}

export const variantFields = z.object({
  colourLabel: z.string().trim().min(1).max(50),
  sizeLabel: z.string().trim().max(30),
  colourHex: z.union([z.literal(""), z.string().regex(/^#[0-9a-f]{6}$/i)]),
  priceOverride: z.union([z.literal(""), price]),
  availability: stock,
});

export const imageFields = z.object({
  alt: z.string().trim().min(1).max(200),
});

const phone = z.string().trim().regex(/^(?:\+[1-9]\d{7,14})?$/, "Use an international phone number such as +255712345678.");
export const settingsFields = z.object({
  name: z.string().trim().min(1).max(100),
  description: z.string().trim().max(600),
  phone,
  whatsapp: phone.optional(),
  showSoldOut: z.boolean(),
});
