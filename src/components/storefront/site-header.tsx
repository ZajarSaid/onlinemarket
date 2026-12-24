"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { StoreIcon } from "./store-icon";
import { Input } from "@/components/ui/input";

const links = [
  { href: "/store", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/categories", label: "Categories" },
  { href: "/welcome", label: "Product updates" },
];

function DeliveryAnnouncement() {
  const [paused, setPaused] = useState(false);
  const message = "Delivery available · Quality products · Affordable prices";

  return (
    <div className="flex min-w-0 flex-1 items-center gap-2">
      <div className="flex min-w-0 flex-1 overflow-hidden" data-paused={paused}>
        {[0, 1, 2].map((copy) => (
          <span key={copy} aria-hidden={copy !== 0}
            className="delivery-message flex items-center gap-2 motion-safe:min-w-1/2 motion-safe:shrink-0 motion-safe:whitespace-nowrap motion-safe:pr-12 motion-reduce:aria-hidden:hidden">
            <StoreIcon name="delivery" className="size-4 shrink-0 -scale-x-100" />
            {message}
          </span>
        ))}
      </div>
      <button type="button" aria-label={paused ? "Resume announcement" : "Pause announcement"}
        onClick={() => setPaused(!paused)}
        className="grid size-7 shrink-0 place-items-center rounded-sm focus-visible:outline-2 focus-visible:outline-current motion-reduce:hidden">
        <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 fill-current">
          <path d={paused ? "M4 2v12l10-6z" : "M3 2h3v12H3zM10 2h3v12h-3z"} />
        </svg>
      </button>
    </div>
  );
}

export function SiteHeader({ storeName, phone, whatsapp }: { storeName: string; phone?: string; whatsapp?: string }) {
  const contact = whatsapp ? "https://wa.me/" + whatsapp.slice(1) : phone ? "tel:" + phone : null;
  const pathname = usePathname();
  const search = useSearchParams();
  const query = search?.get("q") ?? "";
  const catalog = pathname === "/store" || pathname === "/products" || /^\/categories\/[^/]+$/.test(pathname);
  const searchAction = catalog ? pathname + "#all-products" : "/products";
  const header = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const element = header.current;
    if (!element) return;

    // The navigation wraps as the viewport, store name or text size changes.
    const root = document.documentElement;
    const measure = () => root.style.setProperty("--storefront-header-height", `${element.offsetHeight}px`);
    const observer = new ResizeObserver(measure);
    measure();
    observer.observe(element);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--storefront-header-height");
    };
  }, []);

  return (
    <header ref={header} className="sticky top-0 z-30 shrink-0 border-b border-border bg-background">
      <div className="bg-primary-hover text-xs font-medium text-primary-foreground">
        <div className="page-container flex flex-wrap items-center justify-between gap-x-4 py-1">
          <DeliveryAnnouncement />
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
