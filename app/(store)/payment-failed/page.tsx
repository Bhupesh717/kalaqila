"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { AlertCircle, Loader2, RefreshCw } from "lucide-react";
import { PageIntro, SiteFooter, SiteHeader } from "@/components/site-shell";
import { formatPrice } from "@/src/lib/store/catalog";
import { useSiteSettings } from "@/components/providers/site-settings-provider";
import {
  paymentApiService,
  type PaymentOrderSummary,
} from "@/src/lib/api/services/payment-service";
import { openRazorpayCheckout } from "@/src/lib/payments/razorpay";

function PaymentFailedContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const orderId = searchParams.get("order_id") || searchParams.get("orderId") || "";
  const { settings } = useSiteSettings();

  const [order, setOrder] = useState<PaymentOrderSummary | null>(null);
  const [loading, setLoading] = useState(Boolean(orderId));
  const [retrying, setRetrying] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!orderId) return;
    let active = true;

    paymentApiService
      .getOrder(orderId)
      .then(async (data) => {
        if (!active) return;
        if (data.paymentStatus === "paid") {
          router.replace(`/payment-success?order_id=${encodeURIComponent(data.id)}`);
          return;
        }
        // Check with Razorpay in case webhook/payment completed in the background
        try {
          const status = await paymentApiService.checkStatus(data.id);
          if (!active) return;
          if (status.paymentStatus === "paid") {
            router.replace(
              `/payment-success?order_id=${encodeURIComponent(status.orderId || data.id)}`,
            );
            return;
          }
        } catch {
          // Non-fatal; continue showing retry option
        }
        if (active) setOrder(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [orderId, router]);

  async function handleRetry() {
    if (!order) {
      router.push("/checkout");
      return;
    }

    setRetrying(true);
    setErrorMsg("");
    try {
      const data = await paymentApiService.retryOrderPayment(order.id);

      if (data.order.paymentStatus === "paid") {
        router.push(`/payment-success?order_id=${encodeURIComponent(data.order.id)}`);
        return;
      }

      if (!data.keyId || !data.razorpayOrderId) {
        throw new Error("Could not initialize Razorpay checkout.");
      }

      const razorpayOrderId = data.razorpayOrderId;

      await openRazorpayCheckout({
        keyId: data.keyId,
        razorpayOrderId,
        amount: data.amount ?? Math.round((data.order.total || order.total) * 100),
        currency: data.currency || "INR",
        brandName: settings.brand_name || "Kala Qila",
        description: `Order ${data.order.reference || order.reference}`,
        prefill: {
          name: data.order.customerName || order.customerName,
          email: data.order.customerEmail || order.customerEmail,
          contact: data.order.customerPhone || order.customerPhone,
        },
        notes: {
          order_id: data.order.id,
          order_reference: data.order.reference || order.reference,
        },
        onSuccess: async (rzpResponse) => {
          setVerifying(true);
          setErrorMsg("");
          try {
            const verified = await paymentApiService.verifyRazorpayPayment({
              razorpay_order_id: rzpResponse.razorpay_order_id,
              razorpay_payment_id: rzpResponse.razorpay_payment_id,
              razorpay_signature: rzpResponse.razorpay_signature,
            });
            router.push(
              `/payment-success?order_id=${encodeURIComponent(verified.orderId || data.order.id)}`,
            );
          } catch (verifyErr) {
            setVerifying(false);
            setErrorMsg(
              verifyErr instanceof Error
                ? verifyErr.message
                : "Payment verification failed. Please contact support.",
            );
          }
        },
        onFailed: async (reason) => {
          await paymentApiService
            .reportRazorpayFailure({
              order_id: data.order.id,
              razorpay_order_id: razorpayOrderId,
              reason,
            })
            .catch(() => {});
          setErrorMsg(reason || "Payment failed again. Please try another payment method.");
        },
        onDismiss: () => {
          void paymentApiService
            .reportRazorpayFailure({
              order_id: data.order.id,
              razorpay_order_id: razorpayOrderId,
              reason: "Payment cancelled by customer",
            })
            .catch(() => {});
          setErrorMsg("Payment cancelled. Click Retry Payment whenever you are ready.");
        },
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not initiate payment retry.",
      );
    } finally {
      setRetrying(false);
    }
  }

  return (
    <section className="container mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="rounded-2xl border border-border bg-white p-7 text-center shadow-xs sm:p-10">
        {loading || verifying ? (
          <div className="py-8">
            <Loader2 size={26} className="mx-auto animate-spin text-accent" />
            <p className="mt-3 text-xs text-muted-foreground">
              {verifying ? "Verifying your payment securely..." : "Checking order status..."}
            </p>
          </div>
        ) : (
          <>
            <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-red-50 text-red-600">
              <AlertCircle size={28} />
            </span>

            {order?.reference && (
              <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.22em] text-accent">
                Order Reference {order.reference}
              </p>
            )}

            <h2 className="mt-2 font-serif text-3xl text-primary">
              Payment Not Completed
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Your payment was cancelled, declined, or could not be confirmed. If any amount was
              debited, it will be automatically reversed by your bank within 3–5 business days.
            </p>

            {order && (
              <p className="mt-3 text-sm font-semibold text-primary">
                Order Total: {formatPrice(order.total)}
              </p>
            )}

            {errorMsg && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                {errorMsg}
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                disabled={retrying || verifying}
                onClick={handleRetry}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-primary/90 disabled:opacity-50"
              >
                {retrying ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <RefreshCw size={15} />
                )}
                {order ? "Retry Payment" : "Return to Checkout"}
              </button>
              <Link
                href="/contact"
                className="rounded-lg border border-input px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary transition hover:bg-secondary"
              >
                Contact Support
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export default function PaymentFailedPage() {
  const { settings } = useSiteSettings();
  const brand = settings.brand_name || "Kala Qila";
  const city = settings.city || "Jaipur";

  return (
    <main className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <PageIntro
        eyebrow={`${brand} · Payment Status`}
        title="Payment Incomplete"
        copy={`Retry your payment safely via Razorpay or reach out to our ${city} concierge for help.`}
      />
      <Suspense
        fallback={
          <div className="container mx-auto px-4 py-16 text-center text-sm text-muted-foreground">
            Loading payment status...
          </div>
        }
      >
        <PaymentFailedContent />
      </Suspense>
      <SiteFooter />
    </main>
  );
}
