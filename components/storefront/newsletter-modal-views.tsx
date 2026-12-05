"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Copy,
  Gift,
  Loader2,
  Mail,
  Sparkles,
} from "lucide-react";
import type { FormEvent } from "react";
import { useSiteSettings } from "@/components/providers/site-settings-provider";

export function NewsletterVisualColumn() {
  return (
    <div className="relative hidden min-h-[420px] md:flex flex-col justify-between overflow-hidden bg-primary p-6 text-white">
      <Image
        src="/about/pillar-textile.jpg"
        alt="Kala Qila Collection"
        fill
        sizes="(max-width: 768px) 100vw, 360px"
        className="object-cover object-center opacity-65"
        priority
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/20" />

      <div className="relative z-10">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/40 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.22em] text-emerald-100 backdrop-blur-md">
          <Sparkles size={11} className="text-yellow-300" />
          Jaipur Craft &amp; Trade Hub
        </span>
      </div>

      <div className="relative z-10 space-y-2">
        <p className="font-serif text-2xl font-bold leading-tight text-white drop-shadow-sm">
          Heritage Craft &amp; Global Trade
        </p>
        <p className="text-[11px] leading-relaxed text-emerald-50/80">
          Handloom textiles, authentic Indian handicrafts, D2C e-commerce,
          global exports &amp; enterprise IT solutions.
        </p>
      </div>
    </div>
  );
}

type NewsletterOfferFormProps = {
  email: string;
  onEmailChange: (value: string) => void;
  error: string;
  loading: boolean;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  onDismiss: () => void;
};

export function NewsletterOfferForm({
  email,
  onEmailChange,
  error,
  loading,
  onSubmit,
  onDismiss,
}: NewsletterOfferFormProps) {
  return (
    <div className="space-y-4">
      <div className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
        <Gift size={12} />
        <span>Welcome Privilege</span>
      </div>

      <div>
        <h2
          id="newsletter-modal-title"
          className="font-serif text-2xl font-bold tracking-tight text-primary sm:text-3xl"
        >
          Get 10% Off Your First Order
        </h2>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">
          Join 12,000+ buyers, boutiques, and trade partners. Subscribe now to
          unlock your welcome privilege and new catalog drops.
        </p>
      </div>

      <form onSubmit={onSubmit} className="mt-4 space-y-3">
        <div className="relative">
          <Mail
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
            placeholder="Enter your email address"
            aria-label="Email address for discount"
            className="h-11 w-full rounded-xl border border-border bg-white pl-10 pr-4 text-xs text-foreground placeholder:text-muted-foreground/70 outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/15"
          />
        </div>

        {error && (
          <p
            role="alert"
            className="text-[11px] font-medium text-red-600 animate-in fade-in"
          >
            ✕ {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-accent text-[11px] font-bold uppercase tracking-[0.16em] text-white shadow-md transition hover:bg-accent/90 disabled:opacity-60"
        >
          {loading ? (
            <>
              <span>Activating Offer...</span>
              <Loader2 size={15} className="animate-spin" />
            </>
          ) : (
            <>
              <span>Unlock My 10% Off</span>
              <ArrowRight size={14} />
            </>
          )}
        </button>
      </form>

      <div className="pt-2 text-center space-y-2">
        <p className="text-[10px] text-muted-foreground">
          🔒 No spam ever. Unsubscribe with one click anytime.
        </p>
        <button
          type="button"
          onClick={onDismiss}
          className="text-[10px] text-muted-foreground/80 hover:text-foreground underline underline-offset-2 transition"
        >
          No thanks, I will pay full price
        </button>
      </div>
    </div>
  );
}

export function NewsletterCouponSuccess({
  couponCode,
  copied,
  onCopy,
  onContinue,
}: {
  couponCode: string;
  copied: boolean;
  onCopy: () => void;
  onContinue: () => void;
}) {
  const { settings } = useSiteSettings();
  return (
    <div className="space-y-5 text-center py-2 animate-in fade-in duration-300">
      <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
        <Check size={24} strokeWidth={2.5} />
      </div>

      <div>
        <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-700">
          Welcome to the {settings.brand_name || "Kala Qila"} Family!
        </span>
        <h3 className="mt-1 font-serif text-2xl font-bold text-primary sm:text-3xl">
          Here is Your 10% Discount
        </h3>
        <p className="mt-1.5 text-xs text-muted-foreground">
          Use this exclusive welcome voucher during checkout on your first
          order:
        </p>
      </div>

      <div className="rounded-xl border-2 border-dashed border-accent/40 bg-accent/5 p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="text-left">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Promo Code
            </p>
            <p className="font-mono text-xl font-bold tracking-[0.2em] text-accent">
              {couponCode}
            </p>
          </div>

          <button
            type="button"
            onClick={onCopy}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition shadow-sm ${
              copied
                ? "bg-emerald-600 text-white"
                : "bg-primary text-primary-foreground hover:bg-primary/90"
            }`}
          >
            {copied ? (
              <>
                <Check size={14} />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy size={14} />
                <span>Copy Code</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="pt-2">
        <Link
          href="/collection"
          onClick={onContinue}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-accent text-xs font-bold uppercase tracking-[0.16em] text-white shadow-md transition hover:bg-accent/90"
        >
          <span>Start Shopping With 10% Off</span>
          <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}
