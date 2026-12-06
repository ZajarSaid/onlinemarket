"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireOwner } from "@/server/auth/require-owner";
import { getDatabase } from "@/server/db/client";
import { audit } from "@/modules/catalog/store";
import { hasPublicContact } from "./validation";

type Result = { success?: string; error?: string };

export async function reviewSubmission(id: string, _previous: Result, form: FormData): Promise<Result> {
  const owner = await requireOwner();
  const parsed = z.object({
    id: z.uuid(),
    state: z.enum(["PENDING", "APPROVED", "HIDDEN", "NEW", "RESOLVED"]),
    reply: z.string().trim().max(1000),
  }).safeParse({ id, state: form.get("state"), reply: form.get("reply") ?? "" });
  if (!parsed.success) return { error: "Check the status and reply length." };
  const { state, reply } = parsed.data;
  if (hasPublicContact(reply)) return { error: "Keep customer contact information out of the public reply." };
  if (state === "APPROVED" && form.get("reviewedPublicText") !== "on") {
    return { error: "Confirm that the comment contains no private contact details." };
  }

  try {
    const saved = await getDatabase().$transaction(async (tx) => {
      const submission = await tx.customerSubmission.findUnique({
        where: { id },
        select: { kind: true, displayName: true, message: true },
      });
      if (!submission) return false;
      const isComment = submission.kind === "COMMENT";
      if (isComment !== (state === "PENDING" || state === "APPROVED" || state === "HIDDEN")) return false;
      if (state === "APPROVED" && (hasPublicContact(submission.displayName ?? "") || hasPublicContact(submission.message))) return false;

      await tx.customerSubmission.update({
        where: { id },
        data: { state, reviewedAt: new Date(), reviewedById: owner.id },
      });
      if (isComment) {
        if (reply) {
          await tx.commentReply.upsert({
            where: { submissionId: id },
            create: { submissionId: id, ownerId: owner.id, message: reply },
            update: { ownerId: owner.id, message: reply },
          });
        } else {
          await tx.commentReply.deleteMany({ where: { submissionId: id } });
        }
      }
      await audit(tx, owner.id, "submission.reviewed", "submission", id, { state });
      return true;
    });

    if (!saved) return { error: "This submission cannot be saved with that status." };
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
      const { count } = await tx.customerSubmission.deleteMany({ where: { id } });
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
