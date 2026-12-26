import Link from "next/link";
import { CategoryStrip, type WelcomeCategory } from "./category-strip";
import Image from "next/image";
import { StoreIcon } from "@/components/storefront/store-icon";
import { ButtonLink } from "@/components/ui/button";
import { PhoneForm } from "./phone-form";
import { SkipLink } from "./skip-link";

function FashionPortrait() {
  // Show only the portrait panel of the supplied 3:2 artwork.
  return <div className="relative mx-auto aspect-[440/492] w-full max-w-60 overflow-hidden sm:max-w-xs lg:max-w-none lg:self-end">
    <Image src="/images/marketing/modern-onboarding.png"
      alt="Model in a brown jacket and sunglasses. Quality Fashion for Everyday Style."
      width={900} height={600} sizes="(min-width: 1024px) 100vw, 660px" preload
      className="absolute -top-[9.55%] left-0 h-auto w-[204.55%] max-w-none [mask-image:linear-gradient(to_right,black_98%,transparent)]" />
  </div>;
}
function ContactCard() {
  return <section aria-labelledby="contact" className="surface-card grid gap-3 p-4 sm:gap-4 sm:p-6">
    <h2 id="contact" className="text-xl font-bold sm:text-2xl">Add your phone number</h2>
    <p>Browse freely. Add your number to send a private product inquiry.</p>
    <PhoneForm />
    <ButtonLink variant="secondary"><SkipLink>Continue without sharing my number</SkipLink></ButtonLink>
    <p className="text-center text-xs leading-relaxed text-muted-foreground">
      <StoreIcon name="shield" className="mr-1 inline size-4" />Your number is never public. <a href="/privacy" className="font-semibold underline underline-offset-2">Privacy</a>
    </p>
  </section>;
}

export function WelcomePage({ categories }: { categories: WelcomeCategory[] }) {
  return <div className="customer-canvas">
    <header className="page-container flex flex-wrap items-center justify-between gap-x-2 py-2 sm:py-4">
      <div className="flex items-center gap-1 text-base font-extrabold tracking-tight text-primary-hover sm:text-2xl">
        <StoreIcon name="bag" className="size-6 sm:size-9" />OnlineMarket.
      </div>
      <SkipLink className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary-hover underline underline-offset-4 sm:text-base">
        Skip for now <StoreIcon name="arrow" className="size-4" />
      </SkipLink>
    </header>
    <main id="main-content" tabIndex={-1} className="page-container grid flex-1 items-center gap-5 lg:grid-cols-2 lg:gap-2">
      <FashionPortrait />
      <div className="mx-auto grid min-w-0 max-w-xl gap-3 pb-7 lg:py-5">
        <div className="grid gap-2 sm:px-5">
          <h1 className="text-display font-extrabold text-primary-hover">Get fashion that fits <em className="rounded-lg bg-muted box-decoration-clone px-1">your style.</em></h1>
          <p>Explore quality clothing, bags and everyday essentials at great prices.</p>
        </div>
        <ContactCard />
      </div>
    </main>
    <CategoryStrip categories={categories} />
    <footer className="bg-primary-hover py-5 text-center text-primary-foreground">
      <div className="page-container">
        <p className="flex items-center justify-center gap-2 text-xl font-bold"><StoreIcon name="bag" className="size-6" />OnlineMarket.</p>
        <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-3 border-b border-current/20 py-2 text-xs font-semibold sm:gap-x-6 sm:text-sm">
          {Object.entries({ "/store": "Home", "/products": "Products", "/categories": "Categories", "/privacy": "Privacy" })
            .map(([href, label]) => <Link key={href} href={href} className="inline-flex min-h-11 items-center hover:underline focus-visible:outline-current">{label}</Link>)}
        </nav>
        <p className="mt-4 text-xs">© OnlineMarket.</p>
      </div>
    </footer>
  </div>;
}
