import Link from "next/link";
import { listPublicCategories, siteUrl } from "@/modules/catalog/public";

export function generateMetadata() {
  return { title: "Shop by category", alternates: { canonical: siteUrl("/categories") } };
}

export default async function CategoryIndexPage() {
  const categories = await listPublicCategories();
  return <div className="page-container py-9">
    <h1 className="font-display text-display">Categories</h1>
    {categories.length ? <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {categories.map((category) => <li key={category.slug}>
        <Link className="block h-full rounded-lg border border-border p-5 pointer-fine:hover:bg-muted" href={"/categories/" + category.slug}>
          <h2 className="break-words font-display text-3xl">{category.name}</h2>
          {category.description && <p className="mt-2 break-words text-sm text-muted-foreground">{category.description}</p>}
        </Link>
      </li>)}
    </ul> : <p className="mt-6 text-muted-foreground">No categories are available yet.</p>}
  </div>;
}
