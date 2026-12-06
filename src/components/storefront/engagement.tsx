"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

type Event =
  | { type: "PRODUCT_VIEW" | "PHONE_CLICK" | "SHARE"; productSlug: string }
  | { type: "CATEGORY_VIEW"; categorySlug: string }
  | { type: "SEARCH"; categorySlug?: string };

function track(event: Event) {
  if (!globalThis.crypto?.randomUUID) return;
  void fetch("/api/engagement/events", {
    method: "POST",
    keepalive: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...event, key: crypto.randomUUID() }),
  }).catch(() => {});
}

export function TrackView({ type, slug }: { type: "PRODUCT_VIEW" | "CATEGORY_VIEW" | "SEARCH"; slug?: string }) {
  const last = useRef<string | null>(null);
  useEffect(() => {
    const key = type + ":" + (slug ?? "");
    if (last.current === key) return;
    last.current = key;
    if (type === "PRODUCT_VIEW" && slug) track({ type, productSlug: slug });
    if (type === "CATEGORY_VIEW" && slug) track({ type, categorySlug: slug });
    if (type === "SEARCH") track({ type, categorySlug: slug });
  }, [type, slug]);
  return null;
}

export function ProductContact({ productSlug, phone, title, url }: { productSlug: string; phone: string; title: string; url: string }) {
  const [status, setStatus] = useState("");
  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        setStatus("");
      } else {
        await navigator.clipboard.writeText(url);
        setStatus("Product link copied.");
      }
      track({ type: "SHARE", productSlug });
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setStatus("Copy the product URL from your address bar.");
    }
  }
  return <div className="space-y-2">
    <div className="flex flex-wrap items-center gap-3">
      {phone && <a href={"tel:" + phone} onClick={() => track({ type: "PHONE_CLICK", productSlug })}
        className="inline-flex min-h-11 items-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground pointer-fine:hover:bg-primary-hover">Call store</a>}
      <Button variant="outline" onClick={share}>Share product</Button>
    </div>
    {status && <p role="status" className="text-sm text-muted-foreground">{status}</p>}
  </div>;
}
