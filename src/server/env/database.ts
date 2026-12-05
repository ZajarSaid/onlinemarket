import "server-only";
import { z } from "zod";

const databaseUrl = z.url({ protocol: /^postgres(ql)?$/ }).refine((value) => {
  const url = new URL(value);
  return (
    url.searchParams.get("sslmode") === "verify-full" &&
    url.searchParams.get("sslaccept") !== "accept_invalid_certs"
  );
});

export function getDatabaseUrl(value = process.env.DATABASE_URL) {
  const result = databaseUrl.safeParse(value);

  if (!result.success) {
    throw new Error("Set DATABASE_URL to the PostgreSQL connection URL with sslmode=verify-full.");
  }

  return result.data;
}
