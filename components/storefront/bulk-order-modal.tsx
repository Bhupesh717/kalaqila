"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  getProductCoverForColor,
  type ProductVariant,
  type StoreProduct,
} from "@/src/lib/store/catalog";
import {
  BULK_ITEMS_STORAGE_KEY,
  BULK_NOTES_STORAGE_KEY,
  computeBulkDiscount,
  getActiveBulkTier,
  getMaxBulkDiscountPercent,
  getMinBulkQuantity,
  getNextBulkTier,
  normalizeBulkTiers,
} from "@/src/lib/store/bulk-order";
import type { CartItem } from "@/components/storefront/cart-provider";
import { useSiteSettings } from "@/components/providers/site-settings-provider";
import {
  BulkModalFooter,
  BulkModalHeader,
  BulkPriceBreakdown,
  BulkProductSummaryCard,
  BulkQuantitySelector,
} from "@/components/storefront/bulk-order-modal-views";

type BulkOrderModalProps = {
  open: boolean;
  onClose: () => void;
  product: StoreProduct;
  selectedColor: string;
  selectedSize: string;
  unitPrice: number;
  activeImage: string;
};

function resolveBulkVariant(
  variants: ProductVariant[] | undefined,
  color: string,
  size: string,
): ProductVariant | null {
  if (!variants?.length) return null;
  const cLower = color.toLowerCase();
  const sLower = size.toLowerCase();
  return (
    variants.find((v) => v.color.toLowerCase() === cLower && v.size.toLowerCase() === sLower) ||
    variants.find((v) => v.color.toLowerCase() === cLower) ||
    variants[0]
  );
}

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
  const bulkTiers = useMemo(
    () => normalizeBulkTiers(settings.bulk_discount_tiers),
    [settings.bulk_discount_tiers],
  );
  const minBulkQty = getMinBulkQuantity(bulkTiers);
  const maxBulkPercent = getMaxBulkDiscountPercent(bulkTiers);

  const [modalColor, setModalColor] = useState<string>(selectedColor || "Standard");
  const [modalSize, setModalSize] = useState<string>(selectedSize || "Standard");
  const [quantity, setQuantity] = useState<number>(minBulkQty);
  const [notes, setNotes] = useState<string>("");

  useEffect(() => {
    if (!open) return;
    setModalColor(selectedColor || "Standard");
    setModalSize(selectedSize || "Standard");
    setQuantity(minBulkQty);
  }, [open, selectedColor, selectedSize, minBulkQty]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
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

  const activeVariant = useMemo(
    () => resolveBulkVariant(product.variants, modalColor, modalSize),
    [product.variants, modalColor, modalSize],
  );

  const activeUnitPrice = activeVariant ? activeVariant.price : unitPrice || product.price;
  const readyStock = activeVariant ? activeVariant.stock : product.stock;
  const safeQty = Math.max(0, Math.floor(quantity || 0));
  const subtotal = activeUnitPrice * safeQty;
  const activeTier = getActiveBulkTier(safeQty, bulkTiers);
  const nextTier = getNextBulkTier(safeQty, bulkTiers);
  const bulkDiscount = computeBulkDiscount(subtotal, safeQty, bulkTiers);
  const totalPayable = Math.max(0, subtotal - bulkDiscount);
  const canProceed = safeQty >= minBulkQty;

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
  }, [settings, product.name, modalColor, modalSize, safeQty, notes]);

  if (!open) return null;

  function handleColorSwitch(nextColor: string) {
    setModalColor(nextColor);
    const match = resolveBulkVariant(product.variants, nextColor, modalSize);
    if (match) setModalSize(match.size);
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
        <BulkModalHeader
          minBulkQty={minBulkQty}
          maxBulkPercent={maxBulkPercent}
          onClose={onClose}
        />

        <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
          <BulkProductSummaryCard
            product={product}
            activeImage={getProductCoverForColor(product, modalColor) || activeImage}
            activeUnitPrice={activeUnitPrice}
            activeVariant={activeVariant}
            modalColor={modalColor}
            modalSize={modalSize}
            safeQty={safeQty}
            readyStock={readyStock}
            availableColors={availableColors}
            availableSizes={availableSizes}
            onColorSwitch={handleColorSwitch}
            onSizeChange={setModalSize}
          />

          <BulkQuantitySelector
            safeQty={safeQty}
            tiers={bulkTiers}
            minBulkQty={minBulkQty}
            maxBulkPercent={maxBulkPercent}
            activeTier={activeTier}
            nextTier={nextTier}
            onSetQuantity={setQuantity}
          />

          <BulkPriceBreakdown
            safeQty={safeQty}
            activeUnitPrice={activeUnitPrice}
            subtotal={subtotal}
            bulkDiscount={bulkDiscount}
            activeTier={activeTier}
            totalPayable={totalPayable}
          />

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

        <BulkModalFooter
          minBulkQty={minBulkQty}
          canProceed={canProceed}
          whatsappHref={whatsappHref}
          onProceed={handleProceedToCheckout}
        />
      </div>
    </dialog>
  );
}
