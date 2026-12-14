import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { AdminHeading, EmptyPanel, StatusBadge } from "@/components/admin/presentation";
import { StoreIcon } from "@/components/storefront/store-icon";
import { requireOwner } from "@/server/auth/require-owner";
import { getDatabase } from "@/server/db/client";
import { formatPrice, isAvailable } from "@/modules/catalog/rules";

export default async function ProductsPage() {
  await requireOwner();
  const products = await getDatabase().product.findMany({
    orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
    include: { variants: { select: { availability: true } }, category: { select: { name: true } } },
  });
  const add = <ButtonLink><Link href="/admin/products/new"><StoreIcon name="plus" className="size-4" /> New product</Link></ButtonLink>;
  return <div className="space-y-6">
    <AdminHeading title="Products" description="Manage your catalog, prices, photos and publication status." action={add} />
    {!products.length ? <EmptyPanel title="No products yet" description="Add your first product to start building the catalog." /> :
      <section className="surface-card p-4 sm:p-5">
        <h2 className="mb-4 text-sm font-semibold text-muted-foreground">{products.length} {products.length === 1 ? "product" : "products"}</h2>
        <ul className="divide-y divide-border">
          {products.map((product) => {
            const available = isAvailable(product);
            return <li key={product.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-4">
              <div className="flex min-w-0 items-start gap-3">
                <span className="hidden size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-primary sm:flex"><StoreIcon name="bag" className="size-5" /></span>
                <div className="min-w-0 space-y-1 [overflow-wrap:anywhere]">
                  <h3 className="font-semibold">{product.name}</h3>
                  <p className="text-sm text-muted-foreground">{product.category.name}</p>
                  <p className="text-sm font-semibold tabular-nums">{formatPrice(Number(product.basePrice))}</p>
                  <div className="flex flex-wrap gap-2">
                    <StatusBadge tone={available ? "success" : "danger"}>{available ? "Available" : "Sold out"}</StatusBadge>
                    <StatusBadge tone={product.publicationState === "PUBLISHED" ? "success" : product.publicationState === "DRAFT" ? "warning" : "neutral"}>{product.publicationState.charAt(0) + product.publicationState.slice(1).toLowerCase()}</StatusBadge>
                  </div>
                </div>
              </div>
              <ButtonLink variant="outline"><Link href={"/admin/products/" + product.id + "/edit"}>Edit <span className="sr-only">{product.name}</span></Link></ButtonLink>
            </li>;
          })}
        </ul>
      </section>}
  </div>;
}
