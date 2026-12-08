import type { ReactNode } from "react";
import Link from "next/link";
import { requireOwner } from "@/server/auth/require-owner";
import { SignOut } from "@/components/admin/sign-out";

export const metadata = { title: { default: "Owner workspace", template: "%s | Owner workspace" }, robots: { index: false } };

export default async function OwnerLayout({ children }: { children: ReactNode }) {
  await requireOwner();
  return <div className="page-container">
    <header className="grid gap-3 border-b border-border py-3 lg:flex lg:flex-wrap lg:items-center lg:justify-between">
      <nav aria-label="Owner workspace" className="grid grid-cols-2 gap-2 min-[390px]:grid-cols-4 lg:flex lg:flex-wrap lg:gap-x-5">
        {[["/admin", "Overview"], ["/admin/products", "Products"], ["/admin/categories", "Categories"], ["/admin/comments", "Comments"], ["/admin/inquiries", "Inquiries"], ["/admin/analytics", "Analytics"], ["/admin/settings", "Store settings"]].map(([href, label]) =>
          <Link key={href} href={href} className="flex min-h-11 items-center rounded-md bg-muted px-3 py-2 text-sm font-semibold text-primary underline-offset-4 hover:underline lg:bg-transparent lg:px-0">{label}</Link>,
        )}
      </nav>
      <SignOut />
    </header>
    <main id="main-content" className="min-w-0 py-6 [overflow-wrap:anywhere] sm:py-12">{children}</main>
  </div>;
}
