import Link from "next/link";
import type { ReactNode } from "react";
import { publicSettings } from "@/modules/catalog/public";
import { SiteHeader } from "@/components/storefront/site-header";

export const dynamic = "force-dynamic";

export default async function StorefrontLayout({ children }: { children: ReactNode }) {
  const settings = await publicSettings();
  return <>
    <SiteHeader storeName={settings.name} />
    <main id="main-content" tabIndex={-1}>{children}</main>
    <footer className="mt-10 border-t border-border">
      <div className="page-container flex flex-wrap gap-x-5 gap-y-2 py-6 text-sm text-muted-foreground">
        <span>{settings.name}</span>
        <Link href="/privacy" className="underline underline-offset-4">Privacy</Link>
      </div>
    </footer>
  </>;
}
