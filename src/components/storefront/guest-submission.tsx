"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { TextField, TextAreaField } from "@/components/admin/fields";
import { StoreIcon } from "./store-icon";

export function GuestSubmission({ productSlug, canPost }: { productSlug: string; canPost: boolean }) {
  const [expired, setExpired] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState(false);
  const requestKey = useRef<string | null>(null);


  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    setPending(true);
    setMessage("");
    try {
      requestKey.current ??= crypto.randomUUID();
      const response = await fetch("/api/engagement/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...Object.fromEntries(form), kind: "INQUIRY", productSlug, requestKey: requestKey.current }),
      });
      const data = await response.json();
      if (response.status === 403) setExpired(true);
      setMessage(data.message);
      setSaved(response.ok);
    } catch {
      setMessage("Could not send your message. Try again.");
    } finally {
      setPending(false);
    }
  }

  const welcome = "/welcome?product=" + encodeURIComponent(productSlug);
  if (!canPost || expired) return <div id="inquiry" className="surface-card space-y-3 p-4">
    <p>{expired ? "Please add your number again." : "Add your phone number to send a private inquiry."}</p>
    <Link href={welcome} className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 font-semibold text-primary-foreground">Add phone number</Link>
  </div>;

  const content = saved ? <p role="status" className="mb-4 flex items-center gap-2 rounded-md bg-muted p-3 text-sm font-medium text-success">
      <StoreIcon name="check" className="size-5 shrink-0" />
      Thanks. The owner received your inquiry.
    </p> : <form onSubmit={submit} onChange={() => { requestKey.current = null; }} aria-busy={pending} className="space-y-4 border-t border-border pb-5 pt-4">
      <fieldset disabled={pending} className="min-w-0 space-y-4">
        <TextField label="Your name (private)" name="privateName" autoComplete="name" required maxLength={100} />
        <TextAreaField label="Question or message (private)" name="message" required maxLength={1500} />
        <div hidden aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>
      </fieldset>
      <p className="rounded-lg bg-muted p-3 text-sm text-muted-foreground">
        The owner receives your saved number with this message. <Link href={welcome} className="underline">Change number</Link>{" "}
        <Link href="/privacy" className="underline">How we use your information</Link>
      </p>
      <Button type="submit" className="w-full sm:w-auto" disabled={pending}>{pending ? "Sending..." : "Send inquiry"}</Button>
      {message && <p role="alert" className="rounded-md bg-muted p-3 text-sm text-destructive">{message}</p>}
    </form>;

  return <details id="inquiry" className="surface-card group min-w-0 px-4 sm:px-5">
    <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-md py-4"><span className="flex min-w-0 items-center gap-3"><span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-primary"><StoreIcon name="lock" className="size-5" /></span><span className="min-w-0"><span className="block font-semibold">Send a private inquiry</span><span className="block text-sm text-muted-foreground">Only the store owner can read it</span></span></span><StoreIcon name="chevron" className="size-5 shrink-0 text-primary group-open:rotate-180 motion-safe:transition-transform" /></summary>
    {content}
  </details>;
}
