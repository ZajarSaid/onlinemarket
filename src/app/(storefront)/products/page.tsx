import { CatalogBrowse } from "@/components/storefront/catalog-browse";
import { browseParams, siteUrl, type QueryParams } from "@/modules/catalog/public";

export function generateMetadata() {
  return { title: "Products", description: "Search and filter our products.", alternates: { canonical: siteUrl("/products") } };
}

export default async function ProductsPage({ searchParams }: { searchParams: Promise<QueryParams> }) {
  return <div className="page-container py-9">
    <h1 className="font-display text-display">Products</h1>
    <CatalogBrowse params={browseParams(await searchParams)} path="/products" showLatestArrivals />
  </div>;
}
