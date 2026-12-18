import "server-only";
import { cache } from "react";
import type { Prisma } from "@/generated/prisma/client";
import { getDatabase } from "@/server/db/client";
import { photoUrl } from "@/server/images/cloudinary";
import { getSettings, imageOrder } from "./store";
import { isAvailable, matchesOptions, priceRange } from "./rules";
import { filterKey } from "./validation";

export const publicSettings = cache(getSettings);
const pageSize = 16;

export function siteUrl(path: string) {
  return new URL(path, process.env.BETTER_AUTH_URL || "http://localhost:3000").href;
}

export function publicProductWhere(showSoldOut: boolean): Prisma.ProductWhereInput {
  return {
    publicationState: "PUBLISHED",
    category: { isVisible: true },
    ...(showSoldOut ? {} : {
      availability: "AVAILABLE",
      OR: [{ variants: { none: {} } }, { variants: { some: { availability: "AVAILABLE" } } }],
    }),
  };
}

const publicSelection = {
  slug: true,
  name: true,
  description: true,
  availability: true,
  basePrice: true,
  category: { select: { slug: true, name: true } },
  variants: {
    orderBy: [{ colourKey: "asc" }, { sizeKey: "asc" }],
    select: { id: true, name: true, colourKey: true, colourLabel: true, colourHex: true, sizeKey: true, sizeLabel: true, priceOverride: true, availability: true },
  },
} satisfies Prisma.ProductSelect;

const mediaSelect = { id: true, publicId: true, url: true, version: true, alt: true, width: true, height: true } satisfies Prisma.ProductImageSelect;

const variantMedia = { id: true, publicId: true, url: true, version: true, width: true, height: true } satisfies Prisma.VariantImageSelect;
type CatalogRow = Prisma.ProductGetPayload<{ select: typeof publicSelection }>;
type RawPublicProduct = Omit<CatalogRow, "variants"> & {
  variants: (CatalogRow["variants"][number] & {
    image?: Prisma.VariantImageGetPayload<{ select: typeof variantMedia }> | null;
  })[];
  images: Prisma.ProductImageGetPayload<{ select: typeof mediaSelect }>[];
};

function projectProduct(row: RawPublicProduct) {
  return {
    ...row,
    basePrice: Number(row.basePrice),
    variants: row.variants.map(({ image, ...variant }) => ({
      ...variant,
      image: image ? {
        id: image.id, alt: variant.name ?? variant.colourLabel, width: image.width, height: image.height,
        src: photoUrl(image, 1200), small: photoUrl(image, 440), medium: photoUrl(image, 760),
      } : null,
      priceOverride: variant.priceOverride == null ? null : Number(variant.priceOverride),
    })),
    images: row.images.map((image) => ({
      id: image.id, alt: image.alt, width: image.width, height: image.height,
      src: photoUrl(image, 1200), small: photoUrl(image, 440), medium: photoUrl(image, 760),
    })).filter((image) => image.src),
  };
}

export type PublicProduct = ReturnType<typeof projectProduct>;
export type QueryParams = Record<string, string | string[] | undefined>;

function stringParam(raw: QueryParams, key: string, limit: number) {
  const value = raw[key];
  return typeof value === "string" ? value.trim().slice(0, limit) : "";
}

export function browseParams(raw: QueryParams) {
  const sort = stringParam(raw, "sort", 12);
  const page = Number(stringParam(raw, "page", 8));
  return {
    q: stringParam(raw, "q", 100),
    colour: filterKey(stringParam(raw, "colour", 50)),
    size: filterKey(stringParam(raw, "size", 30)),
    sort: sort === "price-low" || sort === "price-high" ? sort : "",
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
  };
}

export type BrowseParams = ReturnType<typeof browseParams>;

export async function browseCatalog(params: BrowseParams, categorySlug?: string) {
  const settings = await publicSettings();
  const escaped = params.q.replace(/[\\%_]/g, "\\$&");
  const rows = await getDatabase().product.findMany({
    where: {
      AND: [
        publicProductWhere(settings.showSoldOut),
        ...(categorySlug ? [{ category: { slug: categorySlug } }] : []),
        ...(escaped ? [{ OR: [
          { name: { contains: escaped, mode: "insensitive" as const } },
          { description: { contains: escaped, mode: "insensitive" as const } },
        ] }] : []),
      ],
    },
    orderBy: [{ publishedAt: "desc" }, { id: "asc" }],
    select: { ...publicSelection, images: { orderBy: imageOrder, select: mediaSelect, take: 1 } },
  });
  const products = rows.map(projectProduct);
  const colours = new Map<string, string>();
  const sizes = new Map<string, string>();
  for (const product of products) {
    for (const variant of product.variants) {
      colours.set(variant.colourKey, variant.colourLabel);
      if (variant.sizeLabel) sizes.set(variant.sizeKey, variant.sizeLabel);
    }
  }

  const matching = products.filter((product) => matchesOptions(product, params.colour, params.size, ""));
  if (params.sort) {
    const direction = params.sort === "price-low" ? 1 : -1;
    matching.sort((a, b) => direction * (priceRange(a).min - priceRange(b).min));
  }
  const pages = Math.max(1, Math.ceil(matching.length / pageSize));
  const page = Math.min(params.page, pages);
  return { products: matching.slice((page - 1) * pageSize, page * pageSize), total: matching.length, pages, page, colours, sizes };
}

export const listPublicCategories = cache(async () => {
  return getDatabase().category.findMany({
    where: { isVisible: true },
    select: { name: true, slug: true, description: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }, { id: "asc" }],
  });
});

export const findPublicCategory = cache(async (slug: string) =>
  getDatabase().category.findFirst({
    where: { isVisible: true, slug },
    select: { name: true, slug: true, description: true },
  }),
);

export const findPublicProduct = cache(async (slug: string) => {
  const settings = await publicSettings();
  const row = await getDatabase().product.findFirst({
    where: { ...publicProductWhere(settings.showSoldOut), slug },
    select: {
      ...publicSelection,
      variants: {
        ...publicSelection.variants,
        select: { ...publicSelection.variants.select, image: { select: variantMedia } },
      },
      images: { orderBy: imageOrder, select: mediaSelect },
    },
  });
  return row && projectProduct(row);
});

export async function productSitemapEntries() {
  const settings = await publicSettings();
  return getDatabase().product.findMany({
    where: publicProductWhere(settings.showSoldOut),
    select: { slug: true, updatedAt: true },
  });
}

export function stockLabel(product: PublicProduct) {
  return isAvailable(product) ? "Available" : "Sold out";
}
