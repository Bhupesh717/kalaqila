"use client";

import { useEffect, useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { apiFetch } from "@/src/lib/api/http-client";
import {
  NewsletterCouponSuccess,
  NewsletterOfferForm,
  NewsletterVisualColumn,
} from "@/components/storefront/newsletter-modal-views";

const STORAGE_KEY_SUBSCRIBED = "kalaqila_newsletter_subscribed";
const STORAGE_KEY_DISMISSED = "kalaqila_newsletter_dismissed_at";
const DISMISS_COOLDOWN_MS = 3 * 24 * 60 * 60 * 1000; // 3 days cooldown if closed without subscribing
const COUPON_CODE = "WELCOME10";

export function NewsletterModal() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Never show modal on checkout, admin, or auth pages
    if (
      !pathname ||
      pathname.startsWith("/admin") ||
      pathname.startsWith("/checkout") ||
      pathname.startsWith("/login")
    ) {
      return;
    }

    try {
      // Check if already subscribed
      const subscribed = localStorage.getItem(STORAGE_KEY_SUBSCRIBED);
      if (subscribed === "true") {
        return;
      }

      // Check if dismissed recently
      const dismissedAt = localStorage.getItem(STORAGE_KEY_DISMISSED);
      if (dismissedAt) {
        const timeDiff = Date.now() - parseInt(dismissedAt, 10);
        if (!isNaN(timeDiff) && timeDiff < DISMISS_COOLDOWN_MS) {
          return;
        }
      }
    } catch {
      // LocalStorage access failsafe
    }

    // Modern delay: 2.5 seconds after page load for pleasant non-intrusive timing
    const timer = setTimeout(() => {
      setIsOpen(true);
    }, 2500);

    return () => clearTimeout(timer);
  }, [pathname]);

  // Handle ESC key to dismiss
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && isOpen) {
        handleDismiss();
      }
    }
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  function handleDismiss() {
    setIsOpen(false);
    try {
      localStorage.setItem(STORAGE_KEY_DISMISSED, Date.now().toString());
    } catch {
      // Ignore storage errors
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail) return;

    setLoading(true);
    setError(null);

    try {
      const response = await apiFetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          email: cleanEmail,
          source: "welcome_modal",
        }),
      });

      if (!response.ok) {
        const errPayload = await response.json().catch(() => null);
        setError(
          errPayload?.error?.message ||
            "Unable to subscribe right now. Please try again.",
        );
        return;
      }

      const payload = await response.json().catch(() => null);

      if (!payload?.success) {
        setError(
          payload?.error?.message ||
            "Unable to subscribe right now. Please try again.",
        );
        return;
      }

      setIsSuccess(true);
      try {
        localStorage.setItem(STORAGE_KEY_SUBSCRIBED, "true");
      } catch {
        // Ignore storage errors
      }
    } catch {
      setError("Network error. Please check your connection.");
    } finally {
      setLoading(false);
    }
  }

  function handleCopyCoupon() {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(COUPON_CODE);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  }

  if (!isOpen) return null;

  return (
    <dialog
      open
      aria-modal="true"
      aria-labelledby="newsletter-modal-title"
      className="fixed inset-0 z-50 m-0 flex h-dvh w-screen max-w-none max-h-none items-center justify-center border-0 bg-transparent p-4 sm:p-6"
    >
      {/* Blurred Backdrop Overlay */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity animate-in fade-in duration-300"
        onClick={handleDismiss}
        aria-hidden="true"
      />

      {/* Modal Dialog Box */}
      <div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl border border-primary/15 bg-background shadow-2xl animate-in fade-in zoom-in-95 duration-300">
        {/* Close Button */}
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Close subscription offer"
          className="absolute right-3.5 top-3.5 z-20 flex size-8 items-center justify-center rounded-full bg-background/80 text-foreground/70 backdrop-blur-md transition hover:bg-background hover:text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
        >
          <X size={17} />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-[1.05fr_1.35fr]">
          <NewsletterVisualColumn />

          <div className="flex flex-col justify-between p-6 sm:p-8">
            {!isSuccess ? (
              <NewsletterOfferForm
                email={email}
                onEmailChange={setEmail}
                error={error || ""}
                loading={loading}
                onSubmit={handleSubmit}
                onDismiss={handleDismiss}
              />
            ) : (
              <NewsletterCouponSuccess
                couponCode={COUPON_CODE}
                copied={copied}
                onCopy={handleCopyCoupon}
                onContinue={() => setIsOpen(false)}
              />
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}
