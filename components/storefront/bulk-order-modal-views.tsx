"use client";

import { ArrowRight, CheckCircle2, Minus, Package, Plus, Sparkles, X } from "lucide-react";
import {
  formatPrice,
  type ProductVariant,
  type StoreProduct,
} from "@/src/lib/store/catalog";
import { type BulkTier } from "@/src/lib/store/bulk-order";
import { BlogCoverImage } from "@/components/storefront/blog-cover-image";

export function BulkModalHeader({
  minBulkQty,
  maxBulkPercent,
  onClose,
}: {
  minBulkQty: number;
  maxBulkPercent: number;
  onClose: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border bg-primary px-5 py-4 text-primary-foreground sm:px-6">
      <div className="flex items-center gap-3 min-w-0">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/10">
          <Package size={18} />
        </span>
        <div className="min-w-0">
          <h2 id="bulk-order-modal-title" className="font-serif text-xl font-semibold leading-tight">
            Bulk Order
          </h2>
          <p className="text-[11px] text-emerald-100/80">
            Wholesale pricing starting from {minBulkQty} pcs
            {maxBulkPercent > 0 ? ` · Up to ${maxBulkPercent}% OFF` : ""}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label="Close bulk order modal"
        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-primary-foreground transition hover:bg-white/20"
      >
        <X size={16} />
      </button>
    </div>
  );
}

export function BulkProductSummaryCard({
  product,
  activeImage,
  activeUnitPrice,
  activeVariant,
  modalColor,
  modalSize,
  safeQty,
  readyStock,
  availableColors,
  availableSizes,
  onColorSwitch,
  onSizeChange,
}: {
  product: StoreProduct;
  activeImage: string;
  activeUnitPrice: number;
  activeVariant: ProductVariant | null;
  modalColor: string;
  modalSize: string;
  safeQty: number;
  readyStock: number;
  availableColors: string[];
  availableSizes: string[];
  onColorSwitch: (color: string) => void;
  onSizeChange: (size: string) => void;
}) {
  return (
    <div className="rounded-xl border border-border bg-white p-4 shadow-xs">
      <div className="flex items-center gap-3.5">
        <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-secondary">
          <BlogCoverImage src={activeImage} alt={product.name} sizes="64px" className="object-cover" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-serif text-lg font-semibold leading-snug text-primary">
            {product.name}
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
            <span className="font-semibold text-accent">{formatPrice(activeUnitPrice)} / pc</span>
            <span className="text-muted-foreground">·</span>
            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
              {activeVariant?.colorCode && (
                <span
                  className="inline-block size-2.5 rounded-full border border-black/20"
                  style={{ backgroundColor: activeVariant.colorCode }}
                />
              )}
              <strong className="font-medium text-primary">{modalColor}</strong>
            </span>
            <span className="text-muted-foreground">·</span>
            <span className="rounded bg-secondary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
              Size: {modalSize}
            </span>
          </div>
          {safeQty > readyStock && (
            <p className="mt-1 text-[11px] text-amber-700">
              Ready stock: {readyStock} pcs · Balance {safeQty - readyStock} pcs made-to-order
            </p>
          )}
        </div>
      </div>

      {(availableColors.length > 1 || availableSizes.length > 1) && (
        <div className="mt-3.5 grid grid-cols-2 gap-2.5 border-t border-border/70 pt-3">
          {availableColors.length > 1 && (
            <div>
              <label
                htmlFor="bulk-variant-color"
                className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground"
              >
                Option / Color
              </label>
              <select
                id="bulk-variant-color"
                value={modalColor}
                onChange={(e) => onColorSwitch(e.target.value)}
                className="mt-1 w-full rounded-lg border border-input bg-background px-2.5 py-1.5 text-xs font-medium text-primary outline-none focus:border-accent"
              >
                {availableColors.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          )}
          {availableSizes.length > 1 && (
            <div>
              <label
                htmlFor="bulk-variant-size"
                className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground"
              >
                Size / Plan
              </label>
              <select
                id="bulk-variant-size"
                value={modalSize}
                onChange={(e) => onSizeChange(e.target.value)}
                className="mt-1 w-full rounded-lg border border-input bg-background px-2.5 py-1.5 text-xs font-medium text-primary outline-none focus:border-accent"
              >
                {availableSizes.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function BulkQuantitySelector({
  safeQty,
  tiers,
  minBulkQty,
  maxBulkPercent,
  activeTier,
  nextTier,
  onSetQuantity,
}: {
  safeQty: number;
  tiers: BulkTier[];
  minBulkQty: number;
  maxBulkPercent: number;
  activeTier: BulkTier | null;
  nextTier: BulkTier | null;
  onSetQuantity: (qty: number) => void;
}) {
  return (
    <div>
      <div className="mb-2.5 flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
          Select Bulk Quantity
        </span>
        {activeTier && activeTier.percent > 0 ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-success">
            <CheckCircle2 size={13} />
            {activeTier.percent}% OFF Applied
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-accent">
            <Sparkles size={13} />
            Min {minBulkQty} pcs
          </span>
        )}
      </div>

      {tiers.length > 0 && (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {tiers.map((tier) => {
            const isExact = safeQty === tier.minUnits;
            return (
              <button
                key={tier.minUnits}
                type="button"
                onClick={() => onSetQuantity(tier.minUnits)}
                className={`flex flex-col items-center justify-center rounded-xl border px-2 py-2.5 text-center transition ${
                  isExact
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-input bg-white text-primary hover:border-primary/50 hover:bg-secondary/50"
                }`}
              >
                <span className="text-sm font-bold leading-tight">{tier.minUnits}</span>
                <span
                  className={`mt-0.5 text-[10px] font-semibold ${
                    isExact ? "text-emerald-100" : "text-success"
                  }`}
                >
                  {tier.percent}% OFF
                </span>
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-input bg-white px-3.5 py-2.5">
        <div>
          <label htmlFor="bulk-custom-qty" className="text-xs font-semibold text-primary">
            Custom Quantity
          </label>
          <p className="text-[10px] text-muted-foreground">
            {nextTier
              ? `Add ${nextTier.minUnits - safeQty} more pcs for ${nextTier.percent}% OFF`
              : maxBulkPercent > 0
                ? `Highest ${maxBulkPercent}% wholesale tier unlocked!`
                : `Minimum order ${minBulkQty} pcs`}
          </p>
        </div>

        <div className="inline-flex items-center rounded-lg border border-input bg-background">
          <button
            type="button"
            onClick={() => onSetQuantity(Math.max(0, safeQty - 10))}
            disabled={safeQty <= 0}
            aria-label="Decrease quantity by 10"
            className="px-2.5 py-2 text-primary transition hover:bg-secondary disabled:opacity-35"
          >
            <Minus size={13} />
          </button>
          <input
            id="bulk-custom-qty"
            type="number"
            min={minBulkQty}
            max={99999}
            value={safeQty === 0 ? "" : safeQty}
            onChange={(e) => {
              const val = e.target.value;
              if (val === "") {
                onSetQuantity(0);
                return;
              }
              const num = Number(val);
              if (!Number.isNaN(num)) {
                onSetQuantity(Math.min(99999, Math.max(0, Math.trunc(num))));
              }
            }}
            className="w-20 bg-transparent py-1.5 text-center text-sm font-bold text-primary outline-none"
          />
          <button
            type="button"
            onClick={() => onSetQuantity(Math.min(99999, safeQty + 10))}
            aria-label="Increase quantity by 10"
            className="px-2.5 py-2 text-primary transition hover:bg-secondary"
          >
            <Plus size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}

export function BulkPriceBreakdown({
  safeQty,
  activeUnitPrice,
  subtotal,
  bulkDiscount,
  activeTier,
  totalPayable,
}: {
  safeQty: number;
  activeUnitPrice: number;
  subtotal: number;
  bulkDiscount: number;
  activeTier: BulkTier | null;
  totalPayable: number;
}) {
  return (
    <div className="space-y-2 rounded-xl border border-border bg-secondary/45 p-4 text-xs">
      <div className="flex justify-between text-muted-foreground">
        <span>
          Retail Subtotal ({safeQty} pcs × {formatPrice(activeUnitPrice)})
        </span>
        <span className="font-medium text-primary">{formatPrice(subtotal)}</span>
      </div>
      {bulkDiscount > 0 && (
        <div className="flex justify-between font-medium text-success">
          <span>Bulk Discount ({activeTier?.percent}% OFF)</span>
          <span>−{formatPrice(bulkDiscount)}</span>
        </div>
      )}
      <div className="flex items-baseline justify-between border-t border-border/80 pt-2.5">
        <span className="text-sm font-semibold text-primary">Total Payable</span>
        <span className="font-serif text-2xl font-bold text-primary">
          {formatPrice(totalPayable)}
        </span>
      </div>
    </div>
  );
}

export function BulkModalFooter({
  minBulkQty,
  canProceed,
  whatsappHref,
  onProceed,
}: {
  minBulkQty: number;
  canProceed: boolean;
  whatsappHref: string;
  onProceed: () => void;
}) {
  return (
    <div className="border-t border-border bg-white px-5 py-4 sm:px-6">
      {!canProceed && (
        <p className="mb-2.5 text-center text-[11px] font-medium text-accent">
          Minimum bulk order quantity is {minBulkQty} pieces.
        </p>
      )}
      <div className="flex flex-col gap-2.5 sm:flex-row">
        {whatsappHref && (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-input bg-background px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-primary transition hover:border-emerald-600 hover:text-emerald-700"
          >
            <span>Custom Quote</span>
          </a>
        )}
        <button
          type="button"
          disabled={!canProceed}
          onClick={onProceed}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-primary-foreground shadow transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <span>Proceed to Checkout</span>
          <ArrowRight size={15} />
        </button>
      </div>
    </div>
  );
}
