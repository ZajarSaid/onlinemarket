import "server-only";
import { getDatabase } from "@/server/db/client";
import { destroyPhoto } from "@/server/images/cloudinary";
import { localImageKey, removeLocalPhoto } from "@/server/images/local";

export async function cleanCatalogPhotos(publicId?: string) {
  const db = getDatabase();
  const now = new Date();
  const jobs = await db.mediaCleanup.findMany({
    where: { publicId, nextAttemptAt: { lte: now } },
    orderBy: { nextAttemptAt: "asc" },
    take: 4,
  });
  let cleaned = 0;
  let failed = 0;
  await Promise.all(jobs.map(async (job) => {
    const lease = await db.mediaCleanup.updateMany({
      where: { id: job.id, nextAttemptAt: job.nextAttemptAt },
      data: { attempts: { increment: 1 }, nextAttemptAt: new Date(Date.now() + 60_000) },
    });
    if (!lease.count) return;
    try {
      const lookup = { where: { publicId: job.publicId }, select: { id: true } } as const;
      if (await db.productImage.findUnique(lookup) || await db.variantImage.findUnique(lookup)) {
        throw new Error("Asset still attached.");
      }
      if (localImageKey(job.publicId)) {
        if (process.env.VERCEL) throw new Error("Local files need local cleanup.");
        await removeLocalPhoto(job.publicId);
      } else {
        await destroyPhoto(job.publicId);
      }
      await db.mediaCleanup.delete({ where: { id: job.id } });
      cleaned++;
    } catch {
      const delay = Math.min(60 * 2 ** Math.min(job.attempts, 6), 3600);
      await db.mediaCleanup.update({
        where: { id: job.id },
        data: { lastErrorCode: "cleanup_failed", nextAttemptAt: new Date(Date.now() + delay * 1000) },
      });
      failed++;
    }
  }));
  return { cleaned, failed };
}
