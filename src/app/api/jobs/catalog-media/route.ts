import { pruneEngagement } from "@/modules/engagement/retention";
import { timingSafeEqual } from "node:crypto";
import { cleanCatalogPhotos } from "@/modules/catalog/cleanup";

export const runtime = "nodejs";
export const maxDuration = 45;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || secret.length < 16) return new Response(null, { status: 503 });
  const expected = Buffer.from("Bearer " + secret);
  const provided = Buffer.from(request.headers.get("authorization") ?? "");
  if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) {
    return new Response(null, { status: 401 });
  }
  const result = await cleanCatalogPhotos();
  const retention = await pruneEngagement();
  return Response.json({ ...result, retention }, { headers: { "Cache-Control": "no-store" } });
}
