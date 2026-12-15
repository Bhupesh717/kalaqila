"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Gem,
  Mail,
  MapPin,
  PackageCheck,
  Phone,
  Sparkles,
} from "lucide-react";
import { useSiteSettings } from "@/components/providers/site-settings-provider";
import heroPortrait from "@/public/about/about-fashion-hero.jpg";
import craftDetailImg from "@/public/about/pillar-craft-detail.jpg";
import pillarTextileImg from "@/public/about/pillar-textile.jpg";
import pillarFashionImg from "@/public/about/pillar-fashion.jpg";
import pillarB2bApparelImg from "@/public/about/pillar-b2b-apparel.jpg";

const ATELIER_METRICS = [
  {
    value: "3 Core Lines",
    label: "Fashion & Apparel",
    detail:
      "Handloom textiles, seasonal clothing collections, and B2B wholesale under one roof",
  },
  {
    value: "100%",
    label: "Fabric & Stitch QA",
    detail:
      "AZO-free natural dyes, breathable organic cottons, pure silks, and multi-stage garment inspection",
  },
  {
    value: "200+ Partners",
    label: "B2B Retail Network",
    detail:
      "Trusted wholesale supply for multi-brand boutiques, fashion labels, and retail buyers across India",
  },
  {
    value: "Low MOQs",
    label: "B2B & Bulk Orders",
    detail:
      "Flexible wholesale quantities, size-set assortments, and dedicated account support for fashion buyers",
  },
] as const;

const CRAFT_PILLARS = [
  {
    number: "01",
    title: "Handloom Textiles & Apparel Fabrics",
    image: pillarTextileImg,
    alt: "Pure handloom silk and block-printed apparel fabrics from Jaipur",
    copy: "Pure mulberry silks, Bagru & Sanganeri organic cottons, Chanderi weaves, and handworked zari yardage sourced directly for fine clothing.",
  },
  {
    number: "02",
    title: "Ethnic & Contemporary Fashion",
    image: pillarFashionImg,
    alt: "Curated ethnic kurtas, block-printed dresses, and contemporary Indian fashion",
    copy: "Tailored ethnic ensembles, festive kurtas, hand-block printed dresses, and everyday silhouettes designed for modern wardrobes.",
  },
  {
    number: "03",
    title: "B2B Wholesale & Private Label",
    image: pillarB2bApparelImg,
    alt: "B2B wholesale apparel stacks, fabric swatches, and garment production studio",
    copy: "Bulk garment production, size-graded retail assortments, custom fabric sourcing, and reliable B2B fulfillment for boutiques and fashion labels.",
  },
] as const;

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Fabric & Weaver Sourcing",
    copy: "We partner directly with handloom weavers, block printers, and textile clusters across Rajasthan and India, verifying yarn purity and fair wages.",
  },
  {
    step: "02",
    title: "Pattern, Tailoring & Finishing",
    copy: "Master pattern-makers and tailors craft every silhouette with consistent size grading, reinforced seams, and clean garment finishing.",
  },
  {
    step: "03",
    title: "Quality Grading & Packaging",
    copy: "Each piece undergoes multi-point stitch and colorfastness checks before being steamed, tagged, and packed in eco-friendly cotton and kraft wraps.",
  },
  {
    step: "04",
    title: "B2B & Retail Fulfillment",
    copy: "From individual wardrobe orders to bulk size-set cartons for boutiques and wholesale partners, we dispatch reliably across India.",
  },
] as const;

export function AboutHighlightsSection() {
  return (
    <section
      aria-label="Company highlights"
      className="border-b border-border bg-popover"
    >
      <div className="container mx-auto grid grid-cols-2 divide-x divide-y divide-border px-0 sm:px-6 lg:grid-cols-4 lg:divide-y-0">
        {ATELIER_METRICS.map((item) => (
          <div key={item.label} className="px-5 py-7 sm:px-6 sm:py-9">
            <p className="font-serif text-3xl text-primary sm:text-4xl">
              {item.value}
            </p>
            <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">
              {item.label}
            </p>
            <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
              {item.detail}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function AboutEthosSection() {
  return (
    <section className="container mx-auto px-4 py-14 sm:px-6 lg:py-20">
      <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        <div className="relative pb-8 sm:pr-8">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-border bg-secondary">
            <Image
              src={heroPortrait}
              alt="Kala Qila heritage textiles and craftsmanship"
              fill
              placeholder="blur"
              sizes="(max-width: 1024px) 100vw, 48vw"
              className="object-cover object-center"
            />
          </div>

          <div className="absolute bottom-0 right-0 hidden w-44 overflow-hidden rounded-xl border-4 border-background bg-popover shadow-lg sm:block md:w-52">
            <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
              <Image
                src={craftDetailImg}
                alt="Handloom textile and apparel fabric curation"
                fill
                placeholder="blur"
                sizes="208px"
                className="object-cover"
              />
            </div>
            <p className="px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.18em] text-accent">
              Kala Qila · Fashion &amp; B2B
            </p>
          </div>
        </div>

        <div className="max-w-xl">
          <p className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-accent">
            <Sparkles size={13} /> Our purpose &amp; ethos
          </p>
          <h2 className="mt-4 font-serif text-4xl leading-[1.12] text-primary sm:text-5xl">
            From Traditional Looms to Modern Fashion &amp; B2B.
          </h2>
          <p className="mt-6 text-sm leading-8 text-muted-foreground sm:text-base sm:leading-8">
            Kala Qila was founded to bring India&apos;s finest handloom textiles
            and artisanal craftsmanship into everyday clothing, festive fashion,
            and dependable B2B apparel supply.
          </p>
          <p className="mt-4 text-sm leading-8 text-muted-foreground">
            Whether you are shopping for hand-block printed dresses and ethnic
            kurtas, or sourcing bulk wholesale garments and private-label
            collections for your boutique, our atelier delivers precision in
            every stitch.
          </p>

          <div className="mt-8 grid gap-4 border-t border-border pt-6 sm:grid-cols-2">
            <div>
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                <Gem size={14} className="text-accent" /> Artisanal Fabric &amp;
                Fit
              </p>
              <p className="mt-1.5 text-xs leading-6 text-muted-foreground">
                Every handloom weave, natural dye, and tailored seam undergoes
                strict comfort, drape, and durability quality checks.
              </p>
            </div>
            <div>
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                <PackageCheck size={14} className="text-accent" /> B2B Wholesale
                &amp; D2C
              </p>
              <p className="mt-1.5 text-xs leading-6 text-muted-foreground">
                Seamless wholesale ordering, consistent size grading, and
                dependable dispatch for retail shoppers and B2B fashion buyers.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/collection"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-primary/90"
            >
              Explore catalog <ArrowRight size={14} />
            </Link>
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 rounded-lg border border-input bg-white px-6 py-3.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-primary transition hover:border-primary"
            >
              Read fashion journal
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function AboutCraftPillarsSection() {
  return (
    <section className="border-y border-border bg-secondary py-14 sm:py-20">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-accent">
            Our core pillars
          </p>
          <h2 className="mt-3 font-serif text-3xl text-primary sm:text-5xl">
            Three Pillars of Craft &amp; Fashion
          </h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            Connecting heritage textile weavers, contemporary garment design,
            and scalable B2B apparel supply.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {CRAFT_PILLARS.map((pillar) => (
            <article
              key={pillar.number}
              className="group flex flex-col overflow-hidden rounded-2xl border border-input bg-popover shadow-xs"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
                <Image
                  src={pillar.image}
                  alt={pillar.alt}
                  fill
                  placeholder="blur"
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover object-[center_22%] transition duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <span className="font-serif text-lg text-accent">
                  {pillar.number}
                </span>
                <h3 className="mt-1 font-serif text-2xl text-primary">
                  {pillar.title}
                </h3>
                <p className="mt-3 text-xs leading-6 text-muted-foreground">
                  {pillar.copy}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function AboutProcessSection() {
  return (
    <section className="container mx-auto px-4 py-14 sm:px-6 lg:py-20">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-accent">
            End-to-end operations
          </p>
          <h2 className="mt-2 font-serif text-3xl text-primary sm:text-4xl">
            From Handloom Weave to Wardrobe &amp; Retail
          </h2>
        </div>
        <Link
          href="/contact"
          className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-primary underline underline-offset-4 transition hover:text-accent"
        >
          B2B &amp; bulk enquiries <ArrowRight size={13} />
        </Link>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {PROCESS_STEPS.map((item) => (
          <div
            key={item.step}
            className="flex flex-col justify-between rounded-xl border border-border bg-white p-6"
          >
            <div>
              <span className="inline-block rounded-md border border-border bg-background px-2.5 py-1 font-mono text-[11px] font-semibold text-accent">
                STEP {item.step}
              </span>
              <h3 className="mt-4 font-serif text-xl text-primary">
                {item.title}
              </h3>
              <p className="mt-2.5 text-xs leading-6 text-muted-foreground">
                {item.copy}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function AboutQuoteAndSupportSection() {
  const { settings } = useSiteSettings();
  const brand = settings.brand_name || "Kala Qila";
  const addressStr = [
    settings.address,
    settings.city,
    settings.state,
    settings.pincode,
    "India",
  ]
    .filter(Boolean)
    .join(", ");
  const phone =
    settings.whatsapp_number || settings.support_phone || "+91 98765 43210";
  const cleanPhone = phone.replace(/[^0-9+]/g, "");
  const email = settings.support_email || "hello@kalaqila.in";

  return (
    <>
      <section className="bg-primary px-5 py-16 text-center text-primary-foreground sm:py-20">
        <div className="mx-auto max-w-3xl">
          <div
            aria-hidden="true"
            className="mx-auto mb-6 h-px w-16 bg-yellow-400/70"
          />
          <blockquote className="font-serif text-3xl leading-snug sm:text-4xl md:text-5xl">
            “Great clothing honors both the weaver&apos;s hand and the craft of
            tailoring built for the modern wardrobe.”
          </blockquote>
          <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.3em] text-emerald-100/80">
            House of {brand} · Clothing, Fashion &amp; B2B Apparel
          </p>
        </div>
      </section>

      <section className="container mx-auto px-4 py-14 sm:px-6 lg:py-16">
        <div className="grid gap-8 rounded-2xl border border-border bg-popover p-7 sm:p-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-accent">
              Partner with us
            </p>
            <h2 className="mt-2 font-serif text-3xl text-primary sm:text-4xl">
              Connect with our fashion &amp; B2B team
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-muted-foreground">
              Whether you are curating seasonal clothing for your boutique,
              placing a bulk wholesale garment order, or looking for custom
              apparel sourcing, our team is ready to help.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-primary/90"
              >
                Request consultation <ArrowRight size={13} />
              </Link>
              <Link
                href="/collection"
                className="inline-flex items-center rounded-lg border border-input bg-white px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-primary transition hover:border-primary"
              >
                Browse catalog
              </Link>
            </div>
          </div>

          <div className="space-y-3 border-t border-border pt-6 text-xs text-muted-foreground lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            <p className="flex items-start gap-2.5">
              <MapPin size={15} className="mt-0.5 shrink-0 text-accent" />
              <span>
                <strong className="block text-primary">
                  Atelier &amp; Wholesale Studio
                </strong>
                {addressStr}
              </span>
            </p>
            <p className="flex items-start gap-2.5">
              <Clock size={15} className="mt-0.5 shrink-0 text-accent" />
              <span>
                <strong className="block text-primary">Business Hours</strong>
                Monday – Saturday · 9:30 AM – 7:30 PM IST
              </span>
            </p>
            <p className="flex items-start gap-2.5">
              <Phone size={15} className="mt-0.5 shrink-0 text-accent" />
              <span>
                <strong className="block text-primary">
                  B2B Desk &amp; WhatsApp
                </strong>
                <a
                  href={`tel:${cleanPhone}`}
                  className="hover:text-primary transition"
                >
                  {phone}
                </a>
              </span>
            </p>
            <p className="flex items-start gap-2.5">
              <Mail size={15} className="mt-0.5 shrink-0 text-accent" />
              <span>
                <strong className="block text-primary">Email</strong>
                <a
                  href={`mailto:${email}`}
                  className="hover:text-primary transition"
                >
                  {email}
                </a>
              </span>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
