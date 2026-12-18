import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { ownerUpload, reply } from "@/server/images/owner-upload";
import { cleanCatalogPhotos } from "@/modules/catalog/cleanup";
import { CatalogError } from "@/modules/catalog/store";
import { saveOwnerVariant, variantInput } from "@/modules/catalog/variants";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  const upload = await ownerUpload(request);
  if (upload instanceof Response) return upload;
  const { owner, form, photo } = upload;
  const parsed = variantInput.safeParse(Object.fromEntries(form));
  if (!parsed.success) return reply(400, "Check the variant name, colour, size, price and availability.");
  try {
    const previous = await saveOwnerVariant(owner.id, parsed.data, photo);
    if (previous) after(async () => { await cleanCatalogPhotos(previous); });
    revalidatePath("/", "layout");
    return reply(parsed.data.variantId ? 200 : 201, "Variant saved.");
  } catch (error) {
    if (error instanceof CatalogError) return reply(400, error.message);
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
      return reply(409, "This colour and size combination already exists.");
    }
    console.error("Variant save failed", error instanceof Error ? error.name : "unknown");
    return reply(500, "Could not save the variant. Check the photo and try again.");
  }
}
