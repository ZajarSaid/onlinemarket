"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { cleanCatalogPhotos } from "./cleanup";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireOwner } from "@/server/auth/require-owner";
import { getDatabase } from "@/server/db/client";
import { audit, CatalogError, imageOrder, lockProduct, SETTINGS_ID } from "./store";
import { categoryFields, filterKey, identifier, productFields, productSlug, publication, settingsFields, variantFields, imageFields } from "./validation";

type Result = { error?: string; success?: string };

async function change(work: (actor: string) => Promise<string | void>): Promise<Result> {
  const owner = await requireOwner();
  let destination;
  try {
    destination = await work(owner.id);
  } catch (error) {
    if (error instanceof CatalogError) return { error: error.message };
    if (error instanceof z.ZodError) return { error: error.issues[0]?.message ?? "Check the form values." };
    if (error && typeof error === "object" && "code" in error) {
      if (error.code === "P2002") return { error: "That URL slug or colour and size combination already exists." };
      if (error.code === "P2003") return { error: "This record is still in use or its category no longer exists." };
      if (error.code === "P2025") return { error: "This record no longer exists." };
    }
    console.error("Catalog mutation failed", error instanceof Error ? error.name : "unknown");
    return { error: "The change could not be saved. Try again." };
  }

  revalidatePath("/", "layout");
  if (destination) redirect(destination);
  return { success: "Saved." };
}

export async function saveCategory(id: string | null, _state: Result, form: FormData) {
  return change(async (actor) => {
    const data = categoryFields.parse({ ...Object.fromEntries(form), isVisible: form.has("isVisible") });
    const category = await getDatabase().$transaction(async (tx) => {
      if (id) {
        const key = identifier.parse(id);
        const current = await tx.category.findUniqueOrThrow({ where: { id: key }, select: { slug: true } });
        if (current.slug !== data.slug) throw new CatalogError("Category URLs stay fixed after creation.");
      }
      const row = id ? await tx.category.update({ where: { id }, data }) : await tx.category.create({ data });
      await audit(tx, actor, id ? "category.updated" : "category.created", "category", row.id);
      return row;
    });
    if (!id) return "/admin/categories/" + category.id + "/edit";
  });
}

export async function deleteCategory(id: string, _state: Result, form: FormData) {
  return change(async (actor) => {
    const categoryId = identifier.parse(id);
    if (form.get("confirm") !== "on") throw new CatalogError("Confirm category deletion first.");
    await getDatabase().$transaction(async (tx) => {
      if (await tx.product.count({ where: { categoryId } })) {
        throw new CatalogError("Move all products to another category before deleting this one.");
      }
      await tx.interactionEvent.deleteMany({ where: { categoryId } });
      await tx.category.delete({ where: { id: categoryId } });
      await audit(tx, actor, "category.deleted", "category", categoryId);
    });
    return "/admin/categories";
  });
}

export async function saveProduct(id: string | null, _state: Result, form: FormData) {
  return change(async (actor) => {
    const data = productFields.parse(Object.fromEntries(form));
    const product = await getDatabase().$transaction(async (tx) => {
      let regenerateSlug = true;
      if (id) {
        await lockProduct(tx, identifier.parse(id));
        const stored = await tx.product.findUniqueOrThrow({
          where: { id },
          select: { name: true, publishedAt: true },
        });
        regenerateSlug = !stored.publishedAt && stored.name !== data.name;
      }

      let slug = productSlug(data.name);
      if (regenerateSlug) {
        // Serialize slug allocation so simultaneous saves can each choose a unique URL.
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('catalog.product.slug'))`;
        let sequence = 1;
        while (await tx.product.findFirst({ where: { slug, id: id ? { not: id } : undefined }, select: { id: true } })) {
          slug = productSlug(data.name, ++sequence);
        }
      }
      const row = id
        ? await tx.product.update({ where: { id }, data: { ...data, ...(regenerateSlug ? { slug } : {}) } })
        : await tx.product.create({ data: { ...data, slug } });
      await audit(tx, actor, id ? "product.updated" : "product.created", "product", row.id);
      return row;
    });
    if (!id) return "/admin/products/" + product.id + "/edit";
  });
}

export async function deleteProduct(id: string, _state: Result, form: FormData) {
  return change(async (actor) => {
    const productId = identifier.parse(id);
    if (form.get("confirm") !== "on") throw new CatalogError("Confirm permanent deletion first.");
    const photos = await getDatabase().$transaction(async (tx) => {
      await lockProduct(tx, productId);
      const product = await tx.product.findUniqueOrThrow({
        where: { id: productId },
        select: {
          _count: { select: { submissions: true } },
          images: { select: { publicId: true } },
        },
      });
      if (product._count.submissions > 0) {
        throw new CatalogError("This product has saved inquiries or comments. Archive it to keep those messages.");
      }
      await tx.interactionEvent.deleteMany({ where: { productId } });
      await tx.productVariant.deleteMany({ where: { productId } });
      await tx.productImage.deleteMany({ where: { productId } });
      if (product.images.length) {
        const nextAttemptAt = new Date();
        await tx.mediaCleanup.createMany({
          data: product.images.map(({ publicId }) => ({ publicId, nextAttemptAt })),
          skipDuplicates: true,
        });
      }
      await tx.product.delete({ where: { id: productId } });
      await audit(tx, actor, "product.deleted", "product", productId);
      return product.images;
    });
    if (photos.length) {
      after(async () => { await Promise.all(photos.map(({ publicId }) => cleanCatalogPhotos(publicId))); });
    }
    return "/admin/products";
  });
}

export async function savePublication(id: string, _state: Result, form: FormData) {
  return change(async (actor) => {
    const productId = identifier.parse(id);
    const publicationState = publication.parse(form.get("publicationState"));
    await getDatabase().$transaction(async (tx) => {
      await lockProduct(tx, productId);
      const product = await tx.product.findUniqueOrThrow({
        where: { id: productId },
        select: { publicationState: true, publishedAt: true, _count: { select: { images: true } } },
      });
      if (product.publicationState === publicationState) return;
      if (publicationState === "PUBLISHED" && !product._count.images) {
        throw new CatalogError("Add a product image before publishing.");
      }
      await tx.product.update({
        where: { id: productId },
        data: {
          publicationState,
          publishedAt: publicationState === "PUBLISHED" ? product.publishedAt ?? new Date() : undefined,
          archivedAt: publicationState === "ARCHIVED" ? new Date() : null,
        },
      });
      await audit(tx, actor, "product.publication_changed", "product", id, { publicationState });
    });
  });
}

export async function saveVariant(productId: string, id: string | null, _state: Result, form: FormData) {
  return change(async (actor) => {
    const validatedId = identifier.parse(productId);
    const values = variantFields.parse(Object.fromEntries(form));
    const data = {
      ...values,
      sizeLabel: values.sizeLabel || null,
      colourHex: values.colourHex || null,
      priceOverride: values.priceOverride || null,
      colourKey: filterKey(values.colourLabel),
      sizeKey: filterKey(values.sizeLabel),
    };
    await getDatabase().$transaction(async (tx) => {
      await lockProduct(tx, validatedId);
      if (!id && await tx.productVariant.count({ where: { productId } }) >= 40) {
        throw new CatalogError("A product can have up to 40 variants.");
      }
      const row = id
        ? await tx.productVariant.update({ where: { id: identifier.parse(id), productId }, data })
        : await tx.productVariant.create({ data: { ...data, productId } });
      await audit(tx, actor, id ? "variant.updated" : "variant.created", "variant", row.id, { productId });
    });
  });
}

export async function removeVariant(productId: string, id: string, _state: Result, form: FormData) {
  return change(async (actor) => {
    if (!form.has("confirm")) throw new CatalogError("Confirm that you want to remove this variant.");
    await getDatabase().$transaction(async (tx) => {
      await lockProduct(tx, identifier.parse(productId));
      await tx.productVariant.delete({ where: { id: identifier.parse(id), productId } });
      await audit(tx, actor, "variant.removed", "variant", id, { productId });
    });
  });
}

export async function saveImage(productId: string, id: string, _state: Result, form: FormData) {
  return change(async (actor) => {
    const data = imageFields.parse(Object.fromEntries(form));
    await getDatabase().$transaction(async (tx) => {
      await lockProduct(tx, identifier.parse(productId));
      await tx.productImage.update({ where: { id: identifier.parse(id), productId }, data });
      await audit(tx, actor, "image.updated", "image", id, { productId });
    });
  });
}

export async function setCoverPhoto(productId: string, id: string) {
  return change(async (actor) => {
    const productKey = identifier.parse(productId);
    const photoId = identifier.parse(id);
    await getDatabase().$transaction(async (tx) => {
      await lockProduct(tx, productKey);
      const photos = await tx.productImage.findMany({
        where: { productId: productKey },
        orderBy: imageOrder,
        select: { id: true, sortOrder: true },
      });
      const cover = photos.find((photo) => photo.id === photoId);
      if (!cover) throw new CatalogError("This photo is no longer attached to the product.");
      if (photos[0] === cover) return;
      const ordered = [cover, ...photos.filter((photo) => photo.id !== photoId)];
      for (const [sortOrder, photo] of ordered.entries()) {
        if (photo.sortOrder !== sortOrder) {
          await tx.productImage.update({ where: { id: photo.id }, data: { sortOrder } });
        }
      }
      await audit(tx, actor, "image.cover_changed", "image", photoId, { productId: productKey });
    });
  });
}

export async function removeImage(productId: string, id: string, _state: Result, form: FormData) {
  return change(async (actor) => {
    if (!form.has("confirm")) throw new CatalogError("Confirm that you want to remove this image.");
    const publicId = await getDatabase().$transaction(async (tx) => {
      await lockProduct(tx, identifier.parse(productId));
      const product = await tx.product.findUniqueOrThrow({
        where: { id: productId },
        select: { publicationState: true, _count: { select: { images: true } } },
      });
      if (product.publicationState === "PUBLISHED" && product._count.images <= 1) {
        throw new CatalogError("Add a replacement image or hide the product first.");
      }
      const image = await tx.productImage.delete({ where: { id: identifier.parse(id), productId } });
      await tx.mediaCleanup.create({ data: { publicId: image.publicId, nextAttemptAt: new Date() } });
      await audit(tx, actor, "image.removed", "image", id, { productId });
      return image.publicId;
    });
    after(async () => { await cleanCatalogPhotos(publicId); });
  });
}

export async function saveSettings(_state: Result, form: FormData) {
  return change(async (actor) => {
    const data = settingsFields.parse({ ...Object.fromEntries(form), showSoldOut: form.has("showSoldOut") });
    await getDatabase().$transaction(async (tx) => {
      await tx.businessSettings.upsert({ where: { id: SETTINGS_ID }, create: { id: SETTINGS_ID, ...data }, update: data });
      await audit(tx, actor, "settings.updated", "settings", SETTINGS_ID);
    });
  });
}
