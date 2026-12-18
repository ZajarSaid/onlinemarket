import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { getDatabase } from "@/server/db/client";
import { newPhotoId, uploadPhoto } from "@/server/images/cloudinary";
import { audit, CatalogError, lockProduct } from "./store";
import { filterKey, identifier, variantFields } from "./validation";

export const variantInput = variantFields.extend({
  productId: identifier,
  variantId: identifier.optional(),
});

export async function checkVariant(tx: Prisma.TransactionClient, productId: string, id: string | undefined, hasPhoto: boolean) {
  await lockProduct(tx, productId);
  const current = id ? await tx.productVariant.findUnique({
    where: { id, productId },
    select: { image: { select: { publicId: true } } },
  }) : null;
  if (id && !current) throw new CatalogError("This variant no longer belongs to this product.");
  if (!hasPhoto && !current?.image) throw new CatalogError("Choose a photo for this variant.");
  if (!id && await tx.productVariant.count({ where: { productId } }) >= 40) {
    throw new CatalogError("A product can have up to 40 variants.");
  }
  return current?.image?.publicId;
}

export async function saveOwnerVariant(actor: string, input: ReturnType<typeof variantInput.parse>, photo: File | null) {
  const { productId, variantId, ...values } = input;
  const db = getDatabase();
  const data = { ...values, colourKey: filterKey(values.colourLabel), sizeKey: filterKey(values.sizeLabel) };

  async function stageImage(file: File) {
    const publicId = newPhotoId();
    const previous = await db.$transaction(async (tx) => {
      const attached = await checkVariant(tx, productId, variantId, true);
      // A failed upload or transaction leaves a retryable cleanup job.
      await tx.mediaCleanup.create({ data: { publicId, nextAttemptAt: new Date(Date.now() + 600_000) } });
      return attached;
    });
    return { previous, image: await uploadPhoto(publicId, file) };
  }

  const staged = photo ? await stageImage(photo) : null;
  return db.$transaction(async (tx) => {
    const current = await checkVariant(tx, productId, variantId, !!staged);
    if (staged && current !== staged.previous) throw new CatalogError("The photo changed during upload. Refresh and try again.");
    const row = variantId
      ? await tx.productVariant.update({ where: { id: variantId, productId }, data })
      : await tx.productVariant.create({ data: { productId, ...data } });
    if (staged) {
      await tx.mediaCleanup.delete({ where: { publicId: staged.image.publicId, attempts: 0, nextAttemptAt: { gt: new Date() } } });
      await tx.variantImage.upsert({
        where: { variantId: row.id },
        create: { variantId: row.id, ...staged.image },
        update: staged.image,
      });
      if (current) await tx.mediaCleanup.create({ data: { publicId: current, nextAttemptAt: new Date() } });
    }
    await audit(tx, actor, variantId ? "variant.updated" : "variant.created", "variant", row.id, { productId });
    return staged?.previous;
  });
}
