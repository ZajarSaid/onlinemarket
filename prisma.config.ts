import "dotenv/config";
import { defineConfig } from "prisma/config";

const databaseUrl = process.env.DATABASE_URL;
const shadowDatabaseUrl = process.env.SHADOW_DATABASE_URL || undefined;

if (databaseUrl && shadowDatabaseUrl) {
  const primary = new URL(databaseUrl);
  const shadow = new URL(shadowDatabaseUrl);

  if (decodeURIComponent(primary.pathname) === decodeURIComponent(shadow.pathname)) {
    throw new Error("SHADOW_DATABASE_URL must use a different database name from DATABASE_URL.");
  }
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: {
    // Generation can run ahead of database provisioning.
    url: databaseUrl ?? "",
    shadowDatabaseUrl,
  },
});
