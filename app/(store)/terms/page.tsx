import type { Metadata } from "next";
import { PageIntro, SiteFooter, SiteHeader } from "@/components/site-shell";
import { TermsContent } from "@/components/terms-content";
import { createPageMetadata } from "@/src/lib/seo/site-metadata";

export const metadata: Metadata = createPageMetadata({
  title: "Terms & Conditions",
  description:
    "Review the Terms of Use, order policies, export governance, and legal framework governing purchases at Kala Qila.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      <PageIntro
        eyebrow="Legal & Policies"
        title="Terms & Conditions"
        copy="Clear, fair terms guiding your shopping experience, order fulfillment, and rights with Kala Qila LLP."
      />

      <TermsContent />

      <SiteFooter />
    </main>
  );
}
