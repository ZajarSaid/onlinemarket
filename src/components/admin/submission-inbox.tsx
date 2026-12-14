import Link from "next/link";
import { AdminHeading, EmptyPanel, StatusBadge } from "./presentation";
import { StoreIcon } from "@/components/storefront/store-icon";
import { getDatabase } from "@/server/db/client";
import { requireOwner } from "@/server/auth/require-owner";
import { deleteSubmission, reviewSubmission } from "@/modules/engagement/actions";
import { CatalogForm } from "./catalog-form";
import { CheckField, SelectField, TextAreaField } from "./fields";

const pageSize = 20;
export const inquiryStates = ["NEW", "RESOLVED"] as const;
export const commentStates = ["PENDING", "APPROVED", "HIDDEN"] as const;
const labels = { NEW: "New", RESOLVED: "Resolved", PENDING: "Pending", APPROVED: "Approved", HIDDEN: "Hidden" };

export async function SubmissionInbox({ kind, query }: { kind: "COMMENT" | "INQUIRY"; query: { page?: string; state?: string } }) {
  await requireOwner();
  const isComment = kind === "COMMENT";
  const states = isComment ? commentStates : inquiryStates;
  const status = states.find((value) => value === query.state);
  const page = /^\d{1,5}$/.test(query.page ?? "") ? Math.max(1, Number(query.page)) : 1;
  const base = isComment ? "/admin/comments" : "/admin/inquiries";
  const listHref = (pageNumber: number) => base + "?" + new URLSearchParams({
    page: String(pageNumber),
    ...(status ? { state: status } : {}),
  });
  const submissions = await getDatabase().customerSubmission.findMany({
    where: { kind, state: status },
    select: {
      id: true, privateName: true, phone: true, displayName: true, state: true, message: true, createdAt: true,
      product: { select: { name: true } },
      reply: { select: { message: true } },
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * pageSize,
    take: pageSize + 1,
  });
  const dates = new Intl.DateTimeFormat("en-TZ", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Dar_es_Salaam" });

  return <div className="space-y-5">
    <AdminHeading title={isComment ? "Comments" : "Inquiries"} description={isComment ? "Review public comments, check for private details and reply." : "Review private customer messages and mark follow-ups resolved."} />
    <nav aria-label="Filter submissions" className="surface-card flex flex-wrap gap-2 p-3 text-sm">
      <Link href={base} className={"inline-flex min-h-11 items-center rounded-md px-4 font-semibold " + (!status ? "bg-primary text-primary-foreground" : "text-primary hover:bg-muted")} aria-current={!status ? "page" : undefined}>All</Link>
      {states.map((value) => <Link key={value} className={"inline-flex min-h-11 items-center rounded-md px-4 font-semibold " + (status === value ? "bg-primary text-primary-foreground" : "text-primary hover:bg-muted")}
        href={base + "?state=" + value} aria-current={status === value ? "page" : undefined}>{labels[value]}</Link>)}
    </nav>
    {!submissions.length && <EmptyPanel title="No submissions match this view" description="New messages appear here when customers contact the store." action={status ? <Link href={base} className="inline-flex min-h-11 items-center rounded-md font-semibold text-primary underline">View all submissions</Link> : undefined} />}
    <ul className="space-y-4">
      {submissions.slice(0, pageSize).map((item) => <li key={item.id} className="surface-card space-y-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="min-w-0 font-semibold [overflow-wrap:anywhere]">{item.product.name}</h2><StatusBadge tone={item.state === "APPROVED" || item.state === "RESOLVED" ? "success" : item.state === "NEW" || item.state === "PENDING" ? "warning" : "neutral"}>{labels[item.state]}</StatusBadge></div>
        <p className="text-sm text-muted-foreground">{dates.format(item.createdAt)}{item.displayName ? " · " + item.displayName : ""}</p>
        <p className="max-w-prose whitespace-pre-wrap break-words">{item.message}</p>
        <details className="group rounded-lg border border-border bg-raised px-3 sm:px-4">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-md py-2 text-sm font-semibold"><span className="flex items-center gap-2"><StoreIcon name="lock" className="size-4 shrink-0 text-primary" />Private contact and actions</span><StoreIcon name="chevron" className="size-4 shrink-0 group-open:rotate-180" /></summary>
          <div className="max-w-xl space-y-4 border-t border-border pb-4 pt-4">
            <p className="rounded-md bg-muted p-3 text-sm [overflow-wrap:anywhere]">Private contact: {item.privateName} · {item.phone}</p>
            <CatalogForm action={reviewSubmission.bind(null, item.id)} button={isComment ? "Save review" : item.state === "NEW" ? "Mark as resolved" : "Reopen inquiry"}>
              {isComment ? <SelectField name="state" label="Status" defaultValue={item.state}>
                {states.map((value) => <option key={value} value={value}>{labels[value]}</option>)}
              </SelectField> : <input type="hidden" name="state" value={item.state === "NEW" ? "RESOLVED" : "NEW"} />}
              {isComment && <>
                <CheckField name="reviewedPublicText">I checked the comment for private contact details.</CheckField>
                <TextAreaField name="reply" label="Public owner reply (optional)" maxLength={1000} defaultValue={item.reply?.message ?? ""} />
              </>}
            </CatalogForm>
            <CatalogForm action={deleteSubmission.bind(null, item.id)} button={isComment ? "Delete comment" : "Delete inquiry"} confirmation={isComment ? "Permanently delete this comment and any reply?" : "Permanently delete this inquiry and its contact details?"} variant="destructive" className="space-y-3 border-t border-border pt-3" />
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
