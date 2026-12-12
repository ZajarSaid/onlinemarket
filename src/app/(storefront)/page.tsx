import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { CatalogBrowse } from "@/components/storefront/catalog-browse";
import { CategoryTiles } from "@/components/storefront/category-tiles";
import { StorefrontHeroArt } from "@/components/storefront/hero-art";
import { StoreIcon } from "@/components/storefront/store-icon";
import { browseParams, listPublicCategories, publicSettings, siteUrl, type QueryParams } from "@/modules/catalog/public";

export async function generateMetadata() {
  const store = await publicSettings();
  return { title: store.name, description: store.description || "Browse the store catalog.", alternates: { canonical: siteUrl("/") } };
}

export default async function StorefrontPage({ searchParams }: { searchParams: Promise<QueryParams> }) {
  const [settings, categories, query] = await Promise.all([publicSettings(), listPublicCategories(), searchParams]);
  return <div className="page-container space-y-8 pb-6 pt-5 sm:space-y-10 sm:pt-7">
    <section aria-labelledby="store-heading" className="storefront-hero grid items-center gap-4 rounded-2xl px-5 py-7 sm:px-8 sm:py-10 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:px-12">
      <div className="min-w-0">
        <span className="inline-flex rounded-md bg-primary-soft px-3 py-1 text-xs font-semibold text-primary-hover">Clothing &amp; accessories</span>
        <h1 id="store-heading" className="mt-4 max-w-[22ch] font-display text-display font-bold [overflow-wrap:anywhere]">{settings.name}</h1>
        {settings.description && <p className="mt-4 max-w-prose whitespace-pre-line break-words text-muted-foreground">{settings.description}</p>}
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink><Link href="#all-products">Browse products <StoreIcon name="arrow" className="size-4 shrink-0" /></Link></ButtonLink>
          {categories.length > 0 && <ButtonLink variant="outline"><Link href="#shop-categories">Explore categories</Link></ButtonLink>}
        </div>
      </div>
      <div className="min-w-0"><StorefrontHeroArt /></div>
    </section>
    {categories.length > 0 && <section id="shop-categories" aria-labelledby="categories-heading" className="space-y-4 scroll-mt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="categories-heading" className="text-xl font-bold sm:text-2xl">Shop by category</h2>
        <Link href="/categories" aria-label="View all categories" className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-semibold text-primary hover:underline">View all <StoreIcon name="arrow" className="size-4" /></Link>
      </div>
      <CategoryTiles categories={categories} />
    </section>}
    <CatalogBrowse params={browseParams(query)} path="/" showLatestArrivals />
  </div>;
}
