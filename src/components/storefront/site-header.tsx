import Link from "next/link";

export function SiteHeader({ storeName }: { storeName: string }) {
  return <header className="border-b border-border">
    <div className="page-container flex flex-wrap items-center justify-between gap-x-6 py-2">
      <Link href="/" className="inline-flex min-h-11 min-w-0 items-center break-words font-display text-3xl">{storeName}</Link>
      <nav aria-label="Storefront" className="flex flex-wrap gap-x-5">
        <Link href="/products" className="inline-flex min-h-11 items-center text-sm font-semibold underline-offset-4 hover:underline">Products</Link>
        <Link href="/categories" className="inline-flex min-h-11 items-center text-sm font-semibold underline-offset-4 hover:underline">Categories</Link>
      </nav>
    </div>
  </header>;
}
