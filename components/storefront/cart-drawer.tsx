"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import {
  formatPrice,
  getProductCoverForColor,
  resolveShippingConfig,
  type StoreProduct,
} from "@/src/lib/store/catalog";
import { BlogCoverImage } from "@/components/storefront/blog-cover-image";
import { useSiteSettings } from "@/components/providers/site-settings-provider";

const DEFAULT_LINE_VARIANT = "standard";

export type DrawerCartItem = {
  productId: string;
  size: string;
  color?: string;
  sku?: string;
  variantId?: string;
  price?: number;
  quantity: number;
  selected: boolean;
  lineKey: string;
  product: StoreProduct;
  unitPrice: number;
};

type CartDrawerProps = {
  open: boolean;
  items: DrawerCartItem[];
  selectedTotal: number;
  setQuantity: (
    productId: string,
    size: string,
    quantity: number,
    color?: string,
  ) => void;
  removeItem: (productId: string, size: string, color?: string) => void;
  toggleSelected: (productId: string, size: string, color?: string) => void;
  closeCart: () => void;
};

export function CartDrawer({
  open,
  items,
  selectedTotal,
  setQuantity,
  removeItem,
  toggleSelected,
  closeCart,
}: CartDrawerProps) {
  const { settings } = useSiteSettings();

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") closeCart();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, closeCart]);

  if (!open) return null;
  const { freeThreshold } = resolveShippingConfig(settings);
  const remaining = Math.max(0, freeThreshold - selectedTotal);
  const hasSelected = items.some((item) => item.selected);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px]"
      onClick={closeCart}
    >
      <dialog
        open
        aria-modal="true"
        aria-labelledby="cart-title"
        className="fixed inset-y-0 right-0 left-auto m-0 flex h-full w-full flex-col overflow-hidden border-0 bg-popover p-0 shadow-2xl sm:max-w-md sm:rounded-l-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex items-center justify-between border-b border-border px-5 py-5">
          <h2
            id="cart-title"
            className="font-serif text-xl uppercase tracking-wide text-primary"
          >
            Your Shopping Bag
          </h2>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            className="rounded-full p-2 transition hover:bg-secondary"
          >
            <X size={18} />
          </button>
        </header>
        <div className="border-b border-border px-5 py-4">
          <p className="text-xs font-medium text-success">
            {remaining === 0
              ? `Free shipping on orders above Rs. ${freeThreshold.toLocaleString("en-IN")} unlocked!`
              : `Add ${formatPrice(remaining)} more for free domestic shipping.`}
          </p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-success transition-[width] duration-300"
              style={{
                width: `${Math.min(100, (selectedTotal / freeThreshold) * 100)}%`,
              }}
            />
          </div>
        </div>
        {items.length ? (
          <div className="flex-1 overflow-y-auto px-5">
            {items.map((item) => (
              <CartDrawerItemRow
                key={item.lineKey}
                item={item}
                toggleSelected={toggleSelected}
                removeItem={removeItem}
                setQuantity={setQuantity}
                closeCart={closeCart}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <ShoppingBag className="text-muted-foreground" size={32} />
            <h3 className="mt-4 font-serif text-xl">Your bag is empty</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Explore curated clothing across Handloom Textiles, Ethnic &amp; Contemporary Fashion, and B2B Apparel.
            </p>
            <Link
              href="/collection"
              onClick={closeCart}
              className="mt-5 rounded-lg bg-primary px-5 py-3 text-[10px] uppercase tracking-[0.18em] text-white transition hover:bg-primary/90"
            >
              Explore Collection
            </Link>
          </div>
        )}
        <footer className="border-t border-border bg-background p-5">
          <div className="flex justify-between text-sm">
            <span>Selected subtotal</span>
            <strong>{formatPrice(selectedTotal)}</strong>
          </div>
          <p className="mt-1 text-[10px] text-muted-foreground">
            Shipping &amp; promo codes calculated at checkout.
          </p>
          {hasSelected ? (
            <Link
              href="/checkout"
              onClick={closeCart}
              className="mt-4 block w-full rounded-lg bg-accent py-3.5 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-accent/90"
            >
              Proceed to checkout
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="mt-4 block w-full cursor-not-allowed rounded-lg bg-muted py-3.5 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-white"
            >
              Proceed to checkout
            </button>
          )}
          <button
            type="button"
            onClick={closeCart}
            className="mt-3 w-full py-2 text-[10px] uppercase tracking-[0.16em] text-muted-foreground transition hover:text-primary"
          >
            Continue shopping
          </button>
        </footer>
      </dialog>
    </div>
  );
}

function CartDrawerItemRow({
  item,
  toggleSelected,
  removeItem,
  setQuantity,
  closeCart,
}: {
  item: DrawerCartItem;
  toggleSelected: (productId: string, size: string, color?: string) => void;
  removeItem: (productId: string, size: string, color?: string) => void;
  setQuantity: (
    productId: string,
    size: string,
    quantity: number,
    color?: string,
  ) => void;
  closeCart: () => void;
}) {
  const { product, size, color, unitPrice, quantity, selected } = item;
  return (
    <article className="flex gap-3 border-b border-border py-5">
      <input
        type="checkbox"
        aria-label={`Select ${product.name}`}
        checked={selected}
        onChange={() => toggleSelected(product.id, size, color)}
        className="mt-2 accent-accent"
      />
      <Link
        href={`/products/${product.slug}${color ? `?color=${encodeURIComponent(color)}` : ""}`}
        onClick={closeCart}
        className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-secondary"
      >
        <BlogCoverImage
          src={getProductCoverForColor(product, color)}
          alt={product.name}
          sizes="80px"
          className="object-cover"
        />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Link
              href={`/products/${product.slug}`}
              onClick={closeCart}
              className="font-serif text-base leading-tight hover:text-accent"
            >
              {product.name}
            </Link>
            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] text-muted-foreground">
              {color && (
                <span className="rounded bg-secondary px-1.5 py-0.5 font-medium text-primary">
                  {color}
                </span>
              )}
              {size && size !== DEFAULT_LINE_VARIANT && (
                <span className="rounded border border-input px-1.5 py-0.5 font-medium">
                  Size: {size}
                </span>
              )}
            </div>
          </div>
          <button
            type="button"
            aria-label={`Remove ${product.name}`}
            onClick={() => removeItem(product.id, size, color)}
            className="p-1 text-accent transition hover:opacity-75"
          >
            <Trash2 size={16} />
          </button>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center rounded-lg border border-border">
            <button
              type="button"
              aria-label={`Decrease ${product.name} quantity`}
              onClick={() => setQuantity(product.id, size, quantity - 1, color)}
              disabled={quantity <= 1}
              className="p-1.5 disabled:opacity-40"
            >
              <Minus size={13} />
            </button>
            <span className="min-w-8 text-center text-xs font-medium">
              {quantity}
            </span>
            <button
              type="button"
              aria-label={`Increase ${product.name} quantity`}
              onClick={() => setQuantity(product.id, size, quantity + 1, color)}
              disabled={quantity >= product.stock}
              className="p-1.5 disabled:opacity-40"
            >
              <Plus size={13} />
            </button>
          </div>
          <p className="text-sm font-semibold text-accent">
            {formatPrice(unitPrice * quantity)}
          </p>
        </div>
      </div>
    </article>
  );
}
