import Link from "next/link";

type SiteFooterProps = {
  name: string;
  description: string;
  phone: string;
  whatsapp: string;
};

const footerLink = "inline-flex min-h-11 w-fit items-center rounded-md text-sm text-primary-foreground/85 underline-offset-4 hover:text-primary-foreground hover:underline";

export function SiteFooter({ name, description, phone, whatsapp }: SiteFooterProps) {
  const hasContact = Boolean(phone || whatsapp);
  return (
    <footer className="storefront-footer mt-16 bg-primary-hover text-primary-foreground">
      <div className="page-container">
        <div className={`grid gap-8 py-10 sm:gap-10 sm:py-14 ${hasContact ? "sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]" : "sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"}`}>
          <div className="min-w-0">
            <Link href="/" className="inline-flex min-h-11 items-center rounded-md font-display text-[clamp(2.5rem,2rem_+_2vw,4rem)] leading-none [overflow-wrap:anywhere]">
              {name}
            </Link>
            {description && <p className="mt-4 max-w-md text-sm leading-relaxed text-primary-foreground/80 [overflow-wrap:anywhere]">{description}</p>}
          </div>
          <nav aria-label="Explore the store">
            <h2 className="text-sm font-semibold">Explore</h2>
            <ul className="mt-2">
              <li><Link href="/products" className={footerLink}>Products</Link></li>
              <li><Link href="/categories" className={footerLink}>Categories</Link></li>
            </ul>
          </nav>
          {hasContact && (
            <div>
              <h2 className="text-sm font-semibold">Contact</h2>
              <ul className="mt-2">
                {phone && <li><a href={`tel:${phone}`} className={footerLink}>Call {phone}</a></li>}
                {whatsapp && <li><a href={`https://wa.me/${whatsapp.slice(1)}`} className={footerLink}>Chat on WhatsApp</a></li>}
              </ul>
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-6 border-t border-primary-foreground/20 py-3">
          <Link href="/privacy" className={footerLink}>Privacy</Link>
          <a href="#storefront-top" className={`${footerLink} group gap-2`}>
            Back to top
            <span aria-hidden="true" className="motion-safe:transition-transform motion-safe:duration-150 motion-safe:group-hover:-translate-y-0.5">↑</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
