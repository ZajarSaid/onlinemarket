import { createHash } from "node:crypto";
import { TrackView } from "@/components/storefront/engagement";
import Link from "next/link";
import { ProductGrid } from "./product-grid";
import { StoreIcon } from "./store-icon";
import { CategoryNavigation } from "./category-navigation";
import { browseCatalog, listPublicCategories, type BrowseParams } from "@/modules/catalog/public";


export async function CatalogBrowse({ params, path, categorySlug, showLatestArrivals = false }: {
  params: BrowseParams;
  path: string;
  categorySlug?: string;
  showLatestArrivals?: boolean;
}) {
  const [result, categories] = await Promise.all([browseCatalog(params, categorySlug), listPublicCategories()]);
  const latestArrivals = showLatestArrivals ? result.latestAvailable : [];
  const productCount = `${result.total} ${result.total === 1 ? "product" : "products"}`;
  function pageHref(page: number) {
    const query = new URLSearchParams();
    if (params.q) query.set("q", params.q);
    if (page > 1) query.set("page", String(page));
    return query.size ? path + "?" + query : path;
  }

  return <>
    <CategoryNavigation categories={categories} selected={categorySlug} />
    <div className="space-y-(--section-gap)">
    {latestArrivals.length > 0 && <section aria-labelledby="latest-arrivals" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="latest-arrivals" className="text-xl font-bold sm:text-2xl">Latest Products</h2>
        <Link href="#all-products" aria-label="View all products" className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-semibold text-primary hover:underline">View all <StoreIcon name="arrow" className="size-4" /></Link>
      </div>
      <ProductGrid products={latestArrivals} />
    </section>}
    {params.q && <TrackView key={createHash("sha256").update(params.q).digest("hex")} type="SEARCH" slug={categorySlug} />}
    <section id="all-products" aria-labelledby="catalog-results" className="scroll-mt-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="catalog-results" className="min-w-0 text-xl font-bold [overflow-wrap:anywhere] sm:text-2xl">
          {params.q ? productCount + " for “" + params.q + "”" : showLatestArrivals ? "All Products" : productCount}
        </h2>
        {params.q && <Link href={path + "#all-products"} className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline">Clear search</Link>}
      </div>
      {result.products.length ? <ProductGrid products={result.products} /> :
        !params.q ? <div className="surface-card flex flex-col items-center gap-3 p-8 text-center"><StoreIcon name="bag" className="size-9 text-primary" /><p className="font-semibold">{categorySlug ? "No products are available in this category yet." : "No products are available to browse yet."}</p>{categorySlug ? <Link href="/categories" className="inline-flex min-h-11 items-center rounded-md font-semibold text-primary underline">Explore other categories</Link> : <p className="text-sm text-muted-foreground">Please check back later.</p>}</div> :
          <div className="surface-card flex flex-col items-center gap-3 p-8 text-center"><StoreIcon name="search" className="size-9 text-primary" /><p className="font-semibold">No products match. Try another search.</p></div>}
    </section>
    {result.pages > 1 && <nav aria-label="Catalog pages" className="surface-card flex flex-wrap items-center justify-center gap-4 p-3 text-sm">
      {result.page > 1 && <Link className="inline-flex min-h-11 items-center rounded-md border border-input bg-raised px-3 font-semibold text-primary hover:bg-muted" href={pageHref(result.page - 1)}>Previous page</Link>}
      <span>Page {result.page} of {result.pages}</span>
      {result.page < result.pages && <Link className="inline-flex min-h-11 items-center rounded-md border border-input bg-raised px-3 font-semibold text-primary hover:bg-muted" href={pageHref(result.page + 1)}>Next page</Link>}
    </nav>}
    </div>
  </>;
}
