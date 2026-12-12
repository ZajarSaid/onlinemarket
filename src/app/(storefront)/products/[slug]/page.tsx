import { visibleComments } from "@/modules/engagement/public-comments";
import { GuestSubmission } from "@/components/storefront/guest-submission";
import { TrackView, ProductContact } from "@/components/storefront/engagement";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StoreIcon } from "@/components/storefront/store-icon";
import { ProductDetail } from "@/components/storefront/product-detail";
import { findPublicProduct, publicSettings, siteUrl } from "@/modules/catalog/public";

type Props = { params: Promise<{ slug: string }> };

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

export default async function ProductPage({ params }: Props) {
  const product = await findPublicProduct((await params).slug);
  if (!product) notFound();
  const [comments, settings] = await Promise.all([visibleComments(product.slug), publicSettings()]);
  return <div className="page-container space-y-6 py-8 sm:py-12">
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground"><Link href="/products" className="inline-flex min-h-11 items-center rounded-md font-semibold text-primary hover:underline">Products</Link><StoreIcon name="arrow" className="size-4 shrink-0" /><Link href={"/categories/" + product.category.slug} className="inline-flex min-h-11 min-w-0 items-center rounded-md font-semibold text-primary [overflow-wrap:anywhere] hover:underline">{product.category.name}</Link></nav>
    <TrackView type="PRODUCT_VIEW" slug={product.slug} />
    <ProductDetail key={product.slug} product={product}>
      <ProductContact productSlug={product.slug} phone={settings.phone} title={product.name} url={siteUrl("/products/" + product.slug)} />
    </ProductDetail>
    <section aria-labelledby="product-comments" className="space-y-4 pt-4">
      <h2 id="product-comments" className="text-xl font-bold sm:text-2xl">Comments and inquiries</h2>
      <p className="text-sm text-muted-foreground">Ask the store owner a private question or leave a comment for review.</p>
      <div className="grid items-start gap-4 lg:grid-cols-2">
      <GuestSubmission key={product.slug + "-inquiry"} productSlug={product.slug} kind="INQUIRY" />
      <GuestSubmission key={product.slug + "-comment"} productSlug={product.slug} kind="COMMENT" />
      </div>
      <div className="surface-card space-y-4 p-4 sm:p-6">
      <h3 className="text-lg font-semibold">Public comments</h3>
      {comments.length ? <ul className="divide-y divide-border">
        {comments.map((comment) => <li key={comment.id} className="space-y-2 py-4">
          <h4 className="break-words font-semibold">{comment.displayName}</h4>
          <p className="whitespace-pre-wrap break-words">{comment.message}</p>
          {comment.reply && <div className="rounded-r-lg border-s-2 border-primary bg-muted p-3">
            <p className="text-sm font-semibold">Store reply</p>
            <p className="whitespace-pre-wrap break-words">{comment.reply.message}</p>
          </div>}
        </li>)}
      </ul> : <p className="text-muted-foreground">No public comments yet.</p>}
      </div>
    </section>
  </div>;
}
