"use client";

import Link from "next/link";
import { AlertTriangle, Tag } from "lucide-react";
import {
  formatPrice,
  getProductCoverForColor,
  type PromoCodeRule,
} from "@/src/lib/store/catalog";
import { hasSingleProductOverOneQty } from "@/src/lib/store/order-cancellation";
import { BlogCoverImage } from "@/components/storefront/blog-cover-image";
import type { CartItem } from "@/components/storefront/cart-provider";

type CheckoutOrderSummaryProps = {
  isBuyNow: boolean;
  isBulk?: boolean;
  totalUnits?: number;
  bulkTierPercent?: number;
  bulkDiscount?: number;
  bulkNotes?: string;
  activeItems: CartItem[];
  activeSubtotal: number;
  discount: number;
  shippingFee: number;
  grandTotal: number;
  promoInput: string;
  appliedPromo: PromoCodeRule | null;
  promoFeedback: { ok: boolean; message: string } | null;
  validatingPromo: boolean;
  serverOrderError: string;
  lookingUpPin: boolean;
  submittingOrder: boolean;
  verifyingPayment?: boolean;
  onPromoInputChange: (val: string) => void;
  onApplyPromo: () => void;
};

function OrderModeBadge({
  isBulk,
  isBuyNow,
  totalUnits,
}: {
  isBulk: boolean;
  isBuyNow: boolean;
  totalUnits: number;
}) {
  if (isBulk) {
    return (
      <span className="rounded-md bg-primary/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary">
        Bulk · {totalUnits} pcs
      </span>
    );
  }
  if (isBuyNow) {
    return (
      <span className="rounded-md bg-accent/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-accent">
        Buy Now
      </span>
    );
  }
  return null;
}

function getCheckoutSubmitLabel(
  submittingOrder: boolean,
  verifyingPayment: boolean,
  lookingUpPin: boolean,
  isBulk: boolean,
  isBuyNow: boolean,
  grandTotal: number,
): string {
  if (verifyingPayment) return "Verifying Payment...";
  if (submittingOrder) return "Opening Razorpay...";
  if (lookingUpPin) return "Verifying PIN...";
  const totalText = formatPrice(grandTotal);
  if (isBulk) return `Pay & Place Bulk Order · ${totalText}`;
  if (isBuyNow) return `Pay & Complete Buy Now · ${totalText}`;
  return `Pay & Place Order · ${totalText}`;
}

export function CheckoutOrderSummary({
  isBuyNow,
  isBulk = false,
  totalUnits = 0,
  bulkTierPercent = 0,
  bulkDiscount = 0,
  bulkNotes = "",
  activeItems,
  activeSubtotal,
  discount,
  shippingFee,
  grandTotal,
  promoInput,
  appliedPromo,
  promoFeedback,
  validatingPromo,
  serverOrderError,
  lookingUpPin,
  submittingOrder,
  verifyingPayment = false,
  onPromoInputChange,
  onApplyPromo,
}: CheckoutOrderSummaryProps) {
  const submitLabel = getCheckoutSubmitLabel(
    submittingOrder,
    verifyingPayment,
    lookingUpPin,
    isBulk,
    isBuyNow,
    grandTotal,
  );
  const hasMultiQtySingleProduct = hasSingleProductOverOneQty(activeItems);

  return (
    <aside className="h-fit rounded-2xl border border-border bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <h2 className="font-serif text-xl">Your order</h2>
        <OrderModeBadge isBulk={isBulk} isBuyNow={isBuyNow} totalUnits={totalUnits} />
      </div>

      <div className="mt-4 flex flex-col gap-4">
        {activeItems.map(({ lineKey, product, size, color, unitPrice, quantity }) => (
          <div key={lineKey} className="flex gap-3">
            <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-secondary">
              <BlogCoverImage
                src={getProductCoverForColor(product, color)}
                alt={product.name}
                sizes="56px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-serif text-sm font-medium text-primary">{product.name}</p>
              <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-muted-foreground">
                {color && <span className="font-medium text-primary">{color}</span>}
                {size && size !== "standard" && <span>· {size}</span>}
                <span>· Qty {quantity}</span>
              </div>
            </div>
            <span className="text-xs font-semibold text-accent">
              {formatPrice((unitPrice || product.price) * quantity)}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-5 border-t border-border pt-4">
        <label
          htmlFor="checkout-promo-code"
          className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground"
        >
          <Tag size={12} /> Promo code
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id="checkout-promo-code"
            value={promoInput}
            onChange={(event) => onPromoInputChange(event.target.value)}
            placeholder="Enter promo code"
            className="min-w-0 flex-1 rounded-lg border border-input px-3 py-2 text-xs uppercase"
          />
          <button
            type="button"
            disabled={validatingPromo}
            onClick={onApplyPromo}
            className="rounded-lg border border-primary px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-primary hover:bg-secondary disabled:opacity-50"
          >
            {validatingPromo ? "..." : "Apply"}
          </button>
        </div>
        {promoFeedback && (
          <p className={`mt-2 text-[11px] ${promoFeedback.ok ? "text-success" : "text-accent"}`}>
            {promoFeedback.message}
          </p>
        )}
      </div>

      <div className="mt-5 flex justify-between border-t border-border pt-4 text-sm">
        <span>Subtotal</span>
        <strong>{formatPrice(activeSubtotal)}</strong>
      </div>
      {bulkDiscount > 0 && (
        <div className="mt-2 flex justify-between text-xs font-medium text-success">
          <span>Bulk Discount ({bulkTierPercent}% OFF)</span>
          <span>−{formatPrice(bulkDiscount)}</span>
        </div>
      )}
      {discount > 0 && (
        <div className="mt-2 flex justify-between text-xs text-success">
          <span>Discount ({appliedPromo?.code})</span>
          <span>−{formatPrice(discount)}</span>
        </div>
      )}
      {isBulk && bulkNotes.trim() && (
        <div className="mt-3 rounded-lg border border-border bg-secondary/40 px-3 py-2 text-[11px] text-muted-foreground">
          <span className="font-semibold text-primary">Order Note:</span> {bulkNotes}
        </div>
      )}
      <p className="mt-2 flex justify-between text-xs text-muted-foreground">
        <span>Shipping</span>
        <span>{shippingFee === 0 ? "Free" : formatPrice(shippingFee)}</span>
      </p>
      <div className="mt-4 flex justify-between border-t border-border pt-4">
        <span className="font-semibold">Total</span>
        <strong>{formatPrice(grandTotal)}</strong>
      </div>

      {hasMultiQtySingleProduct && (
        <div
          role="note"
          className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs leading-5 text-amber-950"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber-700" />
            <div>
              <p className="font-semibold text-amber-950">
                Non-Cancellable After Confirmation
              </p>
              <p className="mt-0.5 text-[11px] leading-4 text-amber-900">
                You are ordering more than 1 quantity of a product. Once this order is
                confirmed, it cannot be cancelled online. If you need to cancel, please{" "}
                <Link
                  href="/contact"
                  className="font-semibold underline underline-offset-2 hover:text-amber-700"
                >
                  contact administration
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      )}

      {serverOrderError && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-accent/30 bg-accent/10 p-3 text-xs leading-5 text-accent"
        >
          {serverOrderError}
        </div>
      )}

      <button
        type="submit"
        disabled={lookingUpPin || submittingOrder || verifyingPayment}
        className="mt-5 w-full rounded-xl bg-primary py-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-primary/90 disabled:opacity-50"
      >
        {submitLabel}
      </button>
      <p className="mt-3 text-center text-[9px] leading-4 text-muted-foreground">
        Quality-assured products · Pan-India &amp; global dispatch
      </p>
    </aside>
  );
}
