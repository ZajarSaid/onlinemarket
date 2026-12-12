import { TrackView } from "@/components/storefront/engagement";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StoreIcon, categoryIcon } from "@/components/storefront/store-icon";
import { CatalogBrowse } from "@/components/storefront/catalog-browse";
import { browseParams, findPublicCategory, siteUrl, type QueryParams } from "@/modules/catalog/public";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<QueryParams> };

export async function generateMetadata({ params }: Props) {
  const category = await findPublicCategory((await params).slug);
  if (!category) return { title: "Category not found", robots: { index: false } };
  return { title: category.name, description: category.description.slice(0, 155), alternates: { canonical: siteUrl("/categories/" + category.slug) } };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const category = await findPublicCategory((await params).slug);
  if (!category) notFound();
  return <div className="page-container py-9">
    <Link href="/categories" className="inline-flex min-h-11 items-center text-sm text-primary underline">All categories</Link>
    <section className="storefront-hero mt-3 rounded-2xl p-6 sm:p-8"><StoreIcon name={categoryIcon(category.slug)} className="mb-3 size-9 text-primary" /><h1 className="font-display text-display font-bold [overflow-wrap:anywhere]">{category.name}</h1>
    {category.description && <p className="mt-3 max-w-prose break-words text-muted-foreground">{category.description}</p>}</section>
    <TrackView type="CATEGORY_VIEW" slug={category.slug} />
    <CatalogBrowse params={browseParams(await searchParams)} path={"/categories/" + category.slug} categorySlug={category.slug} />
  </div>;
}
