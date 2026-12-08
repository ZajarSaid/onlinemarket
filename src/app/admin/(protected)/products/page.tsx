import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { requireOwner } from "@/server/auth/require-owner";
import { getDatabase } from "@/server/db/client";
import { formatPrice } from "@/modules/catalog/rules";

export default async function ProductsPage() {
  await requireOwner();
  const products = await getDatabase().product.findMany({
    orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
    include: { category: { select: { name: true } } },
  });
  return <>
    <div className="flex flex-wrap items-center justify-between gap-4">
      <h1 className="font-display text-display">Products</h1>
      <ButtonLink><Link href="/admin/products/new">New product</Link></ButtonLink>
    </div>
    {!products.length ? <p className="mt-7 text-muted-foreground">Add your first product to start building the catalog.</p> :
      <ul className="mt-6 divide-y divide-border border-y border-border">
        {products.map((product) => <li key={product.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
          <div className="min-w-0 break-words">
            <h2 className="font-semibold">{product.name}</h2>
            <p className="text-sm text-muted-foreground">{product.category.name} · {formatPrice(Number(product.basePrice))} · <span className="capitalize">{product.publicationState.toLowerCase()}</span></p>
          </div>
          <ButtonLink variant="outline"><Link href={"/admin/products/" + product.id + "/edit"}>Edit <span className="sr-only">{product.name}</span></Link></ButtonLink>
        </li>)}
      </ul>}
  </>;
}
