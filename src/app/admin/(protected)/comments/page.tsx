import Link from "next/link";
import { CatalogForm } from "@/components/admin/catalog-form";
import { AdminHeading, EmptyPanel } from "@/components/admin/presentation";
import { deleteFeedback } from "@/modules/engagement/actions";
import { requireOwner } from "@/server/auth/require-owner";
import { getDatabase } from "@/server/db/client";

const pageSize = 20;
const dates = new Intl.DateTimeFormat("en-TZ", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Dar_es_Salaam" });

export default async function CommentsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  await requireOwner();
  const { page: value } = await searchParams;
  const page = /^[1-9]\d{0,4}$/.test(value ?? "") ? Number(value) : 1;
  const entries = await getDatabase().visitorFeedback.findMany({
    select: { id: true, name: true, contact: true, message: true, createdAt: true },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * pageSize, take: pageSize + 1,
  });
  return <div className="space-y-5">
    <AdminHeading title="Comments" description="Private feedback from your visitors. Only you can read these messages." />
    {!entries.length && <EmptyPanel title={page === 1 ? "No feedback yet" : "No more messages"} description={page === 1 ? "New feedback will appear here." : "Return to the previous page to see earlier entries."} />}
    <ul className="space-y-4">
      {entries.slice(0, pageSize).map((item) => <li key={item.id} className="surface-card space-y-4 p-4 [overflow-wrap:anywhere] sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-bold">{item.name}</h2>
            {item.contact && <p className="text-sm text-muted-foreground">{item.contact}</p>}
          </div>
          <time className="text-sm text-muted-foreground" dateTime={item.createdAt.toISOString()}>{dates.format(item.createdAt)}</time>
        </div>
        <p className="max-w-prose whitespace-pre-wrap">{item.message}</p>
        <CatalogForm action={deleteFeedback.bind(null, item.id)} button="Delete feedback" variant="destructive"
          confirmation={`The message from ${item.name} on ${dates.format(item.createdAt)}, its contact details and any archived reply will be deleted.`} />
      </li>)}
    </ul>
    {(page > 1 || entries.length > pageSize) && <nav aria-label="Feedback pages" className="flex flex-wrap justify-center gap-5 font-semibold text-primary">
      {page > 1 && <Link className="inline-flex min-h-11 items-center" href={"/admin/comments?page=" + (page - 1)}>Previous page</Link>}
      {entries.length > pageSize && <Link className="inline-flex min-h-11 items-center" href={"/admin/comments?page=" + (page + 1)}>Next page</Link>}
    </nav>}
  </div>;
}
