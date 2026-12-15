import type { Metadata } from "next";
import { PageIntro, SiteFooter, SiteHeader } from "@/components/site-shell";
import { ContactPageClient } from "@/components/storefront/contact-page-client";
import { JsonLd } from "@/src/lib/seo/json-ld";
import { buildBreadcrumbSchema } from "@/src/lib/seo/schema-builders";
import { createPageMetadata } from "@/src/lib/seo/site-metadata";

export const metadata: Metadata = createPageMetadata({
  title: "Contact & B2B Inquiries",
  description:
    "Contact Kala Qila in Jaipur for handloom textile sourcing, ethnic & contemporary fashion orders, and B2B wholesale clothing inquiries.",
  path: "/contact",
  keywords: [
    "Contact Kala Qila",
    "Jaipur clothing wholesale inquiry",
    "Bulk apparel order India",
    "Kala Qila customer support",
  ],
});

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ])}
      />
      <SiteHeader />
      <PageIntro
        eyebrow="We would love to hear from you"
        title="Contact Kala Qila"
        copy="Questions about clothing collections, handloom fabrics, B2B wholesale orders, or sizing? Our Jaipur team is ready to assist."
      />
      <ContactPageClient />
      <SiteFooter />
    </main>
  );
}
