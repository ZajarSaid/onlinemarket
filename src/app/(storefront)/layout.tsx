import type { ReactNode } from "react";
import { publicSettings } from "@/modules/catalog/public";
import { SiteFooter } from "@/components/storefront/site-footer";
import { SiteHeader } from "@/components/storefront/site-header";

export const dynamic = "force-dynamic";

export default async function StorefrontLayout({ children }: { children: ReactNode }) {
  const settings = await publicSettings();
  return <div id="storefront-top" className="customer-canvas">
    <SiteHeader storeName={settings.name} phone={settings.phone} whatsapp={settings.whatsapp} />
    <main id="main-content" tabIndex={-1} className="min-w-0 flex-1">{children}</main>
    <SiteFooter name={settings.name} description={settings.description} phone={settings.phone} whatsapp={settings.whatsapp} />
  </div>;
}
