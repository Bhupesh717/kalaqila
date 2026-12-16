"use client";

import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Loader2,
  Package,
  RefreshCw,
  ShoppingBag,
  Truck,
  XCircle,
} from "lucide-react";
import type { AccountOrder } from "@/src/lib/api/services/account-service";
import { getCustomerOrderCancellationPolicy } from "@/src/lib/store/order-cancellation";

const ORDER_STATUS_COLORS: Record<string, string> = {
  placed: "bg-blue-50 text-blue-700 border-blue-200",
  confirmed: "bg-sky-50 text-sky-700 border-sky-200",
  processing: "bg-amber-50 text-amber-700 border-amber-200",
  shipped: "bg-purple-50 text-purple-700 border-purple-200",
  delivered: "bg-emerald-50 text-emerald-800 border-emerald-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
};

const INR_FORMATTER = new Intl.NumberFormat("en-IN");

function formatInr(amount: number): string {
  return INR_FORMATTER.format(amount);
}

function AccountOrderCard({
  order,
  isExpanded,
  onToggleExpand,
  onTrackOrder,
  onCancelOrder,
}: {
  order: AccountOrder;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onTrackOrder: (reference: string) => void;
  onCancelOrder: (order: AccountOrder) => void;
}) {
  const cancelPolicy = getCustomerOrderCancellationPolicy(order);

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition hover:shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-secondary/30 px-5 py-3.5 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Order Reference
            </span>
            <p className="font-mono font-bold text-primary">
              {order.reference.startsWith("#") ? order.reference : `#${order.reference}`}
            </p>
          </div>
          <span className="text-border">|</span>
          <div>
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Placed Date
            </span>
            <p className="font-medium text-foreground">{order.formattedDate}</p>
          </div>
          <span className="text-border">|</span>
          <div>
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Total Amount
            </span>
            <p className="font-bold text-primary">Rs. {formatInr(order.total)}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
              ORDER_STATUS_COLORS[order.orderStatus.toLowerCase()] ||
              "bg-gray-100 text-gray-700 border-gray-200"
            }`}
          >
            ● {order.orderStatus}
          </span>
          {order.paymentStatus === "refunded" && (
            <span className="rounded-full border border-purple-200 bg-purple-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-purple-700">
              ● Refunded
            </span>
          )}
          {order.paymentStatus !== "refunded" && order.refundStatus === "partial" && (
            <span className="rounded-full border border-purple-200 bg-purple-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-purple-700">
              ● Partial Refund
            </span>
          )}
          {order.paymentStatus !== "refunded" && order.refundStatus === "pending" && (
            <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-700">
              ● Refund Pending
            </span>
          )}
          <button
            type="button"
            onClick={() => onTrackOrder(order.reference)}
            className="inline-flex items-center gap-1 rounded-md bg-accent px-3 py-1 text-[11px] font-semibold text-white shadow-sm transition hover:bg-accent/90"
          >
            <Truck size={12} /> Track
          </button>
          {cancelPolicy.canCancel && (
            <button
              type="button"
              onClick={() => onCancelOrder(order)}
              className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-white px-3 py-1 text-[11px] font-semibold text-red-600 transition hover:bg-red-50"
            >
              <XCircle size={12} /> Cancel
            </button>
          )}
        </div>
      </div>

      <div className="p-5">
        <div className="divide-y divide-border/60">
          {order.items?.map((item) => (
            <div key={item.id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
              <div className="relative size-16 shrink-0 overflow-hidden rounded-lg border border-border bg-secondary/50">
                {item.image ? (
                  <Image src={item.image} alt={item.name} fill sizes="64px" className="object-cover" />
                ) : (
                  <div className="flex size-full items-center justify-center text-muted-foreground">
                    <ShoppingBag size={20} />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1 text-xs">
                <Link
                  href={`/products/${item.slug}`}
                  className="font-semibold text-primary hover:text-accent line-clamp-1"
                >
                  {item.name}
                </Link>
                <div className="mt-1 flex flex-wrap gap-2 text-[11px] text-muted-foreground">
                  {item.size && (
                    <span>
                      Size: <strong className="text-foreground">{item.size}</strong>
                    </span>
                  )}
                  {item.color && (
                    <span>
                      Color: <strong className="text-foreground">{item.color}</strong>
                    </span>
                  )}
                  <span>
                    Qty: <strong className="text-foreground">{item.quantity}</strong>
                  </span>
                </div>
              </div>

              <div className="text-right text-xs">
                <span className="font-semibold text-primary">
                  Rs. {formatInr(item.lineTotal)}
                </span>
                <p className="text-[10px] text-muted-foreground">Rs. {item.price} each</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-xs">
          <div className="text-muted-foreground">
            Delivery to: <strong className="text-foreground">{order.customerName}</strong> ({order.city},{" "}
            {order.stateName} - {order.pinCode})
          </div>
          <button
            type="button"
            onClick={onToggleExpand}
            className="font-semibold text-accent underline underline-offset-2 hover:text-accent/80"
          >
            {isExpanded ? "Hide Receipt Breakdown" : "View Price Breakdown"}
          </button>
        </div>

        {(order.paymentStatus === "refunded" ||
          order.refundStatus === "partial" ||
          order.refundStatus === "pending") && (
          <div className="mt-3 rounded-xl border border-purple-200 bg-purple-50/70 px-3.5 py-2.5 text-xs text-purple-900">
            <strong>
              {order.refundStatus === "pending"
                ? "Refund Initiated:"
                : order.refundStatus === "partial"
                  ? "Partial Refund Processed:"
                  : "Order Refunded:"}
            </strong>{" "}
            {order.refundStatus === "pending"
              ? "Your refund has been initiated via Razorpay and is pending bank settlement."
              : `Rs. ${formatInr(Number(order.refundedAmount ?? order.total))} has been refunded to your original payment method.`}
            {order.refundId ? ` (Ref: ${order.refundId})` : ""}
          </div>
        )}

        {!cancelPolicy.canCancel && cancelPolicy.message && (
          <div
            className={`mt-4 flex items-start gap-2 rounded-xl border p-3 text-xs ${
              cancelPolicy.reasonCode === "MULTI_QUANTITY_NOT_CANCELLABLE"
                ? "border-amber-200 bg-amber-50/80 text-amber-950"
                : "border-border bg-secondary/40 text-muted-foreground"
            }`}
          >
            <AlertTriangle
              size={14}
              className={`mt-0.5 shrink-0 ${
                cancelPolicy.reasonCode === "MULTI_QUANTITY_NOT_CANCELLABLE"
                  ? "text-amber-700"
                  : "text-muted-foreground"
              }`}
            />
            <p className="leading-5">
              {cancelPolicy.message}{" "}
              <Link
                href="/contact"
                className="font-semibold underline underline-offset-2 hover:opacity-80"
              >
                Contact Administration →
              </Link>
            </p>
          </div>
        )}

        {isExpanded && (
          <div className="mt-4 rounded-xl border border-border bg-secondary/40 p-4 text-xs space-y-1.5 animate-in fade-in">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal</span>
              <span>Rs. {formatInr(order.subtotal)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount ({order.promoCode || "Applied Coupon"})</span>
                <span>- Rs. {formatInr(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-muted-foreground">
              <span>Shipping</span>
              <span>{order.shipping === 0 ? "FREE" : `Rs. ${order.shipping}`}</span>
            </div>
            <div className="flex justify-between border-t border-border pt-2 text-sm font-bold text-primary">
              <span>Grand Total</span>
              <span>Rs. {formatInr(order.total)}</span>
            </div>
            <div className="pt-2 text-[11px] text-muted-foreground space-y-1">
              <div>
                Payment Method:{" "}
                <span className="uppercase font-semibold text-foreground">{order.paymentMethod}</span> |
                Status:{" "}
                <span className="capitalize font-semibold text-foreground">{order.paymentStatus}</span>
              </div>
              {(order.refundStatus || Number(order.refundedAmount ?? 0) > 0) && (
                <div className="text-purple-700 font-medium">
                  Refund:{" "}
                  {order.refundStatus === "pending"
                    ? "Initiated (Pending bank settlement)"
                    : order.refundStatus === "partial"
                      ? `Partially Refunded Rs. ${formatInr(Number(order.refundedAmount ?? 0))}`
                      : order.refundStatus === "failed"
                        ? "Refund Failed"
                        : `Refunded Rs. ${formatInr(Number(order.refundedAmount ?? order.total))}`}
                  {order.refundId ? ` · Ref: ${order.refundId}` : ""}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function AccountOrdersTab({
  orders,
  loadingOrders,
  expandedOrderId,
  cancelFeedback,
  onRefreshOrders,
  onToggleExpand,
  onTrackOrder,
  onCancelOrder,
}: {
  orders: AccountOrder[];
  loadingOrders: boolean;
  expandedOrderId: string | null;
  cancelFeedback?: { type: "success" | "error"; text: string } | null;
  onRefreshOrders: () => void;
  onToggleExpand: (id: string) => void;
  onTrackOrder: (reference: string) => void;
  onCancelOrder: (order: AccountOrder) => void;
}) {
  return (
    <div className="mt-8 space-y-6">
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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-primary">
            My Orders &amp; Receipts
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Track your previous purchases, view line items, and inspect delivery statuses.
          </p>
        </div>

        <button
          type="button"
          onClick={onRefreshOrders}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs text-foreground hover:bg-secondary"
        >
          <RefreshCw size={13} className={loadingOrders ? "animate-spin" : ""} />
          <span>Refresh Orders</span>
        </button>
      </div>

      {loadingOrders ? (
        <div className="flex min-h-[300px] items-center justify-center">
          <Loader2 className="size-8 animate-spin text-accent" />
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center shadow-sm">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-secondary text-muted-foreground">
            <Package size={28} />
          </div>
          <h3 className="mt-4 font-serif text-xl font-bold text-primary">
            No orders placed yet
          </h3>
          <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-muted-foreground">
            You haven&apos;t placed any orders with this account yet. Discover our
            Handloom Textiles, Fashion &amp; B2B Apparel catalog!
          </p>
          <Link
            href="/collection"
            className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-accent px-6 text-xs font-semibold uppercase tracking-wider text-white shadow-sm transition hover:bg-accent/90"
          >
            Explore Collection <ArrowRight size={14} />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <AccountOrderCard
              key={order.id}
              order={order}
              isExpanded={expandedOrderId === order.id}
              onToggleExpand={() => onToggleExpand(order.id)}
              onTrackOrder={onTrackOrder}
              onCancelOrder={onCancelOrder}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function CustomerCancelOrderDialog({
  order,
  reason,
  busy,
  errorText,
  onReasonChange,
  onClose,
  onConfirm,
}: {
  order: AccountOrder;
  reason: string;
  busy: boolean;
  errorText?: string | null;
  onReasonChange: (val: string) => void;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <dialog
      open
      aria-modal="true"
      aria-labelledby="customer-cancel-title"
      className="fixed inset-0 z-50 m-0 flex h-dvh w-screen max-w-none max-h-none items-center justify-center overflow-y-auto border-0 bg-black/60 p-4"
    >
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={() => {
          if (!busy) onClose();
        }}
        className="fixed inset-0 -z-10 cursor-default bg-transparent"
      />
      <div className="relative my-auto w-full max-w-md rounded-2xl border border-border bg-white p-6 shadow-2xl">
        <div className="flex items-center gap-2.5 text-red-600">
          <XCircle size={20} />
          <h3 id="customer-cancel-title" className="font-serif text-xl font-bold text-primary">
            Cancel Order {order.reference}
          </h3>
        </div>
        <p className="mt-2.5 text-xs leading-5 text-muted-foreground">
          Are you sure you want to cancel this order?{" "}
          {order.paymentStatus === "paid"
            ? "Since your payment was completed via Razorpay, a full refund will be automatically initiated to your original payment method."
            : "This action cannot be undone."}
        </p>

        <div className="mt-4">
          <label
            htmlFor="customer-cancel-reason"
            className="text-[11px] font-medium text-foreground"
          >
            Reason for Cancellation (Optional)
          </label>
          <input
            id="customer-cancel-reason"
            type="text"
            value={reason}
            onChange={(e) => onReasonChange(e.target.value)}
            placeholder="e.g. Ordered by mistake / want to change address"
            className="mt-1.5 w-full rounded-lg border border-border bg-white px-3 py-2 text-xs outline-none focus:border-accent"
          />
        </div>

        {errorText && (
          <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-700">
            {errorText}
          </div>
        )}

        <div className="mt-6 flex justify-end gap-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="rounded-lg border border-border px-4 py-2 text-xs font-medium text-foreground hover:bg-secondary disabled:opacity-50"
          >
            Keep Order
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
          >
            {busy ? "Cancelling..." : "Confirm Cancel"}
          </button>
        </div>
      </div>
    </dialog>
  );
}
