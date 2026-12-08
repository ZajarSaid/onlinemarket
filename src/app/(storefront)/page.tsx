import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { CatalogBrowse } from "@/components/storefront/catalog-browse";
import { browseParams, listPublicCategories, publicSettings, siteUrl, type QueryParams } from "@/modules/catalog/public";

export async function generateMetadata() {
  const store = await publicSettings();
  return { title: store.name, description: store.description || "Browse the store catalog.", alternates: { canonical: siteUrl("/") } };
}

export default async function StorefrontPage({ searchParams }: { searchParams: Promise<QueryParams> }) {
  const [settings, categories, query] = await Promise.all([publicSettings(), listPublicCategories(), searchParams]);
  return <div className="page-container">
    <section className="py-8 sm:py-16">
      <h1 className="max-w-[20ch] break-words font-display text-display">{settings.name}</h1>
      {settings.description && <p className="mt-4 max-w-prose whitespace-pre-line break-words text-muted-foreground">{settings.description}</p>}
      <div className="mt-6"><ButtonLink><Link href="#all-products">Browse products</Link></ButtonLink></div>
    </section>
    {categories.length > 0 && <section className="space-y-3 border-y border-border py-5">
      <h2 className="text-lg font-semibold">Shop by category</h2>
      <ul className="flex flex-wrap gap-2">
        {categories.map((category) => <li key={category.slug} className="max-w-full min-w-0"><ButtonLink variant="outline" className="max-w-full [overflow-wrap:anywhere]"><Link href={"/categories/" + category.slug}>{category.name}</Link></ButtonLink></li>)}
      </ul>
    </section>}
    <div className="pb-9">
      <CatalogBrowse params={browseParams(query)} path="/" showLatestArrivals />
    </div>
  </div>;
}
