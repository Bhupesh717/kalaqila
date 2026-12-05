"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useCart } from "@/components/storefront/cart-provider";
import { productApiService } from "@/src/lib/api/services/product-service";
import { storefrontApiService } from "@/src/lib/api/services/storefront-service";
import type { StoreProduct } from "@/src/lib/store/catalog";

export type CollectionSort = "featured" | "price-low" | "price-high" | "name-asc";

const PAGE_SIZE = 24;
const DEFAULT_MAX_PRICE = 30000;

function mergeUniqueProducts(existing: StoreProduct[], incoming: StoreProduct[]): StoreProduct[] {
  const seen = new Set(existing.map((p) => p.id));
  const additions = incoming.filter((p) => !seen.has(p.id));
  return [...existing, ...additions];
}

export type CollectionInitialData = {
  initialProducts?: StoreProduct[];
  initialTotal?: number;
  initialCategories?: Array<{ name: string; slug: string }>;
};

/** Manages server-filtered, Load-More-paginated collection state and URL filter synchronization. */
export function useCollectionCatalog(initialData?: CollectionInitialData) {
  const searchParams = useSearchParams();
  const { isWishlisted, wishlistCount } = useCart();

  const initialItems = initialData?.initialProducts ?? [];
  const initialTotalCount = initialData?.initialTotal ?? initialItems.length;
  const initialCats = initialData?.initialCategories ?? [];

  const [products, setProducts] = useState<StoreProduct[]>(initialItems);
  const [totalCount, setTotalCount] = useState(initialTotalCount);
  const [page, setPage] = useState(1);
  const [categoryList, setCategoryList] = useState<Array<{ name: string; slug: string }>>(initialCats);
  const [loading, setLoading] = useState(initialItems.length === 0);
  const [loadingMore, setLoadingMore] = useState(false);

  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [category, setCategory] = useState(() => searchParams.get("category") ?? "all");
  const [subCategory, setSubCategory] = useState(
    () => searchParams.get("subcategory") ?? "all",
  );
  const [onlyWishlist, setOnlyWishlist] = useState(
    () => searchParams.get("wishlist") === "1",
  );
  const [minimum, setMinimum] = useState(0);
  const [maximum, setMaximum] = useState(DEFAULT_MAX_PRICE);
  const [sort, setSort] = useState<CollectionSort>("featured");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [debouncedQuery, setDebouncedQuery] = useState(query);
  const [debouncedMin, setDebouncedMin] = useState(minimum);
  const [debouncedMax, setDebouncedMax] = useState(maximum);

  const loadMoreAbortRef = useRef<AbortController | null>(null);
  const hasInitialUrlFilters = Boolean(
    searchParams.get("q") ||
      searchParams.get("category") ||
      searchParams.get("subcategory") ||
      searchParams.get("wishlist") === "1",
  );
  const skipInitialFetchRef = useRef(
    !hasInitialUrlFilters && initialItems.length > 0,
  );

  useEffect(() => {
    if (initialCats.length > 0) return;
    storefrontApiService
      .getCategories()
      .then((cats) => {
        if (Array.isArray(cats)) setCategoryList(cats);
      })
      .catch(() => {});
  }, [initialCats.length]);

  useEffect(() => {
    setQuery(searchParams.get("q") ?? "");
    setCategory(searchParams.get("category") ?? "all");
    setSubCategory(searchParams.get("subcategory") ?? "all");
    setOnlyWishlist(searchParams.get("wishlist") === "1");
  }, [searchParams]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
      setDebouncedMin(minimum);
      setDebouncedMax(maximum);
    }, 300);
    return () => clearTimeout(timer);
  }, [query, minimum, maximum]);

  useEffect(() => {
    if (skipInitialFetchRef.current) {
      skipInitialFetchRef.current = false;
      setLoading(false);
      return;
    }

    loadMoreAbortRef.current?.abort();
    const controller = new AbortController();
    setLoading(true);
    setPage(1);

    productApiService
      .listPaginated(
        {
          category,
          subcategory: subCategory,
          search: debouncedQuery,
          minPrice: debouncedMin,
          maxPrice: debouncedMax,
          sort,
          page: 1,
          limit: onlyWishlist ? 100 : PAGE_SIZE,
        },
        controller.signal,
      )
      .then((res) => {
        setProducts(res.items);
        setTotalCount(res.meta.total);
      })
      .catch((err) => {
        if ((err as { name?: string })?.name === "AbortError") return;
        console.error("Failed to load collection products", err);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [category, subCategory, debouncedQuery, debouncedMin, debouncedMax, sort, onlyWishlist]);

  const loadMore = useCallback(async () => {
    if (loading || loadingMore || onlyWishlist || products.length >= totalCount) return;

    loadMoreAbortRef.current?.abort();
    const controller = new AbortController();
    loadMoreAbortRef.current = controller;
    const nextPage = page + 1;

    setLoadingMore(true);
    try {
      const res = await productApiService.listPaginated(
        {
          category,
          subcategory: subCategory,
          search: debouncedQuery,
          minPrice: debouncedMin,
          maxPrice: debouncedMax,
          sort,
          page: nextPage,
          limit: PAGE_SIZE,
        },
        controller.signal,
      );
      setProducts((prev) => mergeUniqueProducts(prev, res.items));
      setTotalCount(res.meta.total);
      setPage(nextPage);
    } catch (err) {
      if ((err as { name?: string })?.name === "AbortError") return;
      console.error("Failed to load more collection products", err);
    } finally {
      setLoadingMore(false);
    }
  }, [
    loading,
    loadingMore,
    onlyWishlist,
    products.length,
    totalCount,
    page,
    category,
    subCategory,
    debouncedQuery,
    debouncedMin,
    debouncedMax,
    sort,
  ]);

  const visibleProducts = useMemo(() => {
    if (!onlyWishlist) return products;
    return products.filter((p) => isWishlisted(p.id));
  }, [products, onlyWishlist, isWishlisted]);

  const displayTotalCount = onlyWishlist ? visibleProducts.length : totalCount;

  const resetAll = useCallback(() => {
    setQuery("");
    setCategory("all");
    setSubCategory("all");
    setOnlyWishlist(false);
    setMinimum(0);
    setMaximum(DEFAULT_MAX_PRICE);
    setSort("featured");
  }, []);

  return {
    visibleProducts,
    displayTotalCount,
    categoryList,
    loading,
    loadingMore,
    query,
    setQuery,
    category,
    setCategory,
    onlyWishlist,
    setOnlyWishlist,
    wishlistCount,
    minimum,
    setMinimum,
    maximum,
    setMaximum,
    sort,
    setSort,
    mobileFiltersOpen,
    setMobileFiltersOpen,
    loadMore,
    resetAll,
  };
}
