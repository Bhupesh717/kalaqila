"use client";

import Link from "next/link";
import { formatPrice, type StoreProduct } from "@/src/lib/store/catalog";
import { SiteFooter, SiteHeader } from "@/components/site-shell";
import {
  ProductDetailGallery,
  ProductPurchaseSection,
  ProductRelatedSection,
  ProductVariantSelector,
} from "@/components/storefront/product-detail-views";
import { BulkOrderModal } from "@/components/storefront/bulk-order-modal";
import { useProductDetail } from "@/src/lib/hooks/use-product-detail";

export function ProductDetail({
  product: initialProduct,
}: {
  product: StoreProduct;
}) {
  const pd = useProductDetail(initialProduct);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <div className="container mx-auto px-4 py-6 sm:px-6">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap gap-2 text-[10px] uppercase tracking-[0.12em] text-muted-foreground"
        >
          <Link href="/" className="hover:text-primary">
            Home
          </Link>
          <span>/</span>
          <Link href="/collection" className="hover:text-primary">
            Collection
          </Link>
          <span>/</span>
          <Link href={`/categories/${pd.product.categorySlug}`} className="hover:text-primary">
            {pd.product.category}
          </Link>
          {pd.product.subCategory && (
            <>
              <span>/</span>
              <Link
                href={`/collection?subcategory=${pd.product.subCategorySlug}`}
                className="hover:text-primary"
              >
                {pd.product.subCategory}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="font-medium text-primary">{pd.product.name}</span>
        </nav>

        <div className="grid gap-8 md:grid-cols-2 md:items-start md:gap-12 lg:gap-16">
          <ProductDetailGallery
            gallery={pd.gallery}
            activeImage={pd.activeImage}
            productName={pd.product.name}
            tag={pd.product.tag}
            onSelectImage={pd.setActiveImage}
          />

          <div className="py-2 md:py-4">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/categories/${pd.product.categorySlug}`}
                className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent"
              >
                {pd.product.category}
              </Link>
              {pd.product.subCategory && (
                <>
                  <span className="text-muted-foreground/60">·</span>
                  <span className="rounded bg-secondary px-2 py-0.5 text-[9px] font-medium text-muted-foreground">
                    {pd.product.subCategory}
                  </span>
                </>
              )}
            </div>

            <h1 className="mt-2.5 font-serif text-3xl font-medium leading-tight sm:text-4xl text-primary">
              {pd.product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="font-sans text-3xl font-semibold text-accent">
                {formatPrice(pd.currentPrice)}
              </span>
              {pd.currentCompareAt && pd.currentCompareAt > pd.currentPrice && (
                <>
                  <span className="text-base text-muted-foreground line-through">
                    {formatPrice(pd.currentCompareAt)}
                  </span>
                  {pd.discountPercent && (
                    <span className="rounded bg-accent/10 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-accent">
                      {pd.discountPercent}% OFF
                    </span>
                  )}
                </>
              )}
            </div>
            <p className="mt-1 text-[10px] text-muted-foreground">
              Inclusive of all taxes · Free delivery on orders over Rs. 2,000
            </p>

            <div className="my-5 border-t border-border" />

            <ProductVariantSelector
              categorySlug={pd.product.categorySlug}
              variants={pd.product.variants}
              availableColors={pd.availableColors}
              availableSizes={pd.availableSizes}
              selectedColor={pd.selectedColor}
              selectedSize={pd.selectedSize}
              activeColorCode={pd.activeVariant?.colorCode}
              onSelectColor={pd.handleColorSelect}
              onSelectSize={pd.setSelectedSize}
            />

            <ProductPurchaseSection
              currentStock={pd.currentStock}
              isOutOfStock={pd.isOutOfStock}
              effectiveQuantity={pd.effectiveQuantity}
              liked={pd.liked}
              description={pd.product.description}
              longDescription={pd.product.longDescription}
              onDecrement={pd.decrementQty}
              onIncrement={pd.incrementQty}
              onAddToCart={pd.handleAddToCart}
              onBuyNow={pd.handleBuyNow}
              onBulkOrder={pd.openBulkOrder}
              onToggleWishlist={pd.toggleWishlist}
            />
          </div>
        </div>

        <ProductRelatedSection
          category={pd.product.category}
          categorySlug={pd.product.categorySlug}
          relatedProducts={pd.relatedProducts}
        />
      </div>
      <BulkOrderModal
        open={pd.bulkOrderOpen}
        onClose={pd.closeBulkOrder}
        product={pd.product}
        selectedColor={pd.selectedColor}
        selectedSize={pd.selectedSize}
        unitPrice={pd.currentPrice}
        activeImage={pd.activeImage}
      />
      <SiteFooter />
    </main>
  );
}
