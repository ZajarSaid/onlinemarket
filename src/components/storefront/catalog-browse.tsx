import { createHash } from "node:crypto";
import { TrackView } from "@/components/storefront/engagement";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input, controlClassName } from "@/components/ui/input";
import { ProductGrid } from "./product-grid";
import { StoreIcon } from "./store-icon";
import { browseCatalog, type BrowseParams } from "@/modules/catalog/public";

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
  const latestArrivals = showLatestArrivals && isDefaultBrowse && result.products.length > 0
    ? result.products.slice(0, latestArrivalsLimit)
    : [];
  const hasFilters = Boolean(params.q || params.colour || params.size || params.sort);
  const appliedFilters = [
    params.q && "Search: " + params.q,
    params.colour && "Colour: " + (result.colours.get(params.colour) ?? params.colour),
    params.size && "Size: " + (result.sizes.get(params.size) ?? params.size),
    params.sort && (params.sort === "price-low" ? "Lowest price" : "Highest price"),
  ].filter(Boolean);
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
    {latestArrivals.length > 0 && <section aria-labelledby="latest-arrivals" className="space-y-4 pb-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="latest-arrivals" className="text-xl font-bold sm:text-2xl">Latest Arrivals</h2>
        <Link href="/products" aria-label="View all products" className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-semibold text-primary hover:underline">View all <StoreIcon name="arrow" className="size-4" /></Link>
      </div>
      <ProductGrid products={latestArrivals} />
    </section>}
    {showLatestArrivals && <h2 id="all-products" className="scroll-mt-4 text-xl font-bold sm:text-2xl">All Products</h2>}
    {params.q && <TrackView key={createHash("sha256").update(params.q).digest("hex")} type="SEARCH" slug={categorySlug} />}
    <form key={JSON.stringify(params)} method="get" action={path} className="surface-card space-y-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-end gap-3">
        <label className="block min-w-0 basis-full grow space-y-2 sm:basis-0">
          <span className="block text-sm font-semibold">Search products</span>
          <Input name="q" type="search" maxLength={100} defaultValue={params.q} placeholder="Search by product name" />
        </label>
        <Button type="submit" className="grow sm:grow-0"><StoreIcon name="search" className="size-4" /> Search</Button>
        <Link href={path} className="flex min-h-11 items-center rounded-md px-2 text-sm font-semibold text-primary underline">Clear all</Link>
      </div>
      <details className="group border-t border-border pt-2" open={!!(params.colour || params.size || params.sort)}>
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-md text-sm font-semibold"><span className="flex items-center gap-2"><StoreIcon name="filter" className="size-5 text-primary" /> Filters and sorting</span><StoreIcon name="chevron" className="size-5 text-primary group-open:rotate-180 motion-safe:transition-transform" /></summary>
        <div className="grid gap-3 pt-2 sm:grid-cols-2 lg:grid-cols-3">
          <label className="block min-w-0 space-y-2 text-sm font-semibold">Colour
            <select className={controlClassName} name="colour" defaultValue={params.colour}>
              <option value="">Any colour</option>
              {options(result.colours, params.colour).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
            </select>
          </label>
          <label className="block min-w-0 space-y-2 text-sm font-semibold">Size
            <select className={controlClassName} name="size" defaultValue={params.size}>
              <option value="">Any size</option>
              {options(result.sizes, params.size).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
            </select>
          </label>
          <label className="block min-w-0 space-y-2 text-sm font-semibold">Sort by
            <select className={controlClassName} name="sort" defaultValue={params.sort}>
              <option value="">Newest</option><option value="price-low">Lowest price</option><option value="price-high">Highest price</option>
            </select>
          </label>
        </div>
        <Button type="submit" variant="outline" className="mt-4 w-full sm:w-auto">Apply filters</Button>
      </details>
    </form>

    <section aria-labelledby="catalog-results" className="space-y-4">
      {hasFilters && <ul aria-label="Applied filters" className="flex flex-wrap gap-2">
        {appliedFilters.map((label) => <li key={label} className="max-w-full rounded-md bg-muted px-3 py-2 text-sm font-medium text-primary-hover [overflow-wrap:anywhere]">{label}</li>)}
      </ul>}
      {showLatestArrivals
        ? <p id="catalog-results" className="text-sm font-semibold text-muted-foreground">{productCount}</p>
        : <h2 id="catalog-results" className="text-base font-semibold">{productCount}</h2>}
      {result.products.length ? <ProductGrid products={result.products} /> :
        !hasFilters ? <div className="surface-card flex flex-col items-center gap-3 p-8 text-center"><StoreIcon name="bag" className="size-9 text-primary" /><p className="font-semibold">{categorySlug ? "No products are available in this category yet." : "No products are available to browse yet."}</p>{categorySlug ? <Link href="/categories" className="inline-flex min-h-11 items-center rounded-md font-semibold text-primary underline">Explore other categories</Link> : <p className="text-sm text-muted-foreground">Please check back later.</p>}</div> :
          <div className="surface-card flex flex-col items-center gap-3 p-8 text-center"><StoreIcon name="search" className="size-9 text-primary" /><p className="font-semibold">No products match.</p><Link href={path} className="inline-flex min-h-11 items-center rounded-md text-sm font-semibold text-primary underline">Clear your filters to see the catalog</Link></div>}
    </section>
    {result.pages > 1 && <nav aria-label="Catalog pages" className="surface-card flex flex-wrap items-center justify-center gap-4 p-3 text-sm">
      {result.page > 1 && <Link className="inline-flex min-h-11 items-center rounded-md border border-input bg-raised px-3 font-semibold text-primary hover:bg-muted" href={pageHref(result.page - 1)}>Previous page</Link>}
      <span>Page {result.page} of {result.pages}</span>
      {result.page < result.pages && <Link className="inline-flex min-h-11 items-center rounded-md border border-input bg-raised px-3 font-semibold text-primary hover:bg-muted" href={pageHref(result.page + 1)}>Next page</Link>}
    </nav>}
  </div>;
}
