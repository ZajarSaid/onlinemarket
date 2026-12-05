"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function SignOut() {
  const [state, setState] = useState<"ready" | "busy" | "error">("ready");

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
      <Button variant="outline" onClick={signOut} disabled={state === "busy"}>Sign out</Button>
      {state === "error" && <p role="alert" className="mt-2 text-sm text-destructive">Sign-out failed. Try again.</p>}
    </div>
  );
}
