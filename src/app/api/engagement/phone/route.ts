import { NextResponse } from "next/server";
import { getDatabase } from "@/server/db/client";
import { allowEngagement } from "@/server/engagement-request";
import { mobile } from "@/modules/notifications/rules";
import { phone } from "@/modules/engagement/validation";
import { engagementResponse, sameOrigin, smallJson } from "@/server/engagement-request";
import { lifetime, phoneCookie, sealPhone } from "@/server/guest-phone";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return engagementResponse(403, "Submit from the storefront.");
  const data = await smallJson(request);
  const parsed = phone.safeParse(data && typeof data === "object" && "phone" in data ? data.phone : null);
  if (!parsed.success) return engagementResponse(400, "Enter a valid number, such as 0712 345 678.");
  try {
    const response = NextResponse.json({ saved: true }, { headers: { "Cache-Control": "no-store" } });
    response.cookies.set(phoneCookie, sealPhone(parsed.data), {
      httpOnly: true, sameSite: "lax", secure: request.url.startsWith("https:"), path: "/", maxAge: lifetime,
    });
    if (data && typeof data === "object" && "consent" in data && data.consent === true) {
      const number = mobile(parsed.data);
      if (!number) return engagementResponse(400, "Use a Tanzanian mobile number for offers.");
      const db = getDatabase();
      if (!await allowEngagement(db, "subscribe", request, 10, 10)) return engagementResponse(429, "Try again later.");
      await db.subscriber.createMany({ data: [{phone: number}], skipDuplicates: true });
    }
    return response;
  } catch {
    return engagementResponse(503, "Could not save your number. Please try again.");
  }
}
