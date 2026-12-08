import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { requireOwner } from "@/server/auth/require-owner";
import { getDatabase } from "@/server/db/client";

export default async function CategoriesPage() {
  await requireOwner();
  const categories = await getDatabase().category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }, { id: "asc" }],
    include: { _count: { select: { products: true } } },
  });
  return <>
    <div className="flex flex-wrap items-center justify-between gap-4">
      <h1 className="font-display text-display">Categories</h1>
      <ButtonLink><Link href="/admin/categories/new">New category</Link></ButtonLink>
    </div>
    {!categories.length ? <p className="mt-7 text-muted-foreground">Create a category before adding products.</p> :
      <ul className="mt-6 divide-y divide-border border-y border-border">
        {categories.map((category) => <li key={category.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
          <div className="min-w-0 break-words">
            <h2 className="font-semibold">{category.name}</h2>
            <p className="text-sm text-muted-foreground">{category._count.products} products · {category.isVisible ? "Visible" : "Hidden"}</p>
          </div>
          <ButtonLink variant="outline"><Link href={"/admin/categories/" + category.id + "/edit"}>Edit <span className="sr-only">{category.name}</span></Link></ButtonLink>
        </li>)}
      </ul>}
  </>;
}
