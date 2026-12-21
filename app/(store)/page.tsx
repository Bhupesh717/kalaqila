import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-shell";
import { HomeSettingsHydrator } from "@/components/providers/site-settings-provider";
import { CategorySlider } from "@/components/storefront/category-slider";
import { HeroBanner } from "@/components/storefront/hero-banner";
import { SyncedProductGrid } from "@/components/storefront/synced-product-grid";
import { ShoppableShowcase } from "@/components/storefront/shoppable-showcase";
import { HOME_SHOWCASE_SECTION_KEY } from "@/src/lib/store/sections";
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
  buildBlogListSchema,
  buildClothingStoreSchema,
  buildCollectionSchema,
  buildFaqSchema,
  buildOrganizationSchema,
} from "@/src/lib/seo/schema-builders";
import { createPageMetadata } from "@/src/lib/seo/site-metadata";
import { fetchHomePayload } from "@/src/lib/seo/storefront-server";
import { ArrowRight } from "lucide-react";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const home = await fetchHomePayload(60);
  const seo = home.seo;

  return createPageMetadata({
    title:
      seo?.title || "Kala Qila | Clothing, Fashion & B2B Apparel",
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

  const blogListSchema = buildBlogListSchema(home.blogs);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <HomeSettingsHydrator settings={home.settings} />
      <JsonLd
        data={[
          buildOrganizationSchema(home.settings),
          buildClothingStoreSchema(home.settings),
          buildFaqSchema(faqs),
          buildCollectionSchema({
            name: "Featured Kala Qila Collections",
            description:
              home.seo?.description ||
              "Curated offerings across Indian handloom textiles, ethnic & contemporary fashion, and B2B wholesale apparel.",
            path: "/",
            products: home.featuredProducts,
          }),
          ...(blogListSchema ? [blogListSchema] : []),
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
            <p className="eyebrow text-[10px] uppercase tracking-[0.3em] text-accent">
              Curated for you
            </p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl text-primary">
              Featured Collections
            </h2>
          </div>
          <Link
            href="/collection"
            className="text-[10px] font-semibold uppercase tracking-[0.16em] text-accent  flex items-center gap-2 hover:text-white hover:bg-accent rounded-full border border-ink/15 px-5 py-2.5"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <SyncedProductGrid
          fallbackProducts={home.featuredProducts}
          limit={8}
          featured={true}
          skipInitialFetch={home.featuredProducts.length > 0}
        />
      </section>
      <ShoppableShowcase section={home.sections[HOME_SHOWCASE_SECTION_KEY]} />
      <HomeSpotlightsSection />



      <HomeIntroSection />

      <WhyChooseUsSection description="Bridging handloom textiles, ethnic & contemporary fashion, and scalable B2B wholesale apparel fulfillment from Jaipur." />

      <CustomerReviews />

      <HomeStoryCtaSection />

      <SiteFooter />
    </main>
  );
}
