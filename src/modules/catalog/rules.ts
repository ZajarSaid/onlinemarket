export type Stock = "AVAILABLE" | "SOLD_OUT";

type Option = {
  availability: Stock;
  colourKey: string;
  sizeKey: string;
  priceOverride: number | null;
};

type CatalogItem = { availability: Stock; basePrice: number; variants: Option[] };

export function variantIsAvailable(product: Pick<CatalogItem, "availability">, variant: Pick<Option, "availability">) {
  return product.availability === "AVAILABLE" && variant.availability === "AVAILABLE";
}

export function isAvailable(product: { availability: Stock; variants: { availability: Stock }[] }) {
  return product.availability === "AVAILABLE" &&
    (!product.variants.length || product.variants.some((variant) => variantIsAvailable(product, variant)));
}

// The browse query is already ordered by publication date, newest first.
export function latestAvailableProducts<T extends Parameters<typeof isAvailable>[0]>(products: T[]) {
  return products.filter(isAvailable).slice(0, 4);
}

export function priceRange(product: CatalogItem) {
  const options = product.variants.filter((variant) => variantIsAvailable(product, variant));
  const prices = (options.length ? options : product.variants)
    .map((variant) => variant.priceOverride ?? product.basePrice);
  return prices.length ? { min: Math.min(...prices), max: Math.max(...prices) } :
    { min: product.basePrice, max: product.basePrice };
}

export function matchesOptions(product: CatalogItem, colour: string, size: string, stock: string) {
  if (stock === "available" && !isAvailable(product)) return false;
  if (stock === "sold-out" && isAvailable(product)) return false;
  if (!colour && !size) return true;
  return product.variants.some((variant) =>
    (!colour || variant.colourKey === colour) && (!size || variant.sizeKey === size) &&
    (stock !== "available" || variantIsAvailable(product, variant)),
  );
}

export const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-TZ", { style: "currency", currency: "TZS", currencyDisplay: "code" }).format(price);
