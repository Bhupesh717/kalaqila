"use client";

import Link from "next/link";
import { Clock, HelpCircle, Mail, MapPin, PackageCheck, Phone, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { useSiteSettings } from "@/components/providers/site-settings-provider";
import { resolveShippingConfig } from "@/src/lib/store/catalog";
import { PageIntro } from "@/components/site-shell";

export function ShippingViews() {
  const { settings } = useSiteSettings();

  const { freeThreshold, standardFee: defaultFee } = resolveShippingConfig(settings);
  const brand = settings.brand_name || "Kala Qila";

  const policies = [
    {
      icon: Truck,
      title: "Complimentary & Standard Shipping",
      copy: `Enjoy free domestic shipping across India on orders above ₹${freeThreshold.toLocaleString("en-IN")}. For orders below ₹${freeThreshold.toLocaleString("en-IN")}, a nominal flat delivery fee of ₹${defaultFee} is charged.`,
    },
    {
      icon: Clock,
      title: "Pan-India Express Delivery",
      copy: "We dispatch orders within 24–48 working hours from our fulfillment hub. Deliveries to major metros typically arrive in 2–4 business days, and rest of India within 3–6 business days.",
    },
    {
      icon: RotateCcw,
      title: "Hassle-Free 7-Day Returns",
      copy: "Unused, unwashed garments with original tags and protective packaging intact can be returned or exchanged within 7 days of delivery with doorstep pickup.",
    },
    {
      icon: PackageCheck,
      title: "Tamper-Proof Packaging",
      copy: "Every item is steam-sanitized, carefully folded, and shipped in moisture-resistant eco-friendly mailers to ensure it reaches you in pristine condition.",
    },
    {
      icon: ShieldCheck,
      title: "Real-Time Tracking & SMS Alerts",
      copy: "As soon as your parcel is dispatched, you receive a WhatsApp and SMS notification with a live tracking link to follow your order to your doorstep.",
    },
    {
      icon: MapPin,
      title: "20,000+ Pin Codes Covered",
      copy: "We partner with India's premier logistics providers (Blue Dart, Delhivery, XpressBees, DTDC) to serve almost all pincodes across all Indian states and Union Territories.",
    },
  ];

  return (
    <>
      <PageIntro
        eyebrow="Care, from our door to yours"
        title="Shipping & Returns"
        copy={`Everything you need to know before your ${brand} order begins its journey.`}
      />

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {policies.map((p) => {
            const Icon = p.icon;
            return (
              <article
                key={p.title}
                className="group relative flex flex-col justify-between rounded-xl border border-border bg-card p-6 transition-colors transition-shadow hover:border-accent/40 hover:shadow-md"
              >
                <div>
                  <div className="mb-4 inline-flex size-11 items-center justify-center rounded-lg bg-accent/10 text-accent transition-colors group-hover:bg-accent group-hover:text-white">
                    <Icon size={22} />
                  </div>
                  <h2 className="font-serif text-xl font-semibold text-primary">{p.title}</h2>
                  <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{p.copy}</p>
                </div>
              </article>
            );
          })}
        </div>

        {/* Support & Returns Concierge Card */}
        <div className="mt-12 rounded-2xl border border-accent/20 bg-secondary/50 p-6 sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-2">
              <div className="flex items-center gap-2 text-accent">
                <HelpCircle size={18} />
                <span className="text-[11px] font-semibold uppercase tracking-wider">
                  Need Help With Your Shipment?
                </span>
              </div>
              <h3 className="font-serif text-2xl font-bold text-primary">
                Our Customer Concierge is Here For You
              </h3>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Whether you need urgent order delivery, address modification, or doorstep size exchange, reach out to our team directly.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {settings.support_email && (
                <a
                  href={`mailto:${settings.support_email}`}
                  className="inline-flex items-center gap-2 rounded-md border border-input bg-background px-4 py-2.5 text-xs font-semibold text-primary shadow-xs transition hover:border-accent hover:text-accent"
                >
                  <Mail size={15} className="text-accent" />
                  <span>{settings.support_email}</span>
                </a>
              )}
              {settings.support_phone && (
                <a
                  href={`tel:${settings.support_phone.replace(/[^0-9+]/g, "")}`}
                  className="inline-flex items-center gap-2 rounded-md border border-input bg-background px-4 py-2.5 text-xs font-semibold text-primary shadow-xs transition hover:border-accent hover:text-accent"
                >
                  <Phone size={15} className="text-accent" />
                  <span>{settings.support_phone}</span>
                </a>
              )}
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-md bg-accent px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-accent/90"
              >
                Contact Concierge →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
