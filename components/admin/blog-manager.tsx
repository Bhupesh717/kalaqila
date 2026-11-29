"use client";

import Link from "next/link";
import { ExternalLink, Plus, RotateCcw, Search } from "lucide-react";
import { TablePagination } from "@/components/admin/table-pagination";
import { AdminFeedbackBanner } from "@/components/admin/shared-feedback-banner";
import { BlogDialog, BlogTable } from "@/components/admin/blog/blog-views";
import { slugifyBlogTitle, type BlogPost } from "@/src/lib/store/blog";
import { useBlogManager } from "@/src/lib/hooks/use-blog-manager";

export function BlogManager({ initialPosts }: { initialPosts: BlogPost[] }) {
  const bm = useBlogManager(initialPosts);

  return (
    <section className="container mx-auto px-4 py-7 sm:px-6 lg:py-10">
      <div className="flex flex-col justify-between gap-5 border-b border-border pb-7 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">
            Editorial · Journal management
          </p>
          <h1 className="mt-2 font-serif text-4xl text-primary">Blog posts</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Create and edit rich-text journal stories, upload separate main cover and detail images,
            and toggle active visibility on the storefront.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/blog"
            target="_blank"
            className="inline-flex items-center justify-center gap-2 border border-border bg-white px-3.5 py-3 text-xs font-medium text-primary transition hover:border-primary"
          >
            <ExternalLink size={14} /> View storefront blog
          </Link>
          <button
            type="button"
            onClick={() => {
              bm.setFeedback(null);
              bm.loadLiveBlogs();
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
            <Plus size={15} /> Add blog post
          </button>
        </div>
      </div>

      <AdminFeedbackBanner feedback={bm.feedback} />

      <div className="mt-7 overflow-hidden border border-border bg-white">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ["all", `All (${bm.posts.length})`],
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

          <label className="flex items-center gap-2 border border-border px-3 py-2 text-sm text-muted-foreground">
            <Search size={15} />
            <span className="sr-only">Search blog posts</span>
            <input
              type="search"
              value={bm.search}
              onChange={(event) => {
                bm.setSearch(event.target.value);
                bm.pagination.setPage(1);
              }}
              placeholder="Search title, slug, author..."
              className="w-full bg-transparent text-sm text-primary outline-none sm:w-60"
            />
          </label>
        </div>

        <BlogTable
          posts={bm.pagination.paginatedItems}
          busyId={bm.busyId}
          confirmDeleteId={bm.confirmDeleteId}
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
          <p className="p-8 text-center text-sm text-muted-foreground">Loading journal stories...</p>
        )}
        {!bm.loading && !bm.visiblePosts.length && (
          <p className="p-8 text-center text-sm text-muted-foreground">
            {bm.search
              ? "No stories match your search."
              : "No stories published yet. Click \"Add blog post\" to write one."}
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
          itemLabel="posts"
        />
      </div>

      {bm.dialog && (
        <BlogDialog
          mode={bm.dialog}
          activePost={bm.activePost}
          draft={bm.draft}
          editorSessionKey={bm.editorSessionKey}
          uploadingCover={bm.uploadingCover}
          submitting={bm.submitting}
          coverUploadRef={bm.coverUploadRef}
          onTitleChange={(nextTitle) =>
            bm.setDraft((prev) => ({
              ...prev,
              title: nextTitle,
              slug: bm.slugLockedRef.current ? prev.slug : slugifyBlogTitle(nextTitle),
            }))
          }
          onManualSlugChange={(rawSlug) => {
            bm.slugLockedRef.current = true;
            bm.setDraft((prev) => ({
              ...prev,
              slug: rawSlug.toLowerCase().replace(/\s+/g, "-"),
            }));
          }}
          onRegenerateSlug={() => {
            bm.slugLockedRef.current = false;
            bm.setDraft((prev) => ({ ...prev, slug: slugifyBlogTitle(prev.title) }));
          }}
          onCoverUpload={bm.handleCoverUpload}
          onDraftChange={bm.setDraft}
          onSwitchToEdit={bm.startEdit}
          onClose={() => bm.setDialog(null)}
          onSubmit={bm.handleSubmit}
        />
      )}
    </section>
  );
}
