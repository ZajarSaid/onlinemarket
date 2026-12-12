import { CatalogBrowse } from "@/components/storefront/catalog-browse";
import { browseParams, siteUrl, type QueryParams } from "@/modules/catalog/public";

export function generateMetadata() {
  return { title: "Products", description: "Search and filter our products.", alternates: { canonical: siteUrl("/products") } };
}

export default async function ProductsPage({ searchParams }: { searchParams: Promise<QueryParams> }) {
  return <div className="page-container py-9">
    <section className="storefront-hero rounded-2xl p-6 sm:p-8"><p className="text-sm font-semibold text-primary">The catalog</p><h1 className="mt-2 font-display text-display font-bold">Products</h1><p className="mt-3 max-w-prose text-muted-foreground">Browse the collection, find your preferred colour and size, or contact the store about an item.</p></section>
    <CatalogBrowse params={browseParams(await searchParams)} path="/products" showLatestArrivals />
  </div>;
}
