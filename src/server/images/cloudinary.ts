import "server-only";
import { createHash, randomUUID } from "node:crypto";
import sharp from "sharp";
import { z } from "zod";
import { localImageKey } from "./local";

const cloudNameSchema = z.string().regex(/^[a-z0-9-]+$/i);
const folderSchema = z.string().max(190).refine((path) => path.split("/").every(
  (part) => /^[\p{L}\p{N}_. -]+$/u.test(part) && part === part.trim() &&
    part !== "." && part !== ".." && !/^v\d/.test(part),
));
const imageName = /^onlinemarket-[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

export class CloudinaryConfigurationError extends Error {
  constructor() {
    super("Set the individual Cloudinary credentials or a valid API_ENV_VARIABLE connection URL.");
    this.name = "CloudinaryConfigurationError";
  }
}

function credentials() {
  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim();
  const key = process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY?.trim();
  const secret = process.env.CLOUDINARY_API_SECRET?.trim();

  // Explicit credentials take precedence and need no connection URL.
  if (cloud && key && secret) {
    if (!cloudNameSchema.safeParse(cloud).success) throw new CloudinaryConfigurationError();
    return { cloud, key, secret };
  }

  const url = URL.parse(process.env.API_ENV_VARIABLE?.trim() ?? "");
  if (url?.protocol !== "cloudinary:") {
    throw new CloudinaryConfigurationError();
  }

  try {
    return {
      cloud: cloudNameSchema.parse(cloud || url.hostname),
      key: z.string().min(1).parse(key || decodeURIComponent(url.username)),
      secret: z.string().min(1).parse(secret || decodeURIComponent(url.password)),
    };
  } catch {
    throw new CloudinaryConfigurationError();
  }
}

function configuredFolder() {
  return folderSchema.parse(process.env.CLOUDINARY_FOLDER?.trim());
}

export function newPhotoId() {
  return configuredFolder() + "/onlinemarket-" + randomUUID();
}

function scopedPhotoName(publicId: string, folder: string) {
  const prefix = folder + "/";
  const name = publicId.startsWith(prefix) ? publicId.slice(prefix.length) : "";
  if (!imageName.test(name)) throw new Error("Image is outside the OnlineMarket namespace.");
  return name;
}

type Credentials = ReturnType<typeof credentials>;
type FolderMode = "dynamic" | "fixed";
let modeCache: { cloud: string; expires: number; mode: Promise<FolderMode> } | undefined;

async function readFolderMode({ cloud, key, secret }: Credentials) {
  const response = await fetch("https://api.cloudinary.com/v1_1/" + cloud + "/config?settings=true", {
    headers: { Authorization: "Basic " + Buffer.from(key + ":" + secret).toString("base64") },
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error("Could not read Cloudinary folder mode.");
  const config = z.object({ settings: z.object({ folder_mode: z.enum(["dynamic", "fixed"]) }) });
  return config.parse(await response.json()).settings.folder_mode;
}

function folderMode(auth: Credentials) {
  if (modeCache?.cloud === auth.cloud && modeCache.expires > Date.now()) return modeCache.mode;
  const mode = readFolderMode(auth).catch((error: unknown) => {
    if (modeCache?.mode === mode) modeCache = undefined;
    throw error;
  });
  modeCache = { cloud: auth.cloud, expires: Date.now() + 5 * 60_000, mode };
  return mode;
}

async function callCloudinary(auth: Credentials, action: "upload" | "destroy", values: Record<string, string>, image?: Blob) {
  const params = { ...values, timestamp: String(Math.floor(Date.now() / 1000)) };
  const signedValues = Object.entries(params).sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => key + "=" + value).join("&");
  const signature = createHash("sha256").update(signedValues + auth.secret).digest("hex");
  const form = new FormData();
  for (const [key, value] of Object.entries(params)) form.set(key, value);
  form.set("api_key", auth.key);
  form.set("signature", signature);
  if (image) form.set("file", image, "product.webp");

  const response = await fetch("https://api.cloudinary.com/v1_1/" + auth.cloud + "/image/" + action, {
    method: "POST",
    body: form,
    redirect: "error",
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error("Cloudinary " + action + " failed.");
  return response.json() as Promise<unknown>;
}

export async function uploadPhoto(publicId: string, photo: File) {
  const auth = credentials();
  const folder = configuredFolder();
  const name = scopedPhotoName(publicId, folder);
  const image = sharp(Buffer.from(await photo.arrayBuffer()), {
    failOn: "error", limitInputPixels: 25_000_000,
  });
  const metadata = await image.metadata();
  if (!metadata.format || !["jpeg", "png", "webp"].includes(metadata.format) || (metadata.pages ?? 1) > 1) {
    throw new Error("Unsupported image format.");
  }
  const data = await image.rotate().resize({
    width: 1600, height: 1600, fit: "inside", withoutEnlargement: true,
  }).webp({ quality: 82 }).toBuffer();

  const mode = await folderMode(auth);
  const params: Record<string, string> = { overwrite: "false", public_id: name };
  if (mode === "dynamic") {
    params.asset_folder = folder;
    params.public_id_prefix = folder;
  } else {
    params.folder = folder;
  }
  const result = z.object({
    public_id: z.literal(publicId), asset_id: z.string().min(1), secure_url: z.url(),
    version: z.number().int().positive(), format: z.literal("webp"),
    width: z.number().int().positive(), height: z.number().int().positive(),
    asset_folder: z.string().optional(), folder: z.string().optional(),
  }).parse(await callCloudinary(auth, "upload", params, new Blob([data], { type: "image/webp" })));
  const returnedFolder = mode === "dynamic" ? result.asset_folder : result.folder;
  if ((returnedFolder !== undefined && returnedFolder !== folder) || !deliveryUrl(result.secure_url, auth.cloud)) {
    throw new Error("Unexpected Cloudinary upload location.");
  }
  return {
    publicId, assetId: result.asset_id, url: result.secure_url,
    version: result.version, format: result.format, width: result.width, height: result.height,
  };
}

export async function destroyPhoto(publicId: string) {
  scopedPhotoName(publicId, configuredFolder());
  const result = z.object({ result: z.enum(["ok", "not found"]) }).parse(
    await callCloudinary(credentials(), "destroy", { public_id: publicId, invalidate: "true" }),
  );
  return result.result;
}

function deliveryUrl(value: string, cloud: string) {
  const url = URL.parse(value);
  const prefix = "/" + cloud + "/image/upload/";
  return url?.origin === "https://res.cloudinary.com" && url.pathname.startsWith(prefix) ? url : null;
}

export function photoUrl(image: { publicId: string; version: number; url?: string | null }, width = 1000) {
  const key = localImageKey(image.publicId);
  if (key) return "/api/media/" + key;
  const currentCloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() ||
    URL.parse(process.env.API_ENV_VARIABLE?.trim() ?? "")?.hostname;
  const cloud = image.url ? currentCloud : process.env.CLOUDINARY_CLOUD_NAME?.trim() || currentCloud;
  if (!cloud || !cloudNameSchema.safeParse(cloud).success) return "";
  const transform = "f_auto,q_auto,c_limit,w_" + width;
  const prefix = "/" + cloud + "/image/upload/";
  if (image.url) {
    const url = deliveryUrl(image.url, cloud);
    if (!url) return "";
    url.pathname = prefix + transform + "/" + url.pathname.slice(prefix.length);
    return url.href;
  }
  return "https://res.cloudinary.com" + prefix + transform + "/v" + image.version +
    "/" + image.publicId.split("/").map(encodeURIComponent).join("/");
}
