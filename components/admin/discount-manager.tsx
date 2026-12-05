"use client";

import { Plus, RefreshCw, Search } from "lucide-react";
import { TablePagination } from "@/components/admin/table-pagination";
import { AdminFeedbackBanner } from "@/components/admin/shared-feedback-banner";
import {
  DiscountDeleteDialog,
  DiscountFormDialog,
  DiscountTable,
} from "@/components/admin/discount/discount-views";
import { BulkDiscountTiersCard } from "@/components/admin/discount/bulk-discount-tiers-card";
import { useDiscountManager } from "@/src/lib/hooks/use-discount-manager";

export function DiscountManager() {
  const dm = useDiscountManager();

  return (
    <section className="container mx-auto px-6 py-8 lg:px-10 lg:py-12">
      <div className="flex flex-col justify-between gap-5 border-b border-border pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">Growth</p>
          <h1 className="mt-2 font-serif text-4xl text-primary">Discounts</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Create thoughtful festive promotions and seasonal offers (
            {dm.loading ? "Loading..." : `${dm.activeCount} active offers`}).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={dm.loadDiscounts}
            disabled={dm.loading}
            className="inline-flex items-center gap-1.5 border border-border bg-white px-3.5 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-primary transition hover:bg-stone-50 disabled:opacity-50"
            title="Refresh list"
          >
            <RefreshCw size={14} className={dm.loading ? "animate-spin" : ""} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <button
            type="button"
            onClick={dm.openCreateDialog}
            className="inline-flex items-center justify-center gap-2 bg-accent px-5 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-accent/90"
          >
            <Plus size={15} /> Create discount
          </button>
        </div>
      </div>

      <AdminFeedbackBanner feedback={dm.feedback} />

      <div className="mt-8 overflow-hidden border border-border bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 border border-border bg-background px-3 py-2 text-sm text-muted-foreground">
              <Search size={15} />
              <span className="sr-only">Search discounts</span>
              <input
                type="search"
                value={dm.search}
                onChange={(e) => {
                  dm.setSearch(e.target.value);
                  dm.pagination.setPage(1);
                }}
                placeholder="Search promo code..."
                className="w-full bg-transparent text-sm text-primary outline-none placeholder:text-muted-foreground sm:w-64"
              />
            </label>

            <div className="flex items-center border border-border bg-background p-0.5 text-xs">
              {(
                [
                  ["all", `All (${dm.items.length})`],
                  ["active", `Active (${dm.activeCount})`],
                  ["expired", `Expired (${dm.expiredCount})`],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => {
                    dm.setStatusFilter(value);
                    dm.pagination.setPage(1);
                  }}
                  className={`px-3 py-1.5 font-medium transition ${
                    dm.statusFilter === value
                      ? "bg-white text-primary shadow-xs"
                      : "text-muted-foreground hover:text-primary"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <span className="text-xs text-muted-foreground">
            {dm.loading
              ? "Loading..."
              : `${dm.filteredItems.length} ${
                  dm.filteredItems.length === 1 ? "record" : "records"
                }`}
          </span>
        </div>

        <DiscountTable
          items={dm.pagination.paginatedItems}
          busyId={dm.busyId}
          onToggleStatus={dm.toggleStatus}
          onEdit={dm.openEditDialog}
          onConfirmDelete={dm.setConfirmDeleteId}
        />

        {dm.loading && (
          <p className="p-8 text-center text-sm text-muted-foreground">Loading discounts...</p>
        )}
        {!dm.loading && !dm.filteredItems.length && (
          <p className="p-8 text-center text-sm text-muted-foreground">
            {dm.search ? `No discounts match "${dm.search}".` : "No discounts found."}
          </p>
        )}

        <TablePagination
          page={dm.pagination.page}
          pageSize={dm.pagination.pageSize}
          totalItems={dm.pagination.totalItems}
          totalPages={dm.pagination.totalPages}
          startEntry={dm.pagination.startEntry}
          endEntry={dm.pagination.endEntry}
          onPageChange={dm.pagination.setPage}
          onPageSizeChange={dm.pagination.setPageSize}
          itemLabel="discounts"
        />
      </div>

      <BulkDiscountTiersCard
        rows={dm.bulkRows}
        loading={dm.bulkLoading}
        saving={dm.bulkSaving}
        error={dm.bulkError}
        onAddRow={dm.addBulkTierRow}
        onChangeRow={dm.changeBulkTierRow}
        onRemoveRow={dm.removeBulkTierRow}
        onSave={dm.saveBulkTiers}
      />

      {dm.dialog && (
        <DiscountFormDialog
          mode={dm.dialog}
          draft={dm.draft}
          formError={dm.formError}
          submitting={dm.submitting}
          onDraftChange={dm.setDraft}
          onClose={() => dm.setDialog(null)}
          onSubmit={dm.handleSubmit}
        />
      )}

      {dm.confirmDeleteId && (
        <DiscountDeleteDialog
          busy={Boolean(dm.busyId)}
          onClose={() => dm.setConfirmDeleteId(null)}
          onConfirm={() => dm.handleDelete(dm.confirmDeleteId!)}
        />
      )}
    </section>
  );
}
