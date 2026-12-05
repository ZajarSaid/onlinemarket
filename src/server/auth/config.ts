import "server-only";
import { betterAuth, type BetterAuthOptions } from "better-auth";
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { getDatabase } from "@/server/db/client";

export const OWNER_SLOT = "owner";

export function createOwnerAuth(database: BetterAuthOptions["database"]) {
  const baseURL = process.env.BETTER_AUTH_URL;
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!baseURL || !secret || secret.length < 32) {
    throw new Error("Configure BETTER_AUTH_URL and a random BETTER_AUTH_SECRET of at least 32 characters.");
  }

  const url = new URL(baseURL);
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (url.origin !== baseURL || (url.protocol !== "https:" && !(local && url.protocol === "http:"))) {
    throw new Error("BETTER_AUTH_URL must be the app origin, using HTTPS outside loopback.");
  }

  return betterAuth({
    appName: "OnlineMarketApp",
    baseURL,
    secret,
    database,
    emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 12, maxPasswordLength: 128 },
    advanced: { useSecureCookies: url.protocol === "https:" },
    rateLimit: { enabled: true, storage: "database", window: 60, max: 30 },
    session: {
      expiresIn: 8 * 60 * 60,
      disableSessionRefresh: true,
      additionalFields: { passwordVerified: { type: "boolean", defaultValue: false, input: false } },
    },
    databaseHooks: {
      session: {
        create: {
          async before(session, context) {
            return {
              data: {
                ...session,
                passwordVerified: context?.path === "/sign-in/email",
              },
            };
          },
        },
      },
    },
    telemetry: { enabled: false },
  });
}

let auth: ReturnType<typeof createOwnerAuth> | undefined;

export function getAuth() {
  auth ??= createOwnerAuth(prismaAdapter(getDatabase(), { provider: "postgresql", transaction: true }));
  return auth;
}
