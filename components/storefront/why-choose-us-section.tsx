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
    title: "Skin-Friendly & Baby-Safe",
    description:
      "100% combed cottons, pure breathable linens, and certified non-toxic dyes gentle on sensitive skin.",
  },
  {
    icon: Sparkles,
    title: "All-Day Active Comfort",
    description:
      "Tagless neck labels, soft itch-free seams, and flexible stretch cuts designed for happy movement.",
  },
  {
    icon: Gem,
    title: "Curated Family Wardrobe",
    description:
      "One destination for smart kids wear, festive Indian kurtas & suits, and elevated western styles.",
  },
  {
    icon: ShieldCheck,
    title: "Tested Durability",
    description:
      "Double-needle reinforced seams and colorfast fabrics crafted to withstand active days and repeated washes.",
  },
  {
    icon: Truck,
    title: "Pan-India Express Dispatch",
    description:
      "Prompt delivery across 20,000+ pin codes in India with real-time tracking straight to your doorstep.",
  },
  {
    icon: RotateCcw,
    title: "Easy 7-Day Returns & Exchanges",
    description:
      "Hassle-free size exchanges and smooth returns backed by friendly customer support via WhatsApp & phone.",
  },
] as const;

export function WhyChooseUsSection({
  description,
}: {
  description: string;
}) {
  const { settings } = useSiteSettings();
  const brand = settings.brand_name || "KiddieQuick";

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
