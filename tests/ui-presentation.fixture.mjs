import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PathnameContext } from "next/dist/shared/lib/hooks-client-context.shared-runtime.js";
import { AppRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime.js";
import { SiteHeader } from "../src/components/storefront/site-header.tsx";
import { SiteFooter } from "../src/components/storefront/site-footer.tsx";
import { CategoryTiles } from "../src/components/storefront/category-tiles.tsx";
import { ProductGrid } from "../src/components/storefront/product-grid.tsx";
import { ProductDetail, variantGallery } from "../src/components/storefront/product-detail.tsx";
import { ProductContact } from "../src/components/storefront/engagement.tsx";
import { GuestSubmission } from "../src/components/storefront/guest-submission.tsx";
import { OwnerNavigation } from "../src/components/admin/owner-navigation.tsx";
import { OwnerSignIn } from "../src/components/admin/owner-sign-in.tsx";
import { SignOut } from "../src/components/admin/sign-out.tsx";
import { CatalogForm } from "../src/components/admin/catalog-form.tsx";
import { VariantForm } from "../src/components/admin/variant-form.tsx";
import { VariantCarousel } from "../src/components/admin/variant-carousel.tsx";
import { PhotoUpload } from "../src/components/admin/photo-upload.tsx";
import { AdminHeading, StatusBadge, EmptyPanel } from "../src/components/admin/presentation.tsx";

const el = React.createElement;
const render = (Component, props) => renderToStaticMarkup(el(Component, props));
const withPath = (Component, props, value) => renderToStaticMarkup(el(PathnameContext.Provider, { value }, el(Component, props)));
const product = {
  slug: "fixture-bag", name: "Fixture bag", category: { name: "Bags", slug: "bags" },
  description: "Synthetic catalog fixture", basePrice: 25000, availability: "AVAILABLE",
  variants: [{ id: "option-1", colourLabel: "Brown", sizeLabel: "Small", availability: "AVAILABLE", priceOverride: 20000 }],
  images: [
    { id: "photo-1", src: "/full", medium: "/medium", small: "/small", alt: "Bag front", width: 400, height: 500 },
    { id: "photo-2", src: "/back", medium: "/back-medium", small: "/back-small", alt: "Bag back", width: 400, height: 500 },
  ],
};

test("storefront navigation and GET search retain links and section indication", () => {
  const markup = withPath(SiteHeader, { storeName: "Fixture store" }, "/products/fixture-bag");
  assert.match(markup, /Fixture store/);
  assert.match(markup, /action="\/products" method="get"/);
  assert.match(markup, /name="q"/);
  assert.match(markup, /aria-current="location"/);
  for (const path of ["/store", "/categories", "/products"]) assert.ok(markup.includes('href="' + path + '"'));
});

test("public category and product cards use actual names, routes and prices", () => {
  assert.match(render(CategoryTiles, { categories: [{ slug: "bags", name: "Bags", description: "Bag collection" }], showDescriptions: true }), /Bag collection/);
  const card = render(ProductGrid, { products: [product] });
  assert.match(card, /href="\/products\/fixture-bag"/);
  assert.match(card, /20,000/);
  assert.match(card, /TZS/);
  assert.match(card, /Available/);
  assert.match(render(ProductGrid, { products: [{ ...product, images: [], availability: "SOLD_OUT" }] }), /Sold out/);
});

test("sold-out cards prioritize stock over the New badge", () => {
  for (const item of [
    { ...product, availability: "SOLD_OUT" },
    { ...product, variants: product.variants.map(variant => ({ ...variant, availability: "SOLD_OUT" })) },
  ]) {
    const card = render(ProductGrid, { products: [{ ...item, isNew: true }] });
    assert.match(card, /left-2 top-2[^>]*>Sold out</);
    assert.doesNotMatch(card, />(New|Available)</);
  }
});

test("gallery renders variant selector, image state and sold-out fallback", () => {
  const markup = render(ProductDetail, { product });
  assert.match(markup, /Photo 1 of 2/);
  assert.match(markup, /aria-pressed="true"/);
  assert.match(markup, /href="\/full"/);
  assert.match(markup, /Brown/);
  assert.match(markup, /20,000/);
  const empty = render(ProductDetail, { product: { ...product, images: [], availability: "SOLD_OUT" } });
  assert.match(empty, /No photo available/);
  assert.match(empty, /Sold out/);
});

test("contact controls follow settings and public/private submissions remain distinct", () => {
  const props = { name: "Fixture store", description: "", phone: "+255712345678", whatsapp: "+255712345678" };
  const footer = render(SiteFooter, props);
  assert.match(footer, /https:\/\/wa.me\/255712345678/);
  assert.match(footer, /tel:\+255712345678/);
  assert.doesNotMatch(render(SiteFooter, { ...props, phone: "", whatsapp: "" }), /wa.me|Chat on WhatsApp/);
  const contact = { productSlug: product.slug, phone: "", title: product.name, url: "https://example.test/products/fixture-bag" };
  assert.doesNotMatch(render(ProductContact, contact), /tel:/);
  assert.match(render(ProductContact, { ...contact, phone: props.phone }), /tel:\+255712345678/);
  assert.doesNotMatch(footer, /feedback/i);
  const locked = render(GuestSubmission, { productSlug: product.slug, canPost: false });
  assert.match(locked, /welcome\?product=fixture-bag/);
  assert.doesNotMatch(locked, /<form|<textarea|Send inquiry/);
  const inquiry = render(GuestSubmission, { productSlug: product.slug, canPost: true });
  for (const name of ["privateName", "message", "website"]) assert.ok(inquiry.includes('name="' + name + '"'));
  assert.doesNotMatch(inquiry, /displayName|comment/i);
  assert.match(inquiry, /Send inquiry/);
  assert.doesNotMatch(inquiry, /name="phone"/);
});

test("owner sign-in and active navigation preserve the existing owner-only contract", () => {
  const login = render(OwnerSignIn, {});
  assert.match(login, /name="email"/);
  assert.match(login, /type="password"/);
  assert.match(login, /name="password"/);
  assert.match(login, /aria-label="Show password"/);
  assert.doesNotMatch(login, /register|Google|Apple/);
  const signOut = render(SignOut, {});
  assert.match(signOut, /aria-haspopup="dialog"[^>]*>.*Sign out<\/button>/);
  assert.match(signOut, /<dialog[^>]*aria-labelledby="sign-out-title".*Cancel<\/button>.*Sign out<\/button>.*<\/dialog>/);
  assert.doesNotMatch(signOut, /<dialog[^>]*\sopen\b/);
  const nav = withPath(OwnerNavigation, {}, "/admin/products/fixture/edit");
  assert.match(nav, /aria-current="location"/);
  assert.doesNotMatch(nav, /admin\/comments/);
  for (const path of ["products", "categories", "inquiries", "analytics", "settings"]) assert.ok(nav.includes("/admin/" + path));
  assert.match(withPath(OwnerNavigation, {}, "/admin"), /aria-current="page"/);
});

test("admin confirmation and photo upload forms retain field contracts", () => {
  assert.match(render(AdminHeading, { title: "Edit product", back: { href: "/admin/products", label: "Back to products" } }), /href="\/admin\/products"/);
  assert.match(render(StatusBadge, { tone: "success", children: "Published" }), /text-success/);
  assert.match(render(EmptyPanel, { title: "No products yet" }), /No products yet/);
  const form = render(CatalogForm, {
    action: async () => ({}), variant: "destructive", button: "Remove photo",
    confirmation: "Photo 1 will be removed.",
  });
  assert.match(form, /bg-destructive/);
  assert.match(form, /aria-haspopup="dialog"/);
  assert.match(form, /<dialog[^>]+aria-labelledby=[^>]+aria-describedby=/);
  assert.match(form, /Photo 1 will be removed. This cannot be undone/);
  assert.match(form, /Cancel.*Remove photo/);
  assert.doesNotMatch(form, /name="confirm"/);
  const photo = (imageId) => renderToStaticMarkup(el(AppRouterContext.Provider, { value: {} }, el(PhotoUpload, { productId: "fixture", imageId })));
  for (const name of ["productId", "photo"]) assert.ok(photo().includes('name="' + name + '"'));
  assert.match(photo(), /aria-haspopup="dialog".*Add photo/);
  assert.match(photo(), /<dialog[^>]*aria-labelledby/);
  assert.doesNotMatch(photo(), /name="alt"|name="imageId"/);
  assert.match(photo("fixture-image"), /name="imageId"/);
  assert.doesNotMatch(photo("fixture-image"), /name="alt"/);
});

test("variant forms open in dialogs and existing images can be kept", () => {
  const modal = (variant) => renderToStaticMarkup(el(AppRouterContext.Provider, { value: {} }, el(VariantForm, { productId: "demo", variant })));
  const add = modal();
  assert.match(add, /aria-haspopup="dialog".*Add variant.*<dialog/);
  assert.doesNotMatch(add, /<dialog[^>]* open/);
  for (const field of ["name", "colourLabel", "sizeLabel", "priceOverride", "availability", "photo"]) {
    const tag = add.match(new RegExp('<(?:input|select)[^>]*name="' + field + '"[^>]*>'))?.[0];
    assert.ok(tag?.includes("required"), field);
  }
  const edit = modal({id:"one", name:"Navy", price:"500", hasImage:true, image:"/one.webp"});
  assert.match(edit, /name="variantId" value="one"/);
  assert.match(edit, /src="\/one.webp"/);
  assert.doesNotMatch(edit.match(/<input[^>]*name="photo"[^>]*>/)[0], /required/);
  const track = render(VariantCarousel, { count: 1, children: el("li", {}, "Navy") });
  assert.match(track, /aria-roledescription="carousel"/);
  assert.doesNotMatch(track, /Next variant/);
});

test("variant selection leads with the matching photo and preserves the original gallery", () => {
  const image = { ...product.images[0], src: "/variant" };
  const option = { ...product.variants[0], name: "Chestnut", image };
  const item = { ...product, variants: [option, { ...option, id: "legacy", image: null }] };
  assert.deepEqual(variantGallery(item, option.id).gallery, [image, ...product.images]);
  assert.deepEqual(variantGallery(item, "legacy").gallery, [...product.images, image]);
  assert.deepEqual(variantGallery(item, "").gallery, [...product.images, image]);
  assert.match(render(ProductDetail, { product: item }), /Chestnut/);
});

test("available photos appear alongside the cover and selected variants open with their price", () => {
  const image = { ...product.images[0], id: "navy", src: "/navy", thumb: "/navy-thumb", small: "/navy-small" };
  const option = { ...product.variants[0], name: "Navy", priceOverride: 32000, image };
  const sold = { ...option, id: "sold", availability: "SOLD_OUT", image: { ...image, id: "sold", thumb: "/sold-thumb" } };
  const item = { ...product, variants: [option, sold] };
  const card = render(ProductGrid, { products: [item] });
  assert.match(card, /Show cover photo/);
  assert.match(card, /src="\/navy-thumb"/);
  assert.doesNotMatch(card, /sold-thumb/);
  assert.doesNotMatch(render(ProductGrid, { products: [{ ...item, availability: "SOLD_OUT" }] }), /navy-thumb/);
  assert.match(render(ProductDetail, { product: item }), /navy-thumb/);
  const selected = render(ProductDetail, { product: item, initialVariant: option.id });
  assert.match(selected, /href="\/navy"/);
  assert.match(selected, /32,000/);
});

test("welcome offers optional private phone entry and two ways to skip", async () => {
  // Load Next's CommonJS image export consistently when running this fixture directly.
  const { WelcomePage } = createRequire(import.meta.url)("../src/components/welcome/welcome-page.tsx");
  const markup = render(WelcomePage, { categories: [] });
  assert.equal(markup.match(/href="\/store"/g)?.length, 3);
  assert.match(markup, /Skip for now/);
  assert.match(markup, /Continue without sharing my number/);
  assert.match(markup, /name="phone"/);
  assert.match(markup, /Save number and continue/);
  assert.doesNotMatch(markup, /type="checkbox"|<fieldset disabled/);
  assert.match(markup, /modern-onboarding.png/);
  const header = withPath(SiteHeader, { storeName: "Shop" }, "/store");
  assert.match(header, /href="\/welcome"[^>]*><span[^>]*>Phone<\/span><span[^>]*>Phone number<\/span><\/a>/);
  assert.match(header, /aria-expanded="false" aria-controls="storefront-search"/);
  assert.match(render(SiteFooter, { name: "Shop", phone: "", whatsapp: "", description: "" }), /href="\/welcome"/);
});

test("skip stores only a preference and tolerates blocked cookies", async () => {
  const { rememberSkip } = await import("../src/components/welcome/preference.ts");
  try {
    globalThis.location = { protocol: "https:" };
    globalThis.document = {};
    rememberSkip();
    assert.match(document.cookie, /^onlinemarket_welcome_v1=skipped; Path=\/; Max-Age=31536000; SameSite=Lax; Secure$/);
    Object.defineProperty(document, "cookie", { set() { throw new Error("Blocked"); } });
    assert.doesNotThrow(rememberSkip);
  } finally {
    delete globalThis.document;
    delete globalThis.location;
  }
});

test("storefront contacts, categories, freshness and variant controls use real props", async () => {
  const { CategoryNavigation } = await import("../src/components/storefront/category-navigation.tsx");
  const header = withPath(SiteHeader, { storeName: "Fixture", phone: "+255711111111", whatsapp: "+255722222222" }, "/store");
  assert.match(header, /href="tel:\+255711111111"/);
  assert.match(header, /href="https:\/\/wa.me\/255722222222"/);
  assert.doesNotMatch(withPath(SiteHeader, { storeName: "Fixture" }, "/store"), /Contact Us/);
  const nav = render(CategoryNavigation, { categories: [product.category], selected: "bags" });
  assert.match(nav, /href="\/store"/);
  assert.match(nav, /<a (?=[^>]*aria-current="page")(?=[^>]*href="\/categories\/bags")/);
  const card = render(ProductGrid, { products: [{ ...product, isNew: true, variants: [{ ...product.variants[0], image: { small: "/variant", thumb: "/variant-thumb" } }] }] });
  assert.match(card, />New</);
  assert.match(card, /Show cover photo/);
  assert.match(card, /src="\/variant-thumb"/);
  assert.match(card, />Available</);
  assert.doesNotMatch(render(ProductGrid, { products: [product] }), />New</);
});

test("store search ignores retired filters", async () => {
  const { SearchParamsContext } = await import("next/dist/shared/lib/hooks-client-context.shared-runtime.js");
  const markup = renderToStaticMarkup(el(SearchParamsContext.Provider, { value: new URLSearchParams("q=shirt&size=m&colour=red&sort=price-low") },
    el(PathnameContext.Provider, { value: "/store" }, el(SiteHeader, { storeName: "Shop" }))));
  assert.equal(markup.match(/type="search"/g)?.length, 1);
  assert.match(markup, /action="\/store#all-products"/);
  assert.match(markup, /value="shirt"/);
  assert.doesNotMatch(markup, /name="(size|colour|sort)"/);
  assert.doesNotMatch(markup, /feedback/i);
});

test("admin creation uses closed dialogs with item-specific forms", async () => {
  const { CreateDialog } = await import("../src/components/admin/create-dialog.tsx");
  const action = async () => ({ createdId: "fixture" });
  const category = el("input", { name: "categoryName" });
  const product = { item: "product", action, categoryAction: action, children: el("input", { name: "productName" }) };
  for (const [props, field, submit] of [
    [{ ...product, firstCategory: null }, "productName", "Create draft"],
    [{ ...product, firstCategory: category }, "categoryName", "Create category"],
    [{ item: "category", children: category, action }, "categoryName", "Create category"],
  ]) {
    const markup = render(CreateDialog, props);
    assert.match(markup, /aria-haspopup="dialog"/);
    assert.match(markup, /<dialog[^>]*aria-labelledby=/);
    assert.doesNotMatch(markup, /<dialog[^>]*\sopen\b|href="[^"]*\/new"/);
    assert.ok(markup.includes('name="' + field + '"'));
    assert.ok(markup.includes(submit));
    assert.match(markup, /Cancel/);
  }
});

test("welcome category photos are display-only and support reduced motion", async () => {
  const { CategoryStrip } = await import("../src/components/welcome/category-strip.tsx");
  const categories = ["Dresses", "Bags", "Shoes"].map(name => ({ name, slug: name }));
  assert.equal(render(CategoryStrip, { categories: [] }), "");
  const noPhoto = render(CategoryStrip, { categories: [{ name: "Kitenge cha Watoto", slug: "kitenge" }] });
  assert.match(noPhoto, />Kitenge cha Watoto</);
  assert.match(noPhoto, /<svg/);
  assert.doesNotMatch(noPhoto, /<img|<a |<button/);
  assert.doesNotMatch(render(CategoryStrip, { categories: categories.slice(0, 1) }), /<button/);
  const strip = render(CategoryStrip, { categories });
  assert.match(strip, /Categories available/);
  assert.match(strip, /category-examples.webp/);
  assert.match(strip, /Pause category scrolling/);
  assert.doesNotMatch(strip, /<a |href=|tabindex=/);
  assert.equal(strip.match(/<button/g)?.length, 1);
  assert.equal(strip.match(/<li aria-hidden="false"/g)?.length, 6);
});
