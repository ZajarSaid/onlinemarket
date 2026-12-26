import { hasPhone } from "@/server/guest-phone";
import { GuestSubmission } from "@/components/storefront/guest-submission";
import { TrackView, ProductContact } from "@/components/storefront/engagement";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StoreIcon } from "@/components/storefront/store-icon";
import { ProductDetail } from "@/components/storefront/product-detail";
import { findPublicProduct, publicSettings, siteUrl } from "@/modules/catalog/public";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ variant?: string | string[] }> };

export async function generateMetadata({ params }: Props) {
  const product = await findPublicProduct((await params).slug);
  if (!product) return { title: "Product not found", robots: { index: false } };
  const canonical = siteUrl("/products/" + product.slug);
  const image = product.images[0];
  return {
    title: product.name,
    description: product.description.slice(0, 155),
    alternates: { canonical },
    openGraph: { url: canonical, title: product.name, description: product.description.slice(0, 155), images: image ? [{ url: siteUrl(image.src), alt: image.alt }] : undefined },
  };
}

export default async function ProductPage({ params, searchParams }: Props) {
  const product = await findPublicProduct((await params).slug);
  if (!product) notFound();
  const settings = await publicSettings();
  const { variant } = await searchParams;
  const initialVariant = product.variants.find((item) => item.id === variant)?.id ?? "";
  return <div className="page-container space-y-6 py-8 sm:py-12">
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground"><Link href="/products" className="inline-flex min-h-11 items-center rounded-md font-semibold text-primary hover:underline">Products</Link><StoreIcon name="arrow" className="size-4 shrink-0" /><Link href={"/categories/" + product.category.slug} className="inline-flex min-h-11 min-w-0 items-center rounded-md font-semibold text-primary [overflow-wrap:anywhere] hover:underline">{product.category.name}</Link></nav>
    <TrackView type="PRODUCT_VIEW" slug={product.slug} />
    <ProductDetail key={`detail:${product.slug}:${initialVariant}`} initialVariant={initialVariant} product={product}>
      <ProductContact productSlug={product.slug} phone={settings.phone} title={product.name} url={siteUrl("/products/" + product.slug)} />
    </ProductDetail>
    <GuestSubmission canPost={await hasPhone()} key={`inquiry:${product.slug}`} productSlug={product.slug} />
  </div>;
}
