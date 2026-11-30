"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Minus,
  Package,
  Plus,
  Sparkles,
  X,
} from "lucide-react";
import {
  formatPrice,
  type ProductVariant,
  type StoreProduct,
} from "@/src/lib/store/catalog";
import {
  BULK_DISCOUNT_TIERS,
  BULK_ITEMS_STORAGE_KEY,
  BULK_NOTES_STORAGE_KEY,
  MIN_BULK_QUANTITY,
  computeBulkDiscount,
  getActiveBulkTier,
  getNextBulkTier,
} from "@/src/lib/store/bulk-order";
import type { CartItem } from "@/components/storefront/cart-provider";
import { useSiteSettings } from "@/components/providers/site-settings-provider";
import { BlogCoverImage } from "@/components/storefront/blog-cover-image";

type BulkOrderModalProps = {
  open: boolean;
  onClose: () => void;
  product: StoreProduct;
  selectedColor: string;
  selectedSize: string;
  unitPrice: number;
  activeImage: string;
};

export function BulkOrderModal({
  open,
  onClose,
  product,
  selectedColor,
  selectedSize,
  unitPrice,
  activeImage,
}: BulkOrderModalProps) {
  const router = useRouter();
  const { settings } = useSiteSettings();

  const [modalColor, setModalColor] = useState<string>(selectedColor || "Standard");
  const [modalSize, setModalSize] = useState<string>(selectedSize || "Standard");
  const [quantity, setQuantity] = useState<number>(MIN_BULK_QUANTITY);
  const [notes, setNotes] = useState<string>("");

  // Sync with the product page's currently chosen variant whenever modal opens
  useEffect(() => {
    if (!open) return;
    setModalColor(selectedColor || "Standard");
    setModalSize(selectedSize || "Standard");
    setQuantity(MIN_BULK_QUANTITY);
  }, [open, selectedColor, selectedSize]);

  // Escape key & body scroll lock
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  const availableColors = useMemo(() => {
    if (product.variants?.length) {
      return Array.from(new Set(product.variants.map((v) => v.color).filter(Boolean)));
    }
    return product.colors?.length ? product.colors : [selectedColor || "Standard"];
  }, [product.variants, product.colors, selectedColor]);

  const availableSizes = useMemo(() => {
    if (product.variants?.length) {
      return Array.from(new Set(product.variants.map((v) => v.size).filter(Boolean)));
    }
    return product.sizes?.length ? product.sizes : [selectedSize || "Standard"];
  }, [product.variants, product.sizes, selectedSize]);

  const activeVariant: ProductVariant | null = useMemo(() => {
    if (!product.variants?.length) return null;
    return (
      product.variants.find(
        (v) =>
          v.color.toLowerCase() === modalColor.toLowerCase() &&
          v.size.toLowerCase() === modalSize.toLowerCase(),
      ) ||
      product.variants.find((v) => v.color.toLowerCase() === modalColor.toLowerCase()) ||
      product.variants[0]
    );
  }, [product.variants, modalColor, modalSize]);

  const activeUnitPrice = activeVariant ? activeVariant.price : unitPrice || product.price;
  const readyStock = activeVariant ? activeVariant.stock : product.stock;
  const safeQty = Math.max(0, Math.floor(quantity || 0));
  const subtotal = activeUnitPrice * safeQty;
  const activeTier = getActiveBulkTier(safeQty);
  const nextTier = getNextBulkTier(safeQty);
  const bulkDiscount = computeBulkDiscount(subtotal, safeQty);
  const totalPayable = Math.max(0, subtotal - bulkDiscount);
  const canProceed = safeQty >= MIN_BULK_QUANTITY;

  const whatsappHref = useMemo(() => {
    const digits = (settings.whatsapp_number || settings.support_phone || "").replace(/\D/g, "");
    if (!digits) return "";
    const msg = [
      `Hello ${settings.brand_name || "Kala Qila"}, I want a Bulk Order quote:`,
      `• Product: ${product.name}`,
      `• Variant: ${modalColor} / ${modalSize}`,
      `• Quantity: ${safeQty} pcs`,
      notes.trim() ? `• Notes: ${notes.trim()}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
  }, [
    settings.whatsapp_number,
    settings.support_phone,
    settings.brand_name,
    product.name,
    modalColor,
    modalSize,
    safeQty,
    notes,
  ]);

  if (!open) return null;

  function handleColorSwitch(nextColor: string) {
    setModalColor(nextColor);
    if (!product.variants?.length) return;
    const exact = product.variants.find(
      (v) =>
        v.color.toLowerCase() === nextColor.toLowerCase() &&
        v.size.toLowerCase() === modalSize.toLowerCase(),
    );
    if (!exact) {
      const firstMatch = product.variants.find(
        (v) => v.color.toLowerCase() === nextColor.toLowerCase(),
      );
      if (firstMatch) setModalSize(firstMatch.size);
    }
  }

  function handleProceedToCheckout() {
    if (!canProceed) return;

    const bulkItem: CartItem = {
      productId: product.id,
      quantity: safeQty,
      size: modalSize,
      color: modalColor,
      sku: activeVariant?.sku,
      variantId: activeVariant?.id,
      price: activeUnitPrice,
      selected: true,
      lineKey: `${product.id}::${modalColor.toLowerCase()}::${modalSize.toLowerCase()}`,
      product,
      unitPrice: activeUnitPrice,
    };

    try {
      window.sessionStorage.setItem(BULK_ITEMS_STORAGE_KEY, JSON.stringify([bulkItem]));
      if (notes.trim()) {
        window.sessionStorage.setItem(BULK_NOTES_STORAGE_KEY, notes.trim());
      } else {
        window.sessionStorage.removeItem(BULK_NOTES_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }

    onClose();
    router.push("/checkout?bulk=1");
  }

  return (
    <dialog
      open
      aria-modal="true"
      aria-labelledby="bulk-order-modal-title"
      className="fixed inset-0 z-50 m-0 flex h-dvh w-screen max-w-none max-h-none items-center justify-center border-0 bg-transparent p-3 sm:p-5"
    >
      <div
        className="fixed inset-0 bg-black/65 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-border bg-primary px-5 py-4 text-primary-foreground sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/10">
              <Package size={18} />
            </span>
            <div className="min-w-0">
              <h2
                id="bulk-order-modal-title"
                className="font-serif text-xl font-semibold leading-tight"
              >
                Bulk Order
              </h2>
              <p className="text-[11px] text-emerald-100/80">
                Wholesale pricing starting from {MIN_BULK_QUANTITY} pcs · Up to 25% OFF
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

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* Selected Product & Variant Summary */}
          <div className="rounded-xl border border-border bg-white p-4 shadow-xs">
            <div className="flex items-center gap-3.5">
              <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-secondary">
                <BlogCoverImage
                  src={activeImage}
                  alt={product.name}
                  sizes="64px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-serif text-lg font-semibold leading-snug text-primary">
                  {product.name}
                </h3>
                <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                  <span className="font-semibold text-accent">
                    {formatPrice(activeUnitPrice)} / pc
                  </span>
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

            {/* Optional quick variant switchers if product has multiple colors/sizes */}
            {(availableColors.length > 1 || availableSizes.length > 1) && (
              <div className="mt-3.5 grid grid-cols-2 gap-2.5 border-t border-border/70 pt-3">
                {availableColors.length > 1 && (
                  <div>
                    <label
                      htmlFor="bulk-variant-color"
                      className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground"
                    >
                      Color
                    </label>
                    <select
                      id="bulk-variant-color"
                      value={modalColor}
                      onChange={(e) => handleColorSwitch(e.target.value)}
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
                      Size
                    </label>
                    <select
                      id="bulk-variant-size"
                      value={modalSize}
                      onChange={(e) => setModalSize(e.target.value)}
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

          {/* Quantity Presets (50, 100, 200, 500, 1000) + Custom */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
                Select Bulk Quantity
              </span>
              {activeTier ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-success">
                  <CheckCircle2 size={13} />
                  {activeTier.percent}% OFF Applied
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-accent">
                  <Sparkles size={13} />
                  Min {MIN_BULK_QUANTITY} pcs
                </span>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {BULK_DISCOUNT_TIERS.map((tier) => {
                const isExact = safeQty === tier.minUnits;
                return (
                  <button
                    key={tier.minUnits}
                    type="button"
                    onClick={() => setQuantity(tier.minUnits)}
                    className={`flex flex-col items-center justify-center rounded-xl border px-2 py-2.5 text-center transition ${
                      isExact
                        ? "border-primary bg-primary text-primary-foreground shadow-sm"
                        : "border-input bg-white text-primary hover:border-primary/50 hover:bg-secondary/50"
                    }`}
                  >
                    <span className="text-sm font-bold leading-tight">
                      {tier.minUnits}
                    </span>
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

            {/* Custom Quantity Input */}
            <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-input bg-white px-3.5 py-2.5">
              <div>
                <label
                  htmlFor="bulk-custom-qty"
                  className="text-xs font-semibold text-primary"
                >
                  Custom Quantity
                </label>
                <p className="text-[10px] text-muted-foreground">
                  {nextTier
                    ? `Add ${nextTier.minUnits - safeQty} more pcs for ${nextTier.percent}% OFF`
                    : "Highest 25% wholesale tier unlocked!"}
                </p>
              </div>

              <div className="inline-flex items-center rounded-lg border border-input bg-background">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(0, safeQty - 10))}
                  disabled={safeQty <= 0}
                  aria-label="Decrease quantity by 10"
                  className="px-2.5 py-2 text-primary transition hover:bg-secondary disabled:opacity-35"
                >
                  <Minus size={13} />
                </button>
                <input
                  id="bulk-custom-qty"
                  type="number"
                  min={MIN_BULK_QUANTITY}
                  max={99999}
                  value={safeQty === 0 ? "" : safeQty}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    setQuantity(Number.isNaN(val) ? 0 : Math.min(99999, Math.max(0, val)));
                  }}
                  className="w-20 bg-transparent py-1.5 text-center text-sm font-bold text-primary outline-none"
                />
                <button
                  type="button"
                  onClick={() => setQuantity(Math.min(99999, safeQty + 10))}
                  aria-label="Increase quantity by 10"
                  className="px-2.5 py-2 text-primary transition hover:bg-secondary"
                >
                  <Plus size={13} />
                </button>
              </div>
            </div>
          </div>

          {/* Live Price Breakdown */}
          <div className="rounded-xl border border-border bg-secondary/45 p-4 space-y-2 text-xs">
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

          {/* Optional Notes */}
          <div>
            <label
              htmlFor="bulk-order-notes"
              className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground"
            >
              Notes / GSTIN / Delivery Date (Optional)
            </label>
            <textarea
              id="bulk-order-notes"
              rows={2}
              maxLength={500}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Company GSTIN, preferred delivery date, or custom assortment instructions..."
              className="mt-1.5 w-full rounded-xl border border-input bg-white px-3.5 py-2.5 text-xs text-foreground placeholder:text-muted-foreground outline-none focus:border-accent"
            />
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="border-t border-border bg-white px-5 py-4 sm:px-6">
          {!canProceed && (
            <p className="mb-2.5 text-center text-[11px] font-medium text-accent">
              Minimum bulk order quantity is {MIN_BULK_QUANTITY} pieces.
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
                <svg
                  viewBox="0 0 24 24"
                  width="15"
                  height="15"
                  fill="currentColor"
                  aria-hidden="true"
                  className="text-emerald-600"
                >
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
                </svg>
                <span>Custom Quote</span>
              </a>
            )}
            <button
              type="button"
              disabled={!canProceed}
              onClick={handleProceedToCheckout}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-primary-foreground shadow transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
