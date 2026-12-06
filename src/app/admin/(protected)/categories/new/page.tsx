import Link from "next/link";
import { requireOwner } from "@/server/auth/require-owner";
import { CategoryEditor } from "@/components/admin/catalog-editors";

export default async function NewCategoryPage() {
  await requireOwner();
  return <div className="max-w-xl">
    <Link href="/admin/categories" className="text-sm text-primary underline">Back to categories</Link>
    <h1 className="mt-4 font-display text-display">New category</h1>
    <div className="mt-7"><CategoryEditor /></div>
  </div>;
}
