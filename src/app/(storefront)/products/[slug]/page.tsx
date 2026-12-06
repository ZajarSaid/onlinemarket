import { visibleComments } from "@/modules/engagement/public-comments";
import { GuestSubmission } from "@/components/storefront/guest-submission";
import { TrackView, ProductContact } from "@/components/storefront/engagement";
import Link from "next/link";
import { notFound } from "next/navigation";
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
    <Link className="inline-flex min-h-11 items-center text-sm text-primary underline underline-offset-4" href={"/categories/" + product.category.slug}>{product.category.name}</Link>
    <TrackView type="PRODUCT_VIEW" slug={product.slug} />
    <ProductDetail product={product} />
    <ProductContact productSlug={product.slug} phone={settings.phone} title={product.name} url={siteUrl("/products/" + product.slug)} />
    <section aria-labelledby="product-comments" className="mx-auto w-full max-w-3xl space-y-4 border-t border-border pt-6">
      <h2 id="product-comments" className="font-display text-4xl">Comments and inquiries</h2>
      <GuestSubmission key={product.slug + "-inquiry"} productSlug={product.slug} kind="INQUIRY" />
      <GuestSubmission key={product.slug + "-comment"} productSlug={product.slug} kind="COMMENT" />
      {comments.length ? <ul className="divide-y divide-border">
        {comments.map((comment) => <li key={comment.id} className="space-y-2 py-4">
          <h3 className="break-words font-semibold">{comment.displayName}</h3>
          <p className="whitespace-pre-wrap break-words">{comment.message}</p>
          {comment.reply && <div className="border-s-2 border-border ps-3">
            <p className="text-sm font-semibold">Store reply</p>
            <p className="whitespace-pre-wrap break-words">{comment.reply.message}</p>
          </div>}
        </li>)}
      </ul> : <p className="text-muted-foreground">No public comments yet.</p>}
    </section>
  </div>;
}
