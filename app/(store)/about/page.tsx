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

export const metadata: Metadata = {
  title: "Our Story",
  description:
    "Discover KiddieQuick — smart kids wear, contemporary men & women fashion, elegant Indian ethnic kurtas, festive suits, and everyday western apparel.",
};

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      <PageIntro
        eyebrow="The house of KiddieQuick"
        title="Style made simple for the whole family"
        copy="From playful kids wear to refined Indian ethnic suits, kurtas, and sharp western essentials — crafted with comfort, joy, and everyday elegance."
      />

      <AboutHighlightsSection />

      <AboutEthosSection />

      <AboutCraftPillarsSection />

      <AboutProcessSection />

      <WhyChooseUsSection description="Designed with care, tailored for comfort, and loved by modern families across India. Here is why parents and fashion lovers trust us for their daily and festive wear." />

      <AboutQuoteAndSupportSection />

      <SiteFooter />
    </main>
  );
}
