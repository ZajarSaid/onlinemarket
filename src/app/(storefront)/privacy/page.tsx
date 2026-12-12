import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";

export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return <article className="page-container py-10">
    <div className="surface-card mx-auto max-w-3xl space-y-5 p-5 sm:p-8">
      <h1 className="font-display text-display font-bold">How we use your information</h1>
      <div><ButtonLink variant="outline"><Link href="/products">Back to products</Link></ButtonLink></div>
      <p>When you send an inquiry or leave a comment, the store owner can see your name, phone number, and message. The owner uses these details to manage your submission and follow up when needed.</p>
      <p>An approved comment’s display name, comment, and owner reply can appear on the product page. Your private name, phone number, and inquiry stay in the owner workspace. Avoid including contact details in public comment text.</p>
      <p>The store records aggregate interactions such as page views, searches, and contact button clicks. Analytics do not store your phone number, search text, or a persistent visitor identifier. Short-lived rate limits help reduce abuse.</p>
      <p>The application schedules deletion of submissions and interaction records after 90 days. Ask the store owner if you would like a submission removed sooner.</p>
    </div>
  </article>;
}
