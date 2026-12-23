import { CreateDialog } from "./create-dialog";
import { CatalogForm } from "./catalog-form";
import { CheckField, SelectField, TextAreaField, TextField } from "./fields";
import { saveCategory, saveProduct } from "@/modules/catalog/actions";

type Category = { id: string; name: string; description: string; sortOrder: number; isVisible: boolean };
type Product = { id: string; name: string; description: string; categoryId: string; basePrice: string; availability: string };

export function CategoryEditor({ category }: { category?: Category }) {
  const fields = <CategoryEditorFields category={category} />;
  return category
    ? <CatalogForm action={saveCategory.bind(null, category.id)} button="Save category">{fields}</CatalogForm>
    : <CreateDialog item="category" action={saveCategory.bind(null, null)}>{fields}</CreateDialog>;
}

function CategoryEditorFields({ category }: { category?: Category }) {
  return <>
    <TextField label="Category name" name="name" required maxLength={100} defaultValue={category?.name} />
    <TextAreaField label="Description" name="description" maxLength={500} defaultValue={category?.description} />
    <TextField label="Sort order" name="sortOrder" type="number" min={0} max={9999} required defaultValue={category?.sortOrder ?? 0} />
    <CheckField name="isVisible" defaultChecked={category?.isVisible ?? true}>Show this category in the storefront</CheckField>
  </>;
}

export function ProductEditor({ product, categories }: { product?: Product; categories: Pick<Category, "id" | "name" | "isVisible">[] }) {
  const fields = <>
    <TextField label="Product name" name="name" required maxLength={120} defaultValue={product?.name} />
    <SelectField label="Category" name="categoryId" required defaultValue={product?.categoryId ?? ""}>
      <option value="" disabled>Choose a category</option>
      {categories.map((category) => <option key={category.id} value={category.id}>{category.name}{category.isVisible ? "" : " (hidden)"}</option>)}
    </SelectField>
    <TextAreaField label="Product description" name="description" required maxLength={3000} defaultValue={product?.description} />
    <div className="grid gap-4 sm:grid-cols-2">
      <TextField label="Base price (TZS)" name="basePrice" inputMode="decimal" required defaultValue={product?.basePrice} />
      <Availability value={product?.availability} />
    </div>
  </>;
  return product
    ? <CatalogForm action={saveProduct.bind(null, product.id)} button="Save product">{fields}</CatalogForm>
    : <CreateDialog item="product" action={saveProduct.bind(null, null)}
        firstCategory={categories.length === 0 ? <CategoryEditorFields /> : null}
        categoryAction={saveCategory.bind(null, null)}>{fields}</CreateDialog>;
}

function Availability({ value }: { value?: string }) {
  return <SelectField label="Stock status" name="availability" defaultValue={value ?? "AVAILABLE"}>
    <option value="AVAILABLE">Available</option><option value="SOLD_OUT">Sold out</option>
  </SelectField>;
}
