import assert from "node:assert/strict";
import { test } from "node:test";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { guestSubmission, clientEvent, visitorFeedback } from "../src/modules/engagement/validation.ts";
import { darReportStart, reportRange } from "../src/modules/analytics/report.ts";
import { loadLocalPhoto, removeLocalPhoto, localImageKey } from "../src/server/images/local.ts";
import { POST as feedback } from "../src/app/api/engagement/feedback/route.ts";
import { POST as submit } from "../src/app/api/engagement/submissions/route.ts";
import { POST as recordEvent } from "../src/app/api/engagement/events/route.ts";
import { GET as readImage } from "../src/app/api/media/[key]/route.ts";

const origin = "http://localhost:3000";
process.env.BETTER_AUTH_URL = origin;
const key = "5adf6932-c8ab-4920-aece-a34a28d92945";
const fixture = {
  productSlug: "bag",
  privateName: "Private Customer",
  phone: "+255 712-345-678",
  message: "Is the bag available?",
  requestKey: key,
};

function post(path, data, from = origin) {
  return new Request(origin + path, { method: "POST", headers: { origin: from, "Content-Type": "application/json" }, body: JSON.stringify(data) });
}

test("inquiries retain phone validation and reject legacy comments", () => {
  const inquiry = guestSubmission.parse({ ...fixture, kind: "INQUIRY", displayName: "Ignored" });
  assert.equal(inquiry.phone, "+255712345678");
  assert.equal(guestSubmission.parse({ ...fixture, kind: "INQUIRY", phone: "0712 345 678" }).phone, inquiry.phone);
  assert.equal("displayName" in inquiry, false);
  assert.equal(guestSubmission.safeParse({ ...fixture, kind: "COMMENT" }).success, false);
  assert.equal(guestSubmission.safeParse({ ...fixture, kind: "COMMENT", displayName: "Zed" }).success, false);
});

test("feedback accepts optional private contact without a product or a public name", async () => {
  const data = { name: "Zed", message: "More sizes please", requestKey: key };
  const path = "/api/engagement/feedback";
  for (const contact of [undefined, "", "0712 345 678", "zed@example.com"]) {
    assert.ok(visitorFeedback.safeParse({ ...data, contact }).success);
  }
  assert.equal(visitorFeedback.parse({ ...data, contact: "0712 345 678" }).contact, "+255712345678");
  for (const invalid of [{ contact: "bad" }, { name: " " }, { message: " " }, { message: "x".repeat(1501) }, { productSlug: "bag" }, { state: "APPROVED" }]) {
    assert.equal((await feedback(post(path, { ...data, ...invalid }))).status, 400);
  }
  assert.equal((await feedback(post(path, data, "https://invalid.example"))).status, 403);
  const decoy = await feedback(post(path, { ...data, website: "bot" }));
  assert.equal(decoy.status, 200);
  assert.equal(decoy.headers.get("cache-control"), "no-store");
  assert.doesNotMatch(await decoy.text(), /Zed|More sizes/);
});

test("events accept supported interactions and discard extra contact and search data", () => {
  const event = clientEvent.parse({ type: "SEARCH", key, phone: "private", q: "private terms" });
  assert.deepEqual(event, { type: "SEARCH", key });
  assert.equal(clientEvent.safeParse({ type: "INQUIRY_SUBMITTED", key }).success, false);
  assert.equal(clientEvent.safeParse({ type: "PRODUCT_VIEW", key }).success, false);
  assert.equal(clientEvent.safeParse({ type: "WHATSAPP_CLICK", key, productSlug: "bag" }).success, false);
});

test("public write routes reject cross-origin, oversized and invalid requests before database access", async () => {
  assert.equal((await submit(post("/api/engagement/submissions", fixture, "https://invalid.example"))).status, 403);
  assert.equal((await recordEvent(post("/api/engagement/events", { type: "EMAIL", key }))).status, 400);
  assert.equal((await submit(post("/api/engagement/submissions", { ...fixture, kind: "INQUIRY", message: "x".repeat(9000) }))).status, 400);
  assert.equal((await submit(post("/api/engagement/submissions", { ...fixture, kind: "COMMENT", displayName: "Customer", message: "Call +255712345678" }))).status, 400);
  assert.equal((await submit(post("/api/engagement/submissions", { ...fixture, kind: "INQUIRY", website: "bot" }))).status, 200);
  const invalidPhone = await submit(post("/api/engagement/submissions", { ...fixture, kind: "INQUIRY", phone: "0712" }));
  assert.equal(invalidPhone.status, 400);
  assert.match((await invalidPhone.json()).message, /Enter a valid phone number/);
});

test("analytics limits date ranges and starts the reporting day at Dar es Salaam midnight", () => {
  assert.equal(reportRange("2"), 30);
  assert.equal(reportRange("7"), 7);
  assert.equal(reportRange("90"), 90);
  assert.equal(darReportStart(7, new Date("2026-12-06T01:30:00Z")).toISOString(), "2026-11-29T21:00:00.000Z");
});

test("existing local photos can be read and removed by their validated key", async () => {
  const publicId = "local/" + randomUUID() + ".webp";
  const localKey = localImageKey(publicId);
  assert.ok(localKey);
  assert.equal(localImageKey("local/../secret.webp"), null);
  const webp = await sharp({ create: { width: 3, height: 2, channels: 3, background: "#aabbcc" } }).webp().toBuffer();
  try {
    const directory = resolve(".data", "product-images");
    await mkdir(directory, { recursive: true });
    await writeFile(resolve(directory, localKey), webp, { flag: "wx" });
    const bytes = await loadLocalPhoto(localKey);
    assert.equal(bytes?.toString("ascii", 8, 12), "WEBP");
    const denied = await readImage(new Request(origin + "/api/media/invalid"), { params: Promise.resolve({ key: "../secret.webp" }) });
    assert.equal(denied.status, 404);
    assert.equal(denied.headers.get("cache-control"), "no-store");
  } finally {
    await removeLocalPhoto(publicId);
  }
  assert.equal(await loadLocalPhoto(localKey), null);
});
