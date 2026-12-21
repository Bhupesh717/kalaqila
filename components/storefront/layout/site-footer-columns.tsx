"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import { apiFetch } from "@/src/lib/api/http-client";
import type { StoreCategory } from "@/src/lib/store/catalog";
import { useSiteSettings } from "@/components/providers/site-settings-provider";

function FooterSocialLinks() {
  const { settings } = useSiteSettings();
  const whatsappUrl = settings.whatsapp_number
    ? `https://wa.me/${settings.whatsapp_number.replace(/[^0-9]/g, "")}`
    : "https://wa.me/918824700161";

  return (
    <div className="mt-5">
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-300">
        Follow Us
      </p>
      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        {settings.instagram_url && (
          <a
            href={settings.instagram_url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Follow ${settings.brand_name} on Instagram`}
            title="Instagram"
            className="flex size-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.07] text-slate-200 transition hover:border-rose-400/60 hover:bg-white/15 hover:text-white hover:scale-105"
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
            className="flex size-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:border-rose-300 hover:bg-white/20 hover:text-rose-200 hover:scale-110"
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
            className="flex size-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:border-rose-300 hover:bg-white/20 hover:text-rose-200 hover:scale-110"
          >
            <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
            </svg>
          </a>
        )}

        {settings.snapchat_url && (
          <a
            href={settings.snapchat_url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Add ${settings.brand_name} on Snapchat`}
            title="Snapchat"
            className="flex size-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:border-yellow-300 hover:bg-yellow-400/20 hover:text-yellow-200 hover:scale-110"
          >
            <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
              <path d="M12.206.793c.99 0 4.347.276 5.93 3.821.529 1.193.403 3.219.299 4.847l-.003.06c-.012.18-.022.345-.03.51.075.045.203.09.401.09.3-.016.659-.12 1.033-.301.165-.088.344-.104.464-.104.182 0 .359.029.509.09.45.149.734.479.734.838.015.449-.39.839-1.213 1.168-.089.029-.209.075-.344.119-.45.135-1.139.36-1.333.81-.09.224-.061.524.12.868l.015.015c.06.136 1.526 3.475 4.791 4.014.255.044.435.27.42.509 0 .075-.015.149-.045.225-.24.569-1.273.988-3.146 1.271-.059.091-.12.375-.164.57-.029.179-.074.36-.134.553-.076.271-.27.405-.555.405h-.03c-.135 0-.313-.031-.538-.074-.36-.075-.765-.135-1.273-.135-.3 0-.599.015-.913.074-.6.104-1.123.464-1.723.884-.853.599-1.826 1.288-3.294 1.288-.06 0-.119-.015-.18-.015h-.149c-1.468 0-2.427-.675-3.279-1.288-.599-.42-1.107-.779-1.707-.884-.314-.045-.629-.074-.928-.074-.54 0-.958.089-1.272.149-.211.043-.391.074-.54.074-.374 0-.523-.224-.583-.42-.061-.192-.09-.389-.135-.567-.046-.181-.105-.494-.166-.57-1.918-.222-2.95-.642-3.189-1.226-.031-.063-.052-.15-.055-.225-.015-.243.165-.465.42-.509 3.264-.54 4.73-3.879 4.791-4.02l.016-.029c.18-.345.224-.645.119-.869-.195-.434-.884-.658-1.332-.809-.121-.029-.24-.074-.346-.119-1.107-.435-1.252-.93-1.252-1.213 0-.465.375-.809.839-.868.12-.015.24-.029.345-.029.225 0 .45.06.645.134.344.165.689.255.974.255.149 0 .27-.029.344-.074-.015-.18-.029-.36-.044-.54-.105-1.628-.24-3.654.299-4.847C7.859 1.069 11.216.793 12.206.793z" />
            </svg>
          </a>
        )}

        {settings.linkedin_url && (
          <a
            href={settings.linkedin_url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Connect with ${settings.brand_name} on LinkedIn`}
            title="LinkedIn"
            className="flex size-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:border-sky-300 hover:bg-sky-500/20 hover:text-sky-200 hover:scale-110"
          >
            <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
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
            className="flex size-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:border-emerald-300 hover:bg-emerald-500/20 hover:text-emerald-200 hover:scale-110"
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
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterLoading, setNewsletterLoading] = useState(false);
  const [newsletterStatus, setNewsletterStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  async function handleNewsletterSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleanEmail = newsletterEmail.trim();
    if (!cleanEmail) return;

    setNewsletterLoading(true);
    setNewsletterStatus(null);

    try {
      const response = await apiFetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ email: cleanEmail, source: "footer" }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        setNewsletterStatus({
          type: "error",
          message:
            errData?.error?.message || "Failed to subscribe. Please try again.",
        });
        return;
      }

      const data = await response.json().catch(() => null);
      if (!data?.success) {
        setNewsletterStatus({
          type: "error",
          message:
            data?.error?.message || "Failed to subscribe. Please try again.",
        });
        return;
      }

      setNewsletterStatus({
        type: "success",
        message: "Thank you for subscribing!",
      });
      setNewsletterEmail("");
      setTimeout(() => setNewsletterStatus(null), 5000);
    } catch {
      setNewsletterStatus({
        type: "error",
        message: "Unable to connect. Please try again.",
      });
    } finally {
      setNewsletterLoading(false);
    }
  }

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
              className="inline-flex items-center"
              aria-label={`${settings.brand_name || "Kala Qila"} home`}
            >
              <Image
                src="/logo.svg"
                alt={settings.brand_name || "Kala Qila"}
                width={2014}
                height={416}
                priority
                className="h-10 w-auto sm:h-11 object-contain brightness-0 invert"
              />
            </Link>
            <p className="mt-3.5 max-w-xs text-xs leading-6 text-slate-300/80">
              Bringing authentic Indian handloom textiles, ethnic &amp;
              contemporary fashion, and B2B wholesale apparel from Jaipur to
              modern wardrobes and boutiques.
            </p>
            <FooterSocialLinks />
          </div>

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white">
              Shop by Category
            </p>
            <div className="mt-4 flex flex-col gap-2.5 text-xs text-slate-300/80">
              {categoryList.map((category) => (
                <Link
                  key={category.slug}
                  href={`/categories/${category.slug}`}
                  className="hover:text-white transition"
                >
                  {category.name}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white">
              Customer Care
            </p>
            <div className="mt-4 flex flex-col gap-2.5 text-xs text-slate-300/80">
              {CUSTOMER_CARE_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="hover:text-white transition"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-rose-300">
              Stay Connected
            </p>
            <h3 className="mt-2 font-serif text-lg font-semibold text-white">
              Join the {settings.brand_name || "Kala Qila"} Network
            </h3>
            <p className="mt-1.5 text-xs leading-5 text-slate-300/75">
              New clothing drops, textile stories &amp; B2B lookbook updates.
            </p>

            <form
              onSubmit={handleNewsletterSubmit}
              className="mt-3.5 flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.07] p-1 focus-within:border-white/35"
            >
              <input
                type="email"
                required
                aria-label="Email address for newsletter"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email"
                className="h-9 min-w-0 flex-1 bg-transparent px-3 text-xs text-white placeholder:text-slate-300/55 outline-none"
              />
              <button
                type="submit"
                disabled={newsletterLoading}
                aria-label="Subscribe to newsletter"
                className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-accent px-3.5 text-[10px] font-semibold uppercase tracking-wider text-white transition hover:bg-accent/90 disabled:opacity-60"
              >
                {newsletterLoading ? (
                  <span className="inline-block size-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  <>
                    <span>Join</span>
                    <ArrowRight size={13} />
                  </>
                )}
              </button>
            </form>

            {newsletterStatus && (
              <p
                role="status"
                className={`mt-2 text-[11px] font-medium ${newsletterStatus.type === "success"
                  ? "text-teal-300"
                  : "text-rose-300"
                  }`}
              >
                {newsletterStatus.type === "success" ? "✓ " : "✕ "}
                {newsletterStatus.message}
              </p>
            )}


          </div>
        </div>
      </div>

      <div className="border-t border-white/10 bg-black/25">
        <div className="mx-auto container px-4 py-5 sm:px-6 lg:px-12 flex flex-col items-center justify-between gap-3 text-[10px] text-slate-300/65 sm:flex-row">
          <span>
            © {year > 2025 ? `2025–${year}` : year} {settings.brand_name || "Kala Qila"}. All rights reserved.
          </span>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[10px]">
            <Link
              href="/about"
              className="transition hover:text-white hover:underline underline-offset-4"
            >
              About Us
            </Link>
            <span className="text-white/20">·</span>
            <Link
              href="/contact"
              className="transition hover:text-white hover:underline underline-offset-4"
            >
              Contact
            </Link>
            <span className="text-white/20">·</span>
            <Link
              href="/faq"
              className="transition hover:text-white hover:underline underline-offset-4"
            >
              FAQ
            </Link>
            <span className="text-white/20">·</span>
            <Link
              href="/privacy"
              className="transition hover:text-white hover:underline underline-offset-4"
            >
              Privacy Policy
            </Link>
            <span className="text-white/20">·</span>
            <Link
              href="/terms"
              className="transition hover:text-white hover:underline underline-offset-4"
            >
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
