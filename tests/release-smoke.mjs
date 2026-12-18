// Run after a production build. Fail closed if any check accidentally reaches the database.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import next from "next";

const hostname = "127.0.0.1";
const server = createServer();
await new Promise((resolve, reject) => {
  server.once("error", reject);
  server.listen(0, hostname, resolve);
});
const { port } = server.address();
const origin = "http://" + hostname + ":" + port;
Object.assign(process.env, {
  NODE_ENV: "production",
  BETTER_AUTH_URL: origin,
  DATABASE_URL: "postgresql://127.0.0.1:1/unused?sslmode=verify-full",
  NEXT_TELEMETRY_DISABLED: "1",
});
const app = next({ dev: false, hostname, port });

try {
  await app.prepare();
  server.on("request", app.getRequestHandler());
  for (const path of ["/admin", "/admin/comments", "/admin/inquiries", "/admin/products"]) {
    const response = await fetch(origin + path, { redirect: "manual" });
    assert.equal(response.status, 307, path);
    assert.equal(new URL(response.headers.get("location"), origin).pathname, "/admin/login");
  }
  for (const [path, method, expected] of [
    ["/api/admin/variants", "POST", 401],
    ["/api/admin/product-images", "POST", 401],
    ["/api/engagement/feedback", "GET", 405],
    ["/api/engagement/feedback", "POST", 400],
    ["/api/engagement/submissions", "POST", 400],
  ]) {
    const response = await fetch(origin + path, {
      method, redirect: "manual", headers: { origin, "content-type": "application/json" },
      body: method === "POST" ? JSON.stringify({ kind: "COMMENT" }) : undefined,
    });
    assert.equal(response.status, expected, method + " " + path);
  }
  console.log("Passed 9 production route checks.");
} finally {
  server.close();
  await app.close();
}
