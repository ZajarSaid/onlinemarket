"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { TextField } from "./fields";

type PhotoUploadProps = { productId: string; imageId?: string };

export function PhotoUpload({ productId, imageId }: PhotoUploadProps) {
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<{ text: string; success: boolean }>();
  const router = useRouter();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    setPending(true);
    setResult(undefined);
    try {
      const response = await fetch("/api/admin/product-images", { method: "POST", body: new FormData(form) });
      const body = await response.json().catch(() => null);
      setResult({ text: body?.message ?? "Could not upload the photo. Check its size and try again.", success: response.ok });
      if (response.ok) {
        form.reset();
        router.refresh();
      }
    } catch {
      setResult({ text: "Network error. Try uploading again.", success: false });
    } finally {
      setPending(false);
    }
  }

  return <form onSubmit={submit} className="space-y-4" aria-busy={pending}>
    <input type="hidden" name="productId" value={productId} />
    {imageId && <input type="hidden" name="imageId" value={imageId} />}
    <TextField label={(imageId ? "Replacement photo" : "Photo") + " (JPG, PNG or WebP, up to 3 MB)"} name="photo" className="min-w-0 max-w-full file:me-2 file:rounded-md file:bg-muted file:px-2 file:py-1 file:font-semibold file:text-primary" type="file" accept="image/jpeg,image/png,image/webp" required />
    {!imageId && <TextField label="Image description" name="alt" maxLength={200} required />}
    <Button type="submit" className="w-full sm:w-auto" disabled={pending}>{pending ? "Uploading…" : imageId ? "Replace photo" : "Add photo"}</Button>
    {result && <p className={"rounded-md bg-muted p-3 text-sm " + (result.success ? "text-success" : "text-destructive")} role={result.success ? "status" : "alert"}>{result.text}</p>}
  </form>;
}
