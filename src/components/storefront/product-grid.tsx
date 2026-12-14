import Link from "next/link";
import type { PublicProduct } from "@/modules/catalog/public";
import { formatPrice, isAvailable, priceRange } from "@/modules/catalog/rules";
import { StoreIcon } from "./store-icon";

export function ProductGrid({ products }: { products: PublicProduct[] }) {
  return <ul className="grid grid-cols-1 gap-4 min-[360px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
    {products.map((product) => {
      const photo = product.images[0];
      const price = priceRange(product);
      const available = isAvailable(product);
      return <li key={product.slug} className="min-w-0">
        <Link href={"/products/" + product.slug} className="surface-card group flex h-full flex-col hover:bg-raised motion-safe:transition-[background-color,box-shadow] motion-safe:duration-150">
          <div className="aspect-[4/5] overflow-hidden rounded-t-xl bg-muted">
            {/* Cloudinary provides responsive sizes with format and quality negotiation. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {photo ? <img src={photo.small} srcSet={photo.small + " 440w, " + photo.medium + " 760w"}
              sizes="(max-width: 359px) 100vw, (max-width: 1023px) 50vw, (max-width: 1279px) 33vw, 25vw"
              alt={photo.alt} width={photo.width} height={photo.height} loading="lazy"
              className="h-full w-full object-cover outline outline-black/10 -outline-offset-1 motion-safe:transition-transform motion-safe:duration-150 motion-safe:group-hover:scale-[1.02]" />
              : <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground"><StoreIcon name="photo" className="size-8" /><span className="text-xs">No photo</span></div>}
          </div>
          <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
            <p className="text-xs font-medium text-muted-foreground [overflow-wrap:anywhere]">{product.category.name}</p>
            <h3 className="font-semibold leading-snug [overflow-wrap:anywhere] group-hover:underline underline-offset-4">{product.name}</h3>
            <p className="mt-auto font-bold tabular-nums [overflow-wrap:anywhere]">{price.min !== price.max && "From "}{formatPrice(price.min)}</p>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={"rounded-md bg-muted px-2 py-1 text-xs font-bold " + (available ? "text-success" : "text-warning")}>{available ? "Available" : "Sold out"}</span>
              <span aria-hidden="true" className="inline-flex size-7 shrink-0 items-center justify-center rounded-md bg-muted text-primary group-hover:bg-primary group-hover:text-primary-foreground motion-safe:transition-colors"><StoreIcon name="arrow" className="size-4" /></span>
            </div>
          </div>
        </Link>
      </li>;
    })}
  </ul>;
}
