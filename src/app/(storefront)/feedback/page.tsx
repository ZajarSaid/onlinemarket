import { GuestSubmission } from "@/components/storefront/guest-submission";
import { StoreIcon } from "@/components/storefront/store-icon";

export const metadata = { title: "Give feedback" };

export default function FeedbackPage() {
  return <div className="page-container py-8 sm:py-12">
    <section className="surface-card mx-auto max-w-2xl space-y-5 p-5 sm:p-8">
      <div className="space-y-3">
        <span className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1.5 text-sm font-semibold text-primary">
          <StoreIcon name="lock" className="size-4" /> Private feedback
        </span>
        <h1 className="font-display text-display font-bold">Give feedback</h1>
        <p className="text-muted-foreground">What could we improve? Share a suggestion or tell us about your experience. Only the store owner can read your feedback.</p>
      </div>
      <GuestSubmission feedback />
    </section>
  </div>;
}
