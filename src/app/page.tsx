import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { WelcomePage } from "@/components/welcome/welcome-page";
import { welcomeCookie } from "@/components/welcome/preference";

export const metadata = { title: "Welcome to OnlineMarket" };

export default async function Home({ searchParams }: PageProps<"/">) {
  // Keep bookmarks from the original homepage catalog usable.
  const query = await searchParams;
  const filters = new URLSearchParams();
  for (const key of ["q", "colour", "size", "sort", "page"]) {
    const value = query[key];
    if (typeof value === "string" && value) filters.set(key, value);
  }
  if (filters.size) redirect("/store?" + filters.toString());
  if ((await cookies()).get(welcomeCookie)?.value === "skipped") redirect("/store");
  return <WelcomePage />;
}
