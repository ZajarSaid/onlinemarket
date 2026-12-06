import { SubmissionInbox } from "@/components/admin/submission-inbox";

export default async function CommentsPage({ searchParams }: {
  searchParams: Promise<{ page?: string; state?: string }>;
}) {
  return <SubmissionInbox kind="COMMENT" query={await searchParams} />;
}
