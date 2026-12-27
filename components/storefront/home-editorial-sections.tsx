"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Gem, Layers, PackageCheck, Sparkles } from "lucide-react";
import { useSiteSettings } from "@/components/providers/site-settings-provider";
import spotlightFashionImg from "@/public/home/spotlight-kurti-suits.jpg";
import spotlightB2bImg from "@/public/home/spotlight-retail.jpg";
import homeIntroImg from "@/public/home/home-intro.webp";
import craftCtaImg from "@/public/sub-header.webp";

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
              Official Brand Store · {brand}
            </span>

            <h1 className="mt-4 font-serif text-3xl sm:text-4xl lg:text-5xl leading-[1.15] text-primary">
              {brand} — Heritage Textiles &amp; Modern Fashion.{" "}
              <span className="italic font-normal text-accent">
                Built for Retail &amp; B2B Apparel.
              </span>
            </h1>

            <p className="mt-5 text-sm sm:text-base leading-relaxed text-muted-foreground">
              At {brand}, we weave India&apos;s finest handloom fabrics into
              tailored ethnic wear, contemporary clothing, and dependable B2B
              wholesale apparel. From Bagru block-printed organic cottons and
              pure mulberry silks to size-graded bulk collections for fashion
              boutiques — every garment is crafted for comfort and fit.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-4 border-t border-border/80 pt-6 sm:grid-cols-3">
              <div className="flex items-start gap-2.5">
                <Gem size={18} className="mt-0.5 shrink-0 text-accent" />
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-primary">
                    Handloom Fabrics
                  </h3>
                  <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                    Pure mulberry silks, Chanderi &amp; AZO-free organic cottons.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Layers size={18} className="mt-0.5 shrink-0 text-accent" />
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-primary">
                    Fashion &amp; Apparel
                  </h3>
                  <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                    Ethnic kurtas, block-printed dresses &amp; seasonal edits.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <PackageCheck size={18} className="mt-0.5 shrink-0 text-accent" />
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-primary">
                    B2B Wholesale
                  </h3>
                  <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                    Size-set assortments, low MOQs &amp; private-label lots.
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
                  alt="Kala Qila handloom textiles, tailored fashion, and B2B apparel studio"
                  fill
                  placeholder="blur"
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover object-center transition duration-700 hover:scale-105"
                />
              </div>

              <div className="absolute -bottom-3 -left-3 rounded-lg border border-border bg-white/95 px-4 py-2.5 shadow-md backdrop-blur-sm sm:-bottom-4 sm:-left-4">
                <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-accent">
                  {brand} Atelier
                </p>
                <p className="font-serif text-sm font-semibold text-primary">
                  Clothing · Fashion · B2B Apparel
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
    key: "ethnic-fashion",
    image: spotlightFashionImg,
    alt: "Kala Qila Ethnic Wear, Kurtas and Handloom Fashion",
    badge: "Fashion & Ethnic Wear",
    title: "Tailored Kurtas & Festive Ensembles",
    copy: "Pure mulberry silks, Bagru block-print cottons, and artisanal silhouettes crafted for effortless everyday and occasion wear.",
    cta: "Explore Fashion",
    href: "/categories/women-western-wear-dress",
  },
  {
    key: "b2b-wholesale",
    image: spotlightB2bImg,
    alt: "Kala Qila B2B Wholesale Clothing and Boutique Apparel Supply",
    badge: "B2B Apparel",
    title: "B2B Wholesale & Boutique Supply",
    copy: "Size-graded garment assortments, low-MOQ wholesale lots, and private-label apparel tailored for fashion retailers.",
    cta: "Explore B2B Catalog",
    href: "/collection",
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
          Fashion &amp; B2B Apparel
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
        alt="Kala Qila handloom textiles and fashion atelier backdrop"
        fill
        placeholder="blur"
        sizes="100vw"
        className="object-cover object-center"
      />

      <div className="relative container mx-auto max-w-2xl px-4 text-center sm:px-6">
        <p className="text-[10px] uppercase tracking-[0.3em] text-primary font-bold">
          Clothing · Fashion · Handloom · B2B Apparel
        </p>
        <h2 className="mt-3 font-serif text-3xl sm:text-4xl lg:text-5xl text-primary leading-tight">
          Handloom Heritage, Modern Fashion &amp; B2B Scale
        </h2>
        <p className="mt-4 text-xs sm:text-sm leading-relaxed text-primary/80 font-medium">
          From Jaipur weaver clusters and seasonal clothing drops to
          size-graded wholesale apparel for boutiques, {brand} delivers
          timeless craft tailored for every wardrobe and retail floor.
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
