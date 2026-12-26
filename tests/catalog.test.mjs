import assert from "node:assert/strict";
import { test } from "node:test";
import { isAvailable, latestAvailableProducts, matchesOptions, priceRange, variantIsAvailable } from "../src/modules/catalog/rules.ts";
import { browseParams, publicProductWhere } from "../src/modules/catalog/public.ts";
import { categoryFields, productFields, productSlug, slugField, variantFields } from "../src/modules/catalog/validation.ts";
import { getOwnerSession } from "../src/server/auth/owner.ts";
import { POST as variantUpload } from "../src/app/api/admin/variants/route.ts";
import { checkVariant } from "../src/modules/catalog/variants.ts";
import { POST as upload } from "../src/app/api/admin/product-images/route.ts";

const options = [
  { colourKey: "green", sizeKey: "s", availability: "AVAILABLE", priceOverride: 2000 },
  { colourKey: "blue", sizeKey: "m", availability: "SOLD_OUT", priceOverride: 1000 },
  { colourKey: "green", sizeKey: "l", availability: "AVAILABLE", priceOverride: null },
];
const item = { basePrice: 3000, availability: "AVAILABLE", variants: options };

test("product stock overrides variant stock and defaults to its own status without variants", () => {
  assert.equal(isAvailable(item), true);
  assert.equal(isAvailable({ ...item, variants: [] }), true);
  assert.equal(isAvailable({ ...item, variants: [options[1]] }), false);
  const soldOut = { ...item, availability: "SOLD_OUT" };
  assert.equal(isAvailable(soldOut), false);
  assert.equal(variantIsAvailable(soldOut, options[0]), false);
});

test("listing price prefers available options and falls back to all options for sold-out products", () => {
  assert.deepEqual(priceRange(item), { min: 2000, max: 3000 });
  assert.deepEqual(priceRange({ ...item, availability: "SOLD_OUT" }), { min: 1000, max: 3000 });
  assert.deepEqual(priceRange({ ...item, variants: [] }), { min: 3000, max: 3000 });
});

test("colour, size and available stock match the same variant", () => {
  assert.equal(matchesOptions(item, "green", "m", ""), false);
  assert.equal(matchesOptions(item, "blue", "m", "available"), false);
  assert.equal(matchesOptions(item, "green", "s", "available"), true);
  assert.equal(matchesOptions(item, "blue", "m", ""), true);
  assert.equal(matchesOptions({ ...item, availability: "SOLD_OUT" }, "blue", "m", "sold-out"), true);
});

test("public queries require a published product and a visible category", () => {
  assert.deepEqual(publicProductWhere(true), { publicationState: "PUBLISHED", category: { isVisible: true } });
  assert.deepEqual(publicProductWhere(false), {
    publicationState: "PUBLISHED",
    category: { isVisible: true },
    availability: "AVAILABLE",
    OR: [{ variants: { none: {} } }, { variants: { some: { availability: "AVAILABLE" } } }],
  });
});

test("catalog inputs validate prices and ignore owner-supplied slugs and swatches", () => {
  const valid = {
    name: "Canvas bag", categoryId: "d2123a37-1a0a-4a20-84a4-dc802adf1501",
    description: "Canvas bag", availability: "AVAILABLE", basePrice: "25000.50",
  };
  assert.equal(productFields.safeParse(valid).success, true);
  for (const basePrice of ["0", "-1", "20.301", "1e6", "10000000000"]) {
    assert.equal(productFields.safeParse({ ...valid, basePrice }).success, false);
  }
  assert.equal(slugField.safeParse("../private").success, false);
  assert.deepEqual(productFields.parse({ ...valid, slug: "../private" }), productFields.parse(valid));
  const variant = { name: "Ocean", colourLabel: "Blue", sizeLabel: "M", priceOverride: "42000", availability: "AVAILABLE" };
  assert.deepEqual(variantFields.parse(variant), variant);
  for (const field of Object.keys(variant)) assert.equal(variantFields.safeParse({ ...variant, [field]: "" }).success, false);
  for (const priceOverride of ["0", "-1", "1.123"]) assert.equal(variantFields.safeParse({ ...variant, priceOverride }).success, false);
  assert.deepEqual(variantFields.parse({ ...variant, colourHex: "url(a)" }), variant);
  const category = { name: "Bags", description: "", sortOrder: 0, isVisible: true };
  assert.deepEqual(categoryFields.parse(category), category);
  assert.deepEqual(categoryFields.parse({ ...category, slug: "../private" }), category);
  assert.equal(productSlug("!!!", 2, "category"), "category-2");
});

test("product slugs normalize names and fit the URL limit with duplicate suffixes", () => {
  assert.equal(productSlug("  Café & Canvas Bag! "), "cafe-canvas-bag");
  assert.equal(productSlug("Canvas Bag", 2), "canvas-bag-2");
  assert.equal(productSlug("👜"), "product");
  const longSlug = productSlug("Canvas Bag ".repeat(12), 12);
  assert.equal(slugField.safeParse(longSlug).success, true);
  assert.ok(longSlug.endsWith("-12"));
});

test("catalog query input is bounded and unsupported values are ignored", () => {
  assert.deepEqual(browseParams({ q: ["a", "b"], category: " bags ", colour: " GREEN ", min: "-1", max: "101.50", page: "0", stock: "all", sort: "price-low" }), {
    q: "", page: 1,
  });
});

test("guests cannot start Cloudinary uploads", async () => {
  assert.equal(await getOwnerSession(new Headers()), null);
  const origin = "http://localhost:3000";
  process.env.BETTER_AUTH_URL = origin;
  const path = origin + "/api/admin/product-images";
  assert.equal((await upload(new Request(path, { method: "POST", headers: { origin: "https://invalid.example" } }))).status, 403);
  assert.equal((await upload(new Request(path, { method: "POST", headers: { origin } }))).status, 401);
});

test("variant upload requires trusted origin and owner", async () => {
  const origin = "http://localhost:3000";
  process.env.BETTER_AUTH_URL = origin;
  const request = (value) => new Request(origin + "/api/admin/variants", { method: "POST", headers: { origin: value } });
  assert.equal((await variantUpload(request("https://invalid.example"))).status, 403);
  assert.equal((await variantUpload(request(origin))).status, 401);
});

test("variant edits require a matching product and a retained or new image", async () => {
  const tx = {
    $queryRaw: async () => [{ id: "product" }],
    productVariant: {
      count: async () => 40,
      findUnique: async ({ where }) => where.productId !== "product" ? null :
        { image: where.id === "legacy" ? null : { publicId: "existing" } },
    },
  };
  await assert.rejects(checkVariant(tx, "product", undefined, false), /photo/);
  await assert.rejects(checkVariant(tx, "product", undefined, true), /40 variants/);
  await assert.rejects(checkVariant(tx, "other", "id", true), /belongs/);
  await assert.rejects(checkVariant(tx, "product", "legacy", false), /photo/);
  assert.equal(await checkVariant(tx, "product", "id", false), "existing");
  assert.equal(await checkVariant(tx, "product", "legacy", true), undefined);
});

test("latest products skip unavailable rows before limiting without changing the full catalog", () => {
  const sold = { ...item, availability: "SOLD_OUT" };
  const available = Array.from({ length: 5 }, (_, id) => ({ ...item, id }));
  const products = [...Array(16).fill(sold), { ...item, variants: [options[1]] }, ...available];
  assert.deepEqual(latestAvailableProducts(products), available.slice(0, 4));
  assert.equal(products.length, 22);
});
