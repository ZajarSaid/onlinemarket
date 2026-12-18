"use client";

import { useState, type ReactNode } from "react";
import type { PublicProduct } from "@/modules/catalog/public";
import { formatPrice, isAvailable, priceRange, variantIsAvailable } from "@/modules/catalog/rules";
import { controlClassName } from "@/components/ui/input";
import { StoreIcon } from "./store-icon";

export function variantGallery(product: PublicProduct, variantId: string) {
  const variant = product.variants.find((item) => item.id === variantId);
  const otherPhotos = product.variants.flatMap((item) =>
    item.id !== variant?.id && variantIsAvailable(product, item) && item.image?.src ? [item.image] : [],
  );
  const gallery = [...(variant?.image?.src ? [variant.image] : []), ...product.images, ...otherPhotos];
  return { variant, gallery };
}

function optionLabel(item: PublicProduct["variants"][number], available: boolean) {
  const details = [item.colourLabel, item.sizeLabel].filter(Boolean);
  const customName = item.name && item.name !== item.colourLabel && item.name !== details.join(" / ") ? item.name : "";
  return [customName, ...details, !available && "Sold out"].filter(Boolean).join(" · ");
}

export function ProductDetail({ product, children, initialVariant = "" }: { product: PublicProduct; initialVariant?: string; children?: ReactNode }) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const [variantId, setVariantId] = useState(initialVariant);
  const { variant, gallery } = variantGallery(product, variantId);
  const photo = gallery[photoIndex] ?? gallery[0];
  const range = priceRange(product);
  const available = variant ? variantIsAvailable(product, variant) : isAvailable(product);
  return <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-8">
    <section aria-label="Product photos" className="surface-card min-w-0 space-y-3 p-3 sm:p-4">
      {photo ? <>
        <a href={photo.src} className="block rounded-lg bg-muted" aria-label={"Open full image: " + photo.alt}>
          {/* Cloudinary provides responsive delivery URLs for the product gallery. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo.medium} srcSet={photo.small + " 440w, " + photo.medium + " 760w, " + photo.src + " 1200w"}
            alt={photo.alt} width={photo.width} height={photo.height} sizes="(min-width: 1024px) 52vw, 100vw"
            className="aspect-[4/5] max-h-[36rem] w-full rounded-lg object-contain outline outline-black/10 -outline-offset-1" />
        </a>
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-sm text-muted-foreground">
          <span aria-live="polite">Photo {photoIndex + 1} of {gallery.length}</span>
          <a href={photo.src} className="inline-flex min-h-11 items-center gap-2 rounded-md font-semibold text-primary underline underline-offset-4">Open full image <StoreIcon name="arrow" className="size-4" /></a>
        </div>
      </> : <div className="flex aspect-[4/5] max-h-96 flex-col items-center justify-center gap-3 rounded-lg bg-muted text-muted-foreground"><StoreIcon name="photo" className="size-10" /><span>No photo available</span></div>}
      {gallery.length > 1 && <div className="flex flex-wrap gap-2" role="group" aria-label="Choose product photo">
        {gallery.map((image, index) => <button key={image.id} type="button"
          aria-label={"Show photo " + (index + 1) + ": " + image.alt} aria-pressed={index === photoIndex}
          onClick={() => {
            const option = product.variants.find((item) => item.image === image);
            if (option) {
              setVariantId(option.id);
              setPhotoIndex(0);
            } else {
              setPhotoIndex(index);
            }
          }}
          className={"relative rounded-md border-2 p-1 hover:border-primary " + (photoIndex === index ? "border-primary" : "border-input")}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image.thumb || image.small} loading="lazy" alt="" width={56} height={64} className="h-16 w-14 rounded-sm object-cover" />
          {photoIndex === index && <span className="absolute bottom-1 end-1 rounded-sm bg-primary p-0.5 text-primary-foreground"><StoreIcon name="check" className="size-4" /></span>}
        </button>)}
      </div>}
    </section>
    <section aria-labelledby="product-heading" className="surface-card min-w-0 space-y-6 p-5 sm:p-7">
      <div>
        <span className="inline-flex max-w-full rounded-md bg-muted px-3 py-1 text-xs font-semibold text-primary-hover [overflow-wrap:anywhere]">{product.category.name}</span>
        <h1 id="product-heading" className="mt-3 font-display text-display font-bold [overflow-wrap:anywhere]">{product.name}</h1>
      </div>
      <div aria-live="polite" className="space-y-2 border-b border-border pb-5">
        <p className="text-2xl font-bold tabular-nums [overflow-wrap:anywhere] sm:text-3xl">{!variant && range.min !== range.max && "From "}{formatPrice(variant ? variant.priceOverride ?? product.basePrice : range.min)}</p>
        <p className={"inline-flex items-center gap-2 rounded-md bg-muted px-3 py-1 text-sm font-semibold " + (available ? "text-success" : "text-warning")}>{available ? "Available" : "Sold out"}</p>
      </div>
      {product.variants.length > 0 && <label className="block space-y-2 text-sm font-semibold">Colour and size
        <select className={controlClassName} value={variantId} onChange={(event) => { setVariantId(event.target.value); setPhotoIndex(0); }}>
          <option value="">Select an option</option>
          {product.variants.map((item) => <option key={item.id} value={item.id}>
            {optionLabel(item, variantIsAvailable(product, item))}
          </option>)}
        </select>
      </label>}
      {variant && <p className="text-sm text-muted-foreground [overflow-wrap:anywhere]">Selected: {[variant.colourLabel, variant.sizeLabel].filter(Boolean).join(" · ")}</p>}
      <div className="space-y-2"><h2 className="text-lg font-semibold">Product details</h2><p className="max-w-prose whitespace-pre-line [overflow-wrap:anywhere] text-muted-foreground">{product.description}</p></div>
      {children && <div className="space-y-3 border-t border-border pt-5">
        <h2 className="text-lg font-semibold">Contact the store</h2>
        {children}
      </div>}
    </section>
  </div>;
}
