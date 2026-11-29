"use client";

import type { ChangeEvent, FormEvent, RefObject } from "react";
import { Sparkles, Upload } from "lucide-react";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { BlogCoverImage } from "@/components/storefront/blog-cover-image";
import {
  AVAILABLE_BLOG_IMAGES,
  BLOG_CATEGORIES,
  estimateReadTime,
} from "@/src/lib/store/blog";
import type { BlogDraft } from "@/components/admin/blog/blog-views";

function BlogCoverSection({
  draft,
  uploadingCover,
  coverUploadRef,
  onCoverUpload,
  onDraftChange,
}: {
  draft: BlogDraft;
  uploadingCover: boolean;
  coverUploadRef: RefObject<HTMLInputElement | null>;
  onCoverUpload: (event: ChangeEvent<HTMLInputElement>) => void;
  onDraftChange: (updater: (prev: BlogDraft) => BlogDraft) => void;
}) {
  return (
    <div className="border border-border bg-background p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">
            Main Cover Image *
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Displayed on the /blog card and hero header of the article page (separate from detail
            content images).
          </p>
        </div>
        <div>
          <input
            ref={coverUploadRef}
            type="file"
            aria-label="Upload blog cover image"
            accept="image/png,image/jpeg,image/webp,image/avif"
            onChange={onCoverUpload}
            className="sr-only"
          />
          <button
            type="button"
            disabled={uploadingCover}
            onClick={() => coverUploadRef.current?.click()}
            className="inline-flex items-center gap-1.5 border border-primary bg-white px-3 py-2 text-xs font-medium text-primary transition hover:bg-primary hover:text-white disabled:opacity-50"
          >
            <Upload size={13} />
            {uploadingCover ? "Uploading..." : "Upload cover"}
          </button>
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-[200px_1fr]">
        <div className="relative aspect-[16/10] overflow-hidden border border-input bg-secondary">
          <BlogCoverImage
            src={draft.coverImage}
            alt={draft.coverImageAlt || "Cover preview"}
            sizes="200px"
            className="object-cover object-[center_25%]"
          />
        </div>
        <div className="space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {AVAILABLE_BLOG_IMAGES.map((preset) => (
              <button
                key={preset.value}
                type="button"
                onClick={() => onDraftChange((prev) => ({ ...prev, coverImage: preset.value }))}
                className={`border px-2.5 py-1 text-[11px] transition ${
                  draft.coverImage === preset.value
                    ? "border-accent bg-accent/10 font-medium text-accent"
                    : "border-input bg-white text-muted-foreground hover:border-primary"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
          <input
            type="text"
            required
            aria-label="Cover image URL"
            value={draft.coverImage}
            onChange={(event) =>
              onDraftChange((prev) => ({ ...prev, coverImage: event.target.value }))
            }
            placeholder="Cover image URL (/products/... or https://...)"
            className="w-full border border-input bg-white px-3 py-2 text-xs text-foreground outline-none focus:border-accent"
          />
          <input
            type="text"
            aria-label="Cover image caption or alt text"
            value={draft.coverImageAlt}
            onChange={(event) =>
              onDraftChange((prev) => ({ ...prev, coverImageAlt: event.target.value }))
            }
            placeholder="Cover image caption / alt text"
            className="w-full border border-input bg-white px-3 py-2 text-xs text-foreground outline-none focus:border-accent"
          />
        </div>
      </div>
    </div>
  );
}

export function BlogFormBody({
  mode,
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
  onClose,
  onSubmit,
}: {
  mode: "add" | "edit";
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
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-6">
      <div className="grid gap-4 sm:grid-cols-[1.35fr_0.65fr]">
        <label className="block text-xs font-medium text-foreground/90">
          Blog Title *
          <input
            type="text"
            required
            value={draft.title}
            onChange={(event) => onTitleChange(event.target.value)}
            placeholder="e.g., Summer Essentials & Festive Styling Guide"
            className="mt-1.5 w-full border border-input bg-white px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent"
          />
        </label>

        <div className="text-xs font-medium text-foreground/90">
          <span>Visibility Status *</span>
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

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="block text-xs font-medium text-foreground/90">
          <label htmlFor="blog-slug-input">URL Slug *</label>
          <div className="mt-1.5 flex items-center border border-input bg-white">
            <span className="border-r border-border bg-background px-3 py-2.5 font-mono text-xs text-muted-foreground">
              /blog/
            </span>
            <input
              id="blog-slug-input"
              type="text"
              required
              value={draft.slug}
              onChange={(event) => onManualSlugChange(event.target.value)}
              placeholder="summer-essentials-styling-guide"
              className="w-full px-3 py-2.5 font-mono text-xs text-foreground outline-none"
            />
            <button
              type="button"
              aria-label="Generate slug from title"
              title="Generate slug from title"
              onClick={onRegenerateSlug}
              className="px-2.5 text-accent hover:opacity-75"
            >
              <Sparkles size={14} />
            </button>
          </div>
        </div>

        <label className="block text-xs font-medium text-foreground/90">
          Category *
          <select
            value={draft.category}
            onChange={(event) => onDraftChange((prev) => ({ ...prev, category: event.target.value }))}
            className="mt-1.5 w-full border border-input bg-white px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent"
          >
            {BLOG_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block text-xs font-medium text-foreground/90">
          Author *
          <input
            type="text"
            required
            value={draft.author}
            onChange={(event) => onDraftChange((prev) => ({ ...prev, author: event.target.value }))}
            className="mt-1.5 w-full border border-input bg-white px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent"
          />
        </label>
        <label className="block text-xs font-medium text-foreground/90">
          Publish Date *
          <input
            type="date"
            required
            value={draft.publishedAt}
            onChange={(event) =>
              onDraftChange((prev) => ({ ...prev, publishedAt: event.target.value }))
            }
            className="mt-1.5 w-full border border-input bg-white px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent"
          />
        </label>
        <label className="block text-xs font-medium text-foreground/90">
          Read Time (auto if blank)
          <input
            type="text"
            value={draft.readTime}
            onChange={(event) =>
              onDraftChange((prev) => ({ ...prev, readTime: event.target.value }))
            }
            placeholder={estimateReadTime(draft.contentHtml)}
            className="mt-1.5 w-full border border-input bg-white px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent"
          />
        </label>
      </div>

      <BlogCoverSection
        draft={draft}
        uploadingCover={uploadingCover}
        coverUploadRef={coverUploadRef}
        onCoverUpload={onCoverUpload}
        onDraftChange={onDraftChange}
      />

      <label className="block text-xs font-medium text-foreground/90">
        Short Summary / Excerpt *
        <textarea
          rows={2}
          required
          value={draft.excerpt}
          onChange={(event) => onDraftChange((prev) => ({ ...prev, excerpt: event.target.value }))}
          placeholder="Brief introduction displayed on the blog listing page..."
          className="mt-1.5 w-full border border-input bg-white px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent"
        />
      </label>

      <div>
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-foreground/90">
            Detailed Story Content (Rich Text + Inline Images) *
          </span>
          <span className="text-[11px] text-muted-foreground">
            Use <strong>Add detail image</strong> in toolbar to embed photos inside the article body
          </span>
        </div>
        <RichTextEditor
          value={draft.contentHtml}
          onChange={(html) => onDraftChange((prev) => ({ ...prev, contentHtml: html }))}
          sessionKey={editorSessionKey}
        />
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-5">
        <button
          type="button"
          onClick={onClose}
          className="border border-input bg-white px-5 py-2.5 text-xs font-medium text-muted-foreground hover:border-primary"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="bg-accent px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-accent/90 disabled:opacity-50"
        >
          {submitting ? "Saving..." : mode === "edit" ? "Save changes" : "Publish story"}
        </button>
      </div>
    </form>
  );
}
