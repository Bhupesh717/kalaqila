"use client";

import type { ChangeEvent, FormEvent, RefObject } from "react";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Pencil,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { BlogCoverImage } from "@/components/storefront/blog-cover-image";
import type { BannerStatus, StoreBanner } from "@/src/lib/store/banners";

export type BannerDraft = {
  image: string;
  order: number;
  status: BannerStatus;
};

export function BannerTable({
  banners,
  allBanners,
  busyId,
  confirmDeleteId,
  onMove,
  onToggleStatus,
  onPreview,
  onEdit,
  onConfirmDeleteChange,
  onDelete,
}: {
  banners: StoreBanner[];
  allBanners: StoreBanner[];
  busyId: string | null;
  confirmDeleteId: string | null;
  onMove: (id: string, dir: "up" | "down") => void;
  onToggleStatus: (banner: StoreBanner) => void;
  onPreview: (id: string) => void;
  onEdit: (banner: StoreBanner) => void;
  onConfirmDeleteChange: (id: string | null) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[700px] text-left text-sm">
        <thead className="bg-background text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
          <tr>
            {["Order", "Banner Image", "Last Updated", "Status", "Actions"].map((label) => (
              <th key={label} className="px-4 py-4 font-semibold sm:px-5">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {banners.map((banner, idx) => {
            const isActive = banner.status === "active";
            const isBusy = busyId === banner.id;
            const globalIndex = allBanners.findIndex((item) => item.id === banner.id);
            const canMoveUp = globalIndex > 0;
            const canMoveDown = globalIndex !== -1 && globalIndex < allBanners.length - 1;

            return (
              <tr key={banner.id} className="border-t border-border text-muted-foreground">
                <td className="px-4 py-3.5 sm:px-5">
                  <div className="flex items-center gap-1.5">
                    <span className="min-w-8 font-mono text-xs font-semibold text-primary">
                      #{banner.order}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={isBusy || !canMoveUp}
                        onClick={() => onMove(banner.id, "up")}
                        aria-label={`Move banner #${banner.order} up`}
                        title="Move up"
                        className="border border-border p-1 text-muted-foreground hover:border-accent hover:text-primary disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        disabled={isBusy || !canMoveDown}
                        onClick={() => onMove(banner.id, "down")}
                        aria-label={`Move banner #${banner.order} down`}
                        title="Move down"
                        className="border border-border p-1 text-muted-foreground hover:border-accent hover:text-primary disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <ArrowDown size={13} />
                      </button>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5 sm:px-5">
                  <div className="flex items-center gap-4">
                    <div className="relative aspect-video w-40 shrink-0 overflow-hidden border border-border bg-secondary">
                      <BlogCoverImage
                        src={banner.image}
                        alt={`Banner ${idx + 1}`}
                        sizes="160px"
                        className="object-cover"
                      />
                    </div>
                    <span className="max-w-xs truncate font-mono text-[11px] text-muted-foreground">
                      {banner.image.startsWith("data:") ? "Uploaded image" : banner.image}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3.5 text-xs text-muted-foreground sm:px-5">
                  {banner.updatedAt.slice(0, 10)}
                </td>
                <td className="px-4 py-3.5 sm:px-5">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => onToggleStatus(banner)}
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
                      onClick={() => onPreview(banner.id)}
                      aria-label="Preview banner"
                      title="Preview"
                      className="border border-border p-2 hover:border-accent"
                    >
                      <Eye size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(banner)}
                      aria-label="Edit banner"
                      title="Edit"
                      className="border border-border p-2 hover:border-accent"
                    >
                      <Pencil size={15} />
                    </button>
                    {confirmDeleteId === banner.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onDelete(banner.id)}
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
                        onClick={() => onConfirmDeleteChange(banner.id)}
                        aria-label="Delete banner"
                        title="Delete"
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

function BannerPreviewBody({
  activeBanner,
  onSwitchToEdit,
}: {
  activeBanner: StoreBanner;
  onSwitchToEdit: (banner: StoreBanner) => void;
}) {
  return (
    <div className="mt-5">
      <div className="relative aspect-video w-full overflow-hidden border border-border bg-secondary">
        <BlogCoverImage
          src={activeBanner.image}
          alt="KiddieQuick banner preview"
          sizes="(max-width: 768px) 100vw, 680px"
          className="object-cover"
        />
      </div>
      <div className="mt-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="border border-border bg-background px-2.5 py-1 font-mono text-[11px] font-semibold text-primary">
            Order #{activeBanner.order}
          </span>
          <span
            className={`px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${
              activeBanner.status === "active"
                ? "bg-success/10 text-success"
                : "bg-secondary/50 text-muted-foreground"
            }`}
          >
            {activeBanner.status}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onSwitchToEdit(activeBanner)}
          className="bg-primary px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white"
        >
          Edit banner
        </button>
      </div>
    </div>
  );
}

function BannerFormBody({
  mode,
  draft,
  uploading,
  submitting,
  uploadError,
  uploadInputRef,
  onClearUploadError,
  onImageUpload,
  onDraftChange,
  onClose,
  onSubmit,
}: {
  mode: "add" | "edit";
  draft: BannerDraft;
  uploading: boolean;
  submitting: boolean;
  uploadError: string;
  uploadInputRef: RefObject<HTMLInputElement | null>;
  onClearUploadError: () => void;
  onImageUpload: (event: ChangeEvent<HTMLInputElement>) => void;
  onDraftChange: (updater: (prev: BannerDraft) => BannerDraft) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <form onSubmit={onSubmit} className="mt-5 space-y-5">
      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-foreground/90">
            Banner Image (16:9 ratio recommended) *
          </span>
          <div>
            <input
              ref={uploadInputRef}
              type="file"
              aria-label="Upload banner image"
              accept="image/png,image/jpeg,image/webp,image/avif"
              onChange={onImageUpload}
              className="sr-only"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => uploadInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 border border-primary bg-white px-3 py-2 text-xs font-medium text-primary transition hover:bg-primary hover:text-white disabled:opacity-50"
            >
              <Upload size={13} />
              {uploading ? "Uploading..." : draft.image ? "Change image" : "Upload image"}
            </button>
          </div>
        </div>

        {draft.image ? (
          <div className="relative aspect-video w-full overflow-hidden border border-input bg-secondary">
            <BlogCoverImage
              src={draft.image}
              alt="Banner preview"
              sizes="(max-width: 768px) 100vw, 680px"
              className="object-cover"
            />
          </div>
        ) : (
          <button
            type="button"
            disabled={uploading}
            onClick={() => uploadInputRef.current?.click()}
            className="flex aspect-video w-full flex-col items-center justify-center gap-2 border border-dashed border-input bg-background px-4 text-center text-xs text-muted-foreground transition hover:border-accent hover:text-primary"
          >
            <Upload size={22} className="text-accent" />
            <span className="font-medium text-primary">
              {uploading
                ? "Uploading banner image..."
                : "Click to upload 16:9 homepage banner image"}
            </span>
            <span className="text-[11px] text-muted-foreground">PNG, JPG, WEBP or AVIF · Max 5 MB</span>
          </button>
        )}

        {uploadError && (
          <div className="mt-3 flex items-start gap-2.5 rounded-sm border border-red-200 bg-red-50 p-3 text-xs text-red-800 animate-in fade-in">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <div className="flex-1">
              <p className="font-semibold text-red-900">Upload Validation Error</p>
              <p className="mt-0.5 text-red-700 leading-relaxed">{uploadError}</p>
            </div>
            <button
              type="button"
              onClick={onClearUploadError}
              className="text-red-400 hover:text-red-700"
              title="Dismiss"
            >
              <X size={14} />
            </button>
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-xs font-medium text-foreground/90">
          Display Order *
          <input
            type="number"
            min={1}
            required
            value={draft.order}
            onChange={(event) =>
              onDraftChange((prev) => ({
                ...prev,
                order: Math.max(1, Number(event.target.value) || 1),
              }))
            }
            className="mt-1.5 w-full border border-input bg-white px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent"
          />
        </label>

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
      </div>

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
          disabled={submitting || uploading}
          className="bg-accent px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-accent/90 disabled:opacity-50"
        >
          {submitting ? "Saving..." : mode === "edit" ? "Save banner" : "Add banner"}
        </button>
      </div>
    </form>
  );
}

export function BannerDialog({
  mode,
  activeBanner,
  draft,
  uploading,
  submitting,
  uploadError,
  uploadInputRef,
  onClearUploadError,
  onImageUpload,
  onDraftChange,
  onSwitchToEdit,
  onClose,
  onSubmit,
}: {
  mode: "add" | "edit" | "view";
  activeBanner?: StoreBanner;
  draft: BannerDraft;
  uploading: boolean;
  submitting: boolean;
  uploadError: string;
  uploadInputRef: RefObject<HTMLInputElement | null>;
  onClearUploadError: () => void;
  onImageUpload: (event: ChangeEvent<HTMLInputElement>) => void;
  onDraftChange: (updater: (prev: BannerDraft) => BannerDraft) => void;
  onSwitchToEdit: (banner: StoreBanner) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const titleText =
    mode === "add" ? "Upload banner image" : mode === "edit" ? "Update banner" : "Banner preview";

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
        aria-labelledby="banner-dialog-title"
        className="relative my-auto max-h-[92vh] w-full overflow-y-auto border-0 bg-popover p-5 sm:max-w-2xl sm:p-7"
      >
        <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-accent">Homepage Banner</p>
            <h2 id="banner-dialog-title" className="mt-1 font-serif text-2xl text-primary">
              {titleText}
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

        {mode === "view" && activeBanner ? (
          <BannerPreviewBody activeBanner={activeBanner} onSwitchToEdit={onSwitchToEdit} />
        ) : (
          <BannerFormBody
            mode={mode === "edit" ? "edit" : "add"}
            draft={draft}
            uploading={uploading}
            submitting={submitting}
            uploadError={uploadError}
            uploadInputRef={uploadInputRef}
            onClearUploadError={onClearUploadError}
            onImageUpload={onImageUpload}
            onDraftChange={onDraftChange}
            onClose={onClose}
            onSubmit={onSubmit}
          />
        )}
      </dialog>
    </div>
  );
}
