import Link from "next/link";
import { requireOwner } from "@/server/auth/require-owner";
import { getDatabase } from "@/server/db/client";

export default async function OwnerWorkspace() {
  const owner = await requireOwner();
  const db = getDatabase();
  const [categories, products, published] = await Promise.all([
    db.category.count(),
    db.product.count(),
    db.product.count({ where: { publicationState: "PUBLISHED" } }),
  ]);

  return <>
    <h1 className="font-display text-display">Owner workspace</h1>
    <p className="mt-2 break-words text-muted-foreground">Signed in as {owner.name}.</p>
    <dl className="mt-8 grid gap-5 border-y border-border py-5 sm:grid-cols-3">
      {[[categories, "Categories"], [products, "Products"], [published, "Published"]].map(([value, label]) =>
        <div key={label}><dt className="text-sm text-muted-foreground">{label}</dt><dd className="text-3xl font-semibold tabular-nums">{value}</dd></div>,
      )}
    </dl>
    <Link href="/" className="mt-5 inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4">View storefront</Link>
  </>;
}
