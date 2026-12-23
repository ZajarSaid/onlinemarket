import Image from "next/image";
import { StoreIcon } from "@/components/storefront/store-icon";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SkipLink } from "./skip-link";

function FashionPortrait() {
  return <div className="relative isolate mx-auto h-[clamp(14rem,55vw,22rem)] w-full max-w-lg self-end lg:h-full lg:min-h-[36rem] lg:max-w-none">
    <div className="absolute inset-x-[6%] inset-y-[9%] -rotate-6 rounded-[55%_25%_42%_30%] bg-linear-to-br from-muted to-primary-soft/50" />
    <Image src="/images/marketing/welcome-model.webp" alt="Model in a sand linen shirt and chocolate trousers carrying a leather bag"
      fill sizes="(min-width: 1024px) 46vw, 100vw" preload className="object-contain object-[80%_bottom]" />
    <ul className="absolute top-[16%] left-[3%] grid -rotate-6 gap-2 sm:gap-4">
      {([["shirt", "Quality fashion"], ["tag", "Great prices"], ["delivery", "Delivery"]] as const).map(([icon, label]) =>
        <li key={icon} className="surface-card flex items-center gap-2 px-2 py-2 text-xs font-semibold sm:px-4 sm:py-3 sm:text-sm">
          <StoreIcon name={icon} className="size-5 shrink-0 text-primary sm:size-7" />
          <span className="max-w-[8ch]">{label}</span>
        </li>)}
    </ul>
    <p className="absolute bottom-[6%] left-0 -rotate-6 rounded-[16%_8%_20%_10%] bg-primary-hover px-5 py-2 text-xl leading-tight font-semibold text-primary-foreground italic sm:px-8 sm:py-4 sm:text-3xl lg:text-4xl">
      Great style<br />starts here.
    </p>
  </div>;
}

function SubscriptionCard() {
  return <section aria-labelledby="updates" className="surface-card grid gap-3 p-4 sm:gap-4 sm:p-6">
    <div className="flex items-start gap-3">
      <StoreIcon name="mail" className="size-11 shrink-0 rounded-lg bg-muted p-2 text-primary" />
      <div>
        <h2 id="updates" className="text-xl font-bold sm:text-2xl">Be the first to know.</h2>
        <p className="text-sm text-muted-foreground">Get updates about new collections, special offers and restocked favourites.</p>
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
      <Button disabled><StoreIcon name="bell" className="size-5 shrink-0" />Notify me &amp; explore store<StoreIcon name="arrow" className="size-4 shrink-0" /></Button>
    </fieldset>
    <ButtonLink variant="secondary"><SkipLink>Continue without subscribing</SkipLink></ButtonLink>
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
    <main id="main-content" tabIndex={-1} className="page-container grid flex-1 items-center gap-5 lg:grid-cols-2 lg:gap-10">
      <FashionPortrait />
      <div className="mx-auto grid min-w-0 max-w-xl gap-4 pb-7 lg:py-7">
        <div className="flex items-center gap-3 text-xs font-bold tracking-[0.18em] text-primary uppercase after:h-px after:w-12 after:bg-primary-soft">Your style. Your choice.</div>
        <h1 className="text-display font-extrabold text-primary-hover">Discover quality fashion, everyday essentials and exciting <em className="bg-muted box-decoration-clone px-1">new arrivals.</em></h1>
        <p className="text-muted-foreground">Explore clothes, bags and accessories for everyday wear.</p>
        <SubscriptionCard />
      </div>
    </main>
    <footer className="border-t border-border bg-card">
      <ul className="page-container grid grid-cols-2 gap-y-4 py-5 text-sm font-semibold md:grid-cols-4 md:divide-x md:divide-border">
        {([["shirt","Trendy collections"],["shield","Quality you can trust"],["chat","Easy communication"],["delivery","Delivery available"]] as const).map(([icon,label]) =>
          <li key={icon} className="flex items-center justify-center gap-2 px-2" ><StoreIcon name={icon} className="size-6 shrink-0 text-primary" />{label}</li>)}
      </ul>
    </footer>
  </div>;
}
