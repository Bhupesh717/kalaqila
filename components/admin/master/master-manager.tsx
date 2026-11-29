"use client";

import Link from "next/link";
import { FolderTree, Layers, Palette, Plus, RotateCcw, Ruler, Search, Sparkles, Tag } from "lucide-react";
import { TablePagination } from "@/components/admin/table-pagination";
import { AdminFeedbackBanner } from "@/components/admin/shared-feedback-banner";
import { MasterFormDialog, MasterTable } from "@/components/admin/master/master-views";
import {
  MASTER_META,
  MASTER_TYPES,
  slugifyMasterName,
  type MasterItem,
  type MasterType,
} from "@/src/lib/store/masters";
import { useMasterManager } from "@/src/lib/hooks/use-master-manager";

const MASTER_ICONS: Record<MasterType, typeof Layers> = {
  category: Layers,
  subcategory: FolderTree,
  color: Palette,
  size: Ruler,
  fabric: Sparkles,
  tag: Tag,
};

export function MasterManager({ type, initialItems }: { type: MasterType; initialItems: MasterItem[] }) {
  const mm = useMasterManager(type, initialItems);

  return (
    <section className="container mx-auto px-4 py-7 sm:px-6 lg:py-10">
      <nav
        aria-label="Master subfolders"
        className="mb-6 flex flex-wrap items-center gap-2 border-b border-border pb-4"
      >
        <Link
          href="/admin/master"
          className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground hover:text-primary"
        >
          Master
        </Link>
        <span className="text-muted-foreground/60">/</span>
        {MASTER_TYPES.map((masterType) => {
          const Icon = MASTER_ICONS[masterType];
          const isCurrent = masterType === type;
          return (
            <Link
              key={masterType}
              href={`/admin/master/${masterType}`}
              className={`inline-flex items-center gap-1.5 border px-3.5 py-2 text-xs font-medium transition ${
                isCurrent
                  ? "border-accent bg-accent/10 text-accent"
                  : "border-border bg-white text-muted-foreground hover:border-primary"
              }`}
            >
              <Icon size={13} />
              {MASTER_META[masterType].label}
            </Link>
          );
        })}
      </nav>

      <div className="flex flex-col justify-between gap-5 border-b border-border pb-7 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">
            Master · {mm.meta.label} management
          </p>
          <h1 className="mt-2 font-serif text-4xl text-primary">{mm.meta.plural}</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">{mm.meta.description}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              mm.setFeedback(null);
              mm.loadLiveItems();
            }}
            className="inline-flex items-center justify-center gap-2 border border-border bg-white px-3 py-3 text-xs text-muted-foreground transition hover:border-accent"
          >
            <RotateCcw size={14} /> Refresh
          </button>
          <button
            type="button"
            onClick={mm.startAdd}
            className="inline-flex items-center justify-center gap-2 bg-accent px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-accent/90"
          >
            <Plus size={15} /> Add {mm.meta.label}
          </button>
        </div>
      </div>

      <AdminFeedbackBanner feedback={mm.feedback} />

      <div className="mt-7 overflow-hidden border border-border bg-white">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ["all", `All (${mm.items.length})`],
                ["active", `Active (${mm.activeCount})`],
                ["inactive", `Inactive (${mm.inactiveCount})`],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => {
                  mm.setStatusFilter(value);
                  mm.pagination.setPage(1);
                }}
                className={`px-3 py-1.5 text-xs font-medium transition ${
                  mm.statusFilter === value
                    ? "bg-primary text-white"
                    : "border border-border bg-background text-muted-foreground hover:border-primary"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2 border border-border px-3 py-2 text-sm text-muted-foreground">
            <Search size={15} />
            <span className="sr-only">Search {mm.meta.plural}</span>
            <input
              type="search"
              value={mm.search}
              onChange={(event) => {
                mm.setSearch(event.target.value);
                mm.pagination.setPage(1);
              }}
              placeholder={`Search ${mm.meta.plural.toLowerCase()}...`}
              className="w-full bg-transparent text-sm text-primary outline-none sm:w-56"
            />
          </label>
        </div>

        <MasterTable
          type={type}
          meta={mm.meta}
          items={mm.pagination.paginatedItems}
          busyId={mm.busyId}
          confirmDeleteId={mm.confirmDeleteId}
          onToggleStatus={mm.toggleStatus}
          onEdit={mm.startEdit}
          onConfirmDeleteChange={mm.setConfirmDeleteId}
          onDelete={mm.handleDelete}
        />

        {mm.loading && (
          <p className="p-8 text-center text-sm text-muted-foreground">
            Loading {mm.meta.plural.toLowerCase()}...
          </p>
        )}
        {!mm.loading && !mm.visibleItems.length && (
          <p className="p-8 text-center text-sm text-muted-foreground">
            {mm.search
              ? `No ${mm.meta.plural.toLowerCase()} match your search.`
              : `No ${mm.meta.plural.toLowerCase()} created yet. Click "Add ${mm.meta.label}" to add one.`}
          </p>
        )}
        <TablePagination
          page={mm.pagination.page}
          pageSize={mm.pagination.pageSize}
          totalItems={mm.pagination.totalItems}
          totalPages={mm.pagination.totalPages}
          startEntry={mm.pagination.startEntry}
          endEntry={mm.pagination.endEntry}
          onPageChange={mm.pagination.setPage}
          onPageSizeChange={mm.pagination.setPageSize}
          itemLabel={mm.meta.plural.toLowerCase()}
        />
      </div>

      {mm.dialog && (
        <MasterFormDialog
          type={type}
          meta={mm.meta}
          mode={mm.dialog}
          draft={mm.draft}
          parentCategories={mm.parentCategories}
          modalError={mm.modalError}
          submitting={mm.submitting}
          uploadingImage={mm.uploadingImage}
          imageInputRef={mm.imageInputRef}
          onClearModalError={() => mm.setModalError("")}
          onNameChange={(value) =>
            mm.setDraft((prev) => ({
              ...prev,
              name: value,
              slug: mm.slugLockedRef.current ? prev.slug : slugifyMasterName(value),
            }))
          }
          onManualSlugChange={(raw) => {
            mm.slugLockedRef.current = true;
            mm.setDraft((prev) => ({ ...prev, slug: raw.toLowerCase().replace(/\s+/g, "-") }));
          }}
          onRegenerateSlug={() => {
            mm.slugLockedRef.current = false;
            mm.setDraft((prev) => ({ ...prev, slug: slugifyMasterName(prev.name) }));
          }}
          onImageUpload={mm.handleImageUpload}
          onDraftChange={mm.setDraft}
          onClose={() => mm.setDialog(null)}
          onSubmit={mm.handleSubmit}
        />
      )}
    </section>
  );
}
