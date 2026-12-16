"use client";

import Link from "next/link";
import { AlertTriangle, Check } from "lucide-react";
import { formatPrice } from "@/src/lib/store/catalog";
import { hasSingleProductOverOneQty } from "@/src/lib/store/order-cancellation";
import type { CartItem } from "@/components/storefront/cart-provider";

export type CompletedOrder = {
  reference: string;
  orderType?: "retail" | "bulk";
  customerName: string;
  city: string;
  stateName: string;
  pinCode: string;
  paymentMethod: string;
  items: CartItem[];
  subtotal: number;
  bulkDiscount?: number;
  discount: number;
  shipping: number;
  total: number;
};

export function CheckoutSuccessCard({
  completedOrder,
}: {
  completedOrder: CompletedOrder;
}) {
  return (
    <section className="mx-auto max-w-3xl rounded-2xl border border-border bg-white p-7 shadow-sm sm:p-10">
      <div className="text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-success/10 text-success">
          <Check />
        </span>
        <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.22em] text-accent">
          Order reference {completedOrder.reference}
        </p>
        <h2 className="mt-2 font-serif text-3xl">
          Thank you, {completedOrder.customerName}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Order confirmed for {completedOrder.city}, {completedOrder.stateName}{" "}
          – {completedOrder.pinCode} ({completedOrder.paymentMethod}). Payment
          verified successfully.
        </p>
      </div>

      <div className="mt-8 border-t border-border pt-6">
        <h3 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Order Summary
        </h3>
        <div className="mt-4 space-y-3">
          {completedOrder.items.map(({ lineKey, product, color, size, unitPrice, quantity }) => (
            <div
              key={lineKey}
              className="flex items-center justify-between text-sm"
            >
              <span>
                {product.name}{" "}
                <span className="text-xs text-muted-foreground">
                  ({[color, size].filter(Boolean).join(" / ")} · Qty {quantity})
                </span>
              </span>
              <span>{formatPrice((unitPrice || product.price) * quantity)}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 space-y-2 border-t border-border pt-4 text-xs text-muted-foreground">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{formatPrice(completedOrder.subtotal)}</span>
          </div>
          {Number(completedOrder.bulkDiscount) > 0 && (
            <div className="flex justify-between text-success">
              <span>Bulk order savings</span>
              <span>−{formatPrice(Number(completedOrder.bulkDiscount))}</span>
            </div>
          )}
          {completedOrder.discount > 0 && (
            <div className="flex justify-between text-success">
              <span>Promo savings</span>
              <span>−{formatPrice(completedOrder.discount)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span>Shipping</span>
            <span>
              {completedOrder.shipping === 0
                ? "Free"
                : formatPrice(completedOrder.shipping)}
            </span>
          </div>
          <div className="flex justify-between border-t border-border pt-2 text-sm font-semibold text-foreground">
            <span>Total</span>
            <span>{formatPrice(completedOrder.total)}</span>
          </div>
        </div>

        {hasSingleProductOverOneQty(completedOrder.items) && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
            <AlertTriangle size={15} className="mt-0.5 shrink-0 text-amber-700" />
            <p className="leading-5">
              Because this order includes more than 1 quantity of a product, it cannot be
              cancelled online after confirmation. Please{" "}
              <Link href="/contact" className="font-semibold underline underline-offset-2">
                contact administration
              </Link>{" "}
              for any cancellation request.
            </p>
          </div>
        )}
      </div>

      <div className="mt-8 text-center">
        <Link
          href="/collection"
          className="inline-block rounded-lg bg-primary px-6 py-3 text-[10px] uppercase tracking-[0.18em] text-white transition hover:bg-primary/90"
        >
          Continue shopping
        </Link>
      </div>
    </section>
  );
}
