"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { StoreIcon } from "@/components/storefront/store-icon";

export function SignOut() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<"ready" | "busy" | "error">("ready");
  const busy = state === "busy";

  async function signOut() {
    setState("busy");
    try {
      const response = await fetch("/api/auth/sign-out", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      if (response.ok) {
        window.location.replace("/admin/login");
        return;
      }
    } catch {
      // Keep the existing page if the server did not confirm sign-out.
    }
    setState("error");
  }

  return (
    <div>
      <Button variant="outline" aria-haspopup="dialog" onClick={() => {
        setState("ready");
        dialog.current?.showModal();
      }}>
        <StoreIcon name="logout" className="size-4" />Sign out
      </Button>
      <dialog ref={dialog} aria-labelledby="sign-out-title" aria-describedby="sign-out-message"
        onCancel={(event) => { if (busy) event.preventDefault(); }}
        className="sign-out-dialog m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto overscroll-contain rounded-2xl border border-border bg-raised text-left text-foreground shadow-2xl backdrop:bg-foreground/50 backdrop:backdrop-blur-sm">
        <div className="space-y-3 bg-linear-to-b from-muted/60 to-transparent p-5 sm:p-6">
          <span className="flex size-12 items-center justify-center rounded-full bg-muted text-primary">
            <StoreIcon name="logout" className="size-6" />
          </span>
          <h2 id="sign-out-title" className="text-xl font-bold">Sign out of your dashboard?</h2>
          <p id="sign-out-message" className="text-sm text-muted-foreground">You’ll need to sign in again to manage your store. Any unsaved changes will be lost.</p>
          {state === "error" && <p role="alert" className="text-sm text-destructive">Sign-out failed. Try again.</p>}
          <div className="grid gap-3 pt-3 sm:grid-cols-2">
            <Button variant="outline" disabled={busy} onClick={() => dialog.current?.close()}>Cancel</Button>
            <Button disabled={busy} onClick={signOut}>{busy ? "Signing out..." : "Sign out"}</Button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
