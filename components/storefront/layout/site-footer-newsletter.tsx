"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import { useSiteSettings } from "@/components/providers/site-settings-provider";

export function SiteFooterNewsletter() {
  const { settings } = useSiteSettings();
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
      const response = await fetch("/api/newsletter/subscribe", {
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
        message: "Thank you for subscribing! Check your inbox for updates.",
      });
      setNewsletterEmail("");
      setTimeout(() => setNewsletterStatus(null), 5000);
    } catch {
      setNewsletterStatus({
        type: "error",
        message: "Unable to connect to server. Please try again later.",
      });
    } finally {
      setNewsletterLoading(false);
    }
  }

  return (
    <div className="border-b border-border bg-secondary/35">
      <div className="mx-auto container px-4 py-10 sm:px-6 sm:py-12 lg:px-12">
        <div className="flex flex-col items-center justify-between gap-6 lg:flex-row lg:gap-12">
          <div className="max-w-xl text-center lg:text-left">
            <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-accent">
              Stay Connected
            </span>
            <h3 className="mt-1.5 font-serif text-2xl font-bold text-primary sm:text-3xl">
              Join the {settings.brand_name || "KiddieQuick"} Family
            </h3>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              Subscribe for exclusive previews of upcoming kids, men &amp; women
              seasonal collections, styling stories, and special festive
              discounts.
            </p>
          </div>

          <div className="w-full max-w-md">
            <form onSubmit={handleNewsletterSubmit} className="flex gap-2">
              <input
                type="email"
                required
                aria-label="Email address for newsletter"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                className="h-11 w-full rounded-lg border border-border bg-white px-4 text-xs text-foreground placeholder:text-muted-foreground outline-none transition focus:border-accent focus:ring-1 focus:ring-accent"
              />
              <button
                type="submit"
                disabled={newsletterLoading}
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-accent px-5 text-xs font-semibold uppercase tracking-wider text-white shadow-sm transition hover:bg-accent/90 disabled:opacity-60"
              >
                {newsletterLoading ? (
                  <span className="inline-block size-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  <>
                    <span>Subscribe</span>
                    <ArrowRight size={14} />
                  </>
                )}
              </button>
            </form>

            {newsletterStatus && (
              <p
                role="status"
                className={`mt-2 text-xs font-medium ${
                  newsletterStatus.type === "success"
                    ? "text-emerald-700"
                    : "text-accent"
                }`}
              >
                {newsletterStatus.type === "success" ? "✓ " : "✕ "}
                {newsletterStatus.message}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
