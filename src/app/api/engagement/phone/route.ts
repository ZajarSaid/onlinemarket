import { NextResponse } from "next/server";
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
    return response;
  } catch {
    return engagementResponse(503, "Could not save your number. Please try again.");
  }
}
