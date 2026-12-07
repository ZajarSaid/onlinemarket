import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { getDatabase } from "@/server/db/client";

export const SETTINGS_ID = "store";
export const imageOrder = [{ sortOrder: "asc" }, { id: "asc" }] satisfies Prisma.ProductImageOrderByWithRelationInput[];

export const storeDefaults = {
  name: "OnlineMarketApp",
  description: "",
  showSoldOut: true,
  phone: "",
  whatsapp: "",
};

export async function getSettings() {
  return await getDatabase().businessSettings.findUnique({
    where: { id: SETTINGS_ID },
    select: { name: true, description: true, showSoldOut: true, phone: true, whatsapp: true },
  }) ?? storeDefaults;
}

export class CatalogError extends Error {}

export async function lockProduct(tx: Prisma.TransactionClient, id: string) {
  const [row] = await tx.$queryRaw<{ id: string }[]>`SELECT id FROM "Product" WHERE id = ${id} FOR UPDATE`;
  if (!row) throw new CatalogError("This product no longer exists.");
}

export async function audit(
  tx: Prisma.TransactionClient,
  actorId: string,
  action: string,
  targetType: string,
  targetId: string,
  metadata?: Prisma.InputJsonValue,
) {
  await tx.auditLog.create({ data: { actorId, action, targetType, targetId, metadata } });
}
