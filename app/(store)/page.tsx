import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-shell";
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
import { getServerApiUrl } from "@/src/lib/api/config";

export const dynamic = "force-dynamic";

async function getLiveBanners() {
  try {
    const res = await fetch(getServerApiUrl("/api/banners"), {
      cache: "no-store",
    });
    if (!res.ok) return [];
    const payload = await res.json().catch(() => null);
    if (payload?.success && Array.isArray(payload.data)) {
      return payload.data;
    }
  } catch {}
  return [];
}

async function getLiveCategories() {
  try {
    const res = await fetch(getServerApiUrl("/api/categories"), {
      cache: "no-store",
    });
    if (!res.ok) return [];
    const payload = await res.json().catch(() => null);
    if (payload?.success && Array.isArray(payload.data)) {
      return payload.data;
    }
  } catch {}
  return [];
}

async function getLiveFeaturedProducts() {
  try {
    const res = await fetch(
      getServerApiUrl("/api/products?featured=1&limit=8"),
      {
        cache: "no-store",
      },
    );
    if (!res.ok) return [];
    const payload = await res.json().catch(() => null);
    if (payload?.success && Array.isArray(payload.data)) {
      return payload.data.filter(
        (p: { isFeatured?: boolean; is_featured?: boolean }) =>
          Boolean(p.isFeatured ?? p.is_featured),
      );
    }
  } catch {}
  return [];
}

export default async function HomePage() {
  const [activeBanners, categoryList, featuredProducts] = await Promise.all([
    getLiveBanners(),
    getLiveCategories(),
    getLiveFeaturedProducts(),
  ]);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      <HeroBanner banners={activeBanners} />

      <CategorySlider categories={categoryList} />

      <HomeIntroSection />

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
          fallbackProducts={featuredProducts}
          limit={8}
          featured={true}
        />
      </section>

      <ShoppableShowcase />

      <WhyChooseUsSection description="Thoughtfully crafted everyday & festive wear for kids, men & women — combining comfort, safety, and modern elegance." />

      <HomeSpotlightsSection />

      <CustomerReviews />

      <HomeStoryCtaSection />

      <SiteFooter />
    </main>
  );
}
