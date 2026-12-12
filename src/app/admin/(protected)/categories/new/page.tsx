import { AdminHeading } from "@/components/admin/presentation";
import { requireOwner } from "@/server/auth/require-owner";
import { CategoryEditor } from "@/components/admin/catalog-editors";

export default async function NewCategoryPage() {
  await requireOwner();
  return <div className="max-w-3xl space-y-6">
    <AdminHeading title="New category" description="Set the category details and storefront visibility." back={{href: "/admin/categories", label: "Back to categories"}} />
    <div className="surface-card p-4 sm:p-6"><CategoryEditor /></div>
  </div>;
}
