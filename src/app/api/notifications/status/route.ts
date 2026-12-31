import { z } from "zod";
import { verified } from "@/modules/notifications/provider";
import { getDatabase } from "@/server/db/client";
import { reconcile } from "@/modules/notifications/store";

export async function POST(request: Request) {
  const env = process.env;
  const id = new URL(request.url).searchParams.get("id");
  if (
    !z.uuid().safeParse(id).success ||
    !request.headers
      .get("content-type")
      ?.startsWith("application/x-www-form-urlencoded") ||
    Number(request.headers.get("content-length")) > 16384
  )
    return new Response(null, { status: 400 });
  const params = new URLSearchParams(await request.text());
  const url = env.BETTER_AUTH_URL + "/api/notifications/status?id=" + id;
  const sid = params.get("MessageSid") ?? "";
  if (
    !verified(
      url,
      params,
      request.headers.get("x-twilio-signature") ?? "",
      env.TWILIO_AUTH_TOKEN ?? "",
    ) ||
    params.get("AccountSid") !== env.TWILIO_ACCOUNT_SID ||
    !/^(SM|MM)[\da-f]{32}$/i.test(sid)
  )
    return new Response(null, { status: 403 });
  const status = params.get("MessageStatus");
  const state =
    status === "delivered" || status === "read"
      ? "DELIVERED"
      : status === "failed" || status === "undelivered"
        ? "FAILED"
        : status === "sent"
          ? "SENT"
          : null;
  if (state && id) {
    const db = getDatabase();
    const row = await db.delivery.findUnique({ where: { id } });
    if (row) {
      const code = params.get("ErrorCode");
      if (
        state === "FAILED" &&
        code === "21610" &&
        (!row.providerId || row.providerId === sid)
      ) {
        await db.subscriber.updateMany({
          where: { id: row.subscriberId, stoppedAt: null },
          data: { stoppedAt: new Date() },
        });
      }
      await db.delivery.updateMany({
        where: {
          id,
          OR: [{ providerId: null }, { providerId: sid }],
          state: { in: ["SENDING", "ACCEPTED", "SENT", "UNKNOWN"] },
        },
        data: {
          providerId: sid,
          state,
          deliveredAt: state === "DELIVERED" ? new Date() : null,
          reason:
            state === "FAILED"
              ? "Twilio " + (code && /^\d+$/.test(code) ? code : status)
              : null,
        },
      });
      await reconcile(row.campaignId);
    }
  }
  return new Response(null, { status: 204 });
}
