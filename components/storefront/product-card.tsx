"use client";

import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";
import { formatPrice, type StoreProduct } from "@/src/lib/store/catalog";
import { useCart } from "@/components/storefront/cart-provider";
import { ProductCardMedia } from "@/components/storefront/product-card-media";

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

  const gallery = Array.from(
    new Set([product.image, ...(product.images ?? [])].filter(Boolean)),
  );
  const primaryImage = gallery[0] ?? product.image;
  const hoverImage = gallery[1] ?? null;
  const firstVariant =
    product.variants?.find((v) => v.stock > 0) ?? product.variants?.[0];

  function handleQuickAdd() {
    if (firstVariant) {
      addItem(product.id, 1, {
        size: firstVariant.size,
        color: firstVariant.color,
        sku: firstVariant.sku,
        variantId: firstVariant.id,
        price: firstVariant.price,
        stock: firstVariant.stock,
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
          slug={product.slug}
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
        href={`/products/${product.slug}`}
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
    </article>
  );
}
