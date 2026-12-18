"use client";

import { useState } from "react";
import Link from "next/link";
import type { PublicProduct } from "@/modules/catalog/public";
import { formatPrice, isAvailable, priceRange, variantIsAvailable } from "@/modules/catalog/rules";
import { StoreIcon } from "./store-icon";

export function ProductGrid({ products }: { products: PublicProduct[] }) {
  return <ul className="grid grid-cols-1 gap-4 min-[360px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
    {products.map((product) => <ProductCard key={product.slug} product={product} />)}
  </ul>;
}

function ProductCard({ product }: { product: PublicProduct }) {
  const [selection, setSelection] = useState("");
  const options = product.variants.filter((item) => variantIsAvailable(product, item));
  const selected = options.find((item) => item.id === selection);
  const cover = product.images[0];
  const photo = selected?.image?.small ? selected.image : cover;
  const price = priceRange(product);
  const available = isAvailable(product);
  const href = "/products/" + product.slug + (selected ? "?variant=" + encodeURIComponent(selected.id) : "");
  return <li className="surface-card group relative flex min-w-0 flex-col hover:bg-raised motion-safe:transition-colors">
    <div className="aspect-[4/5] overflow-hidden rounded-t-xl bg-muted">
      {/* Cloudinary provides responsive sizes with format and quality negotiation. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {photo ? <img src={photo.small} srcSet={photo.small + " 440w, " + photo.medium + " 760w"}
        sizes="(max-width: 359px) 100vw, (max-width: 1023px) 50vw, (max-width: 1279px) 33vw, 25vw"
        alt={photo.alt} width={photo.width} height={photo.height} loading="lazy"
        className="h-full w-full object-cover outline outline-black/10 -outline-offset-1 motion-safe:transition-transform motion-safe:duration-150 motion-safe:group-hover:scale-[1.02]" />
        : <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground"><StoreIcon name="photo" className="size-8" /><span className="text-xs">No photo</span></div>}
    </div>
    {options.length > 0 && <div className="relative z-10 mx-2 mt-2 flex gap-1 overflow-x-auto overscroll-x-contain p-1"
      role="group" aria-label={"Available variants of " + product.name}>
      {cover && <button type="button" aria-label="Show cover photo" aria-pressed={!selected} onClick={() => setSelection("")}
        className="size-11 shrink-0 rounded-md border-2 border-input p-0.5 aria-pressed:border-primary">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={cover.thumb || cover.small} loading="lazy" alt="" className="size-full rounded-sm object-cover" />
      </button>}
      {options.map((item) => {
        const label = [item.name || item.colourLabel, item.sizeLabel].filter(Boolean).join(" / ");
        return <button key={item.id} type="button" title={label} aria-label={label} aria-pressed={selected?.id === item.id}
          onClick={() => setSelection(item.id)}
          className="min-h-11 min-w-11 shrink-0 rounded-md border-2 border-input p-0.5 text-xs font-semibold hover:border-primary aria-pressed:border-primary">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {item.image?.small ? <img src={item.image.thumb || item.image.small} loading="lazy" alt="" className="size-9 rounded-sm object-cover" /> : <span className="px-1">{label}</span>}
        </button>;
      })}
    </div>}
    <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
      <p className="text-xs font-medium text-muted-foreground [overflow-wrap:anywhere]">{product.category.name}</p>
      <h3 className="font-semibold leading-snug [overflow-wrap:anywhere] group-hover:underline underline-offset-4"><Link href={href} className="after:absolute after:inset-0 after:rounded-xl">{product.name}</Link></h3>
      {selected && <p className="text-xs text-muted-foreground [overflow-wrap:anywhere]">{[selected.name || selected.colourLabel, selected.sizeLabel].filter(Boolean).join(" / ")}</p>}
      <p aria-live="polite" className="mt-auto font-bold tabular-nums [overflow-wrap:anywhere]">{!selected && price.min !== price.max && "From "}{formatPrice(selected ? selected.priceOverride ?? product.basePrice : price.min)}</p>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={"rounded-md bg-muted px-2 py-1 text-xs font-bold " + (available ? "text-success" : "text-warning")}>{available ? "Available" : "Sold out"}</span>
        <span aria-hidden="true" className="inline-flex size-7 shrink-0 items-center justify-center rounded-md bg-muted text-primary group-hover:bg-primary group-hover:text-primary-foreground motion-safe:transition-colors"><StoreIcon name="arrow" className="size-4" /></span>
      </div>
    </div>
  </li>;
}
