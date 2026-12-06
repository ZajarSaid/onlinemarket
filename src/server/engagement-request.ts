import "server-only";
import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import type { Prisma } from "@/generated/prisma/client";

export function sameOrigin(request: Request) {
  return Boolean(process.env.BETTER_AUTH_URL && request.headers.get("origin") === process.env.BETTER_AUTH_URL);
}

export async function smallJson(request: Request): Promise<unknown> {
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return null;
  if (!request.body) return null;
  const stream = request.body.getReader();
  const decoder = new TextDecoder();
  let count = 0;
  let decoded = "";
  try {
    for (;;) {
      const { done, value } = await stream.read();
      if (done) break;
      count += value.byteLength;
      if (count > 8192) {
        await stream.cancel();
        return null;
      }
      decoded += decoder.decode(value, { stream: true });
    }
    return JSON.parse(decoded + decoder.decode()) as unknown;
  } catch {
    return null;
  } finally {
    stream.releaseLock();
  }
}

export async function allowEngagement(
  tx: Prisma.TransactionClient,
  scope: string,
  request: Request,
  limit: number,
  minutes: number,
) {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("Engagement security configuration is unavailable.");
  const forwarded = process.env.VERCEL ? request.headers.get("x-vercel-forwarded-for")?.trim() : undefined;
  const subject = forwarded && isIP(forwarded) ? forwarded : "shared";
  const interval = minutes * 60_000;
  const start = new Date(Math.floor(Date.now() / interval) * interval);
  const expires = new Date(start.getTime() + interval);
  const hash = createHmac("sha256", secret).update(scope + ":" + start.getTime() + ":" + subject).digest("hex");
  const [row] = await tx.$queryRaw<{ count: number }[]>`
    INSERT INTO "RateLimitWindow" ("scope", "subjectHash", "windowStart", "expiresAt", "count")
    VALUES (${scope}, ${hash}, ${start}, ${expires}, 1)
    ON CONFLICT ("scope", "subjectHash", "windowStart")
    DO UPDATE SET "count" = "RateLimitWindow"."count" + 1
    WHERE "RateLimitWindow"."count" < ${limit}
    RETURNING "count"
  `;
  return Boolean(row);
}

export function engagementResponse(status: number, message: string) {
  return Response.json({ message }, { status, headers: { "Cache-Control": "no-store" } });
}
