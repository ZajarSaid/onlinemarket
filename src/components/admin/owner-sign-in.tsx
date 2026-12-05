"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function OwnerSignIn() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setError("");
    setBusy(true);

    try {
      const response = await fetch("/api/auth/sign-in/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });

      if (response.ok) {
        window.location.replace("/admin");
        return;
      }

      if (response.status === 429) {
        setError("Too many attempts. Wait a minute before trying again.");
      } else if (response.status >= 500) {
        setError("Sign-in is temporarily unavailable. Try again later.");
      } else {
        setError("Check your email and password.");
      }
    } catch {
      setError("We couldn’t complete the request. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-7 space-y-5" aria-busy={busy}>
      <label className="block space-y-2">
        <span className="block text-sm font-semibold">Email</span>
        <Input type="email" name="email" autoComplete="username" required maxLength={254} />
      </label>
      <label className="block space-y-2">
        <span className="block text-sm font-semibold">Password</span>
        <Input type="password" name="password" autoComplete="current-password" required maxLength={128} />
      </label>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</Button>
    </form>
  );
}
