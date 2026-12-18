import { getDatabase } from "@/server/db/client";
import { getOwnerSession } from "@/server/auth/owner";
import { getSettings } from "@/modules/catalog/store";
import { publicProductWhere } from "@/modules/catalog/public";
import { loadLocalPhoto, localImageKey } from "@/server/images/local";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const privateHeaders = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
const missing = () => new Response(null, { status: 404, headers: privateHeaders });

export async function GET(request: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const publicId = "local/" + key;
  if (!localImageKey(publicId)) return missing();

  const db = getDatabase();
  const settings = await getSettings();
  const visible = await db.productImage.findFirst({
    where: { publicId, product: publicProductWhere(settings.showSoldOut) },
    select: { id: true },
  });
  const variant = !visible && await db.variantImage.findFirst({
    where: { publicId, variant: { product: publicProductWhere(settings.showSoldOut) } },
    select: { id: true },
  });
  if (!visible && !variant) {
    if (!await getOwnerSession(request.headers)) return missing();
    const lookup = { where: { publicId }, select: { id: true } } as const;
    if (!await db.productImage.findUnique(lookup) && !await db.variantImage.findUnique(lookup)) return missing();
  }

  const bytes = await loadLocalPhoto(key);
  if (!bytes) return missing();
  return new Response(new Uint8Array(bytes), { headers: { ...privateHeaders, "Content-Type": "image/webp" } });
}
