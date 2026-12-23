import Image from "next/image";
import { StoreIcon } from "@/components/storefront/store-icon";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
function SubscriptionCard() {
  return <section aria-labelledby="updates" className="surface-card grid gap-3 p-4 sm:gap-4 sm:p-6">
    <div className="flex items-start gap-3">
      <StoreIcon name="bell" className="size-11 shrink-0 rounded-lg bg-muted p-2 text-primary" />
      <div>
        <h2 id="updates" className="text-xl font-bold sm:text-2xl">Share your number <span className="text-base font-medium">(optional)</span></h2>
        <p className="text-sm text-muted-foreground">We’ll send you updates about new arrivals, special offers and restocked items.</p>
      </div>
    </div>
    <p id="updates-status" className="text-sm font-semibold text-primary">Sign-ups are coming soon. You can browse now.</p>
    <fieldset disabled aria-describedby="updates-status" className="grid min-w-0 gap-3">
      <legend className="sr-only">Product updates</legend>
      <div>
        <label htmlFor="welcome-phone" className="mb-1 block text-sm font-semibold">Phone number</label>
        <div className="relative">
          <span id="country" className="absolute inset-y-0 left-3 flex items-center gap-2 text-sm font-semibold"><span className="welcome-flag" aria-hidden="true" /><span className="sr-only">Tanzania</span>+255</span>
          <Input id="welcome-phone" type="tel" aria-describedby="country updates-status" autoComplete="tel-national" placeholder="7XX XXX XXX" className="pl-24" />
        </div>
      </div>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-primary" />I agree to receive product updates and promotional messages.</label>
      <Button disabled className="disabled:opacity-100"><StoreIcon name="bell" className="size-5 shrink-0" />Notify me &amp; explore store<StoreIcon name="arrow" className="size-4 shrink-0" /></Button>
    </fieldset>
    <ButtonLink variant="secondary"><SkipLink>Continue without sharing my number</SkipLink></ButtonLink>
    <p className="text-center text-xs leading-relaxed text-muted-foreground">
      <StoreIcon name="shield" className="mr-1 inline size-4" />Your number stays private. You can unsubscribe at any time. <a href="/privacy" className="font-semibold underline underline-offset-2">Privacy</a>
    </p>
  </section>;
}

export function WelcomePage() {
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
        <SubscriptionCard />
      </div>
    </main>
    <footer className="border-t border-border bg-card">
      <ul className="page-container grid grid-cols-3 gap-y-4 py-5 text-center text-xs font-semibold sm:text-base md:divide-x md:divide-border">
        {([["delivery","Browse & Discover"],["tag","Great Prices"],["bag","Trendy Collections"]] as const).map(([icon,label]) =>
          <li key={icon} className="flex flex-col items-center justify-center gap-2 px-1 sm:flex-row sm:gap-4" ><StoreIcon name={icon} className="size-7 shrink-0 text-primary sm:size-9" />{label}</li>)}
      </ul>
    </footer>
  </div>;
}
