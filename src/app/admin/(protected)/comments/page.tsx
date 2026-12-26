import { redirect } from "next/navigation";
import { requireOwner } from "@/server/auth/require-owner";

export default async function CommentsPage() {
  await requireOwner();
  redirect("/admin/inquiries?earlier=1#earlier");
}
