import { CatalogForm } from "@/components/admin/catalog-form";
import { deleteCategory } from "@/modules/catalog/actions";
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
  const category = await getDatabase().category.findUnique({ where: { id: id.data }, include: { _count: { select: { products: true } } } });
  if (!category) notFound();
  return <div className="max-w-3xl space-y-6">
    <AdminHeading title="Edit category" description="Set the category details and storefront visibility." back={{href: "/admin/categories", label: "Back to categories"}} />
    <div className="surface-card p-4 sm:p-6"><CategoryEditor category={category} /></div>
    <section className="surface-card space-y-3 p-4 sm:p-6">
      <h2 className="font-semibold">Delete category</h2>
      {category._count.products ? (
        <p className="text-sm text-muted-foreground">Move all products, including drafts and archived products, to another category before deleting this one.</p>
      ) : (
        <CatalogForm action={deleteCategory.bind(null, category.id)} button="Delete category" variant="destructive"
          confirmation={`Permanently delete “${category.name}” and all its analytics history?`}>
          <p className="text-sm text-muted-foreground">This permanently deletes the category and its analytics history. Hide it instead to keep the history.</p>
        </CatalogForm>
      )}
    </section>
  </div>;
}
