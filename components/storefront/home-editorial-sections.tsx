"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Gem, Globe, Laptop, Sparkles } from "lucide-react";
import { useSiteSettings } from "@/components/providers/site-settings-provider";
import spotlightTextileCraftImg from "@/public/home/spotlight-textile-craft.jpg";
import spotlightExportItImg from "@/public/home/spotlight-retail.jpg";
import homeIntroImg from "@/public/home/home-intro.jpg";
import craftCtaImg from "@/public/sub-header.png";

export function HomeIntroSection() {
  const { settings } = useSiteSettings();
  const brand = settings.brand_name || "Kala Qila";

  return (
    <section className="border-y border-border bg-popover/60 py-14 sm:py-20">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/5 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.25em] text-accent">
              <Sparkles size={12} />
              Welcome to {brand}
            </span>

            <h2 className="mt-4 font-serif text-3xl sm:text-4xl lg:text-5xl leading-[1.15] text-primary">
              Heritage Craft. Global Trade.{" "}
              <span className="italic font-normal text-accent">
                Powered by Modern IT.
              </span>
            </h2>

            <p className="mt-5 text-sm sm:text-base leading-relaxed text-muted-foreground">
              At {brand}, we connect India&apos;s finest handloom textiles and
              artisanal handicrafts with D2C e-commerce, compliant international
              export logistics, and enterprise IT solutions. From Bagru
              block-printed organic cottons and Jaipur blue pottery to bulk
              export consignments and custom ERP portals — every offering is
              built for quality and scale.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-4 border-t border-border/80 pt-6 sm:grid-cols-3">
              <div className="flex items-start gap-2.5">
                <Gem size={18} className="mt-0.5 shrink-0 text-accent" />
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-primary">
                    Textile &amp; Handicraft
                  </h3>
                  <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                    Handloom silks, AZO-free cottons &amp; GI-tagged artifacts.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Globe size={18} className="mt-0.5 shrink-0 text-accent" />
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-primary">
                    E-Commerce &amp; Export
                  </h3>
                  <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                    D2C retail bundles &amp; HS-coded global wholesale lots.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Laptop size={18} className="mt-0.5 shrink-0 text-accent" />
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-primary">
                    Enterprise IT Spine
                  </h3>
                  <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                    Omnichannel storefronts, inventory ERP &amp; B2B portals.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-primary/90"
              >
                <span>Our Story</span>
                <ArrowRight size={14} />
              </Link>
              <Link
                href="/collection"
                className="inline-flex items-center gap-2 rounded-lg border border-input bg-white px-6 py-3.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-primary transition hover:border-accent hover:text-accent"
              >
                <span>Explore Catalog</span>
              </Link>
            </div>
          </div>

          <div className="relative lg:col-span-5">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              <div
                aria-hidden="true"
                className="absolute -bottom-3 -right-3 size-full rounded-2xl border-2 border-accent/30 bg-secondary/40 sm:-bottom-4 sm:-right-4"
              />

              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border bg-secondary shadow-md">
                <Image
                  src={homeIntroImg}
                  alt="Kala Qila handloom textiles, handicrafts, export packaging, and digital IT studio"
                  fill
                  placeholder="blur"
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover object-center transition duration-700 hover:scale-105"
                />
              </div>

              <div className="absolute -bottom-3 -left-3 rounded-lg border border-border bg-white/95 px-4 py-2.5 shadow-md backdrop-blur-sm sm:-bottom-4 sm:-left-4">
                <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-accent">
                  {brand} Studio
                </p>
                <p className="font-serif text-sm font-semibold text-primary">
                  Textile · Handicraft · Export · IT
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const SPOTLIGHTS = [
  {
    key: "textile-craft",
    image: spotlightTextileCraftImg,
    alt: "Kala Qila Handloom Textiles and Indian Handicrafts",
    badge: "Textile & Handicraft",
    title: "Handloom Textiles & Heritage Craft",
    copy: "Pure mulberry silks, Bagru block-print cottons, Jaipur blue pottery, and brassware curated for boutiques and global interiors.",
    cta: "Explore Textiles",
    href: "/categories/textile",
  },
  {
    key: "export-it",
    image: spotlightExportItImg,
    alt: "Kala Qila D2C E-Commerce, Global Export and IT Platforms",
    badge: "E-Commerce, Export & IT",
    title: "Global Export & Digital Trade Tech",
    copy: "Container-ready wholesale consignments, eco-kraft D2C packaging kits, and custom Next.js + Laravel ERP platforms.",
    cta: "Explore Export & IT",
    href: "/categories/export",
  },
] as const;

export function HomeSpotlightsSection() {
  return (
    <section className="container mx-auto px-4 py-8 sm:px-6 sm:py-14">
      <div className="mb-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-accent">
          Curated Spotlights
        </p>
        <h2 className="mt-2 font-serif text-3xl sm:text-4xl text-primary">
          Craftsmanship &amp; Global Commerce
        </h2>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {SPOTLIGHTS.map((item) => (
          <div
            key={item.key}
            className="group relative overflow-hidden rounded-2xl border border-border bg-secondary shadow-sm"
          >
            <div className="relative aspect-[3/4] w-full overflow-hidden">
              <Image
                src={item.image}
                alt={item.alt}
                fill
                placeholder="blur"
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover object-center transition duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 text-white">
                <span className="inline-block rounded-full bg-accent px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white">
                  {item.badge}
                </span>
                <h3 className="mt-3 font-serif text-2xl sm:text-3xl lg:text-4xl leading-tight text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-stone-200 line-clamp-2 max-w-md">
                  {item.copy}
                </p>
                <div className="mt-5">
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-primary transition duration-300 hover:bg-accent hover:text-white"
                  >
                    <span>{item.cta}</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function HomeStoryCtaSection() {
  const { settings } = useSiteSettings();
  const brand = settings.brand_name || "Kala Qila";

  return (
    <section className="relative overflow-hidden border-t border-border py-14 text-primary sm:py-16">
      <Image
        src={craftCtaImg}
        alt="Kala Qila heritage textiles and global trade backdrop"
        fill
        placeholder="blur"
        sizes="100vw"
        className="object-cover object-center"
      />

      <div className="relative container mx-auto max-w-2xl px-4 text-center sm:px-6">
        <p className="text-[10px] uppercase tracking-[0.3em] text-primary font-bold">
          Textile · Handicraft · E-Commerce · Export · IT
        </p>
        <h2 className="mt-3 font-serif text-3xl sm:text-4xl lg:text-5xl text-primary leading-tight">
          Handloom Heritage, Global Export &amp; Digital Commerce
        </h2>
        <p className="mt-4 text-xs sm:text-sm leading-relaxed text-primary/80 font-medium">
          From Jaipur artisan clusters and export-ready bulk consignments to D2C
          packaging and custom enterprise IT portals, {brand} bridges authentic
          craft with global scale.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/collection"
            className="rounded-lg bg-primary px-7 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-primary/90 shadow-md"
          >
            Explore All Collections
          </Link>
          <Link
            href="/about"
            className="rounded-lg border border-primary/40 bg-white/80 px-7 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary backdrop-blur-sm transition hover:bg-primary hover:text-white shadow-xs"
          >
            Our Story
          </Link>
        </div>
      </div>
    </section>
  );
}
