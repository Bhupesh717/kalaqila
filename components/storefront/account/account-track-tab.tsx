"use client";

import Link from "next/link";
import { AlertTriangle, Check, HelpCircle, Loader2, Search, Truck, XCircle } from "lucide-react";
import type { AccountOrder } from "@/src/lib/api/services/account-service";
import { getCustomerOrderCancellationPolicy } from "@/src/lib/store/order-cancellation";
import { useSiteSettings } from "@/components/providers/site-settings-provider";

const INR_FORMATTER = new Intl.NumberFormat("en-IN");

function formatInr(amount: number): string {
  return INR_FORMATTER.format(amount);
}

const STEP_INDEX_BY_STATUS: Record<string, number> = {
  placed: 0,
  confirmed: 1,
  processing: 1,
  shipped: 2,
  out_for_delivery: 3,
  delivered: 4,
  cancelled: -1,
};

function TrackingTimeline({ order }: { order: AccountOrder }) {
  const { settings } = useSiteSettings();
  const brand = settings.brand_name || "Kala Qila";
  const status = order.orderStatus.toLowerCase();
  const currentStepIndex = STEP_INDEX_BY_STATUS[status] ?? 0;

  const steps = [
    { id: "placed", title: "Order Placed", desc: order.formattedDate },
    { id: "confirmed", title: "Confirmed & Prepared", desc: `Order verified by ${brand}` },
    {
      id: "shipped",
      title: "Packed & Dispatched",
      desc: order.shippingCarrier || "Courier partner assigned",
    },
    { id: "out_for_delivery", title: "Out for Delivery", desc: "Arriving at delivery address" },
    { id: "delivered", title: "Delivered", desc: "Package handed over" },
  ];

  return (
    <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-5 relative">
      {steps.map((step, idx) => {
        const isDone = currentStepIndex >= idx;
        const isCurrent = currentStepIndex === idx;

        return (
          <div
            key={step.id}
            className="relative flex sm:flex-col items-center gap-3 text-left sm:text-center"
          >
            <div
              className={`flex size-10 shrink-0 items-center justify-center rounded-full border-2 transition ${
                isDone
                  ? "border-accent bg-accent text-white shadow-sm"
                  : "border-border bg-secondary text-muted-foreground"
              } ${isCurrent ? "ring-4 ring-accent/20" : ""}`}
            >
              {isDone ? <Check size={18} /> : <span className="text-xs font-bold">{idx + 1}</span>}
            </div>
            <div>
              <p className={`text-xs font-bold ${isDone ? "text-primary" : "text-muted-foreground"}`}>
                {step.title}
              </p>
              <p className="mt-0.5 text-[10px] text-muted-foreground line-clamp-2">{step.desc}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function AccountTrackTab({
  trackingReference,
  trackingPhone,
  trackingResult,
  trackingLoading,
  trackingError,
  canManageTrackedOrder = false,
  cancelFeedback,
  onTrackingReferenceChange,
  onTrackingPhoneChange,
  onPerformTracking,
  onCancelOrder,
}: {
  trackingReference: string;
  trackingPhone: string;
  trackingResult: AccountOrder | null;
  trackingLoading: boolean;
  trackingError: string;
  canManageTrackedOrder?: boolean;
  cancelFeedback?: { type: "success" | "error"; text: string } | null;
  onTrackingReferenceChange: (val: string) => void;
  onTrackingPhoneChange: (val: string) => void;
  onPerformTracking: () => void;
  onCancelOrder?: (order: AccountOrder) => void;
}) {
  const { settings } = useSiteSettings();
  const trackCancelPolicy = trackingResult
    ? getCustomerOrderCancellationPolicy(trackingResult)
    : null;
  const showTrackCancelButton = Boolean(
    trackingResult &&
      canManageTrackedOrder &&
      trackCancelPolicy?.canCancel &&
      onCancelOrder,
  );
  return (
    <div className="mt-8 space-y-8">
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <div className="max-w-2xl">
          <h2 className="font-serif text-2xl font-bold text-primary">
            Live Order Tracking
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Enter your order reference number (e.g. #KQ-10023) to see the live dispatch and
            delivery timeline.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              onPerformTracking();
            }}
            className="mt-5 flex flex-wrap gap-3"
          >
            <div className="relative min-w-[240px] flex-1">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <input
                type="text"
                required
                aria-label="Order reference"
                value={trackingReference}
                onChange={(e) => onTrackingReferenceChange(e.target.value)}
                placeholder="Order Reference (e.g. #KQ-10023)"
                className="h-11 w-full rounded-lg border border-border bg-white pl-10 pr-4 text-xs font-mono outline-none transition focus:border-accent focus:ring-1 focus:ring-accent"
              />
            </div>

            <input
              type="tel"
              aria-label="Phone number (optional)"
              value={trackingPhone}
              onChange={(e) => onTrackingPhoneChange(e.target.value.replace(/\D/g, ""))}
              placeholder="Phone number (optional)"
              className="h-11 w-44 rounded-lg border border-border bg-white px-3 text-xs outline-none transition focus:border-accent focus:ring-1 focus:ring-accent"
            />

            <button
              type="submit"
              disabled={trackingLoading}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-accent px-6 text-xs font-semibold uppercase tracking-wider text-white shadow-sm transition hover:bg-accent/90 disabled:opacity-60"
            >
              {trackingLoading ? (
                <>
                  Tracking <Loader2 size={14} className="animate-spin" />
                </>
              ) : (
                <>
                  Track Order <Truck size={15} />
                </>
              )}
            </button>
          </form>

          {trackingError && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-accent">
              {trackingError}
            </div>
          )}
        </div>
      </div>

      {trackingResult && (
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-8 animate-in fade-in">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-accent/20 bg-accent/5 p-4">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-accent">
                Package Status
              </span>
              <h3 className="font-serif text-xl font-bold text-primary capitalize">
                {trackingResult.orderStatus}
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Order Reference:{" "}
                <strong className="font-mono text-foreground">{trackingResult.reference}</strong>
              </p>
            </div>

            <div className="text-right text-xs">
              {trackingResult.shippingCarrier && (
                <p className="text-muted-foreground">
                  Carrier: <strong className="text-foreground">{trackingResult.shippingCarrier}</strong>
                </p>
              )}
              {trackingResult.trackingNumber && (
                <p className="font-mono text-muted-foreground">
                  AWB / Tracking:{" "}
                  <strong className="text-primary">{trackingResult.trackingNumber}</strong>
                </p>
              )}
              <div className="mt-1 flex flex-wrap items-center justify-end gap-2">
                <span className="inline-block rounded bg-accent px-2 py-0.5 text-[10px] font-bold text-white uppercase tracking-wider">
                  {trackingResult.paymentStatus === "refunded"
                    ? "Refunded"
                    : trackingResult.refundStatus === "partial"
                      ? `Partially Refunded (Rs. ${formatInr(Number(trackingResult.refundedAmount ?? 0))})`
                      : trackingResult.refundStatus === "pending"
                        ? "Refund Pending"
                        : trackingResult.paymentStatus === "paid"
                          ? "Paid Online"
                          : trackingResult.paymentStatus === "failed"
                            ? "Payment Failed"
                            : "Payment Pending"}
                </span>
                {showTrackCancelButton && (
                  <button
                    type="button"
                    onClick={() => onCancelOrder?.(trackingResult)}
                    className="inline-flex items-center gap-1 rounded border border-red-200 bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-red-600 transition hover:bg-red-50"
                  >
                    <XCircle size={12} /> Cancel Order
                  </button>
                )}
              </div>
            </div>
          </div>

          {cancelFeedback && (
            <div
              role="status"
              className={`rounded-xl border p-3.5 text-xs ${
                cancelFeedback.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {cancelFeedback.text}
            </div>
          )}

          {trackCancelPolicy && !trackCancelPolicy.canCancel && trackCancelPolicy.message && (
            <div
              className={`flex items-start gap-2 rounded-xl border p-3.5 text-xs ${
                trackCancelPolicy.reasonCode === "MULTI_QUANTITY_NOT_CANCELLABLE"
                  ? "border-amber-200 bg-amber-50/80 text-amber-950"
                  : "border-border bg-secondary/40 text-muted-foreground"
              }`}
            >
              <AlertTriangle
                size={15}
                className={`mt-0.5 shrink-0 ${
                  trackCancelPolicy.reasonCode === "MULTI_QUANTITY_NOT_CANCELLABLE"
                    ? "text-amber-700"
                    : "text-muted-foreground"
                }`}
              />
              <p className="leading-5">
                {trackCancelPolicy.message}{" "}
                <Link href="/contact" className="font-semibold underline underline-offset-2">
                  Contact Administration →
                </Link>
              </p>
            </div>
          )}

          <div>
            <h4 className="font-serif text-sm font-bold text-primary uppercase tracking-wider">
              Shipment Journey
            </h4>
            <TrackingTimeline order={trackingResult} />
          </div>

          <div className="grid gap-6 border-t border-border pt-6 md:grid-cols-2">
            <div className="rounded-xl border border-border bg-secondary/30 p-4 text-xs">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Destination Address
              </span>
              <p className="mt-2 font-bold text-primary">{trackingResult.customerName}</p>
              <p className="mt-1 text-muted-foreground">{trackingResult.address}</p>
              <p className="text-muted-foreground">
                {trackingResult.city}, {trackingResult.stateName} - {trackingResult.pinCode}
              </p>
              <p className="mt-2 font-mono text-[11px] text-foreground">
                Contact: +91 {trackingResult.customerPhone}
              </p>
            </div>

            <div className="rounded-xl border border-border bg-secondary/30 p-4 text-xs">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Package Summary ({trackingResult.items?.length || 0} items)
              </span>
              <div className="mt-2 max-h-36 overflow-y-auto space-y-2 pr-1">
                {trackingResult.items?.map((item) => (
                  <div key={item.id} className="flex items-center justify-between">
                    <span className="font-medium text-primary line-clamp-1">
                      {item.quantity}x {item.name}
                    </span>
                    <span className="font-semibold text-foreground shrink-0 ml-2">
                      Rs. {formatInr(item.lineTotal)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex justify-between border-t border-border/70 pt-2 font-bold text-primary">
                <span>Total Value</span>
                <span>Rs. {formatInr(trackingResult.total)}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-secondary/20 p-4 text-xs">
            <div className="flex items-center gap-2 text-muted-foreground">
              <HelpCircle size={16} className="text-accent" />
              <span>Have questions about this package or need urgent delivery help?</span>
            </div>
            <Link
              href="/contact"
              className="font-semibold text-accent underline underline-offset-2 hover:text-accent/80"
            >
              Contact {settings.brand_name || "Kala Qila"} Support →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
