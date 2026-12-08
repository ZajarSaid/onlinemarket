import { createHash } from "node:crypto";
import { TrackView } from "@/components/storefront/engagement";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProductGrid } from "./product-grid";
import { browseCatalog, type BrowseParams } from "@/modules/catalog/public";

const selectClass = "min-h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-base";
const latestArrivalsLimit = 4;

export async function CatalogBrowse({ params, path, categorySlug, showLatestArrivals = false }: {
  params: BrowseParams;
  path: string;
  categorySlug?: string;
  showLatestArrivals?: boolean;
}) {
  const result = await browseCatalog(params, categorySlug);
  const { page, ...filters } = params;
  const isDefaultBrowse = page === 1 && !Object.values(filters).some(Boolean);
  const latestArrivals = showLatestArrivals && isDefaultBrowse && result.total > latestArrivalsLimit
    ? result.products.slice(0, latestArrivalsLimit)
    : [];
  const productCount = `${result.total} ${result.total === 1 ? "product" : "products"}`;
  const options = (map: Map<string, string>, selected: string) => {
    if (selected && !map.has(selected)) map.set(selected, selected);
    return Array.from(map).sort((a, b) => a[1].localeCompare(b[1]));
  };
  function pageHref(page: number) {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (key !== "page" && value) query.set(key, String(value));
    }
    if (page > 1) query.set("page", String(page));
    return query.size ? path + "?" + query : path;
  }

  return <div className="mt-7 space-y-6">
    {latestArrivals.length > 0 && <section aria-labelledby="latest-arrivals" className="space-y-5 pb-8">
      <h2 id="latest-arrivals" className="font-display text-4xl">Latest Arrivals</h2>
      <ProductGrid products={latestArrivals} />
    </section>}
    {showLatestArrivals && <h2 id="all-products" className="font-display text-4xl">All Products</h2>}
    {params.q && <TrackView key={createHash("sha256").update(params.q).digest("hex")} type="SEARCH" slug={categorySlug} />}
    <form method="get" action={path} className="space-y-4 border-y border-border py-4">
      <div className="flex flex-wrap items-end gap-3">
        <label className="block min-w-0 basis-full grow space-y-2 sm:basis-0">
          <span className="block text-sm font-semibold">Search products</span>
          <Input name="q" type="search" maxLength={100} defaultValue={params.q} />
        </label>
        <Button type="submit" className="grow sm:grow-0">Search</Button>
        <Link href={path} className="flex min-h-11 items-center px-2 text-sm text-primary underline">Clear</Link>
      </div>
      <details open={!!(params.colour || params.size || params.sort)}>
        <summary className="flex min-h-11 cursor-pointer items-center font-semibold">Filters and sorting <span aria-hidden="true" className="ms-2">+</span></summary>
        <div className="grid gap-3 pt-2 sm:grid-cols-2 lg:grid-cols-3">
          <label className="block min-w-0 space-y-2 text-sm font-semibold">Colour
            <select className={selectClass} name="colour" defaultValue={params.colour}>
              <option value="">Any colour</option>
              {options(result.colours, params.colour).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
            </select>
          </label>
          <label className="block min-w-0 space-y-2 text-sm font-semibold">Size
            <select className={selectClass} name="size" defaultValue={params.size}>
              <option value="">Any size</option>
              {options(result.sizes, params.size).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
            </select>
          </label>
          <label className="block min-w-0 space-y-2 text-sm font-semibold">Sort by
            <select className={selectClass} name="sort" defaultValue={params.sort}>
              <option value="">Newest</option><option value="price-low">Lowest price</option><option value="price-high">Highest price</option>
            </select>
          </label>
        </div>
        <Button type="submit" variant="outline" className="mt-4 w-full sm:w-auto">Apply filters</Button>
      </details>
    </form>

    <section aria-labelledby="catalog-results" className="space-y-4">
      {showLatestArrivals
        ? <p id="catalog-results" className="text-base font-semibold">{productCount}</p>
        : <h2 id="catalog-results" className="text-base font-semibold">{productCount}</h2>}
      {result.products.length ? <ProductGrid products={result.products} /> :
        isDefaultBrowse && !categorySlug ? <p className="text-muted-foreground">No products are available to browse yet.</p> :
          <p className="text-muted-foreground">No products match. <Link href={path} className="text-primary underline">Clear your filters</Link> to see the catalog.</p>}
    </section>
    {result.pages > 1 && <nav aria-label="Catalog pages" className="flex flex-wrap items-center gap-4 border-t border-border pt-4 text-sm">
      {result.page > 1 && <Link className="inline-flex min-h-11 items-center text-primary underline" href={pageHref(result.page - 1)}>Previous page</Link>}
      <span>Page {result.page} of {result.pages}</span>
      {result.page < result.pages && <Link className="inline-flex min-h-11 items-center text-primary underline" href={pageHref(result.page + 1)}>Next page</Link>}
    </nav>}
  </div>;
}
