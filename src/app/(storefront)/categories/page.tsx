import Link from "next/link";
import { CategoryTiles } from "@/components/storefront/category-tiles";
import { StoreIcon } from "@/components/storefront/store-icon";
import { listPublicCategories, siteUrl } from "@/modules/catalog/public";

export function generateMetadata() {
  return { title: "Shop by category", alternates: { canonical: siteUrl("/categories") } };
}

export default async function CategoryIndexPage() {
  const categories = await listPublicCategories();
  return <div className="page-container space-y-6 py-9">
    <section className="storefront-hero rounded-2xl p-6 sm:p-8">
      <p className="text-sm font-semibold text-primary">Explore the collection</p>
      <h1 className="mt-2 font-display text-display font-bold">Categories</h1>
      <p className="mt-3 text-muted-foreground">Choose a category to discover products from the store.</p>
    </section>
    {categories.length ? <CategoryTiles categories={categories} showDescriptions /> : <div className="surface-card flex flex-col items-center gap-3 p-8 text-center">
      <StoreIcon name="tag" className="size-9 text-primary" /><p className="font-semibold">No categories are available yet.</p>
      <Link href="/products" className="inline-flex min-h-11 items-center rounded-md font-semibold text-primary underline">Browse products</Link>
    </div>}
  </div>;
}
