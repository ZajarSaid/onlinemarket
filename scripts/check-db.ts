import "dotenv/config";
import { getDatabase } from "../src/server/db/client";
import { getDatabaseUrl } from "../src/server/env/database";

try {
  getDatabaseUrl();
} catch {
  console.error("Database check requires a valid development DATABASE_URL with verified TLS.");
  process.exit(1);
}

const database = getDatabase();

try {
  const [connection] = await database.$queryRaw<{ encrypted: boolean }[]>`
    SELECT ssl AS encrypted FROM pg_stat_ssl WHERE pid = pg_backend_pid()
  `;

  if (!connection?.encrypted) {
    throw new Error("TLS was not negotiated.");
  }

  console.log("PostgreSQL query and TLS check passed.");
} catch {
  console.error("PostgreSQL check failed. Check development credentials, network access and TLS.");
  process.exitCode = 1;
} finally {
  await database.$disconnect();
}
