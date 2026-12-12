import type { ReactNode } from "react";
import Link from "next/link";
import { StoreIcon } from "@/components/storefront/store-icon";
import { cn } from "@/lib/utils";

export function AdminHeading({ title, description, action, back }: { title: string; description?: string; action?: ReactNode; back?: { href: string; label: string } }) {
  return <header className="space-y-3">
    {back && <Link href={back.href} className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-semibold text-primary hover:underline"><StoreIcon name="arrow" className="size-4 rotate-180" />{back.label}</Link>}
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-0"><h1 className="font-display text-display font-bold [overflow-wrap:anywhere]">{title}</h1>
        {description && <p className="mt-2 max-w-prose text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  </header>;
}

export function StatusBadge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "success" | "warning" | "danger" }) {
  return <span className={cn("inline-flex max-w-full rounded-md bg-muted px-2.5 py-1 text-xs font-semibold [overflow-wrap:anywhere]",
    { neutral: "text-primary-hover", success: "text-success", warning: "text-warning", danger: "text-destructive" }[tone])}>{children}</span>;
}

export function EmptyPanel({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return <div className="surface-card flex flex-col items-center gap-3 p-6 text-center sm:p-10">
    <span className="flex size-12 items-center justify-center rounded-lg bg-muted text-primary"><StoreIcon name="inbox" className="size-6" /></span>
    <p className="font-semibold">{title}</p>
    {description && <p className="max-w-prose text-sm text-muted-foreground">{description}</p>}
    {action}
  </div>;
}
