import type { Metadata } from "next";
import { PageIntro, SiteFooter, SiteHeader } from "@/components/site-shell";
import { FaqContent } from "@/components/faq-content";
import { KALA_QILA_AEO_FAQS } from "@/src/lib/seo/aeo-faqs";
import { JsonLd } from "@/src/lib/seo/json-ld";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
} from "@/src/lib/seo/schema-builders";
import { createPageMetadata } from "@/src/lib/seo/site-metadata";

export const metadata: Metadata = createPageMetadata({
  title: "Frequently Asked Questions (FAQ)",
  description:
    "Direct answers to common questions about Kala Qila textiles, handicrafts, D2C e-commerce orders, global export lots, IT platforms, shipping, and returns.",
  path: "/faq",
  keywords: [
    "Kala Qila FAQ",
    "Kala Qila shipping policy",
    "Global export MOQ India",
    "Handloom textile care",
  ],
});

export default function FaqPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <JsonLd
        data={[
          buildFaqSchema(KALA_QILA_AEO_FAQS),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "FAQ", path: "/faq" },
          ]),
        ]}
      />
      <SiteHeader />

      <PageIntro
        eyebrow="Help & Support Center"
        title="Frequently Asked Questions"
        copy="Everything you need to know about textiles, handicrafts, bulk exports, IT solutions, orders, and shipping at Kala Qila."
      />

      <FaqContent />

      <SiteFooter />
    </main>
  );
}
