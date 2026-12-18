import Link from "next/link";
import { AdminHeading, EmptyPanel, StatusBadge } from "./presentation";
import { StoreIcon } from "@/components/storefront/store-icon";
import { getDatabase } from "@/server/db/client";
import { requireOwner } from "@/server/auth/require-owner";
import { deleteSubmission, reviewSubmission } from "@/modules/engagement/actions";
import { CatalogForm } from "./catalog-form";

const pageSize = 20;
const states = ["NEW", "RESOLVED"] as const;

export async function SubmissionInbox({ query }: { query: { page?: string; state?: string } }) {
  await requireOwner();
  const status = states.find((value) => value === query.state);
  const page = /^\d{1,5}$/.test(query.page ?? "") ? Math.max(1, Number(query.page)) : 1;
  const base = "/admin/inquiries";
  const listHref = (pageNumber: number) => base + "?" + new URLSearchParams({
    page: String(pageNumber),
    ...(status ? { state: status } : {}),
  });
  const submissions = await getDatabase().customerSubmission.findMany({
    where: { kind: "INQUIRY", state: status },
    select: {
      id: true, privateName: true, phone: true, state: true, message: true, createdAt: true,
      product: { select: { name: true } },
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * pageSize,
    take: pageSize + 1,
  });
  const dates = new Intl.DateTimeFormat("en-TZ", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Dar_es_Salaam" });

  return <div className="space-y-5">
    <AdminHeading title="Inquiries" description="Review private customer messages and mark follow-ups resolved." />
    <nav aria-label="Filter submissions" className="surface-card flex flex-wrap gap-2 p-3 text-sm">
      <Link href={base} className={"inline-flex min-h-11 items-center rounded-md px-4 font-semibold " + (!status ? "bg-primary text-primary-foreground" : "text-primary hover:bg-muted")} aria-current={!status ? "page" : undefined}>All</Link>
      {states.map((value) => <Link key={value} className={"inline-flex min-h-11 items-center rounded-md px-4 font-semibold " + (status === value ? "bg-primary text-primary-foreground" : "text-primary hover:bg-muted")}
        href={base + "?state=" + value} aria-current={status === value ? "page" : undefined}>{value === "NEW" ? "New" : "Resolved"}</Link>)}
    </nav>
    {!submissions.length && <EmptyPanel title="No submissions match this view" description="New messages appear here when customers contact the store." action={status ? <Link href={base} className="inline-flex min-h-11 items-center rounded-md font-semibold text-primary underline">View all submissions</Link> : undefined} />}
    <ul className="space-y-4">
      {submissions.slice(0, pageSize).map((item) => <li key={item.id} className="surface-card space-y-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="min-w-0 font-semibold [overflow-wrap:anywhere]">{item.product?.name}</h2><StatusBadge tone={item.state === "RESOLVED" ? "success" : "warning"}>{item.state === "RESOLVED" ? "Resolved" : "New"}</StatusBadge></div>
        <p className="text-sm text-muted-foreground">{dates.format(item.createdAt)}</p>
        <p className="max-w-prose whitespace-pre-wrap break-words">{item.message}</p>
        <details className="group rounded-lg border border-border bg-raised px-3 sm:px-4">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-md py-2 text-sm font-semibold"><span className="flex items-center gap-2"><StoreIcon name="lock" className="size-4 shrink-0 text-primary" />Private contact and actions</span><StoreIcon name="chevron" className="size-4 shrink-0 group-open:rotate-180" /></summary>
          <div className="max-w-xl space-y-4 border-t border-border pb-4 pt-4">
            <p className="rounded-md bg-muted p-3 text-sm [overflow-wrap:anywhere]">Private contact: {item.privateName} · {item.phone}</p>
            <CatalogForm action={reviewSubmission.bind(null, item.id)} button={item.state === "NEW" ? "Mark as resolved" : "Reopen inquiry"}>
              <input type="hidden" name="state" value={item.state === "NEW" ? "RESOLVED" : "NEW"} />
            </CatalogForm>
            <CatalogForm action={deleteSubmission.bind(null, item.id)} button="Delete inquiry" confirmation="This inquiry and its contact details will be deleted." variant="destructive" className="space-y-3 border-t border-border pt-3" />
          </div>
        </details>
      </li>)}
    </ul>
    {(page > 1 || submissions.length > pageSize) && <nav aria-label="Inbox pages" className="surface-card flex flex-wrap items-center justify-center gap-4 p-3 text-sm">
      {page > 1 && <Link href={listHref(page - 1)} className="inline-flex min-h-11 items-center rounded-md border border-input bg-raised px-3 font-semibold text-primary hover:bg-muted">Previous page</Link>}
      {submissions.length > pageSize && <Link href={listHref(page + 1)} className="inline-flex min-h-11 items-center rounded-md border border-input bg-raised px-3 font-semibold text-primary hover:bg-muted">Next page</Link>}
    </nav>}
  </div>;
}
