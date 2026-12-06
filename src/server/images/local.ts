import "server-only";
import { readFile, unlink } from "node:fs/promises";
import { resolve } from "node:path";

const keyPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.webp$/;
const directory = () => resolve(process.cwd(), ".data", "product-images");

export function localImageKey(publicId: string) {
  if (!publicId.startsWith("local/")) return null;
  const key = publicId.slice("local/".length);
  return keyPattern.test(key) ? key : null;
}

function localPath(key: string) {
  if (!keyPattern.test(key)) throw new Error("Invalid image identifier.");
  return resolve(directory(), key);
}

export async function loadLocalPhoto(key: string) {
  try {
    return await readFile(localPath(key));
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") return null;
    throw error;
  }
}

export async function removeLocalPhoto(publicId: string) {
  const key = localImageKey(publicId);
  if (!key) throw new Error("Invalid local image identifier.");
  try {
    await unlink(localPath(key));
  } catch (error) {
    if (!(error && typeof error === "object" && "code" in error && error.code === "ENOENT")) throw error;
  }
}
