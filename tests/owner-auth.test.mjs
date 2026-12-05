import assert from "node:assert/strict";
import { test } from "node:test";
import { memoryAdapter } from "better-auth/adapters/memory";
import { hashPassword } from "better-auth/crypto";
import { createOwnerAuth } from "../src/server/auth/config.ts";
import { POST } from "../src/app/api/auth/[...all]/route.ts";

const origin = "http://localhost:3000";
process.env.BETTER_AUTH_URL = origin;
process.env.BETTER_AUTH_SECRET = "local-test-secret-for-auth-integration-tests-only";

test("owner auth endpoint rejects signup, MFA enrollment and cross-origin sign-in", async () => {
  for (const path of ["/sign-up/email", "/two-factor/enable", "/two-factor/verify-totp"]) {
    assert.equal((await POST(new Request(origin + "/api/auth" + path, { method: "POST" }))).status, 404);
  }
  assert.equal((await POST(new Request(origin + "/api/auth/sign-in/email", {
    method: "POST",
    headers: { origin: "https://untrusted.example" },
  }))).status, 403);
});

test("correct owner password creates an eligible session and sign-out revokes it", async () => {
  const now = new Date();
  const password = "local fixture password";
  const email = "owner@example.test";
  const state = {
    // Preserve a previously enrolled owner as a fixture to exercise the MVP cutover.
    user: [{ id: "owner", name: "Owner", email, emailVerified: false, createdAt: now, updatedAt: now, twoFactorEnabled: true }],
    account: [{ id: "account", userId: "owner", accountId: "owner", providerId: "credential", password: await hashPassword(password), createdAt: now, updatedAt: now }],
    session: [], verification: [], rateLimit: [],
  };
  const auth = createOwnerAuth(memoryAdapter(state));
  const cookies = new Map();

  function requestHeaders() {
    return new Headers({
      origin,
      "content-type": "application/json",
      "x-forwarded-for": "127.0.0.1",
      cookie: [...cookies].map(([key, value]) => key + "=" + value).join("; "),
    });
  }

  async function request(path, body) {
    const response = await auth.handler(new Request(origin + "/api/auth" + path, {
      method: "POST", headers: requestHeaders(), body: JSON.stringify(body),
    }));
    for (const cookie of response.headers.getSetCookie()) {
      const [entry] = cookie.split(";");
      const index = entry.indexOf("=");
      const key = entry.slice(0, index);
      if (cookie.includes("Max-Age=0")) cookies.delete(key);
      else cookies.set(key, entry.slice(index + 1));
    }
    return response;
  }

  assert.equal((await request("/sign-in/email", { email, password: "wrong password" })).status, 401);
  assert.equal(await auth.api.getSession({ headers: requestHeaders() }), null);

  assert.equal((await request("/sign-in/email", { email, password })).status, 200);
  const signedInHeaders = requestHeaders();
  const session = await auth.api.getSession({ headers: signedInHeaders });
  assert.equal(session.user.id, "owner");
  assert.equal(session.session.passwordVerified, true);

  assert.equal((await request("/sign-out", {})).status, 200);
  assert.equal(await auth.api.getSession({ headers: signedInHeaders }), null);
});
