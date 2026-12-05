import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/site-shell";
import { ShippingViews } from "@/components/storefront/shipping-views";
import { JsonLd } from "@/src/lib/seo/json-ld";
import { buildBreadcrumbSchema } from "@/src/lib/seo/schema-builders";
import { createPageMetadata } from "@/src/lib/seo/site-metadata";

export const metadata: Metadata = createPageMetadata({
  title: "Shipping & Returns Policy",
  description:
    "Shipping timelines, free pan-India delivery above INR 1,999, export freight options, and easy return policy at Kala Qila.",
  path: "/shipping",
});

export default function ShippingPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Shipping & Returns", path: "/shipping" },
        ])}
      />
      <SiteHeader />
      <ShippingViews />
      <SiteFooter />
    </main>
  );
}
