"use client";

import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import type { StoreCategory } from "@/src/lib/store/catalog";
import { useSiteSettings } from "@/components/providers/site-settings-provider";

function FooterSocialLinks() {
  const { settings } = useSiteSettings();
  const whatsappUrl = settings.whatsapp_number
    ? `https://wa.me/${settings.whatsapp_number.replace(/[^0-9]/g, "")}`
    : "https://wa.me/918824700161";

  return (
    <div className="mt-5">
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">
        Follow Us
      </p>
      <div className="mt-2.5 flex items-center gap-2">
        {settings.instagram_url && (
          <a
            href={settings.instagram_url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Follow ${settings.brand_name} on Instagram`}
            title="Instagram"
            className="flex size-8 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:border-accent hover:bg-accent/10 hover:text-accent hover:scale-110"
          >
            <svg
              viewBox="0 0 24 24"
              width="15"
              height="15"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
            </svg>
          </a>
        )}

        {settings.facebook_url && (
          <a
            href={settings.facebook_url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Connect with ${settings.brand_name} on Facebook`}
            title="Facebook"
            className="flex size-8 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:border-accent hover:bg-accent/10 hover:text-accent hover:scale-110"
          >
            <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
            </svg>
          </a>
        )}

        {settings.youtube_url && (
          <a
            href={settings.youtube_url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Watch ${settings.brand_name} on YouTube`}
            title="YouTube"
            className="flex size-8 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:border-accent hover:bg-accent/10 hover:text-accent hover:scale-110"
          >
            <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
            </svg>
          </a>
        )}

        {settings.whatsapp_number && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Chat with ${settings.brand_name} on WhatsApp`}
            title="WhatsApp Support"
            className="flex size-8 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-600 hover:scale-110"
          >
            <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
              <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
            </svg>
          </a>
        )}
      </div>
    </div>
  );
}

const CUSTOMER_CARE_LINKS = [
  { href: "/collection", label: "All Products" },
  { href: "/account?tab=orders", label: "My Orders & Receipts" },
  { href: "/account?tab=track", label: "Track Shipment" },
  { href: "/about", label: "Our Story" },
  { href: "/blog", label: "Blog & Updates" },
  { href: "/shipping", label: "Shipping & Returns" },
  { href: "/faq", label: "FAQ & Help Center" },
  { href: "/contact", label: "Contact Us" },
];

export function SiteFooterColumns({
  categoryList,
}: {
  categoryList: StoreCategory[];
}) {
  const { settings } = useSiteSettings();
  const year = new Date().getFullYear();

  const formattedAddress = settings.address
    ? `${settings.address}, ${settings.city} - ${settings.pincode}`
    : "10/523, Malviya Nagar Road, Jaipur - 302017";

  return (
    <>
      <div className="mx-auto container px-4 py-12 sm:px-6 sm:py-14 lg:px-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-3"
              aria-label={`${settings.brand_name || "KiddieQuick"} home`}
            >
              <Image
                src="/logo.png"
                alt="Logo"
                width={619}
                height={624}
                priority
                className="size-9 sm:size-10 object-contain shrink-0"
              />
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <Image
                    src="/KiddieQuick-Logo.svg"
                    alt={settings.brand_name || "KiddieQuick"}
                    width={704}
                    height={121}
                    priority
                    className="h-6 sm:h-[30px] w-auto object-contain"
                  />
                </div>
                <p className=" text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  {settings.tagline || "Kids · Men · Women Wear"}
                </p>
              </div>
            </Link>
            <p className="mt-3 max-w-xs text-xs leading-6 text-muted-foreground">
              Delivering quality everyday and celebration wear for kids, boys,
              girls, men, and women with contemporary Indian aesthetics.
            </p>
            <FooterSocialLinks />
          </div>

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">
              Shop by Category
            </p>
            <div className="mt-4 flex flex-col gap-2 text-xs text-muted-foreground">
              {categoryList.map((category) => (
                <Link
                  key={category.slug}
                  href={`/categories/${category.slug}`}
                  className="hover:text-accent transition"
                >
                  {category.name}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">
              Customer Care
            </p>
            <div className="mt-4 flex flex-col gap-2 text-xs text-muted-foreground">
              {CUSTOMER_CARE_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="hover:text-accent transition"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">
              {settings.brand_name || "KiddieQuick"}
            </p>
            <div className="mt-4 flex flex-col gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-2">
                <MapPin size={14} className="text-accent shrink-0" /> {formattedAddress}
              </span>
              <a
                href={`tel:${settings.support_phone}`}
                className="flex items-center gap-2 hover:text-accent transition"
              >
                <Phone size={14} className="text-accent shrink-0" /> {settings.support_phone}
              </a>
              <a
                href={`mailto:${settings.support_email}`}
                className="flex items-center gap-2 hover:text-accent transition"
              >
                <Mail size={14} className="text-accent shrink-0" /> {settings.support_email}
              </a>
              <div className="mt-2 text-[11px] text-muted-foreground/80 leading-5">
                Customer Support Hours:
                <br />
                Mon – Sat: 9:30 AM – 7:00 PM IST
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-border bg-secondary/20">
        <div className="mx-auto container px-4 py-5 sm:px-6 lg:px-12 flex flex-col items-center justify-between gap-3 text-[10px] text-muted-foreground sm:flex-row">
          <span>
            © {year > 2025 ? `2025–${year}` : year} {settings.brand_name || "KiddieQuick"}. All rights reserved.
          </span>
          <div className="flex items-center gap-4 text-[10px]">
            <Link
              href="/faq"
              className="transition hover:text-accent hover:underline underline-offset-4"
            >
              FAQ
            </Link>
            <span className="text-border">·</span>
            <Link
              href="/privacy"
              className="transition hover:text-accent hover:underline underline-offset-4"
            >
              Privacy Policy
            </Link>
            <span className="text-border">·</span>
            <Link
              href="/terms"
              className="transition hover:text-accent hover:underline underline-offset-4"
            >
              Terms &amp; Conditions
            </Link>
            <span className="text-border">·</span>
            <Link
              href="/admin/login"
              className="transition hover:text-accent hover:underline underline-offset-4"
            >
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
