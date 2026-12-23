import Link from "next/link";
import { StoreIcon } from "./store-icon";

type SiteFooterProps = {
  name: string;
  description: string;
  phone: string;
  whatsapp: string;
};

const footerLink = "inline-flex min-h-11 w-fit max-w-full items-center gap-2 rounded-md text-sm [overflow-wrap:anywhere] text-primary-foreground/85 underline-offset-4 hover:text-primary-foreground hover:underline";

export function SiteFooter({ name, description, phone, whatsapp }: SiteFooterProps) {
  const whatsappHref = whatsapp ? `https://wa.me/${whatsapp.slice(1)}` : null;
  const hasContact = Boolean(phone || whatsappHref);
  return (
    <footer className={`storefront-footer mt-10 bg-primary-hover text-primary-foreground${whatsappHref ? " pb-[calc(5rem+env(safe-area-inset-bottom))]" : ""}`}>
      <div className="page-container">
        <div className={`grid gap-8 py-10 sm:gap-10 sm:py-14 ${hasContact ? "sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]" : "sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"}`}>
          <div className="min-w-0">
            <Link href="/store" className="inline-flex min-h-11 items-center gap-3 rounded-md text-2xl font-bold leading-tight [overflow-wrap:anywhere] sm:text-3xl">
              <StoreIcon name="brand" className="size-8 shrink-0" />
              <span className="min-w-0">{name}</span>
            </Link>
            {description && <p className="mt-4 max-w-md text-sm leading-relaxed text-primary-foreground/80 [overflow-wrap:anywhere]">{description}</p>}
          </div>
          <nav aria-label="Explore the store">
            <h2 className="text-sm font-semibold tracking-wide">Explore</h2>
            <ul className="mt-2">
              <li><Link href="/store" className={footerLink}>Home</Link></li>
              <li><Link href="/welcome" className={footerLink}>Product updates</Link></li>
              <li><Link href="/products" className={footerLink}>Products</Link></li>
              <li><Link href="/store#feedback" className={footerLink}>Give feedback</Link></li>
              <li><Link href="/categories" className={footerLink}>Categories</Link></li>
            </ul>
          </nav>
          {hasContact && (
            <div>
              <h2 className="text-sm font-semibold tracking-wide">Contact</h2>
              <ul className="mt-2">
                {phone && <li><a href={`tel:${phone}`} className={footerLink}><StoreIcon name="phone" className="size-4 shrink-0" /><span className="min-w-0">Call {phone}</span></a></li>}
                {whatsappHref && <li><a href={whatsappHref} className={footerLink}><StoreIcon name="chat" className="size-4 shrink-0" /><span>Chat on WhatsApp</span></a></li>}
              </ul>
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-6 border-t border-primary-foreground/20 py-3">
          <Link href="/privacy" className={footerLink}>Privacy</Link>
          <a href="#storefront-top" className={`${footerLink} group gap-2`}>
            Back to top
            <StoreIcon name="up" className="size-4 motion-safe:transition-transform motion-safe:duration-150 motion-safe:group-hover:-translate-y-0.5" />
          </a>
        </div>
      </div>
      {whatsappHref && (
        <a
          href={whatsappHref}
          aria-label="Chat on WhatsApp"
          className="whatsapp-contact fixed right-[calc(1rem+env(safe-area-inset-right))] bottom-[calc(1rem+env(safe-area-inset-bottom))] z-20 inline-flex size-11 sm:size-14 items-center justify-center rounded-full border border-transparent bg-whatsapp text-primary-foreground shadow-lg hover:bg-whatsapp-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-7" fill="currentColor">
            <path d="M12.04 2a9.9 9.9 0 0 0-8.56 14.9L2 22l5.24-1.37A9.96 9.96 0 1 0 12.04 2Zm0 18.23a8.3 8.3 0 0 1-4.23-1.16l-.3-.18-3.11.82.83-3.03-.2-.31a8.28 8.28 0 1 1 7.01 3.86Zm4.54-6.2c-.25-.12-1.47-.73-1.7-.81-.23-.08-.4-.12-.56.13-.17.24-.65.81-.8.97-.14.17-.29.19-.54.07-.25-.13-1.05-.39-2-1.24-.74-.66-1.25-1.47-1.39-1.72-.15-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.41.08-.17.04-.32-.02-.44-.06-.13-.56-1.35-.77-1.85-.2-.49-.4-.42-.56-.43h-.48c-.17 0-.44.06-.67.31-.23.25-.87.85-.87 2.08 0 1.22.89 2.41 1.02 2.57.12.17 1.75 2.68 4.25 3.75.6.26 1.06.41 1.42.53.6.19 1.14.16 1.57.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.15-1.18-.07-.11-.23-.17-.46-.31Z" />
          </svg>
        </a>
      )}
    </footer>
  );
}
