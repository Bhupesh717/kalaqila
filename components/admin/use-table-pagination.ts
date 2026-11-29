import { useMemo, useState } from "react";

export const DEFAULT_PAGE_SIZE_OPTIONS = [5, 10, 20, 50] as const;

export function useTablePagination<T>(
  items: readonly T[],
  initialPageSize = 10,
) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSizeState] = useState(initialPageSize);

  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);

  const paginatedItems = useMemo(() => {
    const startIndex = (safePage - 1) * pageSize;
    return items.slice(startIndex, startIndex + pageSize);
  }, [items, pageSize, safePage]);

  const startEntry = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endEntry = Math.min(totalItems, safePage * pageSize);

  function setPageSize(nextSize: number) {
    setPageSizeState(nextSize);
    setPage(1);
  }

  return {
    paginatedItems,
    page: safePage,
    pageSize,
    totalItems,
    totalPages,
    startEntry,
    endEntry,
    setPage,
    setPageSize,
  };
}
