import { AdminHeading, StatusBadge } from "@/components/admin/presentation";
import { StoreIcon } from "@/components/storefront/store-icon";
import { notFound } from "next/navigation";
import { requireOwner } from "@/server/auth/require-owner";
import { getDatabase } from "@/server/db/client";
import { ProductEditor, VariantEditor } from "@/components/admin/catalog-editors";
import { CatalogForm } from "@/components/admin/catalog-form";
import { CheckField, SelectField, TextField } from "@/components/admin/fields";
import { PhotoUpload } from "@/components/admin/photo-upload";
import { deleteProduct, savePublication, saveImage, removeImage, setCoverPhoto } from "@/modules/catalog/actions";
import { identifier } from "@/modules/catalog/validation";
import { imageOrder } from "@/modules/catalog/store";
import { photoUrl } from "@/server/images/cloudinary";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requireOwner();
  const id = identifier.safeParse((await params).id);
  if (!id.success) notFound();
  const db = getDatabase();
  const [product, categories] = await Promise.all([
    db.product.findUnique({
      where: { id: id.data },
      include: {
        images: { orderBy: imageOrder },
        variants: { orderBy: [{ colourKey: "asc" }, { sizeKey: "asc" }] },
        category: { select: { isVisible: true } },
        _count: { select: { submissions: true } },
      },
    }),
    db.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, isVisible: true } }),
  ]);
  if (!product) notFound();
  const hasSubmissions = product._count.submissions > 0;

  return <div className="space-y-6">
    <AdminHeading title={product.name} description="Manage product details, publication, photos and variants." back={{href: "/admin/products", label: "Back to products"}} />
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <section className="surface-card min-w-0 space-y-5 p-4 sm:p-6"><h2 className="text-xl font-semibold">Product details</h2>
        <ProductEditor product={{ ...product, basePrice: product.basePrice.toString() }} categories={categories} />
      </section>
      <section className="surface-card min-w-0 space-y-4 p-4 sm:p-6">
        <h2 className="text-xl font-semibold">Publication</h2><StatusBadge tone={product.publicationState === "PUBLISHED" ? "success" : product.publicationState === "DRAFT" ? "warning" : "neutral"}>{product.publicationState.charAt(0) + product.publicationState.slice(1).toLowerCase()}</StatusBadge>
        {!product.category.isVisible && <p className="text-sm text-warning">The category is hidden from the storefront.</p>}
        {!product.images.length && <p className="text-sm text-muted-foreground">Add an image before publishing.</p>}
        <CatalogForm action={savePublication.bind(null, product.id)} button="Save publication status">
          <SelectField label="Publication status" name="publicationState" defaultValue={product.publicationState}>
            <option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option>
            <option value="HIDDEN">Hidden</option><option value="ARCHIVED">Archived</option>
          </SelectField>
        </CatalogForm>
      </section>
    </div>
    <section className="surface-card space-y-5 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-semibold">Product photos</h2><StatusBadge>{product.images.length} / 8 photos</StatusBadge></div><p className="text-sm text-muted-foreground">Manage existing photos or upload a new one.</p>
      <div className="grid gap-4 xl:grid-cols-2">
        {product.images.map((image, index) => {
          const src = photoUrl(image, 360);
          return <div key={image.id} className="min-w-0 space-y-4 rounded-lg border border-border bg-raised p-4">
            {/* Cloudinary serves the resized asset directly. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {src && <img src={src} alt={image.alt} width={180} height={225} className="aspect-[4/5] w-36 max-w-full rounded-lg bg-muted object-cover outline outline-black/10 -outline-offset-1" />}
            <StatusBadge tone={index === 0 ? "success" : "neutral"}>{index === 0 ? "Cover photo" : "Product photo"}</StatusBadge>
            {index !== 0 && <CatalogForm action={setCoverPhoto.bind(null, product.id, image.id)} button="Set as cover" variant="outline" />}
            <CatalogForm action={saveImage.bind(null, product.id, image.id)} button="Save image description" variant="outline">
              <TextField label="Image description" name="alt" required maxLength={200} defaultValue={image.alt} />
            </CatalogForm>
            <details className="group space-y-3 border-t border-border pt-3">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-md text-sm font-semibold">Replace photo<StoreIcon name="chevron" className="size-4 group-open:rotate-180" /></summary>
              <PhotoUpload productId={product.id} imageId={image.id} />
            </details>
            <CatalogForm action={removeImage.bind(null, product.id, image.id)} button="Remove photo" variant="destructive" className="space-y-3 border-t border-border pt-3">
              <CheckField name="confirm" required>Confirm photo removal</CheckField>
            </CatalogForm>
          </div>;
        })}
      </div>
      {product.images.length < 8 && <div className="rounded-lg border border-border bg-raised p-4"><h3 className="mb-4 font-semibold">Add a photo</h3><div className="max-w-xl"><PhotoUpload productId={product.id} /></div></div>}
    </section>
    <section className="surface-card space-y-5 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-semibold">Variants</h2><StatusBadge>{product.variants.length} / 40 variants</StatusBadge></div><p className="text-sm text-muted-foreground">Set colour, size, stock and optional price differences.</p>
      <div className="grid gap-4 xl:grid-cols-2">
        {product.variants.map((variant) => <div key={variant.id} className="min-w-0 space-y-4 rounded-lg border border-border bg-raised p-4"><h3 className="font-semibold [overflow-wrap:anywhere]">{variant.colourLabel}{variant.sizeLabel ? " / " + variant.sizeLabel : ""}</h3>
          <VariantEditor productId={product.id} variant={{ ...variant, priceOverride: variant.priceOverride?.toString() ?? null }} />
        </div>)}
      </div>
      {product.variants.length < 40 && <div className="rounded-lg border border-border bg-raised p-4">
        <h3 className="mb-4 font-semibold">New variant</h3>
        <VariantEditor productId={product.id} />
      </div>}
    </section>
    <details className="surface-card group max-w-3xl space-y-3 p-4 sm:p-6">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-md font-semibold text-destructive">Delete product<StoreIcon name="chevron" className="size-5 group-open:rotate-180" /></summary>
      {hasSubmissions ? <p className="text-sm text-muted-foreground">
        This product has saved inquiries or comments. Choose Archived under Publication to remove it from the storefront and keep those messages.
      </p> : <CatalogForm action={deleteProduct.bind(null, product.id)} button="Delete permanently" variant="destructive">
        <p className="text-sm text-muted-foreground">This permanently deletes the product, its photos, variants and any analytics linked to it.</p>
        <CheckField name="confirm" required>Confirm permanent deletion</CheckField>
      </CatalogForm>}
    </details>
  </div>;
}
