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
  title: "Our Story — Heritage Craft, Global Export & IT",
  description:
    "Discover Kala Qila in Jaipur — bridging handloom textiles, authentic Indian handicrafts, D2C e-commerce, global export logistics, and enterprise IT solutions.",
  path: "/about",
  image: "/about/about-hero.jpg",
  keywords: [
    "About Kala Qila",
    "Jaipur handloom house",
    "Indian craft export company",
    "Kala Qila IT and e-commerce",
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
        title="Heritage Craft Meets Global Trade &amp; Digital Innovation"
        copy="Bridging traditional Indian handloom textiles and artisanal handicrafts with modern D2C e-commerce, international export logistics, and enterprise IT solutions."
      />

      <AboutHighlightsSection />

      <AboutEthosSection />

      <AboutCraftPillarsSection />

      <AboutProcessSection />

      <WhyChooseUsSection description="Trusted by global importers, boutique retailers, and D2C brands for authentic textiles, handcrafted artistry, export compliance, and scalable IT systems." />

      <AboutQuoteAndSupportSection />

      <SiteFooter />
    </main>
  );
}
