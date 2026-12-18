"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { StoreIcon } from "./store-icon";
import { Input } from "@/components/ui/input";

const links = [
  { href: "/", label: "Home" },
  { href: "/categories", label: "Categories" },
  { href: "/products", label: "Products" },
  { href: "/feedback", label: "Feedback" },
];

export function SiteHeader({ storeName }: { storeName: string }) {
  const pathname = usePathname();

  return (
    <header id="storefront-top" className="page-container pt-3 sm:pt-5">
      <div className="surface-card grid items-center gap-x-6 gap-y-2 px-3 py-2.5 sm:px-5 md:grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-[minmax(0,1fr)_auto_minmax(14rem,1fr)]">
        <Link href="/" className="flex min-h-11 min-w-0 items-center gap-2 rounded-md text-lg font-bold text-primary [overflow-wrap:anywhere] sm:text-xl">
          <StoreIcon name="brand" className="size-7 shrink-0" />
          <span className="min-w-0">{storeName}</span>
        </Link>
        <nav aria-label="Storefront" className="flex min-w-0 flex-wrap gap-1">
          {links.map(({ href, label }) => {
            const current = pathname === href;
            const inSection = current || (href !== "/" && pathname.startsWith(href + "/"));
            return (
              <Link key={href} href={href} aria-current={current ? "page" : inSection ? "location" : undefined}
                data-active={inSection} className="storefront-nav-link">
                {label}
              </Link>
            );
          })}
        </nav>
        <form action="/products" method="get" role="search" aria-label="Search the catalog" className="flex min-w-0 items-center gap-1 md:col-span-2 lg:col-span-1">
          <label className="relative min-w-0 flex-1">
            <span className="sr-only">Search products</span>
            <StoreIcon name="search" className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input name="q" type="search" maxLength={100} placeholder="Search products" className="ps-9" />
          </label>
          <button type="submit" className="min-h-11 shrink-0 rounded-md px-3 text-sm font-semibold text-primary hover:bg-muted">Search</button>
        </form>
      </div>
    </header>
  );
}
