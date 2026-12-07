import { after } from "next/server";
import { cleanCatalogPhotos } from "@/modules/catalog/cleanup";
import { revalidatePath } from "next/cache";
import { getOwnerSession } from "@/server/auth/owner";
import { getDatabase } from "@/server/db/client";
import { audit, CatalogError, lockProduct } from "@/modules/catalog/store";
import { identifier, imageFields } from "@/modules/catalog/validation";
import { CloudinaryConfigurationError, newPhotoId, uploadPhoto } from "@/server/images/cloudinary";

export const runtime = "nodejs";
export const maxDuration = 60;
const maxPhotoBytes = 3 * 1024 * 1024;
const maxRequestBytes = maxPhotoBytes + 16 * 1024;

function reply(status: number, message: string) {
  return Response.json({ message }, { status, headers: { "Cache-Control": "no-store" } });
}

async function readForm(request: Request) {
  if (Number(request.headers.get("content-length")) > maxRequestBytes || !request.body) {
    throw new CatalogError("Choose an image under 3 MB.");
  }
  const stream = request.body.getReader();
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await stream.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxRequestBytes) {
        await stream.cancel();
        throw new CatalogError("Choose an image under 3 MB.");
      }
      chunks.push(new Uint8Array(value));
    }
  } finally {
    stream.releaseLock();
  }
  return new Response(new Blob(chunks), {
    headers: { "Content-Type": request.headers.get("content-type") ?? "" },
  }).formData();
}

export async function POST(request: Request) {
  if (!process.env.BETTER_AUTH_URL || request.headers.get("origin") !== process.env.BETTER_AUTH_URL) {
    return reply(403, "Upload from the owner workspace.");
  }
  const owner = await getOwnerSession(request.headers);
  if (!owner) return reply(401, "Sign in as the owner to upload images.");
  if (!request.headers.get("content-type")?.startsWith("multipart/form-data;")) {
    return reply(415, "Send one image as a multipart upload.");
  }

  let form: FormData;
  try {
    form = await readForm(request);
  } catch (error) {
    return reply(400, error instanceof CatalogError ? error.message : "Could not read the image upload.");
  }
  const productId = identifier.safeParse(form.get("productId"));
  const replacing = form.has("imageId");
  const imageId = identifier.safeParse(form.get("imageId"));
  const fields = imageFields.safeParse(Object.fromEntries(form));
  const photo = form.get("photo");
  if (!productId.success || (replacing ? !imageId.success : !fields.success)) {
    return reply(400, "Choose a valid product photo and enter alternative text for new photos.");
  }
  if (!(photo instanceof File) || !photo.size || photo.size > maxPhotoBytes || !["image/jpeg", "image/png", "image/webp"].includes(photo.type)) {
    return reply(400, "Choose a JPG, PNG or WebP image under 3 MB.");
  }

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
        if (!fields.success) throw new CatalogError("Enter alternative text for the new photo.");
        const sortOrder = (photos._max.sortOrder ?? -1) + 1;
        const image = await tx.productImage.create({ data: { ...uploaded, ...fields.data, productId: id, sortOrder } });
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
