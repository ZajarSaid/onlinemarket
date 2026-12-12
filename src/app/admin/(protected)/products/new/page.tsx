import Link from "next/link";
import { AdminHeading } from "@/components/admin/presentation";
import { requireOwner } from "@/server/auth/require-owner";
import { getDatabase } from "@/server/db/client";
import { ProductEditor } from "@/components/admin/catalog-editors";

export default async function NewProductPage() {
  await requireOwner();
  const categories = await getDatabase().category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, isVisible: true } });
  return <div className="max-w-3xl space-y-6">
    <AdminHeading title="New product" description="Create a draft before adding photos or variants." back={{href: "/admin/products", label: "Back to products"}} />
    <div className="surface-card p-4 sm:p-6">{categories.length ? <ProductEditor categories={categories} /> :
      <p>Create a <Link className="text-primary underline" href="/admin/categories/new">category</Link> before adding a product.</p>}</div>
  </div>;
}
