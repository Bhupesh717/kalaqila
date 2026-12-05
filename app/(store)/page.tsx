import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-shell";
import { HomeSettingsHydrator } from "@/components/providers/site-settings-provider";
import { CategorySlider } from "@/components/storefront/category-slider";
import { HeroBanner } from "@/components/storefront/hero-banner";
import { SyncedProductGrid } from "@/components/storefront/synced-product-grid";
import { ShoppableShowcase } from "@/components/storefront/shoppable-showcase";
import { CustomerReviews } from "@/components/storefront/customer-reviews";
import {
  HomeIntroSection,
  HomeSpotlightsSection,
  HomeStoryCtaSection,
} from "@/components/storefront/home-editorial-sections";
import { WhyChooseUsSection } from "@/components/storefront/why-choose-us-section";
import { KALA_QILA_AEO_FAQS } from "@/src/lib/seo/aeo-faqs";
import { JsonLd } from "@/src/lib/seo/json-ld";
import {
  buildCollectionSchema,
  buildFaqSchema,
} from "@/src/lib/seo/schema-builders";
import { createPageMetadata } from "@/src/lib/seo/site-metadata";
import { fetchHomePayload } from "@/src/lib/seo/storefront-server";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const home = await fetchHomePayload(60);
  const seo = home.seo;

  return createPageMetadata({
    title:
      seo?.title || "Kala Qila | Textile, Handicraft, E-Commerce, Export & IT",
    description: seo?.description,
    path: seo?.canonicalPath || "/",
    image: seo?.ogImage,
    keywords: seo?.keywords,
    absoluteTitle: true,
  });
}

export default async function HomePage() {
  const home = await fetchHomePayload(60);
  const faqs =
    home.seo?.faqs && home.seo.faqs.length > 0
      ? home.seo.faqs
      : KALA_QILA_AEO_FAQS;

  return (
    <main className="min-h-screen bg-background text-foreground">
      <HomeSettingsHydrator settings={home.settings} />
      <JsonLd
        data={[
          buildFaqSchema(faqs),
          buildCollectionSchema({
            name: "Featured Kala Qila Collections",
            description:
              home.seo?.description ||
              "Curated offerings across Indian handloom textiles, handicrafts, e-commerce, global exports, and enterprise IT.",
            path: "/",
            products: home.featuredProducts,
          }),
        ]}
      />

      <SiteHeader
        initialCategories={home.categories}
        initialSubcategories={home.subcategories}
      />

      <HeroBanner banners={home.banners} />

      <CategorySlider categories={home.categories} />

      <section className="container mx-auto px-4 py-12 sm:px-6 sm:py-16">
        <div className="mb-7 flex items-end justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-accent">
              Curated for you
            </p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl text-primary">
              Featured Collections
            </h2>
          </div>
          <Link
            href="/collection"
            className="text-[10px] font-semibold uppercase tracking-[0.16em] text-accent underline underline-offset-4"
          >
            Shop all
          </Link>
        </div>
        <SyncedProductGrid
          fallbackProducts={home.featuredProducts}
          limit={8}
          featured={true}
          skipInitialFetch={home.featuredProducts.length > 0}
        />
      </section>
      <ShoppableShowcase />
      <HomeSpotlightsSection />



      <HomeIntroSection />

      <WhyChooseUsSection description="Bridging handloom textiles, authentic Indian handicrafts, D2C e-commerce, global export logistics, and scalable enterprise IT solutions." />

      <CustomerReviews />

      <HomeStoryCtaSection />

      <SiteFooter />
    </main>
  );
}
