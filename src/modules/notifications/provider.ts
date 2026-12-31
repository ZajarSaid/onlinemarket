import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import type { Campaign, Subscriber } from "@/generated/prisma/client";
import { content } from "./rules";

export function verified(
  url: string,
  params: URLSearchParams,
  signature: string,
  secret: string,
) {
  if (!secret || new Set(params.keys()).size !== params.size) return false;
  const base =
    url +
    Array.from(params.keys())
      .sort()
      .map((k) => k + params.get(k))
      .join("");
  const expected = createHmac("sha1", secret).update(base).digest("base64");
  return (
    expected.length === signature.length &&
    /^[a-z0-9+/=]+$/i.test(signature) &&
    timingSafeEqual(Buffer.from(expected), Buffer.from(signature))
  );
}
export function payload(
  c: Pick<Campaign, "channel" | "image" | "message">,
  s: Pick<Subscriber, "phone" | "stopKey">,
  id: string,
) {
  const env = process.env;
  const url = env.BETTER_AUTH_URL + "/unsubscribe?key=" + s.stopKey;
  const body = new URLSearchParams({
    StatusCallback: env.BETTER_AUTH_URL + "/api/notifications/status?id=" + id,
  });
  if (c.channel === "SMS") {
    body.set("To", s.phone);
    body.set("From", env.TWILIO_SMS_FROM!);
    body.set("Body", content(c.message, url));
  } else {
    body.set("To", "whatsapp:" + s.phone);
    body.set("From", "whatsapp:" + env.TWILIO_WA_FROM!);
    body.set(
      "ContentSid",
      (c.image ? env.TWILIO_IMAGE_SID : env.TWILIO_TEXT_SID)!,
    );
    body.set(
      "ContentVariables",
      JSON.stringify({
        "1": c.message,
        "2": url,
        ...(c.image ? { "3": c.image } : {}),
      }),
    );
  }
  return body;
}
export async function dispatch(c: Campaign, s: Subscriber, id: string) {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  try {
    const r = await fetch(
      "https://api.twilio.com/2010-04-01/Accounts/" + sid + "/Messages.json",
      {
        method: "POST",
        headers: {
          Authorization:
            "Basic " +
            Buffer.from(sid + ":" + process.env.TWILIO_AUTH_TOKEN).toString(
              "base64",
            ),
        },
        body: payload(c, s, id),
        signal: AbortSignal.timeout(10000),
        redirect: "error",
      },
    );
    const data = await r.json();
    if (r.ok && /^(SM|MM)[\da-f]{32}$/i.test(data.sid))
      return { state: "ACCEPTED" as const, providerId: String(data.sid) };
    if (
      r.status >= 400 &&
      r.status < 500 &&
      r.status !== 408 &&
      Number.isInteger(data.code)
    )
      return { state: "FAILED" as const, reason: "Twilio " + data.code };
  } catch {
    /* A lost response can still mean the provider accepted the request. */
  }
  return {
    state: "UNKNOWN" as const,
    reason: "Check provider logs before taking action",
  };
}
