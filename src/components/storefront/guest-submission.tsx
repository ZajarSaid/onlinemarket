"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { TextField, TextAreaField } from "@/components/admin/fields";

export function GuestSubmission({ productSlug, kind }: { productSlug: string; kind: "COMMENT" | "INQUIRY" }) {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState(false);
  const requestKey = useRef<string | null>(null);
  const isComment = kind === "COMMENT";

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
        body: JSON.stringify({ ...Object.fromEntries(form), kind, productSlug, requestKey: requestKey.current }),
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

  return <details className="rounded-lg border border-border px-4">
    <summary className="min-h-11 cursor-pointer py-3 font-semibold">{isComment ? "Leave a public comment" : "Send a private inquiry"}</summary>
    {saved ? <p role="status" className="pb-4 text-sm text-success">
      {isComment ? "Thanks. Your comment is waiting for review." : "Thanks. The owner received your inquiry."}
    </p> : <form onSubmit={submit} className="space-y-3 pb-4">
      <TextField label="Your name (private)" name="privateName" autoComplete="name" required maxLength={100} />
      <TextField label="Phone (private)" name="phone" type="tel" autoComplete="tel" placeholder="e.g. 0712 345 678" required maxLength={25} />
      {isComment && <TextField label="Display name (public after approval)" name="displayName" required maxLength={50} />}
      <TextAreaField label={isComment ? "Comment (public after approval)" : "Question or message (private)"} name="message" required maxLength={1500} />
      <div hidden aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>
      <p className="text-sm text-muted-foreground">
        {isComment ? "Keep contact details out of your comment. " : "The owner can use your phone number to follow up. "}
        <Link href="/privacy" className="underline">How we use your information</Link>
      </p>
      <Button type="submit" className="w-full sm:w-auto" disabled={pending}>{pending ? "Sending…" : isComment ? "Submit comment" : "Send inquiry"}</Button>
      {message && <p role="alert" className="text-sm text-destructive">{message}</p>}
    </form>}
  </details>;
}
