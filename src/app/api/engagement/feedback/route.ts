import { revalidatePath } from "next/cache";
import { getDatabase } from "@/server/db/client";
import { visitorFeedback } from "@/modules/engagement/validation";
import { allowEngagement, engagementResponse, sameOrigin, smallJson } from "@/server/engagement-request";

const accepted = "Thank you. Your feedback has been received.";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return engagementResponse(403, "Submit from the storefront.");
  const parsed = visitorFeedback.safeParse(await smallJson(request));
  if (!parsed.success) {
    return engagementResponse(400, parsed.error.issues[0]?.path[0] === "contact"
      ? "Enter a valid phone number or email, or leave contact blank."
      : "Enter your name and feedback of up to 1,500 characters.");
  }
  const { name, contact, message, requestKey, website } = parsed.data;
  if (website) return engagementResponse(200, accepted);
  try {
    const allowed = await getDatabase().$transaction(async (tx) => {
      if (!await allowEngagement(tx, "feedback", request, 6, 15)) return false;
      await tx.visitorFeedback.createMany({
        data: { name, contact: contact || null, message, requestKey },
        skipDuplicates: true,
      });
      return true;
    });
    if (!allowed) return engagementResponse(429, "Too many messages. Please try again later.");
    revalidatePath("/admin/comments");
    revalidatePath("/admin");
    return engagementResponse(200, accepted);
  } catch {
    return engagementResponse(503, "Could not save feedback. Please try again.");
  }
}
