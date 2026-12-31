import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";

export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return <article className="page-container py-10">
    <div className="surface-card mx-auto max-w-3xl space-y-5 p-5 sm:p-8">
      <h1 className="font-display text-display font-bold">How we use your information</h1>
      <div><ButtonLink variant="outline"><Link href="/products">Back to products</Link></ButtonLink></div>
      <p>Browse without a phone number. To send a private inquiry, add your number first. An encrypted cookie remembers it for 30 days on this browser. Clear site data to remove it, or replace it on the welcome page.</p>
      <p>When you send a message, the store owner receives your name, number and message to follow up. Your number is never public and adding it does not subscribe you to marketing.</p>
      <p>If you choose offers, we store your number and consent separately and share your number with Twilio for SMS and WhatsApp delivery. Use the unsubscribe link in any offer to stop both channels. We keep a suppression record to prevent future sends. Clearing cookies does not unsubscribe you.</p>
      <p>We no longer display visitor comments or replies on product pages. Previously published comments are now private.</p>
      <p>The store records aggregate interactions such as page views, searches, and contact button clicks. Analytics do not store your phone number, search text, or a persistent visitor identifier. Short-lived rate limits help reduce abuse.</p>
      <p>The application schedules deletion of submissions and interaction records after 90 days. Ask the store owner if you would like a submission removed sooner.</p>
    </div>
  </article>;
}
