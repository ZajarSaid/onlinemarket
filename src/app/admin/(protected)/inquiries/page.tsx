import { SubmissionInbox } from "@/components/admin/submission-inbox";

export default async function InquiriesPage({ searchParams }: {
  searchParams: Promise<{ page?: string; state?: string }>;
}) {
  return <SubmissionInbox kind="INQUIRY" query={await searchParams} />;
}
