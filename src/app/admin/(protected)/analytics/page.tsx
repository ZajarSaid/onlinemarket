import { AdminHeading } from "@/components/admin/presentation";
import Link from "next/link";
import { requireOwner } from "@/server/auth/require-owner";
import { engagementReport, eventLabels, reportRange } from "@/modules/analytics/report";
import type { EngagementEventType } from "@/generated/prisma/client";

export default async function AnalyticsPage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  await requireOwner();
  const days = reportRange((await searchParams).days);
  const data = await engagementReport(days);
  const highest = Math.max(1, ...data.daily.map((row) => row.count));

  return <div className="space-y-7">
    <AdminHeading title="Catalog analytics" description={`Recorded interactions in the last ${days} days, Dar es Salaam time.`} />
    <nav aria-label="Date range" className="surface-card flex flex-wrap gap-2 p-3 text-sm">
      {[7, 30, 90].map((range) => <Link key={range} className={"inline-flex min-h-11 items-center rounded-md px-4 font-semibold " + (days === range ? "bg-primary text-primary-foreground" : "text-primary hover:bg-muted")}
        aria-current={days === range ? "page" : undefined} href={"/admin/analytics?days=" + range}>Last {range} days</Link>)}
    </nav>
    <dl className="grid grid-cols-1 gap-3 min-[390px]:grid-cols-2 sm:grid-cols-3 xl:grid-cols-4">
      {(Object.keys(eventLabels) as EngagementEventType[]).map((key) => <div key={key} className="surface-card min-w-0 space-y-3 p-4">
        <dt className="text-sm text-muted-foreground">{eventLabels[key]}</dt>
        <dd className="text-3xl font-bold tabular-nums">{data.totals.get(key) ?? 0}</dd>
      </div>)}
      <div className="surface-card min-w-0 space-y-3 p-4">
        <dt className="text-sm text-muted-foreground">New feedback in inbox</dt>
        <dd className="text-3xl font-bold tabular-nums">{data.feedback}</dd>
      </div>
    </dl>
    <section className="surface-card min-w-0 space-y-4 p-4 sm:p-6">
      <h2 className="text-lg font-semibold">Daily activity</h2>
      {data.daily.length ? <ul className="mt-3 divide-y divide-border">
        {data.daily.map((row) => <li key={row.date} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-2 text-sm">
          <time dateTime={row.date}>{row.date}</time>
          <meter min={0} max={highest} value={row.count} aria-hidden="true" className="analytics-meter h-3 w-full min-w-0" />
          <span className="text-end tabular-nums">{row.count}</span>
        </li>)}
      </ul> : <p className="mt-2 text-muted-foreground">No activity recorded for this range.</p>}
    </section>
    <section className="surface-card min-w-0 space-y-4 p-4 sm:p-6">
      <h2 className="text-lg font-semibold">Most active products</h2>
      {data.topProducts.length > 0 && <p className="text-xs text-muted-foreground sm:hidden">Scroll horizontally to see all columns.</p>}
      {data.topProducts.length ? <div className="max-w-full overflow-x-auto" role="region" aria-label="Most active products table" tabIndex={0}>
        <table className="mt-3 w-full min-w-[25rem] text-sm">
          <thead><tr className="border-b border-border bg-muted text-start"><th className="py-3 pe-3 ps-2 text-start" scope="col">Product</th><th className="px-2 text-end" scope="col">Views</th><th className="px-2 text-end" scope="col">Calls</th><th className="px-2 text-end" scope="col">Total</th></tr></thead>
          <tbody className="divide-y divide-border">
            {data.topProducts.map((product) => <tr key={product.id}>
              <th className="[overflow-wrap:anywhere] py-3 pe-3 ps-2 text-start font-medium" scope="row">{product.name}</th>
              <td className="px-2 text-end tabular-nums">{product.views}</td>
              <td className="px-2 text-end tabular-nums">{product.calls}</td>
              <td className="px-2 text-end tabular-nums">{product.count}</td>
            </tr>)}
          </tbody>
        </table>
      </div> : <p className="mt-2 text-muted-foreground">Product activity will appear here after visitors interact with the catalog.</p>}
    </section>
  </div>;
}
