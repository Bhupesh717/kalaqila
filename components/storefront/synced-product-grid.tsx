"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ProductCard } from "@/components/storefront/product-card";
import { CollectionLoadMore } from "@/components/storefront/collection/collection-load-more";
import { productApiService } from "@/src/lib/api/services/product-service";
import type { StoreProduct } from "@/src/lib/store/catalog";

export function SyncedProductGrid({
  fallbackProducts = [],
  initialTotal,
  categorySlug,
  limit,
  featured,
  enableLoadMore = false,
  skipInitialFetch = false,
}: {
  fallbackProducts?: StoreProduct[];
  initialTotal?: number;
  categorySlug?: string;
  limit?: number;
  featured?: boolean;
  enableLoadMore?: boolean;
  skipInitialFetch?: boolean;
}) {
  const pageLimit = limit ?? 24;
  const [items, setItems] = useState<StoreProduct[]>(() =>
    featured ? fallbackProducts.filter((p) => p.isFeatured || p.is_featured) : fallbackProducts,
  );
  const [totalCount, setTotalCount] = useState(
    () => initialTotal ?? fallbackProducts.length,
  );
  const pageRef = useRef(1);
  const [loading, setLoading] = useState(fallbackProducts.length === 0);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    if (skipInitialFetch && fallbackProducts.length > 0 && !enableLoadMore) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    if (enableLoadMore) {
      productApiService
        .listPaginated(
          { category: categorySlug, limit: pageLimit, featured, page: 1 },
          controller.signal,
        )
        .then((res) => {
          setItems(res.items);
          setTotalCount(res.meta.total);
          pageRef.current = 1;
        })
        .catch((err) => {
          if ((err as { name?: string })?.name === "AbortError") return;
          console.error("Failed to load storefront products", err);
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    } else {
      productApiService
        .list(categorySlug, limit, featured)
        .then((live) => {
          if (Array.isArray(live)) {
            setItems(live);
          }
        })
        .catch((err) => {
          console.error("Failed to load storefront products", err);
        })
        .finally(() => {
          setLoading(false);
        });
    }

    return () => controller.abort();
  }, [categorySlug, limit, pageLimit, featured, enableLoadMore, skipInitialFetch, fallbackProducts.length]);

  const handleLoadMore = useCallback(async () => {
    if (!enableLoadMore || loadingMore || items.length >= totalCount) return;
    const nextPage = pageRef.current + 1;
    setLoadingMore(true);
    try {
      const res = await productApiService.listPaginated({
        category: categorySlug,
        limit: pageLimit,
        featured,
        page: nextPage,
      });
      setItems((prev) => {
        const seen = new Set(prev.map((p) => p.id));
        return [...prev, ...res.items.filter((p) => !seen.has(p.id))];
      });
      setTotalCount(res.meta.total);
      pageRef.current = nextPage;
    } catch (err) {
      console.error("Failed to load more category products", err);
    } finally {
      setLoadingMore(false);
    }
  }, [enableLoadMore, loadingMore, items.length, totalCount, categorySlug, pageLimit, featured]);

  if (loading && items.length === 0) {
    return (
      <div className="py-12 text-center text-xs text-muted-foreground">
        Loading products from atelier...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="py-12 text-center text-xs text-muted-foreground">
        No pieces currently available in this edit.
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
        {items.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {enableLoadMore && (
        <CollectionLoadMore
          loadedCount={items.length}
          totalCount={totalCount}
          loadingMore={loadingMore}
          onLoadMore={handleLoadMore}
        />
      )}
    </>
  );
}
