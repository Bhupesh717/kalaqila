"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { AlertCircle, Loader2, RefreshCw } from "lucide-react";
import { PageIntro, SiteFooter, SiteHeader } from "@/components/site-shell";
import { UpiQrPaymentModal } from "@/components/storefront/upi-qr-payment-modal";
import { formatPrice } from "@/src/lib/store/catalog";
import { useSiteSettings } from "@/components/providers/site-settings-provider";
import {
  paymentApiService,
  type PaymentOrderSummary,
} from "@/src/lib/api/services/payment-service";

function PaymentFailedContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const orderId = searchParams.get("order_id") || searchParams.get("orderId") || "";

  const [order, setOrder] = useState<PaymentOrderSummary | null>(null);
  const [loading, setLoading] = useState(Boolean(orderId));
  const [retrying, setRetrying] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [retryModal, setRetryModal] = useState<{
    upiIntentUrl: string;
    custRefNum: string;
    orderReference: string;
    amount: number;
  } | null>(null);

  useEffect(() => {
    if (!orderId) return;
    let active = true;

    paymentApiService
      .getOrder(orderId)
      .then((data) => {
        if (active) setOrder(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [orderId]);

  async function handleRetry() {
    if (!order) {
      router.push("/checkout");
      return;
    }

    setRetrying(true);
    setErrorMsg("");
    try {
      const data = await paymentApiService.retryOrderPayment(order.id);
      if (data.upiIntentUrl) {
        setRetryModal({
          upiIntentUrl: data.upiIntentUrl,
          custRefNum: data.custRefNum || data.order_no,
          orderReference: data.order.reference || order.reference,
          amount: data.order.total || order.total,
        });
      }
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
        {loading ? (
          <div className="py-8">
            <Loader2 size={26} className="mx-auto animate-spin text-accent" />
            <p className="mt-3 text-xs text-muted-foreground">Loading order status...</p>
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
              Your UPI payment was cancelled, timed out, or could not be confirmed. No amount has been charged — or if debited, it will be reversed automatically.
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
                disabled={retrying}
                onClick={handleRetry}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-primary/90 disabled:opacity-50"
              >
                {retrying ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <RefreshCw size={15} />
                )}
                {order ? "Retry UPI Payment" : "Return to Checkout"}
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

      {retryModal && (
        <UpiQrPaymentModal
          open
          upiIntentUrl={retryModal.upiIntentUrl}
          custRefNum={retryModal.custRefNum}
          orderReference={retryModal.orderReference}
          amount={retryModal.amount}
          onPaid={(status) => {
            setRetryModal(null);
            router.push(
              `/payment-success?order_id=${encodeURIComponent(status.orderId || orderId)}`,
            );
          }}
          onFailed={() => {
            setRetryModal(null);
            setErrorMsg("Payment failed again. Please verify your UPI app and try again.");
          }}
          onCancel={() => {
            setRetryModal(null);
            setErrorMsg("Payment cancelled. Click Retry UPI Payment whenever ready.");
          }}
        />
      )}
    </section>
  );
}

export default function PaymentFailedPage() {
  const { settings } = useSiteSettings();
  const brand = settings.brand_name || "KiddieQuick";
  const city = settings.city || "Jaipur";

  return (
    <main className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <PageIntro
        eyebrow={`${brand} · Payment Status`}
        title="Payment Incomplete"
        copy={`Retry your UPI payment safely or reach out to our ${city} concierge for help.`}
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
