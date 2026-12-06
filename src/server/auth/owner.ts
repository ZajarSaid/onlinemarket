import "server-only";
import { getDatabase } from "@/server/db/client";
import { getAuth, OWNER_SLOT } from "./config";

export async function getOwnerSession(requestHeaders: Headers) {
  if (!requestHeaders.get("cookie")) return null;

  const session = await getAuth().api.getSession({ headers: requestHeaders });
  if (!session?.session.passwordVerified) return null;

  return getDatabase().user.findUnique({
    where: { id: session.user.id, ownerSlot: OWNER_SLOT },
    select: { id: true, name: true },
  });
}
