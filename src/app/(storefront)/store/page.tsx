import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { CatalogBrowse } from "@/components/storefront/catalog-browse";
import { StoreIcon } from "@/components/storefront/store-icon";
import { browseParams, publicSettings, siteUrl, type QueryParams } from "@/modules/catalog/public";

export async function generateMetadata() {
  const store = await publicSettings();
  return { title: store.name, description: store.description || "Browse the store catalog.", alternates: { canonical: siteUrl("/store") } };
}

export default async function StorefrontPage({ searchParams }: { searchParams: Promise<QueryParams> }) {
  const [settings, query] = await Promise.all([publicSettings(), searchParams]);
  return <div className="page-container pb-8">
    <section aria-labelledby="store-heading" className="isolate grid grid-cols-1 overflow-hidden rounded-2xl bg-muted">
      <div className="relative md:col-start-1 md:row-start-1 md:w-3/4 md:justify-self-end">
        <Image src="/images/marketing/storefront-outfit.webp" alt="Rust shirt folded over jeans beside a leather bag, sunglasses and white sneakers"
          width={1774} height={887} preload sizes="(min-width: 1280px) 900px, (min-width: 768px) 70vw, 100vw"
          className="h-full w-full object-cover object-right" />
        <div className="absolute inset-0 hidden bg-linear-to-r from-muted via-muted/95 via-20% to-transparent to-43% md:block" />
      </div>
      <div className="relative grid min-w-0 justify-items-start gap-3 px-5 py-6 md:col-start-1 md:row-start-1 md:w-[46%] md:self-center md:pl-8 lg:py-10 lg:pl-14">
        <p className="text-xs font-bold tracking-[0.16em] text-primary uppercase">Your style. Your choice.</p>
        <h1 id="store-heading" className="text-3xl leading-[1.05] font-extrabold text-primary-hover lg:text-5xl">Trendy fashion for everyday life.</h1>
        <p className="max-w-sm text-sm leading-relaxed [overflow-wrap:anywhere]">{settings.description || "Explore clothing, bags and accessories for your everyday look."}</p>
        <ButtonLink className="rounded-full px-6"><Link href="#all-products">Shop Now <StoreIcon name="arrow" className="size-4" /></Link></ButtonLink>
      </div>
    </section>
    <CatalogBrowse params={browseParams(query)} path="/store" showLatestArrivals />
  </div>;
}
