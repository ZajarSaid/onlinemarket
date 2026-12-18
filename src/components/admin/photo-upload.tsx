"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { StoreIcon } from "@/components/storefront/store-icon";
import { TextField } from "./fields";

type PhotoUploadProps = { productId: string; imageId?: string; disabled?: boolean };

export function PhotoUpload({ productId, imageId, disabled }: PhotoUploadProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const [pending, setPending] = useState(false);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const router = useRouter();
  const label = imageId ? "Replace photo" : "Add photo";

  useEffect(() => {
    if (preview) return () => URL.revokeObjectURL(preview);
  }, [preview]);

  function selectFile(file?: File) {
    setPreview("");
    setError("");
    if (!file) return;
    if (!file.size || file.size > 3 * 1024 * 1024 || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Choose a JPG, PNG or WebP file up to 3 MB.");
      return;
    }
    setPreview(URL.createObjectURL(file));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || !preview) return;
    const body = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/admin/product-images", { method: "POST", body });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.message) {
        setError(result?.message ?? "Could not save the photo. Try again.");
        return;
      }
      setSuccess(result.message);
      dialog.current?.close();
      router.refresh();
    } catch {
      setError("Network error. Try uploading again.");
    } finally {
      setPending(false);
    }
  }

  return <div className="min-w-0">
    <Button disabled={disabled} variant={imageId ? "outline" : "default"} aria-haspopup="dialog"
      className={imageId ? "w-full sm:w-auto" : undefined}
      onClick={() => { setSuccess(""); dialog.current?.showModal(); }}>
      {!imageId && <StoreIcon name="plus" className="size-4" />}{label}
    </Button>
    <p role="status" className="text-sm text-success empty:hidden">{success}</p>
    <dialog ref={dialog} aria-labelledby={title} onCancel={(event) => { if (pending) event.preventDefault(); }}
      onClose={(event) => { event.currentTarget.querySelector("form")?.reset(); selectFile(); }}
      className="photo-dialog m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto overscroll-contain rounded-2xl border border-border bg-raised p-0 text-left text-foreground shadow-2xl backdrop:bg-foreground/50 backdrop:backdrop-blur-sm">
      <form onSubmit={submit} aria-busy={pending} className="space-y-5 p-5 sm:p-6">
        <h3 id={title} className="text-xl font-bold">{label}</h3>
        <input type="hidden" name="productId" value={productId} />
        {imageId && <input type="hidden" name="imageId" value={imageId} />}
        <TextField label="Photo (JPG, PNG or WebP, up to 3 MB)" name="photo" type="file" required disabled={pending}
          accept="image/jpeg,image/png,image/webp" onChange={(event) => selectFile(event.target.files?.[0])}
          className="min-w-0 max-w-full file:me-2 file:rounded-md file:bg-muted file:px-2 file:py-1 file:font-semibold file:text-primary" />
        {preview && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="Selected photo preview" className="max-h-[35dvh] w-full rounded-lg bg-muted object-contain"
            onError={() => { setPreview(""); setError("Unable to preview this file. Choose a different photo."); }} />
        )}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="outline" disabled={pending} onClick={() => dialog.current?.close()}>Cancel</Button>
          <Button type="submit" disabled={pending || !preview}>{pending ? "Uploading..." : imageId ? "Replace photo" : "Upload photo"}</Button>
        </div>
      </form>
    </dialog>
  </div>;
}
