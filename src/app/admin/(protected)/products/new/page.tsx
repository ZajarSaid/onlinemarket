import Link from "next/link";
import { requireOwner } from "@/server/auth/require-owner";
import { getDatabase } from "@/server/db/client";
import { ProductEditor } from "@/components/admin/catalog-editors";

export default async function NewProductPage() {
  await requireOwner();
  const categories = await getDatabase().category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, isVisible: true } });
  return <div className="max-w-xl">
    <Link href="/admin/products" className="text-sm text-primary underline">Back to products</Link>
    <h1 className="mt-4 font-display text-display">New product</h1>
    <div className="mt-7">{categories.length ? <ProductEditor categories={categories} /> :
      <p>Create a <Link className="text-primary underline" href="/admin/categories/new">category</Link> before adding a product.</p>}</div>
  </div>;
}
