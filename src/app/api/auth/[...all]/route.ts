import { z } from "zod";
import { getAuth } from "@/server/auth/config";

const routes = {
  "/sign-in/email": z.object({ email: z.email().max(254), password: z.string().min(1).max(128) }),
  "/sign-out": z.object({}),
};

function error(status: number) {
  return Response.json({ error: true }, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const path = new URL(request.url).pathname.slice("/api/auth".length);
  if (!Object.hasOwn(routes, path)) return error(404);
  if (!process.env.BETTER_AUTH_URL || request.headers.get("origin") !== process.env.BETTER_AUTH_URL) return error(403);
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return error(415);

  const text = await request.text();
  if (text.length > 4096) return error(413);
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return error(400);
  }

  const parsed = routes[path as keyof typeof routes].safeParse(json);
  if (!parsed.success) return error(400);

  try {
    const headers = new Headers(request.headers);
    headers.delete("content-length");
    const response = await getAuth().handler(new Request(request.url, {
      method: "POST",
      headers,
      body: JSON.stringify(parsed.data),
    }));
    // Preserve the HttpOnly session cookie and keep session tokens out of JSON.
    const resultHeaders = new Headers(response.headers);
    resultHeaders.delete("content-length");
    resultHeaders.set("Cache-Control", "no-store");
    return Response.json(response.ok ? { success: true } : { error: true }, {
      status: response.status,
      headers: resultHeaders,
    });
  } catch {
    return error(503);
  }
}
