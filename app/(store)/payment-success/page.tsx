"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Loader2, PackageCheck } from "lucide-react";
import { PageIntro, SiteFooter, SiteHeader } from "@/components/site-shell";
import { formatPrice } from "@/src/lib/store/catalog";
import { useSiteSettings } from "@/components/providers/site-settings-provider";
import {
  paymentApiService,
  type PaymentOrderSummary,
} from "@/src/lib/api/services/payment-service";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id") || searchParams.get("orderId") || "";

  const [order, setOrder] = useState<PaymentOrderSummary | null>(null);
  const [loading, setLoading] = useState(Boolean(orderId));
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!orderId) return;
    let active = true;

    paymentApiService
      .getOrder(orderId)
      .then((data) => {
        if (active) setOrder(data);
      })
      .catch((err) => {
        if (active) {
          setErrorMsg(err instanceof Error ? err.message : "Could not load order details.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [orderId]);

  return (
    <section className="container mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      {loading ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-white p-12 text-center shadow-xs">
          <Loader2 size={28} className="animate-spin text-accent" />
          <p className="mt-3 text-xs text-muted-foreground">
            Verifying your order details...
          </p>
        </div>
      ) : errorMsg ? (
        <div className="rounded-2xl border border-border bg-white p-8 text-center shadow-xs">
          <p className="text-sm text-accent">{errorMsg}</p>
          <Link
            href="/account?tab=orders"
            className="mt-5 inline-block rounded-lg bg-primary px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-white"
          >
            View My Orders
          </Link>
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-white p-7 shadow-xs sm:p-10">
          <div className="text-center">
            <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={28} />
            </span>
            {order?.reference && (
              <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.22em] text-accent">
                Order Reference {order.reference}
              </p>
            )}
            <h2 className="mt-2 font-serif text-3xl text-primary">
              {order ? `Thank you, ${order.customerName}` : "Payment Successful"}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Your UPI payment has been confirmed and your order is now being prepared for dispatch.
            </p>
          </div>

          {order && (
            <>
              {Array.isArray(order.items) && order.items.length > 0 && (
                <div className="mt-8 border-t border-border pt-6">
                  <h3 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    Order Items
                  </h3>
                  <div className="mt-4 space-y-3">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center justify-between text-sm">
                        <span>
                          {item.name}{" "}
                          <span className="text-xs text-muted-foreground">
                            (Qty {item.quantity})
                          </span>
                        </span>
                        <span>{formatPrice(item.lineTotal)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-6 space-y-2 border-t border-border pt-4 text-xs text-muted-foreground">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatPrice(order.subtotal)}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Discount</span>
                    <span>−{formatPrice(order.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span>{order.shipping === 0 ? "Free" : formatPrice(order.shipping)}</span>
                </div>
                <div className="flex justify-between border-t border-border pt-3 text-sm font-semibold text-primary">
                  <span>Total Paid</span>
                  <span>{formatPrice(order.total)}</span>
                </div>
              </div>
            </>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/account?tab=orders"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-primary/90"
            >
              <PackageCheck size={15} />
              View My Orders
            </Link>
            <Link
              href="/collection"
              className="rounded-lg border border-primary px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary transition hover:bg-secondary"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}

export default function PaymentSuccessPage() {
  const { settings } = useSiteSettings();
  const brand = settings.brand_name || "KiddieQuick";

  return (
    <main className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <PageIntro
        eyebrow={`${brand} · Order Confirmed`}
        title="Thank You for Your Order"
        copy={`Your payment is verified and your ${brand} order is confirmed.`}
      />
      <Suspense
        fallback={
          <div className="container mx-auto px-4 py-16 text-center text-sm text-muted-foreground">
            Loading order confirmation...
          </div>
        }
      >
        <PaymentSuccessContent />
      </Suspense>
      <SiteFooter />
    </main>
  );
}
