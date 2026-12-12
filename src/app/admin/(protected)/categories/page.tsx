import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { AdminHeading, EmptyPanel, StatusBadge } from "@/components/admin/presentation";
import { StoreIcon, categoryIcon } from "@/components/storefront/store-icon";
import { requireOwner } from "@/server/auth/require-owner";
import { getDatabase } from "@/server/db/client";

export default async function CategoriesPage() {
  await requireOwner();
  const categories = await getDatabase().category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }, { id: "asc" }],
    include: { _count: { select: { products: true } } },
  });
  return <div className="space-y-6">
    <AdminHeading title="Categories" description="Organize products and manage category visibility." action={<ButtonLink><Link href="/admin/categories/new"><StoreIcon name="plus" className="size-4" /> New category</Link></ButtonLink>} />
    {!categories.length ? <EmptyPanel title="No categories yet" description="Create a category before adding products." /> :
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {categories.map((category) => <li key={category.id} className="surface-card flex min-w-0 flex-col gap-3 p-4">
          <div className="flex items-center justify-between gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-muted text-primary"><StoreIcon name={categoryIcon(category.slug)} className="size-6" /></span>
            <StatusBadge tone={category.isVisible ? "success" : "neutral"}>{category.isVisible ? "Visible" : "Hidden"}</StatusBadge>
          </div>
          <h2 className="font-semibold [overflow-wrap:anywhere]">{category.name}</h2>
          <p className="grow text-sm text-muted-foreground tabular-nums">{category._count.products} {category._count.products === 1 ? "product" : "products"}</p>
          <ButtonLink variant="outline"><Link href={"/admin/categories/" + category.id + "/edit"}>Edit <span className="sr-only">{category.name}</span></Link></ButtonLink>
        </li>)}
      </ul>}
  </div>;
}
