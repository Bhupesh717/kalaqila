"use client";

import Link from "next/link";
import { ExternalLink, Plus, RotateCcw } from "lucide-react";
import { TablePagination } from "@/components/admin/table-pagination";
import { AdminFeedbackBanner } from "@/components/admin/shared-feedback-banner";
import { BannerDialog, BannerTable } from "@/components/admin/banner/banner-views";
import type { StoreBanner } from "@/src/lib/store/banners";
import { useBannerManager } from "@/src/lib/hooks/use-banner-manager";

export function BannerManager({ initialBanners }: { initialBanners: StoreBanner[] }) {
  const bm = useBannerManager(initialBanners);

  return (
    <section className="container mx-auto px-4 py-7 sm:px-6 lg:py-10">
      <div className="flex flex-col justify-between gap-5 border-b border-border pb-7 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">
            Storefront · Hero showcase
          </p>
          <h1 className="mt-2 font-serif text-4xl text-primary">Banners</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Upload 16:9 homepage banner images, set display order, and control active visibility.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center justify-center gap-2 border border-border bg-white px-3.5 py-3 text-xs font-medium text-primary transition hover:border-primary"
          >
            <ExternalLink size={14} /> View homepage
          </Link>
          <button
            type="button"
            onClick={() => {
              bm.setFeedback(null);
              bm.loadLiveBanners();
            }}
            className="inline-flex items-center justify-center gap-2 border border-border bg-white px-3 py-3 text-xs text-muted-foreground transition hover:border-accent"
          >
            <RotateCcw size={14} /> Refresh
          </button>
          <button
            type="button"
            onClick={bm.startAdd}
            className="inline-flex items-center justify-center gap-2 bg-accent px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-accent/90"
          >
            <Plus size={15} /> Add banner
          </button>
        </div>
      </div>

      <AdminFeedbackBanner feedback={bm.feedback} />

      <div className="mt-7 overflow-hidden border border-border bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ["all", `All (${bm.banners.length})`],
                ["active", `Active (${bm.activeCount})`],
                ["inactive", `Inactive (${bm.inactiveCount})`],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => {
                  bm.setStatusFilter(value);
                  bm.pagination.setPage(1);
                }}
                className={`px-3 py-1.5 text-xs font-medium transition ${
                  bm.statusFilter === value
                    ? "bg-primary text-white"
                    : "border border-border bg-background text-muted-foreground hover:border-primary"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="text-xs text-muted-foreground">
            Recommended aspect ratio: 16:9 · Lowest order displays first
          </span>
        </div>

        <BannerTable
          banners={bm.pagination.paginatedItems}
          allBanners={bm.banners}
          busyId={bm.busyId}
          confirmDeleteId={bm.confirmDeleteId}
          onMove={bm.handleMove}
          onToggleStatus={bm.toggleStatus}
          onPreview={(id) => {
            bm.setActiveId(id);
            bm.setDialog("view");
          }}
          onEdit={bm.startEdit}
          onConfirmDeleteChange={bm.setConfirmDeleteId}
          onDelete={bm.handleDelete}
        />

        {bm.loading && (
          <p className="p-8 text-center text-sm text-muted-foreground">Loading banners...</p>
        )}
        {!bm.loading && !bm.visibleBanners.length && (
          <p className="p-8 text-center text-sm text-muted-foreground">
            No banners uploaded yet. Click &ldquo;Add banner&rdquo; to create one.
          </p>
        )}

        <TablePagination
          page={bm.pagination.page}
          pageSize={bm.pagination.pageSize}
          totalItems={bm.pagination.totalItems}
          totalPages={bm.pagination.totalPages}
          startEntry={bm.pagination.startEntry}
          endEntry={bm.pagination.endEntry}
          onPageChange={bm.pagination.setPage}
          onPageSizeChange={bm.pagination.setPageSize}
          itemLabel="banners"
        />
      </div>

      {bm.dialog && (
        <BannerDialog
          mode={bm.dialog}
          activeBanner={bm.activeBanner}
          draft={bm.draft}
          uploading={bm.uploading}
          submitting={bm.submitting}
          uploadError={bm.uploadError}
          uploadInputRef={bm.uploadInputRef}
          onClearUploadError={() => bm.setUploadError("")}
          onImageUpload={bm.handleImageUpload}
          onDraftChange={bm.setDraft}
          onSwitchToEdit={bm.startEdit}
          onClose={() => bm.setDialog(null)}
          onSubmit={bm.handleSubmit}
        />
      )}
    </section>
  );
}
