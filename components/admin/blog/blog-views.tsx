"use client";

import type { ChangeEvent, FormEvent, RefObject } from "react";
import Link from "next/link";
import { ExternalLink, Eye, EyeOff, Pencil, Trash2, X } from "lucide-react";
import { BlogCoverImage } from "@/components/storefront/blog-cover-image";
import { BlogRichContent } from "@/components/storefront/blog-rich-content";
import { BlogFormBody } from "@/components/admin/blog/blog-form-body";
import { formatBlogDate, type BlogPost, type BlogPostStatus } from "@/src/lib/store/blog";

export type BlogDraft = {
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  author: string;
  publishedAt: string;
  readTime: string;
  coverImage: string;
  coverImageAlt: string;
  contentHtml: string;
  status: BlogPostStatus;
};

export function BlogTable({
  posts,
  busyId,
  confirmDeleteId,
  onToggleStatus,
  onPreview,
  onEdit,
  onConfirmDeleteChange,
  onDelete,
}: {
  posts: BlogPost[];
  busyId: string | null;
  confirmDeleteId: string | null;
  onToggleStatus: (post: BlogPost) => void;
  onPreview: (id: string) => void;
  onEdit: (post: BlogPost) => void;
  onConfirmDeleteChange: (id: string | null) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[780px] text-left text-sm">
        <thead className="bg-background text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
          <tr>
            {["Story & Slug", "Category", "Author & Date", "Status", "Actions"].map((label) => (
              <th key={label} className="px-4 py-4 font-semibold sm:px-5">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {posts.map((post) => {
            const isActive = post.status === "active";
            const isBusy = busyId === post.id;

            return (
              <tr key={post.id} className="border-t border-border text-muted-foreground">
                <td className="px-4 py-3.5 sm:px-5">
                  <div className="flex items-center gap-3">
                    <div className="relative h-14 w-16 shrink-0 overflow-hidden border border-border bg-secondary">
                      <BlogCoverImage
                        src={post.coverImage}
                        alt={post.coverImageAlt || post.title}
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="max-w-md truncate font-medium text-primary">{post.title}</p>
                      <p className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground">
                        /blog/{post.slug}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5 sm:px-5">{post.category}</td>
                <td className="px-4 py-3.5 sm:px-5">
                  <p className="text-xs font-medium text-primary">{post.author}</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {formatBlogDate(post.publishedAt)} · {post.readTime}
                  </p>
                </td>
                <td className="px-4 py-3.5 sm:px-5">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => onToggleStatus(post)}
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
                    {isActive && (
                      <Link
                        href={`/blog/${post.slug}`}
                        target="_blank"
                        aria-label={`Open live blog post ${post.title}`}
                        title="Open live page"
                        className="border border-border p-2 text-muted-foreground hover:border-accent hover:text-accent"
                      >
                        <ExternalLink size={15} />
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => onPreview(post.id)}
                      aria-label={`Preview ${post.title}`}
                      title="Preview"
                      className="border border-border p-2 hover:border-accent"
                    >
                      <Eye size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(post)}
                      aria-label={`Edit ${post.title}`}
                      title="Edit"
                      className="border border-border p-2 hover:border-accent"
                    >
                      <Pencil size={15} />
                    </button>
                    {confirmDeleteId === post.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onDelete(post.id)}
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
                        onClick={() => onConfirmDeleteChange(post.id)}
                        aria-label={`Delete ${post.title}`}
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

function BlogPreviewBody({
  activePost,
  onEdit,
}: {
  activePost: BlogPost;
  onEdit: (post: BlogPost) => void;
}) {
  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span
          className={`px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] ${
            activePost.status === "active"
              ? "bg-success/10 text-success"
              : "bg-secondary/50 text-muted-foreground"
          }`}
        >
          {activePost.status}
        </span>
        <span className="font-mono text-xs text-muted-foreground">/blog/{activePost.slug}</span>
      </div>

      <h3 className="mt-4 font-serif text-3xl text-primary">{activePost.title}</h3>
      <p className="mt-2 text-xs text-muted-foreground">
        {activePost.category} · By {activePost.author} · {formatBlogDate(activePost.publishedAt)} ·{" "}
        {activePost.readTime}
      </p>

      <div className="relative mt-5 aspect-[16/9] overflow-hidden border border-border bg-secondary">
        <BlogCoverImage
          src={activePost.coverImage}
          alt={activePost.coverImageAlt || activePost.title}
          sizes="(max-width: 896px) 100vw, 800px"
          className="object-cover object-[center_25%]"
        />
      </div>
      {activePost.coverImageAlt && (
        <p className="mt-2 text-center text-xs text-muted-foreground">
          Main cover alt: {activePost.coverImageAlt}
        </p>
      )}

      <p className="mt-6 border-l-2 border-accent pl-4 text-sm italic leading-7 text-muted-foreground">
        {activePost.excerpt}
      </p>

      <div className="mt-6 border-t border-border pt-6">
        <BlogRichContent html={activePost.contentHtml} />
      </div>

      <div className="mt-8 flex flex-wrap gap-3 border-t border-border pt-5">
        <button
          type="button"
          onClick={() => onEdit(activePost)}
          className="bg-primary px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white"
        >
          Edit post
        </button>
        {activePost.status === "active" && (
          <Link
            href={`/blog/${activePost.slug}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 border border-primary px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary"
          >
            Open live story <ExternalLink size={12} />
          </Link>
        )}
      </div>
    </div>
  );
}

export function BlogDialog({
  mode,
  activePost,
  draft,
  editorSessionKey,
  uploadingCover,
  submitting,
  coverUploadRef,
  onTitleChange,
  onManualSlugChange,
  onRegenerateSlug,
  onCoverUpload,
  onDraftChange,
  onSwitchToEdit,
  onClose,
  onSubmit,
}: {
  mode: "add" | "edit" | "view";
  activePost?: BlogPost;
  draft: BlogDraft;
  editorSessionKey: number;
  uploadingCover: boolean;
  submitting: boolean;
  coverUploadRef: RefObject<HTMLInputElement | null>;
  onTitleChange: (title: string) => void;
  onManualSlugChange: (slug: string) => void;
  onRegenerateSlug: () => void;
  onCoverUpload: (event: ChangeEvent<HTMLInputElement>) => void;
  onDraftChange: (updater: (prev: BlogDraft) => BlogDraft) => void;
  onSwitchToEdit: (post: BlogPost) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const titleText =
    mode === "add" ? "Create new blog post" : mode === "edit" ? "Edit blog post" : "Blog preview";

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
        aria-labelledby="blog-dialog-title"
        className="relative my-auto max-h-[94vh] w-full overflow-y-auto border-0 bg-popover p-5 sm:max-w-4xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-accent">
              KiddieQuick journal
            </p>
            <h2 id="blog-dialog-title" className="mt-1 font-serif text-2xl text-primary sm:text-3xl">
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

        {mode === "view" && activePost ? (
          <BlogPreviewBody activePost={activePost} onEdit={onSwitchToEdit} />
        ) : (
          <BlogFormBody
            mode={mode === "edit" ? "edit" : "add"}
            draft={draft}
            editorSessionKey={editorSessionKey}
            uploadingCover={uploadingCover}
            submitting={submitting}
            coverUploadRef={coverUploadRef}
            onTitleChange={onTitleChange}
            onManualSlugChange={onManualSlugChange}
            onRegenerateSlug={onRegenerateSlug}
            onCoverUpload={onCoverUpload}
            onDraftChange={onDraftChange}
            onClose={onClose}
            onSubmit={onSubmit}
          />
        )}
      </dialog>
    </div>
  );
}
