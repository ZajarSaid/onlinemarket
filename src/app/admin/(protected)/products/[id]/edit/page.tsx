import { VariantCarousel } from "@/components/admin/variant-carousel";
import { VariantForm } from "@/components/admin/variant-form";
import { formatPrice } from "@/modules/catalog/rules";
import { AdminHeading, StatusBadge } from "@/components/admin/presentation";
import { StoreIcon } from "@/components/storefront/store-icon";
import { notFound } from "next/navigation";
import { requireOwner } from "@/server/auth/require-owner";
import { getDatabase } from "@/server/db/client";
import { ProductEditor } from "@/components/admin/catalog-editors";
import { CatalogForm } from "@/components/admin/catalog-form";
import { SelectField } from "@/components/admin/fields";
import { PhotoUpload } from "@/components/admin/photo-upload";
import { deleteProduct, removeVariant, savePublication, removeImage, setCoverPhoto } from "@/modules/catalog/actions";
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
        variants: { include: { image: { select: { publicId: true, version: true, url: true } } }, orderBy: [{ colourKey: "asc" }, { sizeKey: "asc" }] },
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-semibold">Product photos</h2>
          <StatusBadge>{product.images.length} / 8 photos</StatusBadge>
        </div>
        <PhotoUpload productId={product.id} disabled={product.images.length >= 8} />
      </div>
      {product.images.length === 8 && <p className="text-sm text-muted-foreground">Replace or remove a photo to change this full gallery.</p>}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,12rem),1fr))] gap-4">
        {product.images.map((image, index) => {
          const src = photoUrl(image, 360);
          return <div key={image.id} className="min-w-0 max-w-72 space-y-3 rounded-lg border border-border bg-raised p-3">
            {/* Cloudinary serves the resized asset directly. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {src && <img src={src} alt={image.alt} width={180} height={225} className="aspect-[4/5] w-full max-h-52 rounded-lg bg-muted object-contain outline outline-black/10 -outline-offset-1" />}
            <StatusBadge tone={index === 0 ? "success" : "neutral"}>{index === 0 ? "Cover photo" : "Product photo"}</StatusBadge>
            {index !== 0 && <CatalogForm action={setCoverPhoto.bind(null, product.id, image.id)} button="Set as cover" variant="outline" />}
            <PhotoUpload productId={product.id} imageId={image.id} />
            <CatalogForm action={removeImage.bind(null, product.id, image.id)} button="Remove photo" variant="destructive" className="space-y-3 border-t border-border pt-3" confirmation={`Photo ${index + 1} will be removed from "${product.name}".`} />
          </div>;
        })}
      </div>
    </section>
    <section className="surface-card min-w-0 space-y-5 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-semibold">Variants</h2>
          <StatusBadge>{product.variants.length} / 40 variants</StatusBadge>
        </div>
        {product.variants.length < 40 && <VariantForm productId={product.id} />}
      </div>
      {!product.variants.length ? (
        <div className="rounded-lg border border-dashed border-border bg-muted p-6 text-center">
          <h3 className="font-semibold">No variants yet</h3>
          <p className="mt-1 text-sm text-muted-foreground">Add a colour or size with its own photo, price and availability.</p>
        </div>
      ) : <VariantCarousel count={product.variants.length}>
        {product.variants.map((variant) => {
          const name = variant.name ?? variant.colourLabel;
          const price = (variant.priceOverride ?? product.basePrice).toString();
          const image = variant.image ? photoUrl(variant.image, 600) : "";
          const cover = product.images[0];
          const src = image || (cover && photoUrl(cover, 600));
          const available = variant.availability === "AVAILABLE";
          return <li key={variant.id} className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-raised">
            <div className="relative flex h-48 items-center justify-center bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {src ? <img src={src} alt={image ? name : "Product cover"} loading="lazy" className="size-full object-contain" /> : <StoreIcon name="photo" className="size-8" />}
              <div className="absolute left-3 top-3"><StatusBadge tone={available ? "success" : "danger"}>{available ? "Available" : "Sold out"}</StatusBadge></div>
            </div>
            <div className="flex-1 space-y-1 p-4 [overflow-wrap:anywhere]">
              <h3 className="font-bold">{name}</h3>
              <p className="text-sm text-muted-foreground">{variant.colourLabel} / {variant.sizeLabel || "Size missing"}</p>
              <p className="font-semibold tabular-nums">{formatPrice(Number(price))}</p>
              {!variant.image && <p className="text-xs text-warning">Variant photo needed</p>}
            </div>
            <div className="flex flex-wrap items-start justify-between gap-2 border-t border-border p-3">
              <VariantForm productId={product.id} variant={{
                id: variant.id, name, colourLabel: variant.colourLabel, sizeLabel: variant.sizeLabel,
                price, availability: variant.availability, hasImage: !!variant.image, image,
              }} />
              <CatalogForm action={removeVariant.bind(null, product.id, variant.id)} button="Delete" variant="destructive"
                confirmation={["Remove", name, variant.colourLabel, variant.sizeLabel, "and its unshared photo from this product."].filter(Boolean).join(" ")} />
            </div>
          </li>;
        })}
      </VariantCarousel>}
    </section>
    <details className="surface-card group max-w-3xl space-y-3 p-4 sm:p-6">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-md font-semibold text-destructive">Delete product<StoreIcon name="chevron" className="size-5 group-open:rotate-180" /></summary>
      {hasSubmissions ? <p className="text-sm text-muted-foreground">
        This product has saved inquiries. Choose Archived under Publication to remove it from the storefront and keep those messages.
      </p> : <CatalogForm action={deleteProduct.bind(null, product.id)} button="Delete product" variant="destructive"
        confirmation={`"${product.name}" will be deleted along with its photos, variants and analytics.`} />}
    </details>
  </div>;
}
