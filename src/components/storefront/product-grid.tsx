import Link from "next/link";
import type { PublicProduct } from "@/modules/catalog/public";
import { formatPrice, isAvailable, priceRange } from "@/modules/catalog/rules";

export function ProductGrid({ products }: { products: PublicProduct[] }) {
  return <ul className="grid grid-cols-1 gap-x-4 gap-y-8 min-[360px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
    {products.map((product) => {
      const photo = product.images[0];
      const price = priceRange(product);
      const available = isAvailable(product);
      return <li key={product.slug} className="min-w-0">
        <Link href={"/products/" + product.slug} className="group block rounded-lg">
          <div className="aspect-[4/5] overflow-hidden rounded-lg bg-muted">
            {/* Cloudinary provides responsive sizes with format and quality negotiation. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {photo && <img src={photo.small} srcSet={photo.small + " 440w, " + photo.medium + " 760w"}
              sizes="(max-width: 359px) 100vw, (max-width: 1023px) 50vw, (max-width: 1279px) 33vw, 25vw"
              alt={photo.alt} width={photo.width} height={photo.height} loading="lazy"
              className="h-full w-full object-cover motion-safe:transition-transform pointer-fine:group-hover:scale-[1.02]" />}
          </div>
          <div className="mt-3 space-y-1">
            <h3 className="break-words font-semibold underline-offset-4 group-hover:underline">{product.name}</h3>
            <p className="text-sm tabular-nums">{price.min !== price.max && "From "}{formatPrice(price.min)}</p>
            <p className={"text-sm " + (available ? "text-muted-foreground" : "text-warning")}>{available ? "Available" : "Sold out"}</p>
          </div>
        </Link>
      </li>;
    })}
  </ul>;
}
