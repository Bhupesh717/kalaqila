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
    title: "Authentic Weaver Sourcing",
    description:
      "Direct partnerships with Jaipur handloom weavers, Bagru block printers, and master garment tailors.",
  },
  {
    icon: Sparkles,
    title: "Curated Fashion & Silhouettes",
    description:
      "Timeless ethnic wear, breathable everyday kurtas, and contemporary silhouettes tailored for comfort and drape.",
  },
  {
    icon: Gem,
    title: "Pure Handloom & Skin-Safe Dyes",
    description:
      "AZO-free natural dyes, pure mulberry silks, Chanderi weaves, and bio-washed organic cotton fabrics.",
  },
  {
    icon: ShieldCheck,
    title: "Multi-Stage Garment QA",
    description:
      "Pre-shrunk fabric testing, reinforced seam checks, and consistent size grading across every retail and B2B lot.",
  },
  {
    icon: Truck,
    title: "Pan-India Retail & Bulk Dispatch",
    description:
      "Fast doorstep delivery for D2C shoppers and reliable carton dispatch for B2B boutiques and wholesale partners.",
  },
  {
    icon: RotateCcw,
    title: "Flexible B2B & Size Exchanges",
    description:
      "Low-MOQ wholesale tiers, private-label tagging for retail partners, and hassle-free 7-day size exchanges.",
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
