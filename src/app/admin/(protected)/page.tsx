import Link from "next/link";
import { SignOut } from "@/components/admin/sign-out";
import { requireOwner } from "@/server/auth/require-owner";

export const metadata = { title: "Owner workspace | OnlineMarketApp", robots: { index: false } };

export default async function OwnerWorkspace() {
  const owner = await requireOwner();

  return (
    <main id="main-content" className="page-container py-12 sm:py-16">
      <header className="flex flex-wrap items-start justify-between gap-6 border-b border-border pb-6">
        <div>
          <h1 className="font-display text-display">Owner workspace</h1>
          <p className="mt-2 break-words text-muted-foreground">Signed in as {owner.name}.</p>
        </div>
        <SignOut />
      </header>
      <Link href="/" className="mt-5 inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4">
        View storefront
      </Link>
    </main>
  );
}
