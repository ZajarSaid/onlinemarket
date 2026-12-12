import Link from "next/link";
import { requireOwner } from "@/server/auth/require-owner";
import { getDatabase } from "@/server/db/client";
import { ButtonLink } from "@/components/ui/button";
import { StoreIcon } from "@/components/storefront/store-icon";
import { StorefrontHeroArt } from "@/components/storefront/hero-art";

export default async function OwnerWorkspace() {
  const owner = await requireOwner();
  const db = getDatabase();
  const [categories, products, published] = await Promise.all([
    db.category.count(),
    db.product.count(),
    db.product.count({ where: { publicationState: "PUBLISHED" } }),
  ]);

  const metrics = [
    { value: categories, label: "Categories", icon: "tag", description: "All catalog categories" },
    { value: products, label: "Products", icon: "bag", description: "All catalog products" },
    { value: published, label: "Published", icon: "check", description: "Products marked published" },
  ] as const;

  return <div className="space-y-6">
    <div>
      <p className="text-sm font-semibold text-primary">Overview</p>
      <h1 className="mt-1 font-display text-display font-bold">Dashboard</h1>
      <p className="mt-2 text-muted-foreground [overflow-wrap:anywhere]">Welcome back, {owner.name}.</p>
    </div>
    <dl className="grid gap-3 sm:grid-cols-3 sm:gap-4">
      {metrics.map(({ value, label, icon, description }) => <div key={label} className="surface-card min-w-0 space-y-3 p-4 sm:p-5">
        <dt className="space-y-3 text-sm font-semibold text-muted-foreground"><span className="flex size-11 items-center justify-center rounded-lg bg-muted text-primary"><StoreIcon name={icon} className="size-6" /></span><span className="block">{label}</span></dt>
        <dd className="text-3xl font-bold tabular-nums">{value}</dd>
        <dd className="text-xs text-muted-foreground">{description}</dd>
      </div>)}
    </dl>
    <section aria-labelledby="workspace-actions" className="surface-card space-y-4 p-4 sm:p-5">
      <h2 id="workspace-actions" className="text-lg font-bold">Manage your store</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {([
          { href: "/admin/products", label: "Manage products", description: "Edit photos, variants and publication.", icon: "bag" },
          { href: "/admin/categories", label: "Manage categories", description: "Keep the catalog organized.", icon: "tag" },
          { href: "/admin/inquiries", label: "Review inquiries", description: "Follow up with customers privately.", icon: "inbox" },
          { href: "/admin/comments", label: "Review comments", description: "Moderate and reply to public comments.", icon: "chat" },
          { href: "/admin/analytics", label: "View analytics", description: "Review recorded catalog interactions.", icon: "chart" },
          { href: "/admin/settings", label: "Store settings", description: "Update the store and contact details.", icon: "settings" },
        ] as const).map((item) => <Link key={item.href} href={item.href} className="group flex min-h-16 min-w-0 items-center gap-3 rounded-lg border border-border bg-raised p-3 hover:bg-muted motion-safe:transition-colors">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-primary"><StoreIcon name={item.icon} className="size-5" /></span>
          <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{item.label}</span><span className="block text-xs text-muted-foreground">{item.description}</span></span>
          <StoreIcon name="arrow" className="size-4 shrink-0 text-primary" />
        </Link>)}
      </div>
    </section>
    <section aria-labelledby="grow-store" className="storefront-hero grid items-center gap-4 rounded-2xl p-5 sm:p-7 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="min-w-0">
        <h2 id="grow-store" className="text-2xl font-bold">Grow your store</h2>
        <p className="mt-2 max-w-prose text-sm text-muted-foreground">Keep your collection fresh by adding new clothing and accessories.</p>
        <div className="mt-5"><ButtonLink><Link href="/admin/products/new"><StoreIcon name="plus" className="size-4" /> Add product</Link></ButtonLink></div>
      </div>
      <div className="hidden md:block"><StorefrontHeroArt /></div>
    </section>
  </div>;
}
