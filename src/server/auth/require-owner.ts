import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getOwnerSession } from "./owner";

export async function requireOwner() {
  const owner = await getOwnerSession(await headers());
  if (!owner) redirect("/admin/login");

  return { name: owner.name };
}
