import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";

export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return <article className="page-container py-10">
    <div className="surface-card mx-auto max-w-3xl space-y-5 p-5 sm:p-8">
      <h1 className="font-display text-display font-bold">How we use your information</h1>
      <div><ButtonLink variant="outline"><Link href="/products">Back to products</Link></ButtonLink></div>
      <p>Product inquiries include your name, phone number and question. The store owner can use your number to follow up.</p>
      <p>Feedback includes your name and message. You can optionally include a phone number or email if you would like a response. Only the store owner can read submissions in the admin workspace.</p>
      <p>We no longer display visitor comments or replies on product pages. Previously published comments are now private.</p>
      <p>The store records aggregate interactions such as page views, searches, and contact button clicks. Analytics do not store your phone number, search text, or a persistent visitor identifier. Short-lived rate limits help reduce abuse.</p>
      <p>The application schedules deletion of submissions and interaction records after 90 days. Ask the store owner if you would like a submission removed sooner.</p>
    </div>
  </article>;
}
