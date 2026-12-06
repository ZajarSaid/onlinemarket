import type { ReactNode } from "react";
import Link from "next/link";
import { requireOwner } from "@/server/auth/require-owner";
import { SignOut } from "@/components/admin/sign-out";

export const metadata = { title: { default: "Owner workspace", template: "%s | Owner workspace" }, robots: { index: false } };

export default async function OwnerLayout({ children }: { children: ReactNode }) {
  await requireOwner();
  return <div className="page-container">
    <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border py-3">
      <nav aria-label="Owner workspace" className="flex flex-wrap items-center gap-x-5">
        {[["/admin", "Overview"], ["/admin/products", "Products"], ["/admin/categories", "Categories"], ["/admin/comments", "Comments"], ["/admin/inquiries", "Inquiries"], ["/admin/analytics", "Analytics"], ["/admin/settings", "Store settings"]].map(([href, label]) =>
          <Link key={href} href={href} className="flex min-h-11 items-center text-sm font-semibold text-primary underline-offset-4 hover:underline">{label}</Link>,
        )}
      </nav>
      <SignOut />
    </header>
    <main id="main-content" className="py-9 sm:py-12">{children}</main>
  </div>;
}
