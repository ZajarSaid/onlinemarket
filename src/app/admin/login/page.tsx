import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { OwnerSignIn } from "@/components/admin/owner-sign-in";
import { getOwnerSession } from "@/server/auth/owner";

export const metadata = { title: "Owner sign-in | OnlineMarketApp", robots: { index: false } };

export default async function LoginPage() {
  const session = await getOwnerSession(await headers());
  if (session) redirect("/admin");

  return (
    <main id="main-content" className="page-container py-12 sm:py-16">
      <div className="mx-auto max-w-md">
        <Link href="/" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4">
          Back to storefront
        </Link>
        <h1 className="mt-5 font-display text-5xl">Owner sign-in</h1>
        <OwnerSignIn />
      </div>
    </main>
  );
}
