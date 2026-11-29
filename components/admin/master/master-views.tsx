"use client";

import type { ChangeEvent, FormEvent, RefObject } from "react";
import { AlertCircle, Eye, EyeOff, Pencil, Sparkles, Trash2, X } from "lucide-react";
import { BlogCoverImage } from "@/components/storefront/blog-cover-image";
import { MASTER_META, type MasterItem, type MasterType } from "@/src/lib/store/masters";
import type { MasterDraft } from "@/components/admin/master/master-validation";
import {
  MasterCategoryAssociationField,
  MasterColorField,
  MasterImageField,
} from "@/components/admin/master/master-form-fields";

type MasterMetaConfig = (typeof MASTER_META)[MasterType];

export function MasterTable({
  type,
  meta,
  items,
  busyId,
  confirmDeleteId,
  onToggleStatus,
  onEdit,
  onConfirmDeleteChange,
  onDelete,
}: {
  type: MasterType;
  meta: MasterMetaConfig;
  items: MasterItem[];
  busyId: string | null;
  confirmDeleteId: string | null;
  onToggleStatus: (item: MasterItem) => void;
  onEdit: (item: MasterItem) => void;
  onConfirmDeleteChange: (id: string | null) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[680px] text-left text-sm">
        <thead className="bg-background text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
          <tr>
            <th className="px-4 py-4 font-semibold sm:px-5">{meta.label} Name</th>
            {["Slug", "Notes", "Status", "Actions"].map((label) => (
              <th key={label} className="px-4 py-4 font-semibold sm:px-5">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const isActive = item.status === "active";
            const isBusy = busyId === item.id;
            const hex = item.colorCode || item.color_code;

            return (
              <tr key={`${item.id}-${item.slug}`} className="border-t border-border text-muted-foreground">
                <td className="px-4 py-3.5 sm:px-5">
                  <div className="flex items-center gap-3">
                    {meta.supportsImage && item.image && (
                      <div className="relative size-11 shrink-0 overflow-hidden border border-border bg-secondary">
                        <BlogCoverImage
                          src={item.image}
                          alt={item.name}
                          sizes="44px"
                          className="object-cover"
                        />
                      </div>
                    )}
                    {type === "color" && (
                      <span
                        className="size-5 shrink-0 rounded-full border border-border shadow-xs"
                        style={{ backgroundColor: hex || "#ccc" }}
                        title={hex || ""}
                      />
                    )}
                    <div className="flex flex-col">
                      <span className="font-medium text-primary">{item.name}</span>
                      {type === "color" && hex && (
                        <span className="font-mono text-[10px] text-muted-foreground">{hex}</span>
                      )}
                      {type === "size" && item.categorySlug && (
                        <span className="text-[10px] font-medium uppercase tracking-wider text-accent">
                          Group: {item.categorySlug}
                        </span>
                      )}
                      {type === "subcategory" && item.categorySlug && (
                        <span className="text-[10px] font-medium uppercase tracking-wider text-accent">
                          Category: {item.categorySlug.replace(/-/g, " ")}
                        </span>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5 font-mono text-xs text-muted-foreground sm:px-5">
                  {item.slug}
                </td>
                <td className="max-w-xs truncate px-4 py-3.5 text-xs text-muted-foreground sm:px-5">
                  {item.description || "—"}
                </td>
                <td className="px-4 py-3.5 sm:px-5">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => onToggleStatus(item)}
                    title={`Click to mark as ${isActive ? "Inactive" : "Active"}`}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] transition disabled:opacity-50 ${
                      isActive
                        ? "bg-success/10 text-success hover:bg-success/20"
                        : "bg-secondary/50 text-muted-foreground hover:bg-secondary"
                    }`}
                  >
                    {isActive ? <Eye size={12} /> : <EyeOff size={12} />}
                    {isActive ? "Active" : "Inactive"}
                  </button>
                </td>
                <td className="px-4 py-3.5 sm:px-5">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(item)}
                      aria-label={`Edit ${item.name}`}
                      className="border border-border p-2 hover:border-accent"
                    >
                      <Pencil size={15} />
                    </button>
                    {confirmDeleteId === item.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onDelete(item.id)}
                          className="bg-accent px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-white"
                        >
                          Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => onConfirmDeleteChange(null)}
                          className="border border-border px-2 py-1.5 text-[10px]"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onConfirmDeleteChange(item.id)}
                        aria-label={`Delete ${item.name}`}
                        className="border border-border p-2 text-accent hover:border-accent"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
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

export function MasterFormDialog({
  type,
  meta,
  mode,
  draft,
  parentCategories,
  modalError,
  submitting,
  uploadingImage,
  imageInputRef,
  onClearModalError,
  onNameChange,
  onManualSlugChange,
  onRegenerateSlug,
  onImageUpload,
  onDraftChange,
  onClose,
  onSubmit,
}: {
  type: MasterType;
  meta: MasterMetaConfig;
  mode: "add" | "edit";
  draft: MasterDraft;
  parentCategories: MasterItem[];
  modalError: string;
  submitting: boolean;
  uploadingImage: boolean;
  imageInputRef: RefObject<HTMLInputElement | null>;
  onClearModalError: () => void;
  onNameChange: (name: string) => void;
  onManualSlugChange: (slug: string) => void;
  onRegenerateSlug: () => void;
  onImageUpload: (event: ChangeEvent<HTMLInputElement>) => void;
  onDraftChange: (updater: (prev: MasterDraft) => MasterDraft) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div
      role="presentation"
      className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-black/50 sm:items-center sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <dialog
        open
        aria-modal="true"
        aria-labelledby="master-dialog-title"
        className="relative my-auto max-h-[92vh] w-full overflow-y-auto border-0 bg-popover p-5 sm:max-w-lg sm:p-7"
      >
        <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-accent">
              Master · {meta.label}
            </p>
            <h2 id="master-dialog-title" className="mt-1 font-serif text-2xl text-primary">
              {mode === "add" ? `Add ${meta.label}` : `Edit ${meta.label}`}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-2 text-muted-foreground hover:text-primary"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="mt-5 space-y-4">
          {modalError && (
            <div className="flex items-start gap-2.5 rounded-sm border border-red-200 bg-red-50 p-3 text-xs text-red-800 animate-in fade-in">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <div className="flex-1">
                <p className="font-semibold text-red-900">Validation Error</p>
                <p className="mt-0.5 text-red-700 leading-relaxed">{modalError}</p>
              </div>
              <button
                type="button"
                onClick={onClearModalError}
                className="text-red-400 hover:text-red-700"
                aria-label="Close error"
              >
                <X size={14} />
              </button>
            </div>
          )}

          <label className="block text-xs font-medium text-foreground/90">
            {meta.label} Name *
            <input
              type="text"
              required
              value={draft.name}
              onChange={(event) => onNameChange(event.target.value)}
              placeholder={meta.placeholderName}
              className="mt-1.5 w-full border border-input bg-white px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent"
            />
          </label>

          {(type === "color" || meta.supportsColorCode) && (
            <MasterColorField
              colorCode={draft.colorCode}
              onChange={(colorCode) => onDraftChange((prev) => ({ ...prev, colorCode }))}
            />
          )}

          <MasterCategoryAssociationField
            type={type}
            categorySlug={draft.categorySlug}
            parentCategories={parentCategories}
            onChange={(categorySlug) => onDraftChange((prev) => ({ ...prev, categorySlug }))}
          />

          <div className="block text-xs font-medium text-foreground/90">
            <label htmlFor="master-slug-input">Slug *</label>
            <div className="mt-1.5 flex items-center border border-input bg-white">
              <input
                id="master-slug-input"
                type="text"
                required
                value={draft.slug}
                onChange={(event) => onManualSlugChange(event.target.value)}
                className="w-full px-3 py-2.5 font-mono text-xs text-foreground outline-none"
              />
              <button
                type="button"
                aria-label="Auto-generate slug from name"
                title="Auto-generate slug from name"
                onClick={onRegenerateSlug}
                className="px-3 text-accent hover:opacity-75"
              >
                <Sparkles size={14} />
              </button>
            </div>
          </div>

          <div className="text-xs font-medium text-foreground/90">
            <span>Status *</span>
            <div className="mt-1.5 grid grid-cols-2 border border-input bg-white p-1">
              {(["active", "inactive"] as const).map((statusOption) => (
                <button
                  key={statusOption}
                  type="button"
                  onClick={() => onDraftChange((prev) => ({ ...prev, status: statusOption }))}
                  className={`py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition ${
                    draft.status === statusOption
                      ? statusOption === "active"
                        ? "bg-success text-white"
                        : "bg-muted-foreground text-white"
                      : "text-muted-foreground hover:text-primary"
                  }`}
                >
                  {statusOption}
                </button>
              ))}
            </div>
          </div>

          {meta.supportsImage && (
            <MasterImageField
              type={type}
              draft={draft}
              uploadingImage={uploadingImage}
              imageInputRef={imageInputRef}
              onImageUpload={onImageUpload}
              onImageUrlChange={(image) => onDraftChange((prev) => ({ ...prev, image }))}
            />
          )}

          <label className="block text-xs font-medium text-foreground/90">
            Description / Notes
            <textarea
              rows={3}
              value={draft.description}
              onChange={(event) =>
                onDraftChange((prev) => ({ ...prev, description: event.target.value }))
              }
              placeholder={meta.placeholderDesc}
              className="mt-1.5 w-full border border-input bg-white px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent"
            />
          </label>

          <div className="flex justify-end gap-3 border-t border-border pt-4">
            <button
              type="button"
              onClick={onClose}
              className="border border-input bg-white px-4 py-2.5 text-xs font-medium text-muted-foreground"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="bg-accent px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-accent/90 disabled:opacity-50"
            >
              {submitting
                ? "Saving..."
                : mode === "edit"
                  ? "Save changes"
                  : `Create ${meta.label.toLowerCase()}`}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
