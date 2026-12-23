import type { MetadataRoute } from "next";
import { listPublicCategories, productSitemapEntries, siteUrl } from "@/modules/catalog/public";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products] = await Promise.all([listPublicCategories(), productSitemapEntries()]);
  return [
    ...["/", "/store", "/products", "/categories"].map((path) => ({ url: siteUrl(path) })),
    ...categories.map((category) => ({ url: siteUrl("/categories/" + category.slug) })),
    ...products.map((product) => ({ url: siteUrl("/products/" + product.slug), lastModified: product.updatedAt })),
  ];
}
