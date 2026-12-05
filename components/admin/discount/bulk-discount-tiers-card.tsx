"use client";

import { Package, Plus, Save, Trash2 } from "lucide-react";
import type { BulkTierConfig } from "@/src/lib/store/bulk-order";

export type BulkTierDraftRow = {
  key: string;
  minUnits: string;
  percent: string;
};

export function BulkDiscountTiersCard({
  rows,
  loading,
  saving,
  error,
  onAddRow,
  onChangeRow,
  onRemoveRow,
  onSave,
}: {
  rows: BulkTierDraftRow[];
  loading: boolean;
  saving: boolean;
  error: string;
  onAddRow: () => void;
  onChangeRow: (key: string, field: "minUnits" | "percent", value: string) => void;
  onRemoveRow: (key: string) => void;
  onSave: () => void;
}) {
  const previewTiers: BulkTierConfig[] = rows
    .map((r) => ({
      minUnits: Math.trunc(Number(r.minUnits) || 0),
      percent: Number(r.percent) || 0,
    }))
    .filter((r) => r.minUnits > 0)
    .sort((a, b) => a.minUnits - b.minUnits);

  const minQty = previewTiers[0]?.minUnits ?? 50;
  const maxPercent = previewTiers.reduce((m, t) => Math.max(m, t.percent), 0);

  return (
    <div className="mt-8 border border-border bg-white shadow-sm">
      <div className="flex flex-col justify-between gap-4 border-b border-border p-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Package size={16} className="text-accent" />
            <h2 className="font-serif text-2xl text-primary">Bulk Order Quantity Discounts</h2>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Configure tiered wholesale percentage discounts shown on product pages, the Bulk Order
            modal, and checkout.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded-full border border-border bg-secondary px-3 py-1 text-[11px] font-semibold text-primary">
            Storefront Badge:{" "}
            {maxPercent > 0
              ? `${minQty}+ pcs · Up to ${maxPercent}% OFF`
              : `${minQty}+ pcs · Wholesale`}
          </span>
          <button
            type="button"
            onClick={onAddRow}
            disabled={loading || saving || rows.length >= 12}
            className="inline-flex items-center gap-1.5 border border-border bg-white px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-primary transition hover:bg-stone-50 disabled:opacity-50"
          >
            <Plus size={14} /> Add Tier
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={loading || saving}
            className="inline-flex items-center gap-1.5 bg-primary px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-primary/90 disabled:opacity-50"
          >
            <Save size={14} />
            {saving ? "Saving..." : "Save Bulk Tiers"}
          </button>
        </div>
      </div>

      {error && (
        <div className="border-b border-rose-200 bg-rose-50 px-5 py-3 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[540px] text-left text-sm">
          <thead className="bg-background text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
            <tr>
              <th className="px-5 py-3.5 font-semibold">Minimum Quantity (pcs)</th>
              <th className="px-5 py-3.5 font-semibold">Discount (%)</th>
              <th className="px-5 py-3.5 font-semibold">Storefront Label Preview</th>
              <th className="px-5 py-3.5 text-right font-semibold">Remove</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const qtyNum = Math.trunc(Number(row.minUnits) || 0);
              const pctNum = Number(row.percent) || 0;
              return (
                <tr key={row.key} className="border-t border-border">
                  <td className="px-5 py-3">
                    <input
                      type="number"
                      min={1}
                      max={100000}
                      step={1}
                      value={row.minUnits}
                      onChange={(e) => onChangeRow(row.key, "minUnits", e.target.value)}
                      placeholder="50"
                      aria-label="Minimum bulk quantity in pieces"
                      className="w-36 border border-input bg-white px-3 py-2 text-sm font-semibold text-primary outline-none focus:border-accent"
                    />
                  </td>
                  <td className="px-5 py-3">
                    <div className="inline-flex items-center gap-1.5">
                      <input
                        type="number"
                        min={0}
                        max={90}
                        step={0.5}
                        value={row.percent}
                        onChange={(e) => onChangeRow(row.key, "percent", e.target.value)}
                        placeholder="5"
                        aria-label="Bulk discount percentage"
                        className="w-28 border border-input bg-white px-3 py-2 text-sm font-semibold text-primary outline-none focus:border-accent"
                      />
                      <span className="text-xs font-semibold text-muted-foreground">% OFF</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-xs text-muted-foreground">
                    {qtyNum > 0 ? (
                      <span className="inline-flex items-center rounded-sm bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700">
                        {qtyNum}+ pcs · {pctNum}% OFF
                      </span>
                    ) : (
                      <span className="text-rose-600">Enter quantity &gt;= 1</span>
                    )}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => onRemoveRow(row.key)}
                      disabled={saving}
                      title="Remove tier"
                      className="border border-border p-1.5 text-stone-500 transition hover:border-accent hover:text-accent disabled:opacity-50"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={4} className="px-5 py-6 text-center text-xs text-muted-foreground">
                  No bulk discount tiers configured. Click &ldquo;Add Tier&rdquo; to set quantity
                  discounts, or save empty to offer 0% bulk discount.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
