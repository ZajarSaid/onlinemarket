import { EarlierMessages } from "@/components/admin/earlier-messages";
import { SubmissionInbox } from "@/components/admin/submission-inbox";

export default async function InquiriesPage({ searchParams }: {
  searchParams: Promise<{ page?: string; state?: string; earlier?: string }>;
}) {
  const query = await searchParams;
  return <div className="space-y-5">
    <SubmissionInbox query={query} />
    <EarlierMessages value={query.earlier} />
  </div>;
}
