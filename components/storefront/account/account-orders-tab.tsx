"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Loader2, Package, RefreshCw, ShoppingBag, Truck } from "lucide-react";
import type { AccountOrder } from "@/src/lib/api/services/account-service";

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
}: {
  order: AccountOrder;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onTrackOrder: (reference: string) => void;
}) {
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

        <div className="flex items-center gap-2">
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
              ORDER_STATUS_COLORS[order.orderStatus.toLowerCase()] ||
              "bg-gray-100 text-gray-700 border-gray-200"
            }`}
          >
            ● {order.orderStatus}
          </span>
          <button
            type="button"
            onClick={() => onTrackOrder(order.reference)}
            className="inline-flex items-center gap-1 rounded-md bg-accent px-3 py-1 text-[11px] font-semibold text-white shadow-sm transition hover:bg-accent/90"
          >
            <Truck size={12} /> Track
          </button>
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
            <div className="pt-2 text-[11px] text-muted-foreground">
              Payment Method:{" "}
              <span className="uppercase font-semibold text-foreground">{order.paymentMethod}</span> |
              Status:{" "}
              <span className="capitalize font-semibold text-foreground">{order.paymentStatus}</span>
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
  onRefreshOrders,
  onToggleExpand,
  onTrackOrder,
}: {
  orders: AccountOrder[];
  loadingOrders: boolean;
  expandedOrderId: string | null;
  onRefreshOrders: () => void;
  onToggleExpand: (id: string) => void;
  onTrackOrder: (reference: string) => void;
}) {
  return (
    <div className="mt-8 space-y-6">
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
            Textile, Handicraft, E-Commerce, Export &amp; IT catalog!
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
            />
          ))}
        </div>
      )}
    </div>
  );
}
