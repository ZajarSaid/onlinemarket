import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { OwnerSignIn } from "@/components/admin/owner-sign-in";
import { StoreIcon } from "@/components/storefront/store-icon";
import { StorefrontHeroArt } from "@/components/storefront/hero-art";
import { getOwnerSession } from "@/server/auth/owner";

export const metadata = { title: "Owner sign-in | OnlineMarketApp", robots: { index: false } };

export default async function LoginPage() {
  const session = await getOwnerSession(await headers());
  if (session) redirect("/admin");

  return (
    <main id="main-content" tabIndex={-1} className="page-container grid min-h-dvh items-center py-6 sm:py-10">
      <div className="surface-card mx-auto grid w-full max-w-4xl overflow-hidden rounded-2xl md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section className="storefront-hero flex min-w-0 flex-col justify-between gap-5 p-5 sm:p-8 md:min-h-[32rem] md:p-10">
          <Link href="/store" className="inline-flex min-h-11 w-fit items-center gap-2 rounded-md text-xl font-bold text-primary">
            <StoreIcon name="brand" className="size-8 shrink-0" /> OnlineMarket
          </Link>
          <div>
            <p className="mb-3 inline-flex rounded-md bg-primary-soft px-3 py-1 text-xs font-semibold text-primary-hover">Owner workspace</p>
            <p className="text-2xl font-bold leading-tight sm:text-3xl">Welcome back.</p>
            <p className="mt-3 max-w-prose text-sm leading-relaxed text-muted-foreground">Manage products, keep your catalog up to date and stay connected with your customers.</p>
          </div>
          <div className="hidden md:block"><StorefrontHeroArt /></div>
        </section>
        <section className="flex min-w-0 flex-col justify-center bg-raised p-5 sm:p-8 md:p-10">
          <h1 className="text-2xl font-bold sm:text-3xl">Owner sign-in</h1>
          <p className="mt-2 text-sm text-muted-foreground">Sign in with your owner email and password.</p>
          <OwnerSignIn />
          <Link href="/store" className="mt-5 inline-flex min-h-11 w-fit items-center gap-2 rounded-md text-sm font-semibold text-primary underline underline-offset-4">
            <StoreIcon name="arrow" className="size-4 rotate-180" /> Back to storefront
          </Link>
        </section>
      </div>
    </main>
  );
}
