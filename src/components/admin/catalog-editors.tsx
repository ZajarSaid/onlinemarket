import { CatalogForm } from "./catalog-form";
import { CheckField, SelectField, TextAreaField, TextField } from "./fields";
import { saveCategory, saveProduct, saveVariant, removeVariant } from "@/modules/catalog/actions";

type Category = { id: string; name: string; slug: string; description: string; sortOrder: number; isVisible: boolean };
type Product = { id: string; name: string; slug: string; description: string; categoryId: string; basePrice: string; availability: string; publishedAt: Date | null };
type Variant = { id: string; colourLabel: string; sizeLabel: string | null; colourHex: string | null; priceOverride: string | null; availability: string };

export function CategoryEditor({ category }: { category?: Category }) {
  return <CatalogForm action={saveCategory.bind(null, category?.id ?? null)} button={category ? "Save category" : "Create category"}>
    <TextField label="Category name" name="name" required maxLength={100} defaultValue={category?.name} />
    <TextField label="URL slug" name="slug" required maxLength={80} placeholder="e.g. shoulder-bags" readOnly={!!category} defaultValue={category?.slug} />
    <TextAreaField label="Description" name="description" maxLength={500} defaultValue={category?.description} />
    <TextField label="Sort order" name="sortOrder" type="number" min={0} max={9999} required defaultValue={category?.sortOrder ?? 0} />
    <CheckField name="isVisible" defaultChecked={category?.isVisible ?? true}>Show this category in the storefront</CheckField>
  </CatalogForm>;
}

export function ProductEditor({ product, categories }: { product?: Product; categories: Pick<Category, "id" | "name" | "isVisible">[] }) {
  return <CatalogForm action={saveProduct.bind(null, product?.id ?? null)} button={product ? "Save product" : "Create draft"}>
    <TextField label="Product name" name="name" required maxLength={120} defaultValue={product?.name} />
    <TextField label="URL slug" name="slug" required maxLength={80} placeholder="e.g. canvas-shoulder-bag" readOnly={!!product?.publishedAt} defaultValue={product?.slug} />
    <SelectField label="Category" name="categoryId" required defaultValue={product?.categoryId ?? ""}>
      <option value="" disabled>Choose a category</option>
      {categories.map((category) => <option key={category.id} value={category.id}>{category.name}{category.isVisible ? "" : " (hidden)"}</option>)}
    </SelectField>
    <TextAreaField label="Product description" name="description" required maxLength={3000} defaultValue={product?.description} />
    <div className="grid gap-4 sm:grid-cols-2">
      <TextField label="Base price (TZS)" name="basePrice" inputMode="decimal" required defaultValue={product?.basePrice} />
      <Availability value={product?.availability} />
    </div>
  </CatalogForm>;
}

function Availability({ value }: { value?: string }) {
  return <SelectField label="Stock status" name="availability" defaultValue={value ?? "AVAILABLE"}>
    <option value="AVAILABLE">Available</option><option value="SOLD_OUT">Sold out</option>
  </SelectField>;
}

export function VariantEditor({ productId, variant }: { productId: string; variant?: Variant }) {
  return <div className="space-y-4">
    <CatalogForm action={saveVariant.bind(null, productId, variant?.id ?? null)} button={variant ? "Save variant" : "Add variant"}>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Colour" name="colourLabel" required maxLength={50} defaultValue={variant?.colourLabel} />
        <TextField label="Size (optional)" name="sizeLabel" maxLength={30} defaultValue={variant?.sizeLabel ?? ""} />
        <TextField label="Swatch hex (optional)" name="colourHex" placeholder="#254b3b" maxLength={7} defaultValue={variant?.colourHex ?? ""} />
        <TextField label="Price override (TZS, optional)" name="priceOverride" inputMode="decimal" defaultValue={variant?.priceOverride ?? ""} />
        <Availability value={variant?.availability} />
      </div>
    </CatalogForm>
    {variant && <CatalogForm action={removeVariant.bind(null, productId, variant.id)} button="Remove variant">
      <CheckField name="confirm" required>Confirm removal of {variant.colourLabel}{variant.sizeLabel ? " / " + variant.sizeLabel : ""}</CheckField>
    </CatalogForm>}
  </div>;
}
