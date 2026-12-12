import { AdminHeading } from "@/components/admin/presentation";
import { requireOwner } from "@/server/auth/require-owner";
import { getDatabase } from "@/server/db/client";
import { getSettings } from "@/modules/catalog/store";
import { saveSettings } from "@/modules/catalog/actions";
import { CatalogForm } from "@/components/admin/catalog-form";
import { CheckField, TextAreaField, TextField } from "@/components/admin/fields";

export default async function StoreSettingsPage() {
  await requireOwner();
  const [settings, events] = await Promise.all([
    getSettings(),
    getDatabase().auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 12, select: { id: true, action: true, createdAt: true } }),
  ]);
  const dates = new Intl.DateTimeFormat("en-TZ", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Dar_es_Salaam" });
  return <div className="space-y-6">
    <AdminHeading title="Store settings" description="Manage the storefront name, description, contact information and visibility." />
    <div className="surface-card max-w-3xl space-y-4 p-4 sm:p-6"><h2 className="text-lg font-semibold">Business information</h2>
      <CatalogForm action={saveSettings} button="Save store settings">
        <TextField label="Store name" name="name" required maxLength={100} defaultValue={settings.name} />
        <TextAreaField label="Store description" name="description" maxLength={600} defaultValue={settings.description} />
        <div className="border-t border-border pt-4"><h3 className="mb-3 font-semibold">Public contact details</h3><div className="grid gap-4 sm:grid-cols-2"><TextField label="Public phone (optional)" name="phone" type="tel" defaultValue={settings.phone} />
        <TextField label="Public WhatsApp number (optional)" name="whatsapp" type="tel" defaultValue={settings.whatsapp} /></div></div>
        <p className="rounded-lg bg-muted p-3 text-sm text-muted-foreground">Both numbers appear in the store footer. The WhatsApp number also powers the floating chat button. Use international format, such as +255712345678. Clear the WhatsApp number to hide both chat links.</p>
        <div className="rounded-lg border border-border bg-raised p-3"><CheckField name="showSoldOut" defaultChecked={settings.showSoldOut}>Show sold-out products</CheckField></div>
      </CatalogForm>
    </div>
    <section className="surface-card space-y-4 p-4 sm:p-6">
      <h2 className="text-xl font-semibold">Recent catalog changes</h2>
      {events.length ? <ul className="mt-4 divide-y divide-border">
        {events.map((event) => <li key={event.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
          <span className="capitalize">{event.action.replace(/[._]/g, " ")}</span>
          <time dateTime={event.createdAt.toISOString()} className="text-muted-foreground">{dates.format(event.createdAt)}</time>
        </li>)}
      </ul> : <p className="mt-3 text-muted-foreground">No catalog changes recorded yet.</p>}
    </section>
  </div>;
}
