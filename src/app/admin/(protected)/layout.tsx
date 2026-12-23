import type { ReactNode } from "react";
import Link from "next/link";
import { requireOwner } from "@/server/auth/require-owner";
import { SignOut } from "@/components/admin/sign-out";
import { OwnerNavigation } from "@/components/admin/owner-navigation";
import { StoreIcon } from "@/components/storefront/store-icon";

export const metadata = { title: { default: "Owner workspace", template: "%s | Owner workspace" }, robots: { index: false } };

export default async function OwnerLayout({ children }: { children: ReactNode }) {
  const owner = await requireOwner();
  return <div className="mx-auto grid min-h-dvh max-w-[96rem] items-start gap-4 p-3 sm:gap-5 sm:p-5 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-6 lg:p-6">
    <aside className="surface-card min-w-0 space-y-5 p-3 sm:p-4 lg:sticky lg:top-6 lg:max-h-[calc(100dvh-3rem)] lg:overflow-y-auto">
      <Link href="/admin" className="flex min-h-11 items-center gap-2 rounded-md px-2 py-2 text-lg font-bold text-primary [overflow-wrap:anywhere]">
        <StoreIcon name="brand" className="size-7 shrink-0" /><span>OnlineMarket</span>
      </Link>
      <div className="border-t border-border pt-4">
        <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Workspace</p>
        <OwnerNavigation />
      </div>
      <div className="border-t border-border pt-3">
        <Link href="/store" className="flex min-h-11 items-center gap-2 rounded-md px-3 text-sm font-semibold text-primary hover:bg-muted"><StoreIcon name="arrow" className="size-5 shrink-0" />View storefront</Link>
      </div>
    </aside>
    <div className="min-w-0">
      <header className="owner-header sticky top-0 z-30 -mt-3 bg-background pt-3 pb-3 sm:-mt-5 sm:pt-5 lg:-mt-6 lg:pt-6">
        <div className="surface-card flex items-center justify-between gap-3 p-3 sm:p-4">
          <p className="hidden shrink-0 text-sm font-semibold text-muted-foreground md:block">Owner workspace</p>
          <div className="flex min-w-0 flex-1 items-center justify-between gap-2 md:justify-end md:gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-primary"><StoreIcon name="user" className="size-5" /></span>
              <div className="min-w-0"><p className="truncate text-sm font-semibold" title={owner.name}>{owner.name}</p><p className="text-xs text-muted-foreground">Store owner</p></div>
            </div>
            <SignOut />
          </div>
        </div>
      </header>
      <main id="main-content" tabIndex={-1} className="min-w-0 pt-2 pb-8 [overflow-wrap:anywhere]">{children}</main>
    </div>
  </div>;
}
