import "server-only";
import { getDatabase } from "@/server/db/client";
import type { Prisma } from "@/generated/prisma/client";
import { photoUrl } from "@/server/images/cloudinary";
import { outcome } from "./rules";

export async function members(db: Prisma.TransactionClient) {
  const rows = await db.subscriber.findMany({
    where: { stoppedAt: null },
    select: { phone: true, id: true, consentAt: true },
    orderBy: { consentAt: "desc" },
  });
  return rows.map((p) => ({
    id: p.id,
    label: "•••• " + p.phone.slice(-4) + " · " + p.id.slice(0, 5),
    recent: p.consentAt.getTime() >= Date.now() - 30 * 86400000,
  }));
}
export async function photos() {
  const rows = await getDatabase().productImage.findMany({
    where: {
      product: {
        publicationState: "PUBLISHED",
        category: { isVisible: true },
        archivedAt: null,
      },
    },
    include: { product: { select: { name: true } } },
  });
  return rows
    .map((p) => ({
      label: p.product.name,
      url: photoUrl(p).replace("/f_auto,", "/f_jpg,"),
    }))
    .filter((p) => p.url);
}
export async function latest(tx: Prisma.TransactionClient, campaignId: string) {
  return tx.delivery.findMany({
    where: { campaignId },
    orderBy: { attempt: "desc" },
    distinct: ["subscriberId"],
    select: {
      subscriberId: true,
      state: true,
      attempt: true,
      subscriber: { select: { stoppedAt: true } },
    },
  });
}
export async function retryable(tx: Prisma.TransactionClient, id: string) {
  return (await latest(tx, id)).filter(
    (d) => d.state === "FAILED" && !d.subscriber.stoppedAt && d.attempt < 3,
  );
}
export async function reconcile(id: string) {
  await getDatabase().$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "Campaign" WHERE id=${id} FOR UPDATE`;
    // Pending attempts keep the campaign processing. Avoid loading the full
    // audience on every status callback.
    if (
      await tx.delivery.findFirst({
        where: {
          campaignId: id,
          state: { in: ["QUEUED", "SENDING", "ACCEPTED", "SENT", "UNKNOWN"] },
        },
        select: { id: true },
      })
    )
      return;
    const rows = await latest(tx, id);
    if (rows.length)
      await tx.campaign.update({
        where: { id },
        data: { status: outcome(rows.map((r) => r.state)) },
      });
  });
}
