"use server";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireOwner } from "@/server/auth/require-owner";
import { getDatabase } from "@/server/db/client";
import { allowEngagement } from "@/server/engagement-request";
import { audience } from "./rules";
import { members, photos, retryable } from "./store";
import { enabled, enqueue } from "./config";
import { uploadPhoto, newPhotoId } from "@/server/images/cloudinary";

const schema = z.object({
  id: z.uuid(),
  revision: z.int().nonnegative(),
  name: z.string().trim().min(1).max(100),
  channel: z.enum(["SMS", "WhatsApp"]),
  message: z.string().trim().min(1).max(1000),
  image: z.string().max(1024).nullable(),
  audience: z.enum(["All", "Recent", "Selected"]),
  selected: z.array(z.uuid()).max(5000),
});
async function limit() {
  return allowEngagement(
    getDatabase(),
    "notification-owner",
    new Request(process.env.BETTER_AUTH_URL!, { headers: await headers() }),
    30,
    5,
  );
}
export async function attach(form: FormData) {
  await requireOwner();
  const f = form.get("image");
  if (!(f instanceof File) || f.size > 850000 || !(await limit())) return null;
  const photo = await uploadPhoto(newPhotoId(), f);
  return photo.url
    .replace("/upload/", "/upload/f_jpg,q_auto,w_1000,c_limit/")
    .replace(/\.webp$/, ".jpg");
}
export async function submit(input: unknown, action: unknown, total: unknown) {
  await requireOwner();
  const parsed = schema.safeParse(input);
  if (
    !parsed.success ||
    !z.enum(["draft", "send", "retry", "resume"]).safeParse(action).success ||
    !z.int().nonnegative().safeParse(total).success
  )
    return "Check the campaign fields.";
  const { id, revision, ...data } = parsed.data;
  const db = getDatabase();
  try {
    if (!(await limit())) return "Too many requests. Try again later.";
    if (action === "send" || action === "draft") {
      if (data.channel === "WhatsApp" && /[\r\n\t]| {5}/.test(data.message))
        return "Use one line for WhatsApp template text.";
      if (data.image) {
        const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
        const uploaded =
          cloud &&
          data.image.startsWith(
            "https://res.cloudinary.com/" +
              cloud +
              "/image/upload/f_jpg,q_auto,w_1000,c_limit/",
          ) &&
          /^https:\/\/res\.cloudinary\.com\/[\w,/-]+\.jpg$/.test(data.image);
        if (
          data.channel !== "WhatsApp" ||
          (!uploaded && !(await photos()).some((p) => p.url === data.image))
        )
          return "Choose an available product image.";
      }
    }
    await db.$transaction(
      async (tx) => {
        const existing = await tx.campaign.findUnique({ where: { id } });
        if ((existing?.revision ?? 0) !== revision) throw Error();
        if (action === "resume" || action === "retry") {
          if (!existing || !enabled(existing.channel, !!existing.image))
            throw Error();
          if (action === "resume") {
            if (
              existing.status !== "PROCESSING" ||
              !total ||
              total !==
                (await tx.delivery.count({
                  where: { campaignId: id, state: "QUEUED" },
                }))
            )
              throw Error();
            return;
          }
          if (!["FAILED", "PARTIALLY_DELIVERED"].includes(existing.status))
            throw Error();
          const rows = await retryable(tx, id);
          if (!rows.length || rows.length !== total) throw Error();
          await tx.campaign.update({
            where: { id, revision, status: existing.status },
            data: { revision: { increment: 1 }, status: "PROCESSING" },
          });
          await tx.delivery.createMany({
            data: rows.map((r) => ({
              subscriberId: r.subscriberId,
              campaignId: id,
              attempt: r.attempt + 1,
            })),
          });
          return;
        }
        const status = action === "send" ? "PROCESSING" : "DRAFT";
        if (existing)
          await tx.campaign.update({
            where: { id, revision, status: "DRAFT" },
            data: { ...data, status, revision: { increment: 1 } },
          });
        else await tx.campaign.create({ data: { ...data, id, status } });
        if (action === "send") {
          if (
            !enabled(data.channel, !!data.image) ||
            data.image?.startsWith("/")
          )
            throw Error();
          const rows = audience(parsed.data, await members(tx));
          if (!rows.length || rows.length !== total) throw Error();
          await tx.delivery.createMany({
            data: rows.map((r) => ({ subscriberId: r.id, campaignId: id })),
          });
        }
      },
      { timeout: 15000 },
    );
    revalidatePath("/admin/notifications");
    if (action !== "draft") {
      try {
        await enqueue(id);
      } catch {
        return "Saved. Queue not confirmed. Refresh and resume queued messages.";
      }
    }
    return "";
  } catch {
    return "Could not save. Refresh to check the audience and campaign status.";
  }
}
