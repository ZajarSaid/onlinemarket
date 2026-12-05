import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/client";
import { getDatabaseUrl } from "../env/database";

let client: PrismaClient | undefined;
const developmentCache = globalThis as typeof globalThis & {
  onlineMarketPrisma?: PrismaClient;
};

export function getDatabase() {
  client ??= developmentCache.onlineMarketPrisma ?? new PrismaClient({
    adapter: new PrismaPg({
      connectionString: getDatabaseUrl(),
      max: 2,
      connectionTimeoutMillis: 5000,
      idleTimeoutMillis: 10000,
    }),
  });

  if (process.env.NODE_ENV === "development") {
    developmentCache.onlineMarketPrisma = client;
  }

  return client;
}
