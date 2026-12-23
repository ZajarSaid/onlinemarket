import { GuestSubmission } from "@/components/storefront/guest-submission";
import { StoreIcon } from "@/components/storefront/store-icon";

export function FeedbackSection() {
  return <details id="feedback" className="group mx-auto mt-10 max-w-2xl scroll-mt-5">
    <summary className="ui-action mx-auto flex min-h-11 w-fit cursor-pointer list-none items-center gap-2 bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary-hover motion-safe:transition-colors [&::-webkit-details-marker]:hidden">
      <StoreIcon name="chat" className="size-5" />
      Give feedback
      <StoreIcon name="chevron" className="size-4 group-open:rotate-180 motion-safe:transition-transform" />
    </summary>
    <div className="surface-card mt-4 space-y-5 p-5 sm:p-8">
      <p className="flex items-start gap-2 text-sm text-muted-foreground">
        <StoreIcon name="lock" className="mt-0.5 size-4 shrink-0" />
        Only the store owner can read your feedback.
      </p>
      <GuestSubmission feedback />
    </div>
  </details>;
}
