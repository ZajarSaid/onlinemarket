import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac, randomUUID } from "node:crypto";
import {
  segments,
  mobile,
  audience,
  outcome,
} from "../src/modules/notifications/rules.ts";
import { phone } from "../src/modules/engagement/validation.ts";
import {
  verified,
  payload,
  dispatch,
} from "../src/modules/notifications/provider.ts";
import { POST as worker } from "../src/app/api/notifications/jobs/route.ts";
import { POST as status } from "../src/app/api/notifications/status/route.ts";
import { enabled } from "../src/modules/notifications/config.ts";
import { retryable } from "../src/modules/notifications/store.ts";

test("mobile consent uses canonical Tanzanian mobile numbers only", () => {
  for (const raw of ["0712 345 678", "+255712345678", "255712345678"])
    assert.equal(mobile(phone.parse(raw)), "+255712345678");
  assert.equal(mobile("+255222222222"), null);
  assert.equal(mobile("+2557123456789"), null);
});
test("selected and recent audiences intersect active members", () => {
  const people = [
    { id: "1", recent: true },
    { id: "2", recent: false },
  ];
  assert.deepEqual(
    audience({ audience: "Selected", selected: ["2", "2", "stopped"] }, people),
    [people[1]],
  );
  assert.deepEqual(audience({ audience: "Recent", selected: [] }, people), [
    people[0],
  ]);
});
test("SMS estimates count extension and UTF-16 units", () => {
  assert.equal(segments("a".repeat(160)), 1);
  assert.equal(segments("^".repeat(81)), 2);
  assert.equal(segments("🙂".repeat(36)), 2);
});
test("no simulated success, ambiguous outcomes are held", async (t) => {
  process.env.NOTIFICATIONS_LIVE = "false";
  assert.equal(enabled("SMS"), false);
  const s = { phone: "+255712345678", stopKey: randomUUID() };
  const d = { message: "See https://example.org", channel: "SMS" };
  assert.match(payload(d, s, "x").get("Body"), /unsubscribe\?key=/);
  const wa = payload(
    { ...d, channel: "WhatsApp", image: "https://example.org/a.jpg" },
    s,
    "x",
  );
  assert.equal(
    JSON.parse(wa.get("ContentVariables"))["3"],
    "https://example.org/a.jpg",
  );
  t.mock.method(globalThis, "fetch", async () =>
    Response.json({ sid: "SM" + "a".repeat(32) }),
  );
  assert.equal((await dispatch(d, s, "x")).state, "ACCEPTED");
  globalThis.fetch.mock.mockImplementation(async () => {
    throw Error();
  });
  assert.equal((await dispatch(d, s, "x")).state, "UNKNOWN");
  for (const state of ["ACCEPTED", "SENT", "UNKNOWN", "SENDING", "QUEUED"])
    assert.equal(outcome(["DELIVERED", state]), "PROCESSING");
  assert.equal(outcome(["FAILED", "DELIVERED"]), "PARTIALLY_DELIVERED");
  assert.equal(outcome(["DELIVERED"]), "DELIVERED");
  assert.equal(outcome(["SUPPRESSED"]), "FAILED");
});
test("only active, failed attempts below retry cap qualify", async () => {
  const failed = {
    subscriber: { stoppedAt: null },
    attempt: 1,
    state: "FAILED",
  };
  const rows = [
    failed,
    { ...failed, state: "DELIVERED" },
    { ...failed, state: "UNKNOWN" },
    { ...failed, attempt: 3 },
    { ...failed, subscriber: { stoppedAt: new Date() } },
  ];
  assert.deepEqual(
    await retryable({ delivery: { findMany: async () => rows } }, "c"),
    [failed],
  );
});
test("worker and callback reject untrusted requests before database access", async () => {
  const url = "https://example.org/api/notifications/status?id=" + randomUUID();
  assert.equal(
    (await worker(new Request(url, { method: "POST" }))).status,
    403,
  );
  const params = new URLSearchParams({
    MessageStatus: "sent",
    AccountSid: "AC",
  });
  const sig = createHmac("sha1", "key")
    .update(url + "AccountSidACMessageStatussent")
    .digest("base64");
  assert.equal(verified(url, params, sig, "key"), true);
  params.set("MessageStatus", "delivered");
  assert.equal(verified(url, params, sig, "key"), false);
  assert.equal(
    (await status(new Request(url, { method: "POST", body: params }))).status,
    403,
  );
});
