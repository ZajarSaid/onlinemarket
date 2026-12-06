import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { ProductGrid } from "@/components/storefront/product-grid";
import { listPublicCategories, newestProducts, publicSettings, siteUrl } from "@/modules/catalog/public";

export async function generateMetadata() {
  const store = await publicSettings();
  return { title: store.name, description: store.description || "Browse the store catalog.", alternates: { canonical: siteUrl("/") } };
}

export default async function StorefrontPage() {
  const [settings, products, categories] = await Promise.all([publicSettings(), newestProducts(), listPublicCategories()]);
  return <div className="page-container">
    <section className="py-12 sm:py-16">
      <h1 className="max-w-[20ch] break-words font-display text-display">{settings.name}</h1>
      {settings.description && <p className="mt-4 max-w-prose whitespace-pre-line break-words text-muted-foreground">{settings.description}</p>}
      <div className="mt-6"><ButtonLink><Link href="/products">Browse products</Link></ButtonLink></div>
    </section>
    {categories.length > 0 && <section className="space-y-3 border-y border-border py-5">
      <h2 className="text-lg font-semibold">Shop by category</h2>
      <ul className="flex flex-wrap gap-2">
        {categories.map((category) => <li key={category.slug}><ButtonLink variant="outline"><Link href={"/categories/" + category.slug}>{category.name}</Link></ButtonLink></li>)}
      </ul>
    </section>}
    <section className="space-y-5 py-9">
      <h2 className="font-display text-4xl">Latest products</h2>
      {products.length ? <ProductGrid products={products} /> :
        <p className="text-muted-foreground">Products will appear here when they’re published.</p>}
    </section>
  </div>;
}
