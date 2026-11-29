"use client";

import type { ChangeEvent, RefObject } from "react";
import {
  Bold,
  Code2,
  Eye,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Pilcrow,
  Quote,
  RemoveFormatting,
  Underline,
  Upload,
  X,
} from "lucide-react";
import { AVAILABLE_BLOG_IMAGES } from "@/src/lib/store/blog";

export type ActivePanel = "none" | "image" | "link";

const BTN_CLASS =
  "inline-flex h-8 min-w-8 items-center justify-center border border-transparent px-1.5 text-xs text-foreground/90 transition hover:border-border hover:bg-white hover:text-primary";

export function RichTextToolbar({
  mode,
  panel,
  hideImageOption,
  onSetMode,
  onRunCommand,
  onInsertHtml,
  onTogglePanel,
}: {
  mode: "visual" | "html";
  panel: ActivePanel;
  hideImageOption: boolean;
  onSetMode: (mode: "visual" | "html") => void;
  onRunCommand: (command: string, commandValue?: string) => void;
  onInsertHtml: (snippet: string) => void;
  onTogglePanel: (target: ActivePanel) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-background px-2.5 py-2">
      <div className="flex flex-wrap items-center gap-0.5">
        <button
          type="button"
          disabled={mode !== "visual"}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onRunCommand("formatBlock", "p")}
          title="Paragraph"
          aria-label="Paragraph"
          className={`${BTN_CLASS} disabled:opacity-40`}
        >
          <Pilcrow size={14} />
        </button>
        <button
          type="button"
          disabled={mode !== "visual"}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onRunCommand("formatBlock", "h2")}
          title="Heading 2"
          aria-label="Heading 2"
          className={`${BTN_CLASS} disabled:opacity-40`}
        >
          <Heading2 size={15} />
        </button>
        <button
          type="button"
          disabled={mode !== "visual"}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onRunCommand("formatBlock", "h3")}
          title="Heading 3"
          aria-label="Heading 3"
          className={`${BTN_CLASS} disabled:opacity-40`}
        >
          <Heading3 size={15} />
        </button>

        <span className="mx-1 h-4 w-px bg-border" aria-hidden="true" />

        <button
          type="button"
          disabled={mode !== "visual"}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onRunCommand("bold")}
          title="Bold"
          aria-label="Bold"
          className={`${BTN_CLASS} disabled:opacity-40`}
        >
          <Bold size={14} />
        </button>
        <button
          type="button"
          disabled={mode !== "visual"}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onRunCommand("italic")}
          title="Italic"
          aria-label="Italic"
          className={`${BTN_CLASS} disabled:opacity-40`}
        >
          <Italic size={14} />
        </button>
        <button
          type="button"
          disabled={mode !== "visual"}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onRunCommand("underline")}
          title="Underline"
          aria-label="Underline"
          className={`${BTN_CLASS} disabled:opacity-40`}
        >
          <Underline size={14} />
        </button>

        <span className="mx-1 h-4 w-px bg-border" aria-hidden="true" />

        <button
          type="button"
          disabled={mode !== "visual"}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onRunCommand("insertUnorderedList")}
          title="Bullet list"
          aria-label="Bullet list"
          className={`${BTN_CLASS} disabled:opacity-40`}
        >
          <List size={15} />
        </button>
        <button
          type="button"
          disabled={mode !== "visual"}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onRunCommand("insertOrderedList")}
          title="Numbered list"
          aria-label="Numbered list"
          className={`${BTN_CLASS} disabled:opacity-40`}
        >
          <ListOrdered size={15} />
        </button>
        <button
          type="button"
          disabled={mode !== "visual"}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onRunCommand("formatBlock", "blockquote")}
          title="Blockquote"
          aria-label="Blockquote"
          className={`${BTN_CLASS} disabled:opacity-40`}
        >
          <Quote size={14} />
        </button>
        <button
          type="button"
          disabled={mode !== "visual"}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onInsertHtml("<hr /><p><br /></p>")}
          title="Divider line"
          aria-label="Divider line"
          className={`${BTN_CLASS} disabled:opacity-40`}
        >
          <Minus size={14} />
        </button>

        <span className="mx-1 h-4 w-px bg-border" aria-hidden="true" />

        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onTogglePanel("link")}
          title="Insert link"
          aria-label="Insert link"
          className={`${BTN_CLASS} ${panel === "link" ? "border-accent bg-white text-accent" : ""}`}
        >
          <Link2 size={14} />
        </button>

        {!hideImageOption && (
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onTogglePanel("image")}
            className={`inline-flex h-8 items-center gap-1.5 border px-2.5 text-[11px] font-medium transition ${
              panel === "image"
                ? "border-accent bg-accent text-white"
                : "border-input bg-white text-primary hover:border-accent"
            }`}
          >
            <ImagePlus size={14} /> Add detail image
          </button>
        )}

        <button
          type="button"
          disabled={mode !== "visual"}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onRunCommand("removeFormat")}
          title="Clear formatting"
          aria-label="Clear formatting"
          className={`${BTN_CLASS} disabled:opacity-40`}
        >
          <RemoveFormatting size={14} />
        </button>
      </div>

      <div className="flex items-center border border-border bg-white p-0.5 text-[10px] font-semibold uppercase tracking-[0.12em]">
        <button
          type="button"
          onClick={() => onSetMode("visual")}
          className={`inline-flex items-center gap-1 px-2.5 py-1 transition ${
            mode === "visual" ? "bg-primary text-white" : "text-muted-foreground hover:text-primary"
          }`}
        >
          <Eye size={12} /> Visual
        </button>
        <button
          type="button"
          onClick={() => onSetMode("html")}
          className={`inline-flex items-center gap-1 px-2.5 py-1 transition ${
            mode === "html" ? "bg-primary text-white" : "text-muted-foreground hover:text-primary"
          }`}
        >
          <Code2 size={12} /> HTML
        </button>
      </div>
    </div>
  );
}

export function RichTextImagePanel({
  imageUrl,
  imageAlt,
  imageCaption,
  uploadingImage,
  imageError,
  fileInputRef,
  onImageUrlChange,
  onImageAltChange,
  onImageCaptionChange,
  onUploadFile,
  onInsert,
  onClose,
}: {
  imageUrl: string;
  imageAlt: string;
  imageCaption: string;
  uploadingImage: boolean;
  imageError: string;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onImageUrlChange: (val: string) => void;
  onImageAltChange: (val: string) => void;
  onImageCaptionChange: (val: string) => void;
  onUploadFile: (e: ChangeEvent<HTMLInputElement>) => void;
  onInsert: () => void;
  onClose: () => void;
}) {
  return (
    <div className="border-b border-border bg-popover p-3.5">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
          Insert image inside blog content
        </p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close image panel"
          className="p-1 text-muted-foreground hover:text-primary"
        >
          <X size={14} />
        </button>
      </div>

      <div className="mb-3 flex flex-wrap gap-1.5">
        {AVAILABLE_BLOG_IMAGES.map((preset) => (
          <button
            key={preset.value}
            type="button"
            onClick={() => onImageUrlChange(preset.value)}
            className={`border px-2.5 py-1 text-[11px] transition ${
              imageUrl === preset.value
                ? "border-accent bg-accent/10 font-medium text-accent"
                : "border-input bg-white text-muted-foreground hover:border-primary"
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
        <input
          type="text"
          aria-label="Detail image URL"
          value={imageUrl}
          onChange={(event) => onImageUrlChange(event.target.value)}
          placeholder="Paste image URL (https://... or /products/...)"
          className="w-full border border-input bg-white px-3 py-2 text-xs text-foreground outline-none focus:border-accent"
        />
        <div>
          <input
            ref={fileInputRef}
            type="file"
            aria-label="Upload detail image"
            accept="image/png,image/jpeg,image/webp,image/avif"
            onChange={onUploadFile}
            className="sr-only"
          />
          <button
            type="button"
            disabled={uploadingImage}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex h-full w-full items-center justify-center gap-1.5 border border-primary bg-white px-3 py-2 text-[11px] font-medium text-primary transition hover:bg-primary hover:text-white disabled:opacity-50"
          >
            <Upload size={13} />
            {uploadingImage ? "Uploading..." : "Upload image"}
          </button>
        </div>
      </div>

      <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
        <input
          type="text"
          aria-label="Image alt text"
          value={imageAlt}
          onChange={(event) => onImageAltChange(event.target.value)}
          placeholder="Image alt text (for SEO & accessibility)"
          className="border border-input bg-white px-3 py-2 text-xs text-foreground outline-none focus:border-accent"
        />
        <input
          type="text"
          aria-label="Optional image caption"
          value={imageCaption}
          onChange={(event) => onImageCaptionChange(event.target.value)}
          placeholder="Optional image caption"
          className="border border-input bg-white px-3 py-2 text-xs text-foreground outline-none focus:border-accent"
        />
      </div>

      {imageError && <p className="mt-2 text-xs text-accent">{imageError}</p>}

      <div className="mt-3 flex items-center justify-between gap-3">
        {imageUrl ? (
          <div className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl}
              alt="Preview"
              className="size-10 border border-input bg-secondary object-cover"
            />
            <span className="max-w-[200px] truncate text-[11px] text-muted-foreground">
              Ready to insert
            </span>
          </div>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={onInsert}
          className="bg-primary px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-primary/90"
        >
          Insert into content
        </button>
      </div>
    </div>
  );
}

export function RichTextLinkPanel({
  linkLabel,
  linkUrl,
  onLinkLabelChange,
  onLinkUrlChange,
  onInsert,
  onClose,
}: {
  linkLabel: string;
  linkUrl: string;
  onLinkLabelChange: (val: string) => void;
  onLinkUrlChange: (val: string) => void;
  onInsert: () => void;
  onClose: () => void;
}) {
  return (
    <div className="border-b border-border bg-popover p-3.5">
      <div className="mb-2.5 flex items-center justify-between">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
          Insert link
        </p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close link panel"
          className="p-1 text-muted-foreground hover:text-primary"
        >
          <X size={14} />
        </button>
      </div>
      <div className="grid gap-2.5 sm:grid-cols-[1fr_1fr_auto]">
        <input
          type="text"
          aria-label="Link text"
          value={linkLabel}
          onChange={(event) => onLinkLabelChange(event.target.value)}
          placeholder="Link text (optional if text selected)"
          className="border border-input bg-white px-3 py-2 text-xs text-foreground outline-none focus:border-accent"
        />
        <input
          type="text"
          aria-label="Link URL"
          value={linkUrl}
          onChange={(event) => onLinkUrlChange(event.target.value)}
          placeholder="/collection or https://..."
          className="border border-input bg-white px-3 py-2 text-xs text-foreground outline-none focus:border-accent"
        />
        <button
          type="button"
          onClick={onInsert}
          className="bg-primary px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white"
        >
          Apply link
        </button>
      </div>
    </div>
  );
}
