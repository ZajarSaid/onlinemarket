import Link from "next/link";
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

  return <>
    <h1 className="font-display text-display">{isComment ? "Comments" : "Inquiries"}</h1>
    <nav aria-label="Filter submissions" className="my-5 flex flex-wrap gap-4 text-sm">
      <Link href={base} className="flex min-h-11 items-center underline" aria-current={!status ? "page" : undefined}>All</Link>
      {states.map((value) => <Link key={value} className="flex min-h-11 items-center underline"
        href={base + "?state=" + value} aria-current={status === value ? "page" : undefined}>{labels[value]}</Link>)}
    </nav>
    {!submissions.length && <p className="text-muted-foreground">No submissions match this view.</p>}
    <ul className="divide-y divide-border border-y border-border">
      {submissions.slice(0, pageSize).map((item) => <li key={item.id} className="space-y-3 py-5">
        <h2 className="break-words font-semibold">{item.product.name} · {labels[item.state]}</h2>
        <p className="text-sm text-muted-foreground">{dates.format(item.createdAt)}{item.displayName ? " · " + item.displayName : ""}</p>
        <p className="max-w-prose whitespace-pre-wrap break-words">{item.message}</p>
        <details>
          <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold">Private contact and actions</summary>
          <div className="max-w-xl space-y-4 pb-3">
            <p className="break-words text-sm">Private contact: {item.privateName} · {item.phone}</p>
            <CatalogForm action={reviewSubmission.bind(null, item.id)} button="Save review">
              <SelectField name="state" label="Status" defaultValue={item.state}>
                {states.map((value) => <option key={value} value={value}>{labels[value]}</option>)}
              </SelectField>
              {isComment && <>
                <CheckField name="reviewedPublicText">I checked the comment for private contact details.</CheckField>
                <TextAreaField name="reply" label="Public owner reply (optional)" maxLength={1000} defaultValue={item.reply?.message ?? ""} />
              </>}
            </CatalogForm>
            <CatalogForm action={deleteSubmission.bind(null, item.id)} button="Remove submission">
              <CheckField name="confirm" required>Confirm permanent removal</CheckField>
            </CatalogForm>
          </div>
        </details>
      </li>)}
    </ul>
    {(page > 1 || submissions.length > pageSize) && <nav aria-label="Inbox pages" className="mt-5 flex flex-wrap gap-4 text-sm">
      {page > 1 && <Link href={listHref(page - 1)} className="inline-flex min-h-11 items-center underline">Previous page</Link>}
      {submissions.length > pageSize && <Link href={listHref(page + 1)} className="inline-flex min-h-11 items-center underline">Next page</Link>}
    </nav>}
  </>;
}
