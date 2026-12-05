"use client";

import type { FormEvent } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Boxes,
  ExternalLink,
  Minus,
  PackageCheck,
  PackageX,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { BlogCoverImage } from "@/components/storefront/blog-cover-image";
import { TablePagination } from "@/components/admin/table-pagination";
import type {
  InventoryHealth,
  InventoryMovementLog,
  InventorySkuItem,
  InventorySummary,
} from "@/src/lib/api/services/inventory-service";
import { formatPrice } from "@/src/lib/store/catalog";

const IN_NUMBER_FORMATTER = new Intl.NumberFormat("en-IN");

const HEALTH_BADGE: Record<InventoryHealth, { label: string; cls: string }> = {
  in_stock: { label: "In Stock", cls: "bg-success/10 text-success" },
  low_stock: { label: "Low Stock", cls: "bg-amber-500/15 text-amber-800" },
  out_of_stock: { label: "Out of Stock", cls: "bg-accent/15 text-accent" },
};

const LOG_TYPE_BADGE: Record<string, string> = {
  restock: "bg-success/10 text-success",
  return: "bg-emerald-500/15 text-emerald-800",
  order: "bg-primary/10 text-primary",
  deduction: "bg-accent/15 text-accent",
  adjustment: "bg-amber-500/15 text-amber-800",
};

const CATEGORY_FILTER_OPTIONS = [
  { value: "all", label: "All Categories" },
  { value: "textile", label: "Textile" },
  { value: "handicraft", label: "Handicraft" },
  { value: "e-commerce", label: "E-commerce" },
  { value: "export", label: "Export" },
  { value: "it", label: "IT" },
];

// Formatting moved to inventoryApiService.getOverview to keep render pure.

export function InventorySummaryCards({
  summary,
  healthFilter,
  onToggleHealth,
}: {
  summary: InventorySummary;
  healthFilter: "all" | InventoryHealth;
  onToggleHealth: (target: "low_stock" | "out_of_stock") => void;
}) {
  return (
    <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      <div className="border border-border bg-white p-5">
        <div className="flex items-center justify-between text-muted-foreground">
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em]">Total SKUs</span>
          <Boxes size={16} className="text-accent" />
        </div>
        <p className="mt-3 font-serif text-3xl text-primary">{summary.totalSkus}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Across {summary.totalProducts} products
        </p>
      </div>

      <div className="border border-border bg-white p-5">
        <div className="flex items-center justify-between text-muted-foreground">
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em]">Total Units</span>
          <PackageCheck size={16} className="text-success" />
        </div>
        <p className="mt-3 font-serif text-3xl text-primary">
          {IN_NUMBER_FORMATTER.format(summary.totalUnits)}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">Available across catalog</p>
      </div>

      <button
        type="button"
        onClick={() => onToggleHealth("low_stock")}
        className={`border p-5 text-left transition ${
          healthFilter === "low_stock"
            ? "border-amber-500 bg-amber-50/60"
            : "border-border bg-white hover:border-amber-400"
        }`}
      >
        <div className="flex items-center justify-between text-muted-foreground">
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em]">Low Stock</span>
          <AlertTriangle size={16} className="text-amber-600" />
        </div>
        <p className="mt-3 font-serif text-3xl text-amber-700">{summary.lowStockCount}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Under {summary.lowThreshold} units left
        </p>
      </button>

      <button
        type="button"
        onClick={() => onToggleHealth("out_of_stock")}
        className={`border p-5 text-left transition ${
          healthFilter === "out_of_stock"
            ? "border-accent bg-accent/5"
            : "border-border bg-white hover:border-accent"
        }`}
      >
        <div className="flex items-center justify-between text-muted-foreground">
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em]">Out of Stock</span>
          <PackageX size={16} className="text-accent" />
        </div>
        <p className="mt-3 font-serif text-3xl text-accent">{summary.outOfStockCount}</p>
        <p className="mt-1 text-xs text-muted-foreground">Needs immediate restock</p>
      </button>

      <div className="border border-border bg-white p-5">
        <div className="flex items-center justify-between text-muted-foreground">
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em]">Stock Value</span>
          <SlidersHorizontal size={16} className="text-primary" />
        </div>
        <p className="mt-3 font-serif text-2xl text-primary sm:text-3xl">
          {formatPrice(summary.totalValue)}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">Estimated retail valuation</p>
      </div>
    </div>
  );
}

type PaginationProps = {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  startEntry: number;
  endEntry: number;
  setPage: (p: number) => void;
  setPageSize: (s: number) => void;
};

export function InventorySkuTable({
  items,
  totalCount,
  loading,
  search,
  categoryFilter,
  healthFilter,
  pendingEdits,
  pagination,
  onSearchChange,
  onCategoryChange,
  onHealthChange,
  onQuickDelta,
  onInlineStockChange,
  onOpenAdjustModal,
}: {
  items: InventorySkuItem[];
  totalCount: number;
  loading: boolean;
  search: string;
  categoryFilter: string;
  healthFilter: "all" | InventoryHealth;
  pendingEdits: Record<string, number>;
  pagination: PaginationProps;
  onSearchChange: (val: string) => void;
  onCategoryChange: (val: string) => void;
  onHealthChange: (val: "all" | InventoryHealth) => void;
  onQuickDelta: (item: InventorySkuItem, delta: number) => void;
  onInlineStockChange: (item: InventorySkuItem, val: string) => void;
  onOpenAdjustModal: (item: InventorySkuItem) => void;
}) {
  return (
    <div className="overflow-hidden border border-t-0 border-border bg-white">
      <div className="flex flex-col gap-3 border-b border-border p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 border border-border px-3 py-2 text-sm text-muted-foreground">
            <Search size={15} />
            <span className="sr-only">Search inventory SKUs</span>
            <input
              type="search"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search product, SKU, color, size..."
              className="w-56 bg-transparent text-sm text-primary outline-none"
            />
          </label>

          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="border border-border bg-white px-3 py-2 text-xs text-primary outline-none"
          >
            {CATEGORY_FILTER_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by stock health"
            value={healthFilter}
            onChange={(e) => onHealthChange(e.target.value as "all" | InventoryHealth)}
            className="border border-border bg-white px-3 py-2 text-xs text-primary outline-none"
          >
            <option value="all">All Stock Levels</option>
            <option value="in_stock">In Stock (10+)</option>
            <option value="low_stock">Low Stock (&lt;10)</option>
            <option value="out_of_stock">Out of Stock (0)</option>
          </select>
        </div>

        <span className="text-xs text-muted-foreground">{totalCount} SKU row(s)</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="bg-background text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
            <tr>
              {[
                "Product & Variant",
                "SKU",
                "Category",
                "Unit Price",
                "Status",
                "Stock Quantity",
                "Actions",
              ].map((label) => (
                <th key={label} className="px-4 py-4 font-semibold sm:px-5">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const badge = HEALTH_BADGE[item.health];
              const editedVal = pendingEdits[item.key];
              const displayStock = editedVal !== undefined ? editedVal : item.stock;
              const isDirty = editedVal !== undefined;

              return (
                <tr key={item.key} className="border-t border-border text-muted-foreground">
                  <td className="px-4 py-3 sm:px-5">
                    <div className="flex items-center gap-3">
                      <div className="relative size-11 shrink-0 overflow-hidden bg-secondary">
                        <BlogCoverImage
                          src={item.productImage}
                          alt={item.productName}
                          sizes="44px"
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-medium text-primary">{item.productName}</p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                          {item.colorCode && (
                            <span
                              className="inline-block size-2.5 rounded-full border border-black/20"
                              style={{ backgroundColor: item.colorCode }}
                            />
                          )}
                          <span>{item.color}</span>
                          <span>·</span>
                          <span className="font-medium text-primary">{item.size}</span>
                          {item.productStatus === "inactive" && (
                            <span className="bg-secondary px-1.5 py-0.5 text-[10px] text-muted-foreground">
                              Hidden
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-primary sm:px-5">{item.sku}</td>
                  <td className="px-4 py-3 text-xs sm:px-5">{item.category}</td>
                  <td className="px-4 py-3 text-xs font-medium text-primary sm:px-5">
                    {formatPrice(item.price)}
                  </td>
                  <td className="px-4 py-3 sm:px-5">
                    <span className={`inline-block px-2.5 py-0.5 text-[11px] font-semibold ${badge.cls}`}>
                      {badge.label}
                    </span>
                  </td>
                  <td className="px-4 py-3 sm:px-5">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onQuickDelta(item, -1)}
                        disabled={item.stock <= 0}
                        aria-label={`Decrease ${item.sku} stock`}
                        className="border border-border p-1.5 hover:border-accent disabled:opacity-40"
                      >
                        <Minus size={12} />
                      </button>
                      <input
                        type="number"
                        min={0}
                        aria-label={`Stock for ${item.sku}`}
                        value={displayStock}
                        onChange={(e) => onInlineStockChange(item, e.target.value)}
                        className={`w-16 border px-2 py-1 text-center text-xs font-semibold outline-none ${
                          isDirty
                            ? "border-accent bg-accent/10 text-accent"
                            : "border-border bg-white text-primary"
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => onQuickDelta(item, 1)}
                        aria-label={`Increase ${item.sku} stock`}
                        className="border border-border p-1.5 hover:border-accent"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3 sm:px-5">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenAdjustModal(item)}
                        className="border border-border bg-white px-2.5 py-1.5 text-[11px] font-semibold text-primary hover:border-accent hover:text-accent"
                      >
                        Adjust
                      </button>
                      <Link
                        href={`/products/${item.productSlug}`}
                        target="_blank"
                        aria-label={`View ${item.productName} on store`}
                        className="border border-border p-1.5 text-muted-foreground hover:border-accent hover:text-primary"
                      >
                        <ExternalLink size={13} />
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {loading && (
        <p className="p-8 text-center text-sm text-muted-foreground">Loading SKU inventory...</p>
      )}
      {!loading && totalCount === 0 && (
        <p className="p-8 text-center text-sm text-muted-foreground">
          No inventory SKUs match the current filters.
        </p>
      )}

      <TablePagination
        page={pagination.page}
        pageSize={pagination.pageSize}
        totalItems={pagination.totalItems}
        totalPages={pagination.totalPages}
        startEntry={pagination.startEntry}
        endEntry={pagination.endEntry}
        onPageChange={pagination.setPage}
        onPageSizeChange={pagination.setPageSize}
        itemLabel="SKUs"
      />
    </div>
  );
}

export function InventoryMovementTable({
  logs,
  totalCount,
  pagination,
}: {
  logs: InventoryMovementLog[];
  totalCount: number;
  pagination: PaginationProps;
}) {
  return (
    <div className="overflow-hidden border border-t-0 border-border bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] text-left text-sm">
          <thead className="bg-background text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
            <tr>
              {[
                "Time",
                "Product & Variant",
                "SKU",
                "Type",
                "Change",
                "Stock Shift",
                "Reason / Ref",
                "By",
              ].map((label) => (
                <th key={label} className="px-4 py-4 font-semibold sm:px-5">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => {
              const typeCls = LOG_TYPE_BADGE[log.type] ?? "bg-secondary text-primary";
              const isPositive = log.delta >= 0;

              return (
                <tr key={log.id} className="border-t border-border text-xs text-muted-foreground">
                  <td className="px-4 py-3.5 sm:px-5 whitespace-nowrap">
                    {log.formattedTime || "—"}
                  </td>
                  <td className="px-4 py-3.5 sm:px-5">
                    <p className="font-medium text-primary">{log.productName}</p>
                    {log.variantLabel && (
                      <p className="text-[11px] text-muted-foreground">{log.variantLabel}</p>
                    )}
                  </td>
                  <td className="px-4 py-3.5 font-mono sm:px-5">{log.sku || "—"}</td>
                  <td className="px-4 py-3.5 sm:px-5">
                    <span className={`inline-block px-2 py-0.5 text-[10px] font-semibold uppercase ${typeCls}`}>
                      {log.type}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-semibold sm:px-5">
                    <span
                      className={`inline-flex items-center gap-0.5 ${
                        isPositive ? "text-success" : "text-accent"
                      }`}
                    >
                      {isPositive ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
                      {isPositive ? `+${log.delta}` : log.delta}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-mono sm:px-5">
                    {log.previousStock} → <strong className="text-primary">{log.newStock}</strong>
                  </td>
                  <td className="max-w-xs truncate px-4 py-3.5 sm:px-5">
                    {log.reason || log.reference || "—"}
                  </td>
                  <td className="px-4 py-3.5 sm:px-5">{log.performedBy || "Admin"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {totalCount === 0 && (
        <p className="p-8 text-center text-sm text-muted-foreground">
          No stock movements recorded yet. Adjust any SKU stock or process an order to see audit logs.
        </p>
      )}

      <TablePagination
        page={pagination.page}
        pageSize={pagination.pageSize}
        totalItems={pagination.totalItems}
        totalPages={pagination.totalPages}
        startEntry={pagination.startEntry}
        endEntry={pagination.endEntry}
        onPageChange={pagination.setPage}
        onPageSizeChange={pagination.setPageSize}
        itemLabel="movements"
      />
    </div>
  );
}

export function InventoryAdjustModal({
  modalItem,
  adjMode,
  adjValue,
  adjType,
  adjReason,
  adjSaving,
  onModeChange,
  onValueChange,
  onTypeChange,
  onReasonChange,
  onClose,
  onSubmit,
}: {
  modalItem: InventorySkuItem;
  adjMode: "set" | "delta";
  adjValue: number;
  adjType: "restock" | "adjustment" | "deduction" | "return";
  adjReason: string;
  adjSaving: boolean;
  onModeChange: (val: "set" | "delta") => void;
  onValueChange: (val: number) => void;
  onTypeChange: (val: "restock" | "adjustment" | "deduction" | "return") => void;
  onReasonChange: (val: string) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div
      role="presentation"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <dialog
        open
        aria-modal="true"
        aria-labelledby="adjust-sku-modal-title"
        className="relative mx-auto w-full max-w-md border border-border bg-popover p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between border-b border-border pb-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">
              Adjust SKU Stock
            </p>
            <h2 id="adjust-sku-modal-title" className="mt-1 font-serif text-xl text-primary">
              {modalItem.productName}
            </h2>
            <p className="text-xs text-muted-foreground">
              {modalItem.color} · {modalItem.size} ({modalItem.sku}) · Current:{" "}
              <strong>{modalItem.stock}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1 text-muted-foreground hover:text-primary"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-2 gap-3 text-xs">
            <label>
              Adjustment Mode
              <select
                value={adjMode}
                onChange={(e) => onModeChange(e.target.value as "set" | "delta")}
                className="mt-1.5 w-full border border-input bg-white px-3 py-2.5 text-xs outline-none"
              >
                <option value="delta">Add / Subtract (+/-)</option>
                <option value="set">Set Exact Count</option>
              </select>
            </label>

            <label>
              Movement Type
              <select
                value={adjType}
                onChange={(e) =>
                  onTypeChange(
                    e.target.value as "restock" | "adjustment" | "deduction" | "return",
                  )
                }
                className="mt-1.5 w-full border border-input bg-white px-3 py-2.5 text-xs outline-none"
              >
                <option value="restock">Restock / New Batch</option>
                <option value="adjustment">Manual Audit Adjustment</option>
                <option value="deduction">Deduct / Damage</option>
                <option value="return">Customer Return</option>
              </select>
            </label>
          </div>

          <label className="block text-xs">
            {adjMode === "delta" ? "Quantity Delta (e.g. 20 or -5)" : "New Exact Stock"}
            <input
              type="number"
              required
              min={adjMode === "set" ? 0 : undefined}
              value={adjValue}
              onChange={(e) => {
                const val = e.target.value;
                if (val === "") {
                  onValueChange(0);
                  return;
                }
                const num = Number(val);
                if (!Number.isNaN(num)) {
                  onValueChange(Math.trunc(num));
                }
              }}
              className="mt-1.5 w-full border border-input bg-white px-3 py-2.5 text-sm outline-none"
            />
          </label>

          <label className="block text-xs">
            Reason / Audit Note
            <input
              type="text"
              value={adjReason}
              onChange={(e) => onReasonChange(e.target.value)}
              placeholder="e.g., Received Jaipur loom shipment"
              className="mt-1.5 w-full border border-input bg-white px-3 py-2.5 text-xs outline-none"
            />
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="border border-input px-4 py-2.5 text-[10px] uppercase tracking-wider"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={adjSaving}
              className="bg-accent px-5 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-white hover:bg-accent/90 disabled:opacity-50"
            >
              {adjSaving ? "Saving..." : "Apply Adjustment"}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
