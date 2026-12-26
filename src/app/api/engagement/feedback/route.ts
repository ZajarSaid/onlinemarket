import { engagementResponse } from "@/server/engagement-request";

// Older storefront tabs must not create messages outside the inquiry inbox.
export function POST() {
  return engagementResponse(410, "Open a product to send a private inquiry.");
}
