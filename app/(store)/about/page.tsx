import type { Metadata } from "next";
import { PageIntro, SiteFooter, SiteHeader } from "@/components/site-shell";
import {
  AboutCraftPillarsSection,
  AboutEthosSection,
  AboutHighlightsSection,
  AboutProcessSection,
  AboutQuoteAndSupportSection,
} from "@/components/storefront/about-sections";
import { WhyChooseUsSection } from "@/components/storefront/why-choose-us-section";
import { KALA_QILA_AEO_FAQS } from "@/src/lib/seo/aeo-faqs";
import { JsonLd } from "@/src/lib/seo/json-ld";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
} from "@/src/lib/seo/schema-builders";
import { createPageMetadata } from "@/src/lib/seo/site-metadata";

export const metadata: Metadata = createPageMetadata({
  title: "Our Story — Clothing, Fashion & B2B Apparel",
  description:
    "Discover Kala Qila in Jaipur — crafting handloom textiles, ethnic & contemporary fashion, and reliable B2B wholesale apparel collections.",
  path: "/about",
  image: "/about/about-fashion-hero.webp",
  keywords: [
    "About Kala Qila",
    "Jaipur fashion atelier",
    "B2B clothing wholesale India",
    "Handloom fashion brand",
  ],
});

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <JsonLd
        data={[
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Our Story", path: "/about" },
          ]),
          buildFaqSchema(KALA_QILA_AEO_FAQS),
        ]}
      />
      <SiteHeader />

      <PageIntro
        eyebrow="The house of Kala Qila"
        title="Heritage Textiles Meet Modern Fashion & B2B"
        copy="Crafting traditional Indian handloom textiles, contemporary clothing collections, and dependable B2B wholesale apparel from Jaipur."
      />

      <AboutHighlightsSection />

      <AboutEthosSection />

      <AboutCraftPillarsSection />

      <AboutProcessSection />

      <WhyChooseUsSection description="Trusted by fashion boutiques, multi-brand retailers, and wardrobe shoppers for authentic textiles, tailored apparel, and reliable B2B wholesale fulfillment." />

      <AboutQuoteAndSupportSection />

      <SiteFooter />
    </main>
  );
}
