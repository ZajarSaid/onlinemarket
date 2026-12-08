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
  return <>
    <h1 className="font-display text-display">Store settings</h1>
    <div className="mt-7 max-w-xl">
      <CatalogForm action={saveSettings} button="Save store settings">
        <TextField label="Store name" name="name" required maxLength={100} defaultValue={settings.name} />
        <TextAreaField label="Store description" name="description" maxLength={600} defaultValue={settings.description} />
        <TextField label="Public phone (optional)" name="phone" type="tel" defaultValue={settings.phone} />
        <TextField label="Public WhatsApp number (optional)" name="whatsapp" type="tel" defaultValue={settings.whatsapp} />
        <p className="text-sm text-muted-foreground">Both numbers appear in the store footer. The WhatsApp number also powers the floating chat button. Use international format, such as +255712345678. Clear the WhatsApp number to hide both chat links.</p>
        <CheckField name="showSoldOut" defaultChecked={settings.showSoldOut}>Show sold-out products</CheckField>
      </CatalogForm>
    </div>
    <section className="mt-10 border-t border-border pt-6">
      <h2 className="text-xl font-semibold">Recent catalog changes</h2>
      {events.length ? <ul className="mt-4 divide-y divide-border">
        {events.map((event) => <li key={event.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
          <span className="capitalize">{event.action.replace(/[._]/g, " ")}</span>
          <time dateTime={event.createdAt.toISOString()} className="text-muted-foreground">{dates.format(event.createdAt)}</time>
        </li>)}
      </ul> : <p className="mt-3 text-muted-foreground">No catalog changes recorded yet.</p>}
    </section>
  </>;
}
