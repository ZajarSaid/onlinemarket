"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { StoreIcon } from "@/components/storefront/store-icon";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Overview", icon: "dashboard" },
  { href: "/admin/products", label: "Products", icon: "bag" },
  { href: "/admin/categories", label: "Categories", icon: "tag" },
  { href: "/admin/inquiries", label: "Inquiries", icon: "inbox" },
  { href: "/admin/notifications", label: "Notifications", icon: "bell" },
  { href: "/admin/analytics", label: "Analytics", icon: "chart" },
  { href: "/admin/settings", label: "Store settings", icon: "settings" },
] as const;

export function OwnerNavigation() {
  const pathname = usePathname();
  return (
    <nav aria-label="Owner workspace" className="grid grid-cols-2 gap-2 min-[600px]:grid-cols-4 lg:grid-cols-1">
      {links.map(({ href, label, icon }) => {
        const current = pathname === href;
        const active = current || (href !== "/admin" && pathname.startsWith(href + "/"));
        return <Link key={href} href={href} aria-current={current ? "page" : active ? "location" : undefined}
          className={cn("flex min-h-11 min-w-0 items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold [overflow-wrap:anywhere] motion-safe:transition-colors motion-safe:duration-150",
            active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-primary")}>
          <StoreIcon name={icon} className="size-5 shrink-0" /><span className="min-w-0">{label}</span>
        </Link>;
      })}
    </nav>
  );
}
