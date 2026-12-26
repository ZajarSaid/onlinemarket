import { hasPhone } from "@/server/guest-phone";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { WelcomeScreen } from "@/components/welcome/welcome-screen";
import { welcomeCookie } from "@/components/welcome/preference";

export const metadata = { title: "Welcome to OnlineMarket" };

export default async function Home({ searchParams }: PageProps<"/">) {
  // Keep bookmarks from the original homepage catalog usable.
  const query = await searchParams;
  const filters = new URLSearchParams();
  for (const key of ["q", "page"]) {
    const value = query[key];
    if (typeof value === "string" && value) filters.set(key, value);
  }
  if (filters.size) redirect("/store?" + filters.toString());
  if (await hasPhone() || (await cookies()).get(welcomeCookie)?.value === "skipped") redirect("/store");
  return <WelcomeScreen />;
}
