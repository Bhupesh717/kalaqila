"use client";

import type { FormEvent } from "react";
import {
  AlertCircle,
  ChevronDown,
  Eye,
  EyeOff,
  Pencil,
  Percent,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import type { DiscountItem, DiscountType } from "@/src/lib/api/services/discount-service";

const INR_FORMATTER = new Intl.NumberFormat("en-IN");

export type DiscountDraft = {
  code: string;
  type: DiscountType;
  value: string;
  usageLimit: string;
  label: string;
};

export function DiscountTable({
  items,
  busyId,
  onToggleStatus,
  onEdit,
  onConfirmDelete,
}: {
  items: DiscountItem[];
  busyId: string | null;
  onToggleStatus: (item: DiscountItem) => void;
  onEdit: (item: DiscountItem) => void;
  onConfirmDelete: (id: string) => void;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[700px] text-left text-sm">
        <thead className="bg-background text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
          <tr>
            <th className="px-5 py-4 font-semibold">Code</th>
            <th className="px-5 py-4 font-semibold">Type</th>
            <th className="px-5 py-4 font-semibold">Discount</th>
            <th className="px-5 py-4 font-semibold">Uses</th>
            <th className="px-5 py-4 font-semibold">Status (Toggle)</th>
            <th className="px-5 py-4 text-right font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const isActive = item.status === "active";
            const isBusy = busyId === item.id;
            const formattedValue =
              item.type === "percentage"
                ? `${item.value}%`
                : `Rs. ${INR_FORMATTER.format(Number(item.value))}`;
            const usageDisplay = `${item.timesUsed ?? 0} / ${item.usageLimit || "∞"}`;

            return (
              <tr
                key={item.id}
                className="border-t border-border text-muted-foreground transition hover:bg-stone-50/60"
              >
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-semibold tracking-wide text-primary">
                      {item.code}
                    </span>
                    {item.label && (
                      <span className="hidden text-xs text-muted-foreground sm:inline">
                        — {item.label}
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-5 py-4">
                  <span className="inline-flex items-center gap-1 rounded-sm bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-700">
                    {item.type === "percentage" ? (
                      <>
                        <Percent size={11} className="text-stone-500" /> Percentage
                      </>
                    ) : (
                      <>
                        <Tag size={11} className="text-stone-500" /> Fixed amount
                      </>
                    )}
                  </span>
                </td>
                <td className="px-5 py-4 font-medium text-primary">{formattedValue}</td>
                <td className="px-5 py-4 text-xs font-medium text-stone-600">{usageDisplay}</td>
                <td className="px-5 py-4">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => onToggleStatus(item)}
                    title={`Click to mark as ${isActive ? "Expired" : "Active"}`}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] transition disabled:opacity-50 cursor-pointer ${
                      isActive
                        ? "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        : "border border-stone-200 bg-stone-100 text-stone-600 hover:bg-stone-200"
                    }`}
                  >
                    {isActive ? <Eye size={12} /> : <EyeOff size={12} />}
                    {isBusy ? "Updating..." : isActive ? "Active" : "Expired"}
                  </button>
                </td>
                <td className="px-5 py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(item)}
                      disabled={isBusy}
                      title="Edit discount"
                      className="border border-border p-1.5 text-stone-500 transition hover:border-primary hover:text-primary disabled:opacity-50"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onConfirmDelete(item.id)}
                      disabled={isBusy}
                      title="Delete discount"
                      className="border border-border p-1.5 text-stone-500 transition hover:border-accent hover:text-accent disabled:opacity-50"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function DiscountFormDialog({
  mode,
  draft,
  formError,
  submitting,
  onDraftChange,
  onClose,
  onSubmit,
}: {
  mode: "create" | "edit";
  draft: DiscountDraft;
  formError: string;
  submitting: boolean;
  onDraftChange: (updater: (prev: DiscountDraft) => DiscountDraft) => void;
  onClose: () => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div
      role="presentation"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <dialog
        open
        aria-modal="true"
        aria-labelledby="discount-dialog-title"
        className="relative my-auto w-full max-w-md border-0 bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-accent">Discounts</p>
            <h2 id="discount-dialog-title" className="mt-1 font-serif text-2xl text-primary">
              {mode === "create" ? "Create discount" : "Edit discount"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close form"
            className="p-1.5 text-stone-400 hover:text-stone-700 disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        {formError && (
          <div className="mt-4 flex items-start gap-2 border border-accent/30 bg-accent/10 p-3 text-xs text-accent">
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={onSubmit} className="mt-5 flex flex-col gap-4">
          <label className="text-xs font-medium text-foreground/90">
            Promo code *
            <input
              required
              type="text"
              value={draft.code}
              onChange={(e) =>
                onDraftChange((prev) => ({
                  ...prev,
                  code: e.target.value.toUpperCase().replace(/\s+/g, ""),
                }))
              }
              placeholder="e.g. FESTIVE15"
              className="mt-1.5 w-full border border-input bg-white px-3 py-2.5 font-mono text-sm uppercase tracking-wider outline-none focus:border-accent"
            />
          </label>

          <label className="text-xs font-medium text-foreground/90">
            Type (Percentage or Fixed amount) *
            <div className="relative mt-1.5">
              <select
                value={draft.type}
                onChange={(e) =>
                  onDraftChange((prev) => ({
                    ...prev,
                    type: e.target.value as DiscountType,
                  }))
                }
                className="w-full appearance-none border border-input bg-white px-3 py-2.5 pr-8 text-sm text-primary outline-none focus:border-accent cursor-pointer"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed amount (₹)</option>
              </select>
              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-stone-400"
              />
            </div>
          </label>

          <label className="text-xs font-medium text-foreground/90">
            Value ({draft.type === "percentage" ? "e.g. 15 for 15%" : "e.g. 500 for Rs. 500"}) *
            <div className="relative mt-1.5">
              <input
                required
                type="number"
                min="1"
                max={draft.type === "percentage" ? "100" : undefined}
                step="any"
                value={draft.value}
                onChange={(e) => onDraftChange((prev) => ({ ...prev, value: e.target.value }))}
                placeholder={draft.type === "percentage" ? "15" : "500"}
                className="w-full border border-input bg-white px-3 py-2.5 text-sm outline-none focus:border-accent"
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted-foreground">
                {draft.type === "percentage" ? "%" : "₹"}
              </span>
            </div>
          </label>

          <label className="text-xs font-medium text-foreground/90">
            Usage limit (leave empty for unlimited)
            <input
              type="number"
              min="1"
              value={draft.usageLimit}
              onChange={(e) =>
                onDraftChange((prev) => ({ ...prev, usageLimit: e.target.value }))
              }
              placeholder="e.g. 100"
              className="mt-1.5 w-full border border-input bg-white px-3 py-2.5 text-sm outline-none focus:border-accent"
            />
          </label>

          <div className="mt-3 flex justify-end gap-3 border-t border-border pt-4">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="border border-input px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-stone-700 transition hover:bg-stone-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="bg-accent px-5 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-white transition hover:bg-accent/90 disabled:opacity-50"
            >
              {submitting
                ? "Saving..."
                : mode === "create"
                  ? "Create discount"
                  : "Save changes"}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}

export function DiscountDeleteDialog({
  busy,
  onClose,
  onConfirm,
}: {
  busy: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <div
      role="presentation"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <dialog
        open
        aria-modal="true"
        aria-labelledby="delete-dialog-title"
        className="relative my-auto w-full max-w-sm border-0 bg-white p-6 shadow-2xl"
      >
        <div className="flex items-center gap-3 text-accent">
          <AlertCircle size={22} />
          <h3 id="delete-dialog-title" className="font-serif text-xl text-primary">
            Delete Discount
          </h3>
        </div>
        <p className="mt-3 text-xs text-muted-foreground leading-relaxed">
          Are you sure you want to permanently delete this discount code? Customers
          will no longer be able to use it at checkout.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="border border-input px-4 py-2 text-[10px] uppercase tracking-wider text-stone-700 hover:bg-stone-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="bg-accent px-4 py-2 text-[10px] font-semibold uppercase tracking-wider text-white hover:bg-accent/90 disabled:opacity-50"
          >
            {busy ? "Deleting..." : "Delete"}
          </button>
        </div>
      </dialog>
    </div>
  );
}
