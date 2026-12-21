"use client";

import Link from "next/link";
import { Check, Heart, Minus, Package, Plus, ShieldCheck, ShoppingBag, Truck } from "lucide-react";
import { normalizeRichContentInput } from "@/src/lib/store/blog";
import {
  getMaxBulkDiscountPercent,
  getMinBulkQuantity,
  normalizeBulkTiers,
} from "@/src/lib/store/bulk-order";
import { type ProductVariant, type StoreProduct } from "@/src/lib/store/catalog";
import { BlogCoverImage } from "@/components/storefront/blog-cover-image";
import { BlogRichContent } from "@/components/storefront/blog-rich-content";
import { ProductCard } from "@/components/storefront/product-card";
import { useSiteSettings } from "@/components/providers/site-settings-provider";

export function ProductDetailGallery({
  gallery,
  activeImage,
  productName,
  tag,
  onSelectImage,
}: {
  gallery: string[];
  activeImage: string;
  productName: string;
  tag?: string;
  onSelectImage: (imgUrl: string) => void;
}) {
  return (
    <div className="md:sticky md:top-24 md:self-start">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-secondary shadow-sm">
        <BlogCoverImage
          src={activeImage}
          alt={productName}
          preload
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover"
        />
        {tag && (
          <span className="absolute left-4 top-4 rounded-md bg-popover/95 px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-accent shadow-sm backdrop-blur-sm">
            {tag}
          </span>
        )}
      </div>

      {gallery.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-2.5">
          {gallery.map((imgUrl, idx) => {
            const selected = activeImage === imgUrl;
            return (
              <button
                key={imgUrl}
                type="button"
                onClick={() => onSelectImage(imgUrl)}
                aria-label={`View image ${idx + 1} of ${productName}`}
                className={`relative aspect-[3/4] overflow-hidden rounded-xl border bg-secondary transition ${selected
                  ? "border-accent ring-2 ring-accent"
                  : "border-border opacity-80 hover:opacity-100"
                  }`}
              >
                <BlogCoverImage
                  src={imgUrl}
                  alt={`${productName} view ${idx + 1}`}
                  sizes="120px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function ProductVariantSelector({
  categorySlug,
  variants,
  availableColors,
  availableSizes,
  selectedColor,
  selectedSize,
  activeColorCode,
  onSelectColor,
  onSelectSize,
}: {
  categorySlug?: string;
  variants?: ProductVariant[];
  availableColors: string[];
  availableSizes: string[];
  selectedColor: string;
  selectedSize: string;
  activeColorCode?: string;
  onSelectColor: (color: string) => void;
  onSelectSize: (size: string) => void;
}) {
  const { settings } = useSiteSettings();
  const isItProduct = categorySlug === "it";
  const isPackProduct = categorySlug === "export" || categorySlug === "e-commerce";
  const primaryOptionLabel = isItProduct ? "Deployment" : "Color";
  const secondaryOptionLabel = isItProduct ? "Plan" : isPackProduct ? "Pack Size" : "Size";

  return (
    <>
      {availableColors.length > 0 && (
        <div className="mb-5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-primary flex items-center gap-1.5">
              {primaryOptionLabel}:{" "}
              {!isItProduct && activeColorCode && (
                <span
                  className="inline-block size-3 rounded-full border border-black/20 shadow-xs"
                  style={{ backgroundColor: activeColorCode }}
                />
              )}
              <span className="font-normal text-accent">{selectedColor}</span>
            </span>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {availableColors.map((color) => {
              const isSelected =
                selectedColor.toLowerCase() === color.toLowerCase();
              const colorVariant = variants?.find(
                (v) =>
                  v.color.toLowerCase() === color.toLowerCase() && v.colorCode,
              );
              const colorCode = colorVariant?.colorCode;

              return (
                <button
                  key={color}
                  type="button"
                  onClick={() => onSelectColor(color)}
                  className={`group relative flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition ${isSelected
                    ? "border-accent bg-accent/10 text-accent shadow-sm"
                    : "border-input bg-white text-muted-foreground hover:border-accent"
                    }`}
                >
                  {colorCode && (
                    <span
                      className="inline-block size-3.5 rounded-full border border-black/20 shrink-0 shadow-xs"
                      style={{ backgroundColor: colorCode }}
                    />
                  )}
                  <span>{color}</span>
                  {isSelected && <Check size={13} className="shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {availableSizes.length > 0 && (
        <div className="mb-5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-primary">
              {secondaryOptionLabel}:{" "}
              <span className="font-normal text-accent">{selectedSize}</span>
            </span>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {availableSizes.map((size) => {
              const isSelected =
                selectedSize.toLowerCase() === size.toLowerCase();
              const sizeVariant = variants?.find(
                (v) =>
                  v.color.toLowerCase() === selectedColor.toLowerCase() &&
                  v.size.toLowerCase() === size.toLowerCase(),
              );
              const sizeOutOfStock = sizeVariant && sizeVariant.stock <= 0;

              return (
                <button
                  key={size}
                  type="button"
                  disabled={sizeOutOfStock}
                  onClick={() => onSelectSize(size)}
                  className={`min-w-12 rounded-lg border px-3.5 py-2 text-xs font-semibold uppercase tracking-wider transition ${isSelected
                    ? "border-accent bg-accent text-white shadow-sm"
                    : sizeOutOfStock
                      ? "cursor-not-allowed border-border bg-secondary text-muted-foreground/60 line-through"
                      : "border-input bg-white text-primary hover:border-accent"
                    }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}

export function ProductPurchaseSection({
  currentStock,
  isOutOfStock,
  effectiveQuantity,
  liked,
  description,
  longDescription,
  onDecrement,
  onIncrement,
  onAddToCart,
  onBuyNow,
  onBulkOrder,
  onToggleWishlist,
}: {
  currentStock: number;
  isOutOfStock: boolean;
  effectiveQuantity: number;
  liked: boolean;
  description: string;
  longDescription?: string;
  onDecrement: () => void;
  onIncrement: () => void;
  onAddToCart: () => void;
  onBuyNow: () => void;
  onBulkOrder: () => void;
  onToggleWishlist: () => void;
}) {
  const { settings } = useSiteSettings();
  const bulkTiers = normalizeBulkTiers(settings.bulk_discount_tiers);
  const minBulkQty = getMinBulkQuantity(bulkTiers);
  const maxBulkPercent = getMaxBulkDiscountPercent(bulkTiers);
  return (
    <>
      <div className="mb-6">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${isOutOfStock
            ? "border-accent/25 bg-accent/10 text-accent"
            : "border-emerald-200 bg-emerald-50 text-emerald-700"
            }`}
        >
          <span
            className={`size-2 rounded-full ${isOutOfStock ? "bg-accent" : "bg-success"}`}
          />
          {isOutOfStock ? "Out of Stock" : "In Stock"}
        </span>
      </div>

      <div className="mb-6">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          Quantity
        </p>
        <div className="inline-flex items-center rounded-lg border border-input bg-white shadow-sm">
          <button
            type="button"
            onClick={onDecrement}
            disabled={effectiveQuantity <= 1 || isOutOfStock}
            aria-label="Decrease quantity"
            className="p-3 text-primary transition hover:bg-background disabled:opacity-40"
          >
            <Minus size={14} />
          </button>
          <span className="min-w-10 text-center text-sm font-semibold text-primary">
            {effectiveQuantity}
          </span>
          <button
            type="button"
            onClick={onIncrement}
            disabled={effectiveQuantity >= currentStock || isOutOfStock}
            aria-label="Increase quantity"
            className="p-3 text-primary transition hover:bg-background disabled:opacity-40"
          >
            <Plus size={14} />
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          disabled={isOutOfStock}
          onClick={onAddToCart}
          className="flex flex-1 items-center justify-center gap-2.5 rounded-xl bg-accent px-5 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-white shadow transition hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ShoppingBag size={16} />
          {isOutOfStock ? "Out of Stock" : "Add to Shopping Bag"}
        </button>
        <button
          type="button"
          disabled={isOutOfStock}
          onClick={onBuyNow}
          className="flex flex-1 items-center justify-center rounded-xl border border-accent bg-white px-5 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-accent transition hover:bg-accent/10 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Buy Now
        </button>
        <button
          type="button"
          onClick={onToggleWishlist}
          aria-label={liked ? "Remove from wishlist" : "Save to wishlist"}
          aria-pressed={liked}
          className="inline-flex items-center justify-center rounded-xl border border-input bg-white px-4 py-4 transition hover:border-accent"
        >
          <Heart
            size={18}
            fill={liked ? "currentColor" : "none"}
            color="currentColor"
          />
        </button>
      </div>

      <button
        type="button"
        onClick={onBulkOrder}
        className="mt-3 flex w-full items-center justify-between gap-3 rounded-xl border border-primary/25 bg-secondary px-5 py-3.5 text-left transition hover:border-primary hover:bg-primary/85 hover:text-primary-foreground group"
      >
        <span className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.15em]">
          <Package size={16} className="shrink-0 text-primary transition group-hover:text-primary-foreground" />
          <span>Order in Bulk</span>
        </span>
        <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-primary transition group-hover:bg-white/15 group-hover:text-primary-foreground">
          {maxBulkPercent > 0
            ? `${minBulkQty}+ pcs · Up to ${maxBulkPercent}% OFF`
            : `${minBulkQty}+ pcs · Wholesale`}
        </span>
      </button>

      <div className="mt-6 grid grid-cols-2 gap-3 border-y border-border py-4 text-[11px] text-muted-foreground">
        <p className="flex items-start gap-2">
          <Truck size={16} className="shrink-0 text-accent" />
          Free shipping across India on orders above Rs. {Number(settings.free_shipping_threshold || 1999).toLocaleString("en-IN")}
        </p>
        <p className="flex items-start gap-2">
          <ShieldCheck size={16} className="shrink-0 text-accent" />
          100% Genuine {settings.brand_name || "Kala Qila"} Brand Quality Guaranteed
        </p>
      </div>

      <details className="mt-5 border-t border-border pt-4" open>
        <summary className="cursor-pointer text-xs font-semibold text-primary">
          Description &amp; Specifications
        </summary>
        <div className="mt-3">
          {longDescription ? (
            <BlogRichContent
              html={normalizeRichContentInput(longDescription)}
              className="text-sm"
            />
          ) : (
            <p className="text-sm leading-7 text-muted-foreground">
              {description}
            </p>
          )}
        </div>
      </details>
    </>
  );
}

export function ProductRelatedSection({
  category,
  categorySlug,
  relatedProducts,
}: {
  category: string;
  categorySlug: string;
  relatedProducts: StoreProduct[];
}) {
  if (relatedProducts.length === 0) return null;
  return (
    <section className="mt-16 border-t border-border pt-12">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">
            More To Explore
          </p>
          <h2 className="font-serif text-2xl text-primary">
            Similar in {category}
          </h2>
        </div>
        <Link
          href={`/categories/${categorySlug}`}
          className="text-xs font-medium text-accent hover:underline"
        >
          View all →
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
        {relatedProducts.map((relProduct) => (
          <ProductCard key={relProduct.id} product={relProduct} />
        ))}
      </div>
    </section>
  );
}
