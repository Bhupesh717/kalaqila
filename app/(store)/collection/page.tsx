"use client";

import { Suspense } from "react";
import { SlidersHorizontal } from "lucide-react";
import { PageIntro, SiteFooter, SiteHeader } from "@/components/site-shell";
import { ProductCard } from "@/components/storefront/product-card";
import { CollectionFiltersSidebar } from "@/components/storefront/collection/collection-filters-sidebar";
import { CollectionLoadMore } from "@/components/storefront/collection/collection-load-more";
import {
  useCollectionCatalog,
  type CollectionSort,
} from "@/src/lib/hooks/use-collection-catalog";
import { useSiteSettings } from "@/components/providers/site-settings-provider";

function CollectionCatalog() {
  const {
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
  } = useCollectionCatalog();

  return (
    <section className="container mx-auto px-4 py-9 sm:px-6 lg:py-14">
      <div className="mb-5 flex items-center justify-between lg:hidden">
        <button
          type="button"
          onClick={() => setMobileFiltersOpen((open) => !open)}
          className="inline-flex items-center gap-2 rounded-lg border border-input bg-white px-4 py-2.5 text-xs font-medium"
        >
          <SlidersHorizontal size={14} />
          {mobileFiltersOpen ? "Hide filters" : "Filter & refine"}
        </button>
        <span className="text-xs text-muted-foreground">{displayTotalCount} pieces</span>
      </div>

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <CollectionFiltersSidebar
          mobileFiltersOpen={mobileFiltersOpen}
          query={query}
          category={category}
          categoryList={categoryList}
          onlyWishlist={onlyWishlist}
          wishlistCount={wishlistCount}
          minimum={minimum}
          maximum={maximum}
          onQueryChange={setQuery}
          onCategoryChange={setCategory}
          onWishlistChange={setOnlyWishlist}
          onMinChange={setMinimum}
          onMaxChange={setMaximum}
          onReset={resetAll}
        />

        <div>
          <div className="mb-5 flex items-center justify-between border-b border-border pb-4">
            <p className="text-xs text-muted-foreground">
              Showing{" "}
              <span className="font-semibold text-primary">{visibleProducts.length}</span>
              {displayTotalCount > visibleProducts.length ? (
                <>
                  {" "}
                  of <span className="font-semibold text-primary">{displayTotalCount}</span>
                </>
              ) : null}{" "}
              {displayTotalCount === 1 ? "piece" : "pieces"}
            </p>
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              Sort
              <select
                className="border-0 bg-transparent py-1 text-xs text-primary"
                value={sort}
                onChange={(event) => setSort(event.target.value as CollectionSort)}
              >
                <option value="featured">Featured</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
                <option value="name-asc">Name: A to Z</option>
              </select>
            </label>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-dashed border-input bg-white px-6 py-16 text-center">
              <p className="font-serif text-2xl">Loading collection from atelier...</p>
            </div>
          ) : visibleProducts.length ? (
            <>
              <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-2 sm:gap-x-5 md:grid-cols-3">
                {visibleProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {!onlyWishlist && (
                <CollectionLoadMore
                  loadedCount={visibleProducts.length}
                  totalCount={displayTotalCount}
                  loadingMore={loadingMore}
                  onLoadMore={loadMore}
                />
              )}
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-input bg-white px-6 py-16 text-center">
              <p className="font-serif text-2xl">No pieces match these filters</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Try clearing your search query, category, or price range.
              </p>
              <button
                type="button"
                onClick={resetAll}
                className="mt-5 rounded-lg border border-primary px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary"
              >
                Reset filters
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default function CollectionPage() {
  const { settings } = useSiteSettings();
  return (
    <main className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <PageIntro
        eyebrow="Curated Catalog"
        title={`${settings.brand_name || "KiddieQuick"} Collection`}
        copy="Discover our signature range of smart apparel for Kids, Men, and Women, crafted with bio-washed, skin-friendly fabrics."
      />
      <Suspense
        fallback={
          <div className="container mx-auto px-6 py-16 text-center text-sm text-muted-foreground">
            Loading collection...
          </div>
        }
      >
        <CollectionCatalog />
      </Suspense>
      <SiteFooter />
    </main>
  );
}
