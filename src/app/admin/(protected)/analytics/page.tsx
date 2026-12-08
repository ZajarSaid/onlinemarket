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
    <header>
      <h1 className="font-display text-display">Catalog analytics</h1>
      <p className="mt-2 text-muted-foreground">Recorded interactions in the last {days} days, Dar es Salaam time.</p>
    </header>
    <nav aria-label="Date range" className="flex flex-wrap gap-4 text-sm">
      {[7, 30, 90].map((range) => <Link key={range} className="flex min-h-11 items-center underline"
        aria-current={days === range ? "page" : undefined} href={"/admin/analytics?days=" + range}>Last {range} days</Link>)}
    </nav>
    <dl className="grid grid-cols-2 gap-4 border-y border-border py-5 sm:grid-cols-3 xl:grid-cols-4">
      {(Object.keys(eventLabels) as EngagementEventType[]).map((key) => <div key={key}>
        <dt className="text-sm text-muted-foreground">{eventLabels[key]}</dt>
        <dd className="text-2xl font-semibold tabular-nums">{data.totals.get(key) ?? 0}</dd>
      </div>)}
    </dl>
    <section>
      <h2 className="text-lg font-semibold">Daily activity</h2>
      {data.daily.length ? <ul className="mt-3 max-w-2xl divide-y divide-border">
        {data.daily.map((row) => <li key={row.date} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-2 text-sm">
          <time dateTime={row.date}>{row.date}</time>
          <meter min={0} max={highest} value={row.count} aria-hidden="true" className="w-full min-w-0" />
          <span className="text-end tabular-nums">{row.count}</span>
        </li>)}
      </ul> : <p className="mt-2 text-muted-foreground">No activity recorded for this range.</p>}
    </section>
    <section>
      <h2 className="text-lg font-semibold">Most active products</h2>
      {data.topProducts.length ? <div className="max-w-full overflow-x-auto" role="region" aria-label="Most active products table" tabIndex={0}>
        <table className="mt-3 w-full max-w-3xl text-sm">
          <thead><tr className="border-b border-border text-start"><th className="py-2 pe-3 text-start" scope="col">Product</th><th className="px-2 text-end" scope="col">Views</th><th className="px-2 text-end" scope="col">Calls</th><th className="px-2 text-end" scope="col">Total</th></tr></thead>
          <tbody className="divide-y divide-border">
            {data.topProducts.map((product) => <tr key={product.id}>
              <th className="[overflow-wrap:anywhere] py-2 pe-3 text-start font-medium" scope="row">{product.name}</th>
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
