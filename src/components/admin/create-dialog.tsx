"use client";

import { useId, useRef, useState, useTransition, type ReactNode } from "react";
import Link from "next/link";
import { StoreIcon } from "@/components/storefront/store-icon";
import { Button } from "@/components/ui/button";

type Save = (state: object, form: FormData) => Promise<{ error?: string; createdId?: string }>;
type Props = { children: ReactNode; action: Save } & (
  | { item: "category" }
  | { item: "product"; firstCategory: ReactNode; categoryAction: Save }
);

export function CreateDialog(props: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [created, setCreated] = useState("");
  const prerequisite = props.item === "product" && props.firstCategory != null;
  const product = props.item === "product" && !prerequisite;
  const label = product ? "Add product" : "Add category";

  function submit(form: HTMLFormElement) {
    if (pending) return;
    const data = new FormData(form);
    const save = prerequisite ? props.categoryAction : props.action;
    setError("");
    startTransition(async () => {
      try {
        const result = await save({}, data);
        if (!result.createdId) {
          setError(result.error || "Could not save. Please try again.");
          return;
        }
        // Revalidation supplies the first category and switches the open dialog to product fields.
        if (prerequisite) return;
        setCreated(result.createdId);
        dialog.current?.close();
      } catch {
        setError("Could not confirm the save. Check your list before trying again.");
      }
    });
  }

  return <div>
    <Button aria-haspopup="dialog" onClick={() => {
      setCreated("");
      setError("");
      dialog.current?.querySelector("form")?.reset();
      dialog.current?.showModal();
    }}>
      <StoreIcon name="plus" className="size-4" />Add {props.item}
    </Button>
    {created && <p role="status" className="mt-2 text-sm font-semibold text-success">
      {props.item === "product" ? <>Draft saved. <Link className="underline" href={"/admin/products/" + created + "/edit"}>Manage photos and variants</Link></> : "Category created."}
    </p>}
    <dialog ref={dialog} aria-labelledby={title} onCancel={(event) => { if (pending) event.preventDefault(); }}
      className="create-dialog m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl overflow-y-auto overscroll-contain rounded-2xl border border-border bg-raised text-left text-foreground shadow-2xl backdrop:bg-foreground/50 backdrop:backdrop-blur-sm">
      <div className="bg-linear-to-b from-muted/60 to-transparent p-5 sm:p-6">
        <h2 id={title} className="flex items-center gap-3 text-xl font-bold">
          <span className="rounded-lg bg-muted p-2 text-primary"><StoreIcon name={product ? "bag" : "tag"} className="size-6" /></span>
          {label}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground" aria-live="polite">
          {prerequisite ? "Create your first category to continue adding a product." : product
            ? "Save a draft, then add photos and variants before publishing."
            : "Choose a name and decide whether customers can see this category."}
        </p>
      </div>
      <form key={label} aria-busy={pending} className="space-y-4 px-5 pb-5 sm:px-6 sm:pb-6"
        onSubmit={(event) => { event.preventDefault(); submit(event.currentTarget); }}>
        <fieldset className="min-w-0 space-y-4" disabled={pending}>
          {prerequisite ? props.firstCategory : props.children}
        </fieldset>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <div className="grid gap-3 border-t border-border pt-4 sm:grid-cols-2">
          <Button variant="outline" disabled={pending} onClick={() => dialog.current?.close()}>Cancel</Button>
          <Button type="submit" disabled={pending}>{pending ? "Saving..." : product ? "Create draft" : "Create category"}</Button>
        </div>
      </form>
    </dialog>
  </div>;
}
