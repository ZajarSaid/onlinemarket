"use client";

import { startTransition, useActionState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

type Result = { error?: string; success?: string };

export function CatalogForm({ action, button = "Save changes", variant = "default", children, confirmation, className = "space-y-4" }: {
  action: (state: Result, form: FormData) => Promise<Result>;
  confirmation?: string;
  button?: string;
  variant?: "default" | "outline" | "secondary" | "destructive";
  children?: ReactNode;
  className?: string;
}) {
  const [result, dispatch, pending] = useActionState(action, {});
  return (
    <form action={dispatch} className={className} aria-busy={pending} onSubmit={(event) => {
      event.preventDefault();
      if (pending) return;
      const form = new FormData(event.currentTarget);
      if (confirmation) {
        if (!window.confirm(confirmation)) return;
        form.set("confirm", "on");
      }
      startTransition(() => dispatch(form));
    }}>
      {children}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" variant={variant} className="w-full sm:w-auto" disabled={pending}>{pending ? "Saving…" : button}</Button>
        {result.error && <p role="alert" className="rounded-md bg-muted p-3 text-sm text-destructive">{result.error}</p>}
        {result.success && <p role="status" className="rounded-md bg-muted p-3 text-sm text-success">{result.success}</p>}
      </div>
    </form>
  );
}
