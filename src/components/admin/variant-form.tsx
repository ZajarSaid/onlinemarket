"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { StoreIcon } from "@/components/storefront/store-icon";
import { SelectField, TextField } from "./fields";

type Variant = {
  id: string; name: string; colourLabel: string; sizeLabel: string | null;
  price: string; availability: string; image: string; hasImage: boolean;
};

export function VariantForm({ productId, variant }: { productId: string; variant?: Variant }) {
  const router = useRouter();
  const title = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [pending, setPending] = useState(false);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const label = variant ? "Edit variant" : "Add variant";
  const image = preview || variant?.image;

  useEffect(() => {
    if (preview) return () => URL.revokeObjectURL(preview);
  }, [preview]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const body = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/admin/variants", { method: "POST", body });
      const { message } = await response.json();
      if (!response.ok) {
        setError(message || "Check the variant details and try again.");
        return;
      }
      setSuccess(message);
      dialog.current?.close();
      router.refresh();
    } catch {
      setError("Unable to confirm the save. Refresh and check your variants.");
    } finally {
      setPending(false);
    }
  }

  return <div className="min-w-0">
    <Button variant={variant ? "outline" : "default"} aria-haspopup="dialog"
      onClick={() => { setSuccess(""); dialog.current?.showModal(); }}>
      {!variant && <StoreIcon name="plus" className="size-4" />}
      {variant ? <>Edit<span className="sr-only"> {variant.name} {variant.sizeLabel}</span></> : label}
    </Button>
    <p role="status" className="text-sm text-success empty:hidden">{success}</p>
    <dialog ref={dialog} aria-labelledby={title} onCancel={(event) => { if (pending) event.preventDefault(); }}
      onClose={(event) => {
        event.currentTarget.querySelector("form")?.reset();
        setPreview("");
        setError("");
      }}
      className="variant-dialog m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl overflow-y-auto overscroll-contain rounded-2xl border border-border bg-raised p-0 text-left text-foreground shadow-2xl backdrop:bg-foreground/50 backdrop:backdrop-blur-sm">
      <form onSubmit={submit} aria-busy={pending}>
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3">
          <h3 id={title} className="text-xl font-bold">{label}</h3>
          <Button variant="secondary" aria-label="Close" disabled={pending} onClick={() => dialog.current?.close()}>
            <span aria-hidden="true" className="text-xl">&times;</span>
          </Button>
        </div>
        <input type="hidden" name="productId" value={productId} />
        {variant && <input type="hidden" name="variantId" value={variant.id} />}
        <fieldset disabled={pending} className="grid min-w-0 gap-4 p-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <TextField label="Variant name" name="name" required maxLength={100} pattern=".*\S.*" defaultValue={variant?.name} />
          </div>
          <TextField label="Colour" name="colourLabel" required maxLength={50} pattern=".*\S.*" defaultValue={variant?.colourLabel} />
          <TextField label="Size" name="sizeLabel" required maxLength={30} pattern=".*\S.*" defaultValue={variant?.sizeLabel ?? ""} />
          <TextField label="Price (TZS)" name="priceOverride" type="number" min="0.01" step="0.01" max="9999999999.99" inputMode="decimal" required defaultValue={variant?.price} />
          <SelectField label="Availability" name="availability" required defaultValue={variant?.availability ?? "AVAILABLE"}>
            <option value="AVAILABLE">Available</option><option value="SOLD_OUT">Sold out</option>
          </SelectField>
          <div className="min-w-0 space-y-3 sm:col-span-2">
            <TextField label={variant?.hasImage ? "Replace photo (optional)" : "Variant photo"} name="photo" type="file"
              required={!variant?.hasImage} accept="image/jpeg,image/png,image/webp" className="max-w-full"
              onChange={(event) => {
                const file = event.target.files?.[0];
                setPreview("");
                setError("");
                if (!file) return;
                if (!file.size || file.size > 3 * 1024 * 1024 || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
                  event.target.value = "";
                  setError("Choose a JPG, PNG or WebP file up to 3 MB.");
                  return;
                }
                setPreview(URL.createObjectURL(file));
              }} />
            <p className="text-xs text-muted-foreground">JPG, PNG or WebP up to 3 MB</p>
            {image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image} alt="Variant preview" className="h-36 w-full rounded-lg bg-muted object-contain" onError={() => {
                if (!preview) return;
                const input = dialog.current?.querySelector<HTMLInputElement>('input[type="file"]');
                if (input) input.value = "";
                setPreview("");
                setError("This photo could not be opened. Choose a different file.");
              }} />
            )}
          </div>
        </fieldset>
        {error && <p role="alert" className="px-5 pb-4 text-sm text-destructive">{error}</p>}
        <div className="flex flex-wrap justify-end gap-3 border-t border-border bg-card p-4">
          <Button variant="outline" disabled={pending} onClick={() => dialog.current?.close()}>Cancel</Button>
          <Button type="submit" disabled={pending}>{pending ? "Saving..." : variant ? "Save changes" : "Add variant"}</Button>
        </div>
      </form>
    </dialog>
  </div>;
}
