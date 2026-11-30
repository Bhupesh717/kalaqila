"use client";

import { Heart, RotateCcw, Search, SlidersHorizontal } from "lucide-react";

/** Storefront collection filter sidebar for search, category, wishlist, and price range. */
export function CollectionFiltersSidebar({
  mobileFiltersOpen,
  query,
  category,
  categoryList,
  onlyWishlist,
  wishlistCount,
  minimum,
  maximum,
  onQueryChange,
  onCategoryChange,
  onWishlistChange,
  onMinChange,
  onMaxChange,
  onReset,
}: {
  mobileFiltersOpen: boolean;
  query: string;
  category: string;
  categoryList: Array<{ name: string; slug: string }>;
  onlyWishlist: boolean;
  wishlistCount: number;
  minimum: number;
  maximum: number;
  onQueryChange: (val: string) => void;
  onCategoryChange: (val: string) => void;
  onWishlistChange: (val: boolean) => void;
  onMinChange: (val: number) => void;
  onMaxChange: (val: number) => void;
  onReset: () => void;
}) {
  return (
    <aside
      className={`${mobileFiltersOpen ? "block" : "hidden"} h-fit rounded-2xl border border-border bg-white p-5 shadow-xs lg:block`}
    >
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-serif text-xl">
          <SlidersHorizontal size={17} /> Refine your edit
        </h2>
        <button
          type="button"
          onClick={onReset}
          aria-label="Clear all filters"
          title="Reset filters"
          className="text-accent transition hover:opacity-75"
        >
          <RotateCcw size={15} />
        </button>
      </div>

      <label
        className="mt-6 block text-[10px] font-semibold uppercase tracking-[0.16em]"
        htmlFor="collection-search"
      >
        Search
      </label>
      <div className="mt-2 flex items-center gap-2 rounded-lg border border-input bg-popover px-3 py-2.5">
        <Search size={14} className="shrink-0 text-muted-foreground" />
        <input
          id="collection-search"
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Shirts, polos, kurtis, dresses..."
          className="w-full bg-transparent text-sm text-foreground outline-none"
        />
      </div>

      <label
        className="mt-6 block text-[10px] font-semibold uppercase tracking-[0.16em]"
        htmlFor="category-filter"
      >
        Category
      </label>
      <select
        id="category-filter"
        value={category}
        onChange={(event) => onCategoryChange(event.target.value)}
        className="mt-2 w-full rounded-lg border border-input bg-popover px-3 py-3 text-sm"
      >
        <option value="all">All categories</option>
        {categoryList.map((item) => (
          <option key={item.slug} value={item.slug}>
            {item.name}
          </option>
        ))}
      </select>

      <label className="mt-6 flex cursor-pointer items-center justify-between rounded-lg border border-border bg-background px-3 py-2.5 text-xs">
        <span className="flex items-center gap-2">
          <Heart
            size={14}
            fill={onlyWishlist ? "currentColor" : "none"}
            color="currentColor"
          />
          Saved wishlist ({wishlistCount})
        </span>
        <input
          type="checkbox"
          checked={onlyWishlist}
          onChange={(event) => onWishlistChange(event.target.checked)}
          className="accent-accent"
        />
      </label>

      <div className="mt-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em]">Price range</p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <label className="text-xs text-muted-foreground">
            From
            <input
              type="number"
              min={0}
              max={maximum}
              value={minimum}
              onChange={(event) => {
                const next = Math.max(0, Number(event.target.value) || 0);
                onMinChange(Math.min(next, maximum));
              }}
              className="mt-1 w-full rounded-lg border border-input bg-popover px-2 py-2 text-sm text-foreground"
            />
          </label>
          <label className="text-xs text-muted-foreground">
            To
            <input
              type="number"
              min={minimum}
              max={50000}
              value={maximum}
              onChange={(event) => {
                const next = Math.max(minimum, Number(event.target.value) || minimum);
                onMaxChange(Math.min(50000, next));
              }}
              className="mt-1 w-full rounded-lg border border-input bg-popover px-2 py-2 text-sm text-foreground"
            />
          </label>
        </div>
        <input
          aria-label="Maximum price"
          type="range"
          min={Math.max(minimum, 1000)}
          max={30000}
          step={500}
          value={Math.min(30000, Math.max(maximum, Math.max(minimum, 1000)))}
          onChange={(event) => onMaxChange(Number(event.target.value))}
          className="mt-4 w-full accent-accent"
        />
        <p className="mt-1 text-xs text-muted-foreground">
          Up to Rs. {maximum.toLocaleString("en-IN")}
        </p>
      </div>
    </aside>
  );
}
