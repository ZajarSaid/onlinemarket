import { z } from "zod";
import { smallJson } from "@/server/engagement-request";
import { getDatabase } from "@/server/db/client";
import { enabled, enqueue } from "@/modules/notifications/config";
import { dispatch } from "@/modules/notifications/provider";
import { reconcile } from "@/modules/notifications/store";

export const maxDuration = 60;
export async function POST(request: Request) {
  const secret = process.env.NOTIFICATION_JOB_SECRET;
  if (
    !secret ||
    secret.length < 32 ||
    request.headers.get("authorization") !== "Bearer " + secret
  )
    return new Response(null, { status: 403 });
  const parsed = z.object({ id: z.uuid() }).safeParse(await smallJson(request));
  if (!parsed.success) return new Response(null, { status: 400 });
  const campaignId = parsed.data.id;
  const db = getDatabase();
  const campaign = await db.campaign.findUnique({ where: { id: campaignId } });
  if (!campaign || campaign.status !== "PROCESSING")
    return new Response(null, { status: 204 });
  if (!enabled(campaign.channel, !!campaign.image))
    return new Response(null, { status: 503 });
  const rows = await db.delivery.findMany({
    where: { campaignId, state: "QUEUED" },
    take: 10,
    select: { id: true },
  });
  await Promise.all(
    rows.map(async ({ id }) => {
      const claim = await db.delivery.updateMany({
        where: { id, state: "QUEUED" },
        data: { state: "SENDING" },
      });
      if (!claim.count) return;
      const { subscriber } = await db.delivery.findUniqueOrThrow({
        where: { id },
        include: { subscriber: true },
      });
      const data = subscriber.stoppedAt
        ? { state: "SUPPRESSED" as const, reason: "Unsubscribed" }
        : await dispatch(campaign, subscriber, id);
      if (data.reason === "Twilio 21610") {
        await db.subscriber.updateMany({
          where: { id: subscriber.id, stoppedAt: null },
          data: { stoppedAt: new Date() },
        });
      }
      await db.delivery.updateMany({ where: { id, state: "SENDING" }, data });
    }),
  );
  if (await db.delivery.count({ where: { campaignId, state: "QUEUED" } }))
    await enqueue(campaignId);
  else await reconcile(campaignId);
  return new Response(null, { status: 204 });
}
