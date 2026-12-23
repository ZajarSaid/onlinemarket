import { FeedbackSection } from "@/components/storefront/feedback-section";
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
    <section aria-labelledby="store-heading" className="relative isolate overflow-hidden rounded-2xl bg-muted">
      <div className="relative aspect-[2/1] sm:absolute sm:inset-y-0 sm:right-0 sm:aspect-auto sm:w-4/5">
        <Image src="/images/marketing/storefront-hero.webp" alt="Model in a chocolate jacket and sunglasses" fill preload
          sizes="(min-width: 1280px) 960px, (min-width: 640px) 80vw, 100vw" className="object-cover object-[62%_top]" />
        <div className="absolute inset-0 bg-linear-to-t from-muted via-transparent sm:bg-linear-to-r sm:via-muted/90 sm:via-20% sm:to-transparent sm:to-55%" />
      </div>
      <div className="relative grid justify-items-start gap-3 px-5 pb-6 sm:w-[46%] sm:py-8 sm:pl-8 lg:py-10 lg:pl-14">
        <p className="text-xs font-bold tracking-[0.16em] text-primary uppercase">Your style. Your choice.</p>
        <h1 id="store-heading" className="text-3xl leading-[1.05] font-extrabold text-primary-hover lg:text-5xl">Trendy fashion for everyday life.</h1>
        <p className="max-w-sm text-sm leading-relaxed [overflow-wrap:anywhere]">{settings.description || "Explore clothing, bags and accessories for your everyday look."}</p>
        <ButtonLink className="rounded-full px-6"><Link href="#all-products">Shop Now <StoreIcon name="arrow" className="size-4" /></Link></ButtonLink>
      </div>
    </section>
    <CatalogBrowse params={browseParams(query)} path="/store" showLatestArrivals />
    <FeedbackSection />
  </div>;
}
