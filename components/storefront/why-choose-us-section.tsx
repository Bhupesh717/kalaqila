"use client";

import {
  ArrowRight,
  Gem,
  RotateCcw,
  ShieldCheck,
  Smile,
  Sparkles,
  Truck,
} from "lucide-react";
import { useSiteSettings } from "@/components/providers/site-settings-provider";

const WHY_CHOOSE_US = [
  {
    icon: Smile,
    title: "Authentic Artisan Sourcing",
    description:
      "Direct partnerships with Jaipur handloom weavers, Bagru block printers, and GI-tagged handicraft collectives.",
  },
  {
    icon: Sparkles,
    title: "D2C E-Commerce Ready",
    description:
      "Barcode-tagged SKUs, eco-kraft retail packaging, and curated gift bundles engineered for fast online fulfillment.",
  },
  {
    icon: Gem,
    title: "Handloom & Craft Excellence",
    description:
      "AZO-free natural dyes, pure mulberry silks, seasoned Sheesham wood, and heirloom brassware crafted to last.",
  },
  {
    icon: ShieldCheck,
    title: "Export-Grade Compliance",
    description:
      "AQL quality inspection, HS-code documentation, and moisture-barrier packing for EU, UK, US & global buyers.",
  },
  {
    icon: Truck,
    title: "Pan-India & Global Logistics",
    description:
      "Reliable domestic courier dispatch and container-ready air or sea freight with live shipment tracking.",
  },
  {
    icon: RotateCcw,
    title: "Integrated IT & ERP Spine",
    description:
      "Real-time inventory sync, automated GST/export invoicing, and B2B buyer portals powered by modern web tech.",
  },
] as const;

export function WhyChooseUsSection({
  description,
}: {
  description: string;
}) {
  const { settings } = useSiteSettings();
  const brand = settings.brand_name || "Kala Qila";

  return (
    <section className="border-t border-border bg-stone-50/70 py-16 sm:py-24">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-accent">
            The {brand} Difference
          </p>
          <h2 className="mt-3 font-serif text-3xl text-primary sm:text-5xl">
            Why Choose {brand}
          </h2>
          <p className="mt-4 text-sm leading-7 text-muted-foreground">
            {description}
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_CHOOSE_US.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="group relative flex flex-col justify-between rounded-xl border border-border bg-white p-7 transition duration-300 hover:border-accent hover:shadow-sm"
              >
                <div>
                  <div className="flex size-11 items-center justify-center rounded-lg bg-accent/10 text-accent transition duration-300 group-hover:bg-accent group-hover:text-white">
                    <Icon size={22} />
                  </div>
                  <h3 className="mt-5 font-serif text-xl font-medium text-primary">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-xs leading-6 text-muted-foreground">
                    {item.description}
                  </p>
                </div>
                <div className="mt-6 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-accent opacity-0 transition group-hover:opacity-100">
                  <span>Quality assured</span>
                  <ArrowRight size={12} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
