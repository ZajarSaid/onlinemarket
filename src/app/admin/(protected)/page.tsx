import { ProductEditor } from "@/components/admin/catalog-editors";
import Link from "next/link";
import { requireOwner } from "@/server/auth/require-owner";
import { getDatabase } from "@/server/db/client";
import { StoreIcon } from "@/components/storefront/store-icon";
import { StorefrontHeroArt } from "@/components/storefront/hero-art";

export default async function OwnerWorkspace() {
  const owner = await requireOwner();
  const db = getDatabase();
  const recent = {
    orderBy: [{ createdAt: "desc" as const }, { id: "desc" as const }],
    take: 3,
    select: { id: true, createdAt: true, product: { select: { name: true } } },
  };
  const [categories, products, published, soldOut, newInquiries, feedbackCount, inquiries, comments] = await Promise.all([
    db.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, isVisible: true } }),
    db.product.count(),
    db.product.count({ where: { publicationState: "PUBLISHED" } }),
    db.product.count({ where: {
      publicationState: "PUBLISHED",
      OR: [
        { availability: "SOLD_OUT" },
        { variants: { some: {}, none: { availability: "AVAILABLE" } } },
      ],
    } }),
    db.customerSubmission.count({ where: { kind: "INQUIRY", state: "NEW" } }),
    db.visitorFeedback.count(),
    db.customerSubmission.findMany({ ...recent, where: { kind: "INQUIRY" } }),
    db.visitorFeedback.findMany({ ...recent, select: { id: true, createdAt: true, name: true } }),
  ]);
  const dates = new Intl.DateTimeFormat("en-TZ", {
    dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Dar_es_Salaam",
  });

  const metrics = [
    { value: categories.length, label: "Categories", icon: "tag", description: "All catalog categories" },
    { value: products, label: "Products", icon: "bag", description: "All catalog products" },
    { value: published, label: "Published", icon: "check", description: "Products marked published" },
    { value: soldOut, label: "Sold out", icon: "tag", description: "Published products" },
    { value: newInquiries, label: "New inquiries", icon: "inbox", description: "Awaiting follow-up" },
    { value: feedbackCount, label: "Comments", icon: "chat", description: "Private feedback" },
  ] as const;

  return <div className="space-y-6">
    <div>
      <p className="text-sm font-semibold text-primary">Overview</p>
      <h1 className="mt-1 font-display text-display font-bold">Dashboard</h1>
      <p className="mt-2 text-muted-foreground [overflow-wrap:anywhere]">Welcome back, {owner.name}.</p>
    </div>
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6 sm:gap-4">
      {metrics.map(({ value, label, icon, description }) => <div key={label} className="surface-card min-w-0 space-y-2 p-3 sm:p-4">
        <dt className="space-y-3 text-sm font-semibold text-muted-foreground"><span className="flex size-11 items-center justify-center rounded-lg bg-muted text-primary"><StoreIcon name={icon} className="size-6" /></span><span className="block">{label}</span></dt>
        <dd className="text-3xl font-bold tabular-nums">{value}</dd>
        <dd className="text-xs text-muted-foreground">{description}</dd>
      </div>)}
    </dl>
    <div className="grid gap-4 lg:grid-cols-2">
      {[
        { label: "inquiries", items: inquiries },
        { label: "comments", items: comments },
      ].map(({ label, items }) => (
        <section key={label} className="surface-card min-w-0 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-x-3">
            <h2 className="text-lg font-bold">Recent {label}</h2>
            <Link href={"/admin/" + label} className="inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline">
              View all<span className="sr-only"> {label}</span>
            </Link>
          </div>
          {items.length ? <ul className="divide-y divide-border">
            {items.map((item) => <li key={item.id} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-3">
              <span className="min-w-0 font-medium [overflow-wrap:anywhere]">{"product" in item ? item.product?.name : item.name}</span>
              <time className="text-xs text-muted-foreground" dateTime={item.createdAt.toISOString()}>{dates.format(item.createdAt)}</time>
            </li>)}
          </ul> : <p className="py-3 text-sm text-muted-foreground">No {label} yet.</p>}
        </section>
      ))}
    </div>
    <section aria-labelledby="grow-store" className="storefront-hero grid items-center gap-4 rounded-2xl p-5 sm:p-7 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="min-w-0">
        <h2 id="grow-store" className="text-2xl font-bold">Grow your store</h2>
        <p className="mt-2 max-w-prose text-sm text-muted-foreground">Keep your collection fresh by adding new clothing and accessories.</p>
        <div className="mt-5"><ProductEditor categories={categories} /></div>
      </div>
      <div className="hidden md:block"><StorefrontHeroArt /></div>
    </section>
  </div>;
}
