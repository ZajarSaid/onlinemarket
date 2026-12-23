import { createHash } from "node:crypto";
import { TrackView } from "@/components/storefront/engagement";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { controlClassName } from "@/components/ui/input";
import { ProductGrid } from "./product-grid";
import { StoreIcon } from "./store-icon";
import { CategoryNavigation } from "./category-navigation";
import { browseCatalog, listPublicCategories, type BrowseParams } from "@/modules/catalog/public";

const latestArrivalsLimit = 4;

export async function CatalogBrowse({ params, path, categorySlug, showLatestArrivals = false }: {
  params: BrowseParams;
  path: string;
  categorySlug?: string;
  showLatestArrivals?: boolean;
}) {
  const [result, categories] = await Promise.all([browseCatalog(params, categorySlug), listPublicCategories()]);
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
    <form id="all-products" key={JSON.stringify(params)} method="get" action={path + "#all-products"}
      className="grid scroll-mt-4 grid-cols-2 items-end gap-3 sm:grid-cols-4 lg:flex lg:flex-wrap">
      {showLatestArrivals && <h2 className="col-span-full flex min-h-11 items-center gap-2 text-xl font-bold sm:text-2xl lg:mr-auto">
        <StoreIcon name="bag" className="size-6 text-primary" />All Products
      </h2>}
      {params.q && <input type="hidden" name="q" value={params.q} />}
      <label className="block min-w-0 lg:w-36 space-y-1 text-xs font-semibold">Sort by
            <select className={controlClassName} name="sort" defaultValue={params.sort}>
              <option value="">Newest</option><option value="price-low">Lowest price</option><option value="price-high">Highest price</option>
            </select>
          </label>
      <label className="block min-w-0 lg:w-36 space-y-1 text-xs font-semibold">Color
            <select className={controlClassName} name="colour" defaultValue={params.colour}>
              <option value="">All colors</option>
              {options(result.colours, params.colour).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
            </select>
          </label>
      <label className="block min-w-0 lg:w-36 space-y-1 text-xs font-semibold">Size
            <select className={controlClassName} name="size" defaultValue={params.size}>
              <option value="">All sizes</option>
              {options(result.sizes, params.size).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
            </select>
          </label>
      <Button type="submit"><StoreIcon name="filter" className="size-4" />Apply</Button>
      {hasFilters && <Link href={path + "#all-products"} className="flex min-h-11 items-center text-sm font-semibold text-primary underline">Clear all</Link>}
    </form>

    <section aria-labelledby="catalog-results" className="space-y-4 -mt-2">
      {hasFilters && <ul aria-label="Applied filters" className="flex flex-wrap gap-2">
        {appliedFilters.map((label) => <li key={label} className="max-w-full rounded-md bg-muted px-3 py-2 text-sm font-medium text-primary-hover [overflow-wrap:anywhere]">{label}</li>)}
      </ul>}
      {showLatestArrivals
        ? <p id="catalog-results" className="sr-only">{productCount}</p>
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
    </div>
  </>;
}
