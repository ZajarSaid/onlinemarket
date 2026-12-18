import { after } from "next/server";
import { cleanCatalogPhotos } from "@/modules/catalog/cleanup";
import { revalidatePath } from "next/cache";
import { ownerUpload, reply } from "@/server/images/owner-upload";
import { getDatabase } from "@/server/db/client";
import { audit, CatalogError, lockProduct } from "@/modules/catalog/store";
import { identifier } from "@/modules/catalog/validation";
import { CloudinaryConfigurationError, newPhotoId, uploadPhoto } from "@/server/images/cloudinary";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  const upload = await ownerUpload(request);
  if (upload instanceof Response) return upload;
  const { owner, form, photo } = upload;
  const productId = identifier.safeParse(form.get("productId"));
  const replacing = form.has("imageId");
  const imageId = identifier.safeParse(form.get("imageId"));
  if (!productId.success || (replacing && !imageId.success)) {
    return reply(400, "Choose a valid product photo.");
  }
  if (!photo) return reply(400, "Choose a photo.");

  const db = getDatabase();
  const id = productId.data;
  const replacementId = imageId.data;
  try {
    const publicId = newPhotoId();
    // Keep the cleanup record until the new asset is attached in PostgreSQL.
    const previous = await db.$transaction(async (tx) => {
      await lockProduct(tx, id);
      const image = replacementId
        ? await tx.productImage.findUnique({ where: { id: replacementId, productId: id }, select: { publicId: true } })
        : null;
      if (replacementId && !image) throw new CatalogError("This photo is no longer attached to the product.");
      if (!replacementId && await tx.productImage.count({ where: { productId: id } }) >= 8) {
        throw new CatalogError("A product can have up to eight images.");
      }
      await tx.mediaCleanup.create({ data: { publicId, nextAttemptAt: new Date(Date.now() + 10 * 60_000) } });
      return image;
    });
    const uploaded = await uploadPhoto(publicId, photo);

    await db.$transaction(async (tx) => {
      await lockProduct(tx, id);
      await tx.mediaCleanup.delete({ where: { publicId, attempts: 0, nextAttemptAt: { gt: new Date() } } });
      if (replacementId && previous) {
        const updated = await tx.productImage.updateMany({
          where: { id: replacementId, productId: id, publicId: previous.publicId },
          data: uploaded,
        });
        if (!updated.count) throw new CatalogError("This photo changed while uploading. Refresh and try again.");
        await tx.mediaCleanup.create({ data: { publicId: previous.publicId, nextAttemptAt: new Date() } });
        await audit(tx, owner.id, "image.replaced", "image", replacementId, { productId: id });
      } else {
        const photos = await tx.productImage.aggregate({
          where: { productId: id },
          _count: true,
          _max: { sortOrder: true },
        });
        if (photos._count >= 8) {
          throw new CatalogError("A product can have up to eight images.");
        }
        const product = await tx.product.findUniqueOrThrow({ where: { id }, select: { name: true } });
        const sortOrder = (photos._max.sortOrder ?? -1) + 1;
        const image = await tx.productImage.create({ data: { ...uploaded, alt: product.name, productId: id, sortOrder } });
        await audit(tx, owner.id, "image.added", "image", image.id, { productId: id });
      }
    });
    if (previous) after(async () => { await cleanCatalogPhotos(previous.publicId); });
    revalidatePath("/", "layout");
    return reply(replacing ? 200 : 201, replacing ? "Photo replaced." : "Photo uploaded.");
  } catch (error) {
    if (error instanceof CatalogError) return reply(400, error.message);
    if (error instanceof CloudinaryConfigurationError) {
      console.error("Product photo upload failed:", error.message);
      return reply(503, "Cloudinary credentials are incomplete or invalid. Check the server configuration.");
    }
    const cause = error instanceof Error ? error.cause : undefined;
    const code = cause && typeof cause === "object" && "code" in cause ? cause.code : undefined;
    if (code === "ENOTFOUND" || code === "EAI_AGAIN") {
      console.error("Product photo upload failed: DNS lookup failed", code);
      return reply(502, "The server could not resolve the photo storage service. Check its network connection.");
    }
    console.error("Product photo upload failed", error instanceof Error ? error.name : "unknown");
    return reply(502, "Could not save the photo. Check the image and try again.");
  }
}
