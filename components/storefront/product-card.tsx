"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";
import {
  formatPrice,
  getProductColorOptions,
  getProductGalleryForColor,
  type StoreProduct,
} from "@/src/lib/store/catalog";
import { useCart } from "@/components/storefront/cart-provider";
import { ProductCardMedia } from "@/components/storefront/product-card-media";

const MAX_VISIBLE_CARD_SWATCHES = 5;

function getCardPricing(product: StoreProduct) {
  const discountPercent =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(
          ((product.compareAtPrice - product.price) / product.compareAtPrice) *
            100,
        )
      : null;
  const variantPrices =
    product.variants?.map((v) => v.price).filter(Boolean) ?? [];
  const minPrice =
    variantPrices.length > 0 ? Math.min(...variantPrices) : product.price;
  const maxPrice =
    variantPrices.length > 0 ? Math.max(...variantPrices) : product.price;

  return {
    discountPercent,
    minPrice,
    hasPriceRange: minPrice !== maxPrice,
  };
}

export function ProductCard({ product }: { product: StoreProduct }) {
  const { addItem, openCart, isWishlisted, toggleWishlist } = useCart();
  const liked = isWishlisted(product.id);
  const outOfStock = product.stock <= 0;
  const { discountPercent, minPrice, hasPriceRange } = getCardPricing(product);

  const colorOptions = getProductColorOptions(product);
  const showColorSwatches =
    colorOptions.length > 1 ||
    (colorOptions.length === 1 &&
      !["standard", "default"].includes(colorOptions[0].name.toLowerCase()));

  const [selectedColor, setSelectedColor] = useState<string>(
    () => colorOptions[0]?.name ?? "",
  );

  const activeColor = colorOptions.some(
    (c) => c.name.toLowerCase() === selectedColor.toLowerCase(),
  )
    ? selectedColor
    : (colorOptions[0]?.name ?? "");

  const gallery = getProductGalleryForColor(product, activeColor);
  const primaryImage = gallery[0] ?? product.image;
  const hoverImage = gallery[1] ?? null;

  const activeVariant =
    product.variants?.find(
      (v) =>
        v.color.toLowerCase() === activeColor.toLowerCase() && v.stock > 0,
    ) ??
    product.variants?.find(
      (v) => v.color.toLowerCase() === activeColor.toLowerCase(),
    ) ??
    product.variants?.find((v) => v.stock > 0) ??
    product.variants?.[0];

  const productHref =
    showColorSwatches && activeColor
      ? `/products/${product.slug}?color=${encodeURIComponent(activeColor)}`
      : `/products/${product.slug}`;

  function handleQuickAdd() {
    if (activeVariant) {
      addItem(product.id, 1, {
        size: activeVariant.size,
        color: activeVariant.color,
        sku: activeVariant.sku,
        variantId: activeVariant.id,
        price: activeVariant.price,
        stock: activeVariant.stock,
      });
    } else {
      addItem(product.id, 1);
    }
    openCart();
  }

  return (
    <article className="group min-w-0">
      <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-secondary">
        <ProductCardMedia
          href={productHref}
          name={product.name}
          primaryImage={primaryImage}
          hoverImage={hoverImage}
        />

        <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-col items-start gap-1">
          <span className="rounded-md bg-popover/95 px-2 py-1 text-[9px] uppercase tracking-[0.15em] text-foreground">
            {product.tag}
          </span>
          {discountPercent ? (
            <span className="rounded-md bg-accent px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-white">
              Save {discountPercent}%
            </span>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={`${liked ? "Remove" : "Add"} ${product.name} ${liked ? "from" : "to"} wishlist`}
          aria-pressed={liked}
          className="absolute right-3 top-3 z-10 rounded-full bg-popover/90 p-2 text-foreground transition hover:bg-white"
        >
          <Heart
            size={15}
            fill={liked ? "currentColor" : "none"}
            color="currentColor"
          />
        </button>
        <button
          type="button"
          disabled={outOfStock}
          onClick={handleQuickAdd}
          className="absolute inset-x-0 bottom-0 z-10 flex translate-y-0 items-center justify-center gap-2 bg-accent/95 py-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-accent disabled:cursor-not-allowed disabled:bg-muted-foreground md:translate-y-full md:group-hover:translate-y-0 md:focus-visible:translate-y-0"
        >
          <ShoppingBag size={14} />
          {outOfStock ? "Sold out" : "Add to bag"}
        </button>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <p className="text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
          {product.category}
        </p>
        {product.stock > 0 && product.stock <= 4 && (
          <p className="text-[9px] font-medium text-accent">
            Only {product.stock} left
          </p>
        )}
      </div>
      <Link
        href={productHref}
        className="mt-1 block font-serif text-lg leading-tight transition hover:text-accent"
      >
        {product.name}
      </Link>
      <div className="mt-1.5 flex items-center gap-2">
        <span className="text-sm font-semibold text-accent">
          {hasPriceRange
            ? `From ${formatPrice(minPrice)}`
            : formatPrice(minPrice)}
        </span>
        {product.compareAtPrice && product.compareAtPrice > minPrice && (
          <span className="text-xs text-muted-foreground line-through">
            {formatPrice(product.compareAtPrice)}
          </span>
        )}
      </div>
      {showColorSwatches && (
        <div
          className="mt-2 flex flex-wrap items-center gap-1.5"
          aria-label={`Available colors for ${product.name}`}
        >
          {colorOptions.slice(0, MAX_VISIBLE_CARD_SWATCHES).map((col) => {
            const isSelected =
              col.name.toLowerCase() === activeColor.toLowerCase();
            return (
              <button
                key={`${product.id}-swatch-${col.name}`}
                type="button"
                title={col.name}
                aria-label={`Select ${col.name} color for ${product.name}`}
                aria-pressed={isSelected}
                onClick={() => setSelectedColor(col.name)}
                className={`inline-flex items-center gap-1 rounded-full border p-0.5 transition ${
                  isSelected
                    ? "border-accent ring-1 ring-accent"
                    : "border-border hover:border-primary"
                }`}
              >
                {col.colorCode ? (
                  <span
                    className="block size-3.5 rounded-full border border-black/15"
                    style={{ backgroundColor: col.colorCode }}
                  />
                ) : (
                  <span className="px-1.5 py-0.5 text-[9px] font-medium leading-none text-primary">
                    {col.name}
                  </span>
                )}
              </button>
            );
          })}
          {colorOptions.length > MAX_VISIBLE_CARD_SWATCHES && (
            <span className="text-[10px] text-muted-foreground">
              +{colorOptions.length - MAX_VISIBLE_CARD_SWATCHES}
            </span>
          )}
        </div>
      )}
    </article>
  );
}
