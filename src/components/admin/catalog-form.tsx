"use client";

import { startTransition, useActionState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

type Result = { error?: string; success?: string };

export function CatalogForm({ action, button = "Save changes", children, className = "space-y-4" }: {
  action: (state: Result, form: FormData) => Promise<Result>;
  button?: string;
  children?: ReactNode;
  className?: string;
}) {
  const [result, dispatch, pending] = useActionState(action, {});
  return (
    <form action={dispatch} className={className} onSubmit={(event) => {
      event.preventDefault();
      if (pending) return;
      const form = new FormData(event.currentTarget);
      startTransition(() => dispatch(form));
    }}>
      {children}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" className="w-full sm:w-auto" disabled={pending}>{pending ? "Saving…" : button}</Button>
        {result.error && <p role="alert" className="text-sm text-destructive">{result.error}</p>}
        {result.success && <p role="status" className="text-sm text-success">{result.success}</p>}
      </div>
    </form>
  );
}
