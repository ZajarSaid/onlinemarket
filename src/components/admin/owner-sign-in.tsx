"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StoreIcon } from "@/components/storefront/store-icon";

export function OwnerSignIn() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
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
    <form onSubmit={submit} className="mt-6 space-y-5" aria-busy={busy}>
      <label className="block space-y-2">
        <span className="block text-sm font-semibold">Email</span>
        <span className="relative block"><StoreIcon name="mail" className="pointer-events-none absolute start-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" /><Input type="email" name="email" autoComplete="username" required maxLength={254} className="ps-10" placeholder="you@example.com" /></span>
      </label>
      <div className="space-y-2">
        <label htmlFor="owner-password" className="block text-sm font-semibold">Password</label>
        <div className="relative">
          <StoreIcon name="lock" className="pointer-events-none absolute start-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
          <Input id="owner-password" type={showPassword ? "text" : "password"} name="password" autoComplete="current-password" required maxLength={128} className="ps-10 pe-12" />
          <button type="button" onClick={() => setShowPassword((visible) => !visible)}
            aria-label={showPassword ? "Hide password" : "Show password"} className="absolute inset-y-0 end-0 inline-flex min-w-11 items-center justify-center rounded-md text-muted-foreground hover:text-primary">
            <StoreIcon name={showPassword ? "eye-off" : "eye"} className="size-5" />
          </button>
        </div>
      </div>
      {error && <p role="alert" className="rounded-md bg-muted p-3 text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={busy} className="w-full">{busy ? "Signing in..." : "Sign in"}{!busy && <StoreIcon name="arrow" className="size-4" />}</Button>
    </form>
  );
}
