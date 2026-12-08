import Link from "next/link";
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
        _count: { select: { submissions: true, interactionEvents: true } },
      },
    }),
    db.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, isVisible: true } }),
  ]);
  if (!product) notFound();
  const hasHistory = product._count.submissions > 0 || product._count.interactionEvents > 0;

  return <>
    <Link href="/admin/products" className="text-sm text-primary underline">Back to products</Link>
    <h1 className="mt-4 break-words font-display text-display">{product.name}</h1>
    <div className="mt-8 grid items-start gap-9 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <section className="space-y-5"><h2 className="text-xl font-semibold">Product details</h2>
        <ProductEditor product={{ ...product, basePrice: product.basePrice.toString() }} categories={categories} />
      </section>
      <section className="space-y-4 border-y border-border py-5">
        <h2 className="text-xl font-semibold">Publication</h2>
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
    <section className="mt-10 space-y-5 border-t border-border pt-6">
      <h2 className="text-xl font-semibold">Product photos</h2>
      <div className="grid gap-5 md:grid-cols-2">
        {product.images.map((image, index) => {
          const src = photoUrl(image, 360);
          return <div key={image.id} className="min-w-0 space-y-4 rounded-lg border border-border p-4">
            {/* Cloudinary serves the resized asset directly. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {src && <img src={src} alt={image.alt} width={180} height={225} className="aspect-[4/5] w-36 rounded-lg bg-muted object-cover" />}
            <p className="text-sm font-semibold">{index === 0 ? "Cover photo" : "Product photo"}</p>
            {index !== 0 && <CatalogForm action={setCoverPhoto.bind(null, product.id, image.id)} button="Set as cover" />}
            <CatalogForm action={saveImage.bind(null, product.id, image.id)} button="Save image description">
              <TextField label="Image description" name="alt" required maxLength={200} defaultValue={image.alt} />
            </CatalogForm>
            <details className="space-y-3">
              <summary className="cursor-pointer text-sm font-medium">Replace photo</summary>
              <PhotoUpload productId={product.id} imageId={image.id} />
            </details>
            <CatalogForm action={removeImage.bind(null, product.id, image.id)} button="Remove photo">
              <CheckField name="confirm" required>Confirm photo removal</CheckField>
            </CatalogForm>
          </div>;
        })}
      </div>
      {product.images.length < 8 && <div className="max-w-xl"><PhotoUpload productId={product.id} /></div>}
    </section>
    <section className="mt-10 space-y-5 border-t border-border pt-6">
      <h2 className="text-xl font-semibold">Variants</h2>
      <div className="grid gap-5 md:grid-cols-2">
        {product.variants.map((variant) => <div key={variant.id} className="min-w-0 rounded-lg border border-border p-4">
          <VariantEditor productId={product.id} variant={{ ...variant, priceOverride: variant.priceOverride?.toString() ?? null }} />
        </div>)}
      </div>
      {product.variants.length < 40 && <div className="max-w-xl">
        <h3 className="mb-4 font-semibold">New variant</h3>
        <VariantEditor productId={product.id} />
      </div>}
    </section>
    <details className="mt-10 max-w-xl border-t border-border pt-4">
      <summary className="min-h-11 cursor-pointer py-2 font-semibold text-destructive">Delete product</summary>
      {hasHistory ? <p className="text-sm text-muted-foreground">
        This product has saved inquiries, comments or analytics. Choose Archived under Publication to remove it from the storefront and keep its history.
      </p> : <CatalogForm action={deleteProduct.bind(null, product.id)} button="Delete permanently">
        <p className="text-sm text-muted-foreground">This permanently deletes the product, its photos and its variants.</p>
        <CheckField name="confirm" required>Confirm permanent deletion</CheckField>
      </CatalogForm>}
    </details>
  </>;
}
