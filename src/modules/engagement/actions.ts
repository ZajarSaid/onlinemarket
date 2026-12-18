"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireOwner } from "@/server/auth/require-owner";
import { getDatabase } from "@/server/db/client";
import { audit } from "@/modules/catalog/store";


type Result = { success?: string; error?: string };

export async function reviewSubmission(id: string, _previous: Result, form: FormData): Promise<Result> {
  const owner = await requireOwner();
  const parsed = z.object({ id: z.uuid(), state: z.enum(["NEW", "RESOLVED"]) })
    .safeParse({ id, state: form.get("state") });
  if (!parsed.success) return { error: "Check the inquiry status." };
  const { state } = parsed.data;
  try {
    await getDatabase().$transaction(async (tx) => {
      await tx.customerSubmission.update({
        where: { id, kind: "INQUIRY" },
        data: { state, reviewedAt: new Date(), reviewedById: owner.id },
      });
      await audit(tx, owner.id, "submission.reviewed", "submission", id, { state });
    });
    revalidatePath("/", "layout");
    return { success: "Saved." };
  } catch {
    return { error: "Could not update the submission. Try again." };
  }
}

export async function deleteSubmission(id: string, _previous: Result, form: FormData): Promise<Result> {
  const owner = await requireOwner();
  if (!z.uuid().safeParse(id).success || form.get("confirm") !== "on") {
    return { error: "Confirm permanent removal first." };
  }
  try {
    const deleted = await getDatabase().$transaction(async (tx) => {
      const { count } = await tx.customerSubmission.deleteMany({ where: { id, kind: "INQUIRY" } });
      if (count) await audit(tx, owner.id, "submission.removed", "submission", id);
      return Boolean(count);
    });
    if (!deleted) return { error: "That submission is no longer available." };
    revalidatePath("/", "layout");
    return { success: "Removed." };
  } catch {
    return { error: "Could not remove the submission. Try again." };
  }
}

export async function deleteFeedback(id: string, _previous: Result, form: FormData): Promise<Result> {
  const owner = await requireOwner();
  if (!z.uuid().safeParse(id).success || form.get("confirm") !== "on") {
    return { error: "Confirm deletion first." };
  }
  try {
    await getDatabase().$transaction(async (tx) => {
      const row = await tx.visitorFeedback.delete({ where: { id }, select: { legacySubmissionId: true } });
      if (row.legacySubmissionId) {
        // The archived reply cascades with its original comment.
        await tx.customerSubmission.deleteMany({ where: { id: row.legacySubmissionId, kind: "COMMENT" } });
      }
      await audit(tx, owner.id, "feedback.removed", "feedback", id);
    });
    revalidatePath("/admin", "layout");
    return { success: "Feedback deleted." };
  } catch {
    return { error: "Could not delete feedback. Refresh and try again." };
  }
}
