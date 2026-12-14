"use client";

import { startTransition, useActionState, useId, useRef, type ReactNode } from "react";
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
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  function submit(form: FormData) {
    startTransition(() => dispatch(form));
  }

  return (
    <form action={dispatch} className={className} aria-busy={pending} onSubmit={(event) => {
      event.preventDefault();
      if (pending) return;
      if (confirmation) {
        dialog.current?.showModal();
        return;
      }
      submit(new FormData(event.currentTarget));
    }}>
      {children}
      <div className="flex flex-wrap items-center gap-3">
        <Button aria-haspopup={confirmation ? "dialog" : undefined} type="submit" variant={variant} className="w-full sm:w-auto" disabled={pending}>{pending ? "Saving…" : button}</Button>
        {result.error && <p role="alert" className="rounded-md bg-muted p-3 text-sm text-destructive">{result.error}</p>}
        {result.success && <p role="status" className="rounded-md bg-muted p-3 text-sm text-success">{result.success}</p>}
      </div>
      {confirmation && (
        <dialog
          ref={dialog}
          aria-labelledby={id + "-title"}
          aria-describedby={id + "-message"}
          className="delete-dialog m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto overscroll-contain rounded-2xl border border-border bg-raised p-0 text-left text-foreground shadow-2xl backdrop:bg-foreground/50 backdrop:backdrop-blur-sm"
        >
          <div className="space-y-3 bg-linear-to-b from-muted/60 to-transparent p-5 sm:p-6">
            <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive ring-1 ring-inset ring-destructive/15">
              <svg aria-hidden="true" className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 6h18M9 6V3h6v3M5 6l1 14a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1l1-14M10 10v7m4-7v7" />
              </svg>
            </span>
            <h2 id={id + "-title"} className="text-xl font-bold tracking-tight text-primary-hover">{button}?</h2>
            <p id={id + "-message"} className="text-sm leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">{confirmation} This cannot be undone.</p>
          </div>
          <div className="flex flex-wrap justify-end gap-3 border-t border-border bg-card p-5 sm:px-6">
            <Button variant="outline" className="grow sm:grow-0" onClick={() => dialog.current?.close()}>Cancel</Button>
            <Button variant="destructive" className="grow sm:grow-0" disabled={pending} onClick={(event) => {
              if (pending || !dialog.current?.open) return;
              const form = new FormData(event.currentTarget.form!);
              form.set("confirm", "on");
              dialog.current.close();
              submit(form);
            }}>{button}</Button>
          </div>
        </dialog>
      )}
    </form>
  );
}
