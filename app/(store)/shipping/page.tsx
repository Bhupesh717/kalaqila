import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/site-shell";
import { ShippingViews } from "@/components/storefront/shipping-views";

export const metadata: Metadata = {
  title: "Shipping & Returns",
  description:
    "Shipping timelines, pan-India delivery, and return policy for KiddieQuick.",
};

export default function ShippingPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <ShippingViews />
      <SiteFooter />
    </main>
  );
}
