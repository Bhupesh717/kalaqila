"use client";

import { Loader2 } from "lucide-react";

/** Progress indicator and Load More trigger for paginated storefront product grids. */
export function CollectionLoadMore({
  loadedCount,
  totalCount,
  loadingMore,
  onLoadMore,
}: {
  loadedCount: number;
  totalCount: number;
  loadingMore: boolean;
  onLoadMore: () => void;
}) {
  if (totalCount <= 0 || loadedCount <= 0) {
    return null;
  }

  const hasMore = loadedCount < totalCount;
  const progressPercent = Math.min(100, Math.round((loadedCount / totalCount) * 100));

  return (
    <div className="mt-10 flex flex-col items-center gap-4 border-t border-border pt-8 text-center">
      <div className="w-full max-w-xs space-y-2">
        <p className="text-xs text-muted-foreground">
          Showing <span className="font-semibold text-primary">{loadedCount}</span> of{" "}
          <span className="font-semibold text-primary">{totalCount}</span>{" "}
          {totalCount === 1 ? "piece" : "pieces"}
        </p>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-200">
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {hasMore ? (
        <button
          type="button"
          onClick={onLoadMore}
          disabled={loadingMore}
          className="inline-flex min-w-[200px] items-center justify-center gap-2 rounded-lg border border-primary bg-white px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary transition hover:bg-primary hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loadingMore ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              <span>Loading more...</span>
            </>
          ) : (
            <span>Load more pieces</span>
          )}
        </button>
      ) : (
        totalCount > 24 && (
          <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            You&apos;ve viewed all {totalCount} pieces
          </p>
        )
      )}
    </div>
  );
}
