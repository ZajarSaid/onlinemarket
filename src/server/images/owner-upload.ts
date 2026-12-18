import "server-only";
import { getOwnerSession } from "@/server/auth/owner";
import { CatalogError } from "@/modules/catalog/store";

const maxPhotoBytes = 3 * 1024 * 1024;
const maxRequestBytes = maxPhotoBytes + 16 * 1024;

export function reply(status: number, message: string) {
  return Response.json({ message }, { status, headers: { "Cache-Control": "no-store" } });
}

async function readForm(request: Request) {
  if (Number(request.headers.get("content-length")) > maxRequestBytes || !request.body) {
    throw new CatalogError("Choose an image under 3 MB.");
  }
  const stream = request.body.getReader();
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await stream.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxRequestBytes) {
        await stream.cancel();
        throw new CatalogError("Choose an image under 3 MB.");
      }
      chunks.push(new Uint8Array(value));
    }
  } finally {
    stream.releaseLock();
  }
  return new Response(new Blob(chunks), {
    headers: { "Content-Type": request.headers.get("content-type") ?? "" },
  }).formData();
}

export async function ownerUpload(request: Request) {
  if (!process.env.BETTER_AUTH_URL || request.headers.get("origin") !== process.env.BETTER_AUTH_URL) {
    return reply(403, "Upload from the owner workspace.");
  }
  const owner = await getOwnerSession(request.headers);
  if (!owner) return reply(401, "Sign in as the owner to upload images.");
  if (!request.headers.get("content-type")?.startsWith("multipart/form-data;")) {
    return reply(415, "Send one image as a multipart upload.");
  }

  let form: FormData;
  try {
    form = await readForm(request);
  } catch (error) {
    return reply(400, error instanceof CatalogError ? error.message : "Could not read the image upload.");
  }
  if (form.getAll("photo").length > 1) return reply(400, "Choose one photo.");
  const file = form.get("photo");
  const photo = file instanceof File && !file.name && !file.size ? null : file;
  if (photo !== null && (!(photo instanceof File) || !photo.size || photo.size > maxPhotoBytes ||
    !["image/jpeg", "image/png", "image/webp"].includes(photo.type))) {
    return reply(400, "Choose a JPG, PNG or WebP image up to 3 MB.");
  }
  return { owner, form, photo };
}
