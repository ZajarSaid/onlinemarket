import { AdminHeading } from "@/components/admin/presentation";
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
  return <div className="max-w-3xl space-y-6">
    <AdminHeading title="Edit category" description="Set the category details and storefront visibility." back={{href: "/admin/categories", label: "Back to categories"}} />
    <div className="surface-card p-4 sm:p-6"><CategoryEditor category={category} /></div>
  </div>;
}
