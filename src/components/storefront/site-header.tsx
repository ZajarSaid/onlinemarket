"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/products", label: "Products" },
  { href: "/categories", label: "Categories" },
];

export function SiteHeader({ storeName }: { storeName: string }) {
  const pathname = usePathname();

  return (
    <header id="storefront-top" className="border-b border-border bg-card">
      <div className="page-container flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-2 sm:gap-y-2 sm:py-3">
        <Link href="/" className="inline-flex min-h-11 min-w-0 items-center rounded-md font-display text-2xl [overflow-wrap:anywhere] sm:text-3xl">
          {storeName}
        </Link>
        <nav aria-label="Storefront" className="flex flex-wrap gap-2">
          {links.map(({ href, label }) => {
            const current = pathname === href;
            const inSection = current || pathname.startsWith(href + "/");
            return (
              <Link
                key={href}
                href={href}
                aria-current={current ? "page" : undefined}
                data-active={inSection}
                className="storefront-nav-link"
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
