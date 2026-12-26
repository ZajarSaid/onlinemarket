import "server-only";
import { createCipheriv, createDecipheriv, createHmac, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { phone } from "@/modules/engagement/validation";

export const phoneCookie = "store_contact";
export const lifetime = 30 * 86400;

function contactKey() {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("Contact configuration unavailable");
  return createHmac("sha256", secret).update("storefront-contact-v1").digest();
}

export function sealPhone(number: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", contactKey(), iv);
  const body = cipher.update(JSON.stringify({ number, expires: Date.now() + lifetime * 1000 }));
  return Buffer.concat([iv, body, cipher.final(), cipher.getAuthTag()]).toString("base64url");
}

export function readPhone(value?: string): string | null {
  if (!value || value.length > 256) return null;
  try {
    const data = Buffer.from(value, "base64url");
    const cipher = createDecipheriv("aes-256-gcm", contactKey(), data.subarray(0, 12));
    cipher.setAuthTag(data.subarray(-16));
    const plain = Buffer.concat([cipher.update(data.subarray(12, -16)), cipher.final()]);
    const { number, expires } = JSON.parse(plain.toString());
    return expires > Date.now() ? phone.parse(number) : null;
  } catch {
    return null;
  }
}

export function requestPhone(request: Request) {
  const jar = new NextRequest(request.url, { headers: request.headers }).cookies;
  return readPhone(jar.get(phoneCookie)?.value);
}

export async function hasPhone() {
  return Boolean(readPhone((await cookies()).get(phoneCookie)?.value));
}
