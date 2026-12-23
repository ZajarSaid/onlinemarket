"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { StoreIcon } from "./store-icon";
import { Input } from "@/components/ui/input";

const links = [
  { href: "/store", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/categories", label: "Categories" },
  { href: "/welcome", label: "Product updates" },
];

export function SiteHeader({ storeName, phone, whatsapp }: { storeName: string; phone?: string; whatsapp?: string }) {
  const contact = whatsapp ? "https://wa.me/" + whatsapp.slice(1) : phone ? "tel:" + phone : null;
  const pathname = usePathname();
  const search = useSearchParams();
  const query = search?.get("q") ?? "";
  const catalog = pathname === "/store" || pathname === "/products" || /^\/categories\/[^/]+$/.test(pathname);
  const searchAction = catalog ? pathname + "#all-products" : "/products";

  return (
    <header id="storefront-top">
      <div className="bg-primary-hover text-xs font-medium text-primary-foreground">
        <div className="page-container flex flex-wrap items-center justify-between gap-x-4 py-1">
          <span className="flex min-h-7 items-center gap-2"><StoreIcon name="delivery" className="size-4" />Delivery available<span className="hidden sm:inline">&middot; Quality products &middot; Affordable prices</span></span>
          {phone && <a className="inline-flex min-h-7 items-center gap-1 hover:underline" href={"tel:" + phone}><StoreIcon name="phone" className="size-4" />{phone}</a>}
        </div>
      </div>
      <div className="page-container flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2">
        <Link href="/store" className="flex min-h-11 min-w-0 items-center gap-2 rounded-md text-lg font-bold text-primary [overflow-wrap:anywhere] sm:text-xl">
          <StoreIcon name="bag" className="size-7 shrink-0" />
          <span className="min-w-0">{storeName}</span>
        </Link>
        <nav aria-label="Storefront" className="order-last flex w-full flex-wrap justify-center lg:order-none lg:w-auto">
          {links.map(({ href, label }) => {
            const current = pathname === href;
            const inSection = current || (href !== "/store" && pathname.startsWith(href + "/"));
            return (
              <Link key={href} href={href} aria-current={current ? "page" : inSection ? "location" : undefined}
                data-active={inSection} className="storefront-nav-link px-2 text-xs min-[390px]:text-sm xl:px-3">
                {label}
              </Link>
            );
          })}
        </nav>
        <form key={pathname + query} action={searchAction} method="get" role="search" aria-label="Search the catalog" className="relative order-3 flex w-full min-w-0 items-center sm:order-none sm:w-auto sm:max-w-xs sm:flex-1">
          {catalog && ["sort", "colour", "size"].map((name) => {
            const value = search?.get(name);
            return value ? <input key={name} type="hidden" name={name} value={value} /> : null;
          })}
          <label className="min-w-0 flex-1">
            <span className="sr-only">Search products</span>
            <Input defaultValue={query} name="q" type="search" maxLength={100} placeholder="Search products" className="pe-11" />
          </label>
          <button type="submit" aria-label="Search" className="absolute right-0 grid size-11 place-items-center rounded-lg text-primary hover:bg-muted"><StoreIcon name="search" className="size-5" /></button>
        </form>
        {contact && <a href={contact} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-3 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">
          <StoreIcon name={whatsapp ? "chat" : "phone"} className="size-4" />Contact Us
        </a>}
      </div>
    </header>
  );
}
