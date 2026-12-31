import { redirect } from "next/navigation";
import { getDatabase } from "@/server/db/client";
import { z } from "zod";
import { Button } from "@/components/ui/button";

async function stop(form: FormData) {
  "use server";
  const key = z.uuid().parse(form.get("key"));
  await getDatabase().subscriber.updateMany({
    where: { stopKey: key, stoppedAt: null },
    data: { stoppedAt: new Date() },
  });
  redirect("/unsubscribe?done=1");
}

export const metadata = {
  referrer: "no-referrer" as const,
  robots: { index: false },
};
export default async function Stop({
  searchParams,
}: {
  searchParams: Promise<{ key?: string; done?: string }>;
}) {
  const { key, done } = await searchParams;
  return (
    <main className="surface-card mx-auto my-12 grid max-w-md gap-4 p-6">
      <h1 className="text-xl font-bold">OnlineMarket offers</h1>
      {done === "1" ? (
        "Unsubscribe request processed."
      ) : z.uuid().safeParse(key).success ? (
        <form action={stop}>
          <input type="hidden" name="key" value={key} />
          <Button type="submit">Stop SMS and WhatsApp offers</Button>
        </form>
      ) : (
        "Open the link from your message."
      )}
    </main>
  );
}
