"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function PhoneForm() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const phone = new FormData(event.currentTarget).get("phone");
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/engagement/phone", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone }),
      });
      if (!response.ok) {
        setError((await response.json()).message);
        return;
      }
      const params = new URLSearchParams(window.location.search);
      const slug = params.get("product");
      window.location.assign(slug && /^[a-z0-9-]+$/.test(slug)
        ? "/products/" + slug + "#inquiry"
        : "/store");
    } catch {
      setError("Could not save your number. Try again.");
    } finally {
      setPending(false);
    }
  }

  return <form method="post" onSubmit={save} className="grid gap-3">
    <label htmlFor="welcome-phone" className="text-sm font-semibold">Phone number</label>
    <Input id="welcome-phone" name="phone" type="tel" autoComplete="tel" required maxLength={25}
      aria-describedby="phone-note" placeholder="0712 345 678" />
    <p id="phone-note" className="text-sm text-muted-foreground">This browser remembers your number for 30 days. The owner receives it when you send a message. No promotional sign-up.</p>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save number and continue"}</Button>
  </form>;
}
