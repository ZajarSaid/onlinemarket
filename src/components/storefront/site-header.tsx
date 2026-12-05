import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-border">
      <div className="page-container flex min-h-16 items-center">
        <Link href="/" className="-mx-2 inline-flex min-h-11 items-center px-2 font-semibold">
          OnlineMarketApp
        </Link>
      </div>
    </header>
  );
}
