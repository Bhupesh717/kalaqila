"use client";

import Link from "next/link";
import { Boxes, Check, History, RotateCcw, Save } from "lucide-react";
import {
  InventoryAdjustModal,
  InventoryMovementTable,
  InventorySkuTable,
  InventorySummaryCards,
} from "@/components/admin/inventory/inventory-views";
import { useInventoryManager } from "@/src/lib/hooks/use-inventory-manager";

export function InventoryManager() {
  const inv = useInventoryManager();

  return (
    <section className="container mx-auto px-4 py-7 sm:px-6 lg:py-10">
      <div className="flex flex-col justify-between gap-5 border-b border-border pb-7 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">
            Operations · Live SKU Inventory &amp; Audit Ledger
          </p>
          <h1 className="mt-2 font-serif text-4xl text-primary">Inventory</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Track SKU-level stock across Textile, Handicraft, E-Commerce, Export &amp; IT. Any
            adjustment updates product totals and storefront availability immediately.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {inv.pendingCount > 0 && (
            <button
              type="button"
              disabled={inv.savingBatch}
              onClick={inv.handleSaveBatch}
              className="inline-flex items-center gap-2 bg-accent px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-accent/90 disabled:opacity-60"
            >
              <Save size={14} />
              {inv.savingBatch ? "Saving..." : `Save ${inv.pendingCount} change(s)`}
            </button>
          )}
          <button
            type="button"
            onClick={() => void inv.loadInventory()}
            className="inline-flex items-center gap-2 border border-border bg-white px-4 py-3 text-xs text-muted-foreground hover:border-accent"
          >
            <RotateCcw size={14} /> Refresh
          </button>
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-2 border border-primary bg-primary px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white hover:bg-primary/90"
          >
            Manage Products
          </Link>
        </div>
      </div>

      <InventorySummaryCards
        summary={inv.summary}
        healthFilter={inv.healthFilter}
        onToggleHealth={(target) => {
          inv.setActiveTab("stock");
          inv.setHealthFilter((prev) => (prev === target ? "all" : target));
        }}
      />

      {inv.error && (
        <div role="alert" className="mt-5 border border-accent/30 bg-accent/10 px-4 py-3 text-xs text-accent">
          {inv.error}
        </div>
      )}

      {inv.feedback && (
        <div className="mt-5 flex items-center gap-2 border border-success/30 bg-success/10 px-4 py-3 text-xs font-medium text-success">
          <Check size={14} />
          <span>{inv.feedback}</span>
        </div>
      )}

      <div className="mt-7 flex items-center gap-2 border-b border-border">
        <button
          type="button"
          onClick={() => inv.setActiveTab("stock")}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] transition ${
            inv.activeTab === "stock"
              ? "border-accent text-accent"
              : "border-transparent text-muted-foreground hover:text-primary"
          }`}
        >
          <Boxes size={14} /> SKU Stock Levels ({inv.items.length})
        </button>
        <button
          type="button"
          onClick={() => inv.setActiveTab("logs")}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] transition ${
            inv.activeTab === "logs"
              ? "border-accent text-accent"
              : "border-transparent text-muted-foreground hover:text-primary"
          }`}
        >
          <History size={14} /> Movement Ledger ({inv.logs.length})
        </button>
      </div>

      {inv.activeTab === "stock" ? (
        <InventorySkuTable
          items={inv.pagination.paginatedItems}
          totalCount={inv.items.length}
          loading={inv.loading}
          search={inv.search}
          categoryFilter={inv.categoryFilter}
          healthFilter={inv.healthFilter}
          pendingEdits={inv.pendingEdits}
          pagination={inv.pagination}
          onSearchChange={(val) => {
            inv.setSearch(val);
            inv.pagination.setPage(1);
          }}
          onCategoryChange={(val) => {
            inv.setCategoryFilter(val);
            inv.pagination.setPage(1);
          }}
          onHealthChange={(val) => {
            inv.setHealthFilter(val);
            inv.pagination.setPage(1);
          }}
          onQuickDelta={(item, delta) => void inv.handleQuickDelta(item, delta)}
          onInlineStockChange={inv.handleInlineStockChange}
          onOpenAdjustModal={inv.openAdjustModal}
        />
      ) : (
        <InventoryMovementTable
          logs={inv.logPagination.paginatedItems}
          totalCount={inv.logs.length}
          pagination={inv.logPagination}
        />
      )}

      {inv.modalItem && (
        <InventoryAdjustModal
          modalItem={inv.modalItem}
          adjMode={inv.adjMode}
          adjValue={inv.adjValue}
          adjType={inv.adjType}
          adjReason={inv.adjReason}
          adjSaving={inv.adjSaving}
          onModeChange={inv.setAdjMode}
          onValueChange={inv.setAdjValue}
          onTypeChange={inv.setAdjType}
          onReasonChange={inv.setAdjReason}
          onClose={() => inv.setModalItem(null)}
          onSubmit={inv.submitModalAdjustment}
        />
      )}
    </section>
  );
}
