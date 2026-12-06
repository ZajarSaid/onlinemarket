"use client";

import { useState } from "react";
import type { PublicProduct } from "@/modules/catalog/public";
import { formatPrice, isAvailable, priceRange, variantIsAvailable } from "@/modules/catalog/rules";

export function ProductDetail({ product }: { product: PublicProduct }) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const [variantId, setVariantId] = useState("");
  const photo = product.images[photoIndex] ?? product.images[0];
  const variant = product.variants.find((item) => item.id === variantId);
  const range = priceRange(product);
  const available = variant ? variantIsAvailable(product, variant) : isAvailable(product);
  return <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14">
    <section aria-label="Product photos" className="min-w-0 space-y-3">
      {photo && <a href={photo.src} className="block rounded-lg bg-muted" aria-label={"Open full image: " + photo.alt}>
        {/* Cloudinary provides responsive delivery URLs for the product gallery. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo.medium} srcSet={photo.small + " 440w, " + photo.medium + " 760w, " + photo.src + " 1200w"}
          alt={photo.alt} width={photo.width} height={photo.height} sizes="(min-width: 1024px) 52vw, 100vw"
          className="aspect-[4/5] w-full rounded-lg object-contain" />
      </a>}
      {product.images.length > 1 && <div className="flex flex-wrap gap-2">
        {product.images.map((image, index) => <button key={image.id} type="button"
          aria-label={"Show photo " + (index + 1) + ": " + image.alt} aria-pressed={index === photoIndex}
          onClick={() => setPhotoIndex(index)}
          className={"rounded-md border-2 p-0.5 " + (photoIndex === index ? "border-primary" : "border-border")}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image.small} alt="" width={56} height={64} className="h-16 w-14 rounded-sm object-cover" />
        </button>)}
      </div>}
    </section>
    <section className="min-w-0 space-y-5">
      <h1 className="break-words font-display text-display">{product.name}</h1>
      <div aria-live="polite">
        <p className="text-xl font-semibold tabular-nums">{!variant && range.min !== range.max && "From "}{formatPrice(variant ? variant.priceOverride ?? product.basePrice : range.min)}</p>
        <p className={available ? "mt-1 text-sm text-muted-foreground" : "mt-1 text-sm text-warning"}>{available ? "Available" : "Sold out"}</p>
      </div>
      {product.variants.length > 0 && <label className="block space-y-2 text-sm font-semibold">Colour and size
        <select className="min-h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-base"
          value={variantId} onChange={(event) => setVariantId(event.target.value)}>
          <option value="">Select an option</option>
          {product.variants.map((item) => <option key={item.id} value={item.id}>
            {[item.colourLabel, item.sizeLabel, !variantIsAvailable(product, item) && "Sold out"].filter(Boolean).join(" · ")}
          </option>)}
        </select>
      </label>}
      <p className="max-w-prose whitespace-pre-line break-words text-muted-foreground">{product.description}</p>
    </section>
  </div>;
}
