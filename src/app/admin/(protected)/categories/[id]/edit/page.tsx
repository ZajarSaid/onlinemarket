import Link from "next/link";
import { notFound } from "next/navigation";
import { requireOwner } from "@/server/auth/require-owner";
import { getDatabase } from "@/server/db/client";
import { CategoryEditor } from "@/components/admin/catalog-editors";
import { identifier } from "@/modules/catalog/validation";

export default async function EditCategoryPage({ params }: { params: Promise<{ id: string }> }) {
  await requireOwner();
  const id = identifier.safeParse((await params).id);
  if (!id.success) notFound();
  const category = await getDatabase().category.findUnique({ where: { id: id.data } });
  if (!category) notFound();
  return <div className="max-w-xl">
    <Link href="/admin/categories" className="text-sm text-primary underline">Back to categories</Link>
    <h1 className="mt-4 font-display text-display">Edit category</h1>
    <div className="mt-7"><CategoryEditor category={category} /></div>
  </div>;
}
