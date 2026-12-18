"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { TextField, TextAreaField } from "@/components/admin/fields";
import { StoreIcon } from "./store-icon";

type SubmissionProps = { feedback: true; productSlug?: never } | { productSlug: string; feedback?: false };

export function GuestSubmission({ productSlug, feedback }: SubmissionProps) {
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
      const response = await fetch(feedback ? "/api/engagement/feedback" : "/api/engagement/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...Object.fromEntries(form), ...(feedback ? {} : { kind: "INQUIRY", productSlug }), requestKey: requestKey.current }),
      });
      const data = await response.json();
      setMessage(data.message);
      setSaved(response.ok);
    } catch {
      setMessage("Could not send your message. Try again.");
    } finally {
      setPending(false);
    }
  }

  const content = saved ? <p role="status" className="mb-4 flex items-center gap-2 rounded-md bg-muted p-3 text-sm font-medium text-success">
      <StoreIcon name="check" className="size-5 shrink-0" />
      {feedback ? "Thank you. Your feedback has been received." : "Thanks. The owner received your inquiry."}
    </p> : <form onSubmit={submit} onChange={() => { requestKey.current = null; }} aria-busy={pending} className="space-y-4 border-t border-border pb-5 pt-4">
      <fieldset disabled={pending} className="min-w-0 space-y-4">
        {feedback ? <>
          <TextField label="Your name" name="name" autoComplete="name" required maxLength={100} />
          <TextField label="Phone number or email (optional)" name="contact" maxLength={254} />
        </> : <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Your name (private)" name="privateName" autoComplete="name" required maxLength={100} />
          <TextField label="Phone (private)" name="phone" type="tel" autoComplete="tel" placeholder="e.g. 0712 345 678" required maxLength={25} />
        </div>}
        <TextAreaField label={feedback ? "Your feedback" : "Question or message (private)"} name="message" required maxLength={1500} />
        <div hidden aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>
      </fieldset>
      <p className="rounded-lg bg-muted p-3 text-sm text-muted-foreground">
        {feedback ? "Leave contact details if you would like a reply. " : "The owner can use your phone number to follow up. "}
        <Link href="/privacy" className="underline">How we use your information</Link>
      </p>
      <Button type="submit" className="w-full sm:w-auto" disabled={pending}>{pending ? "Sending..." : feedback ? "Send feedback" : "Send inquiry"}</Button>
      {message && <p role="alert" className="rounded-md bg-muted p-3 text-sm text-destructive">{message}</p>}
    </form>;

  if (feedback) return content;
  return <details className="surface-card group min-w-0 px-4 sm:px-5">
    <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-md py-4"><span className="flex min-w-0 items-center gap-3"><span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-primary"><StoreIcon name="lock" className="size-5" /></span><span className="min-w-0"><span className="block font-semibold">Send a private inquiry</span><span className="block text-sm text-muted-foreground">Only the store owner can read it</span></span></span><StoreIcon name="chevron" className="size-5 shrink-0 text-primary group-open:rotate-180 motion-safe:transition-transform" /></summary>
    {content}
  </details>;
}
