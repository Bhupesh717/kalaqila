"use client";

import type { ChangeEvent, RefObject } from "react";
import { Palette, Upload } from "lucide-react";
import { BlogCoverImage } from "@/components/storefront/blog-cover-image";
import type { MasterItem, MasterType } from "@/src/lib/store/masters";
import type { MasterDraft } from "@/components/admin/master/master-validation";

export function MasterColorField({
  colorCode,
  onChange,
}: {
  colorCode?: string;
  onChange: (nextColor: string) => void;
}) {
  return (
    <div className="space-y-2 rounded-xs border border-accent/20 bg-accent/5 p-3.5">
      <div className="flex items-center justify-between">
        <label
          htmlFor="color-picker-box"
          className="text-xs font-semibold text-primary flex items-center gap-1.5"
        >
          <Palette size={14} className="text-accent" />
          Visual Color Box (Color Picker) &amp; Hex Code *
        </label>
        <span
          className="size-4 rounded-full border border-black/20 shadow-xs"
          style={{ backgroundColor: colorCode || "#800020" }}
        />
      </div>
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <input
            id="color-picker-box"
            type="color"
            value={colorCode || "#800020"}
            onChange={(event) => onChange(event.target.value)}
            className="h-11 w-14 cursor-pointer rounded-xs border-2 border-border bg-white p-1 shadow-sm transition hover:scale-105"
          />
          <span className="text-[11px] font-medium text-muted-foreground">Click box to pick</span>
        </div>
        <input
          type="text"
          required
          aria-label="Color hex code"
          value={colorCode || ""}
          onChange={(event) => onChange(event.target.value)}
          placeholder="#800020"
          className="flex-1 border border-input bg-white px-3 py-2.5 text-sm font-mono text-foreground outline-none focus:border-accent"
        />
      </div>
    </div>
  );
}

export function MasterCategoryAssociationField({
  type,
  categorySlug,
  parentCategories,
  onChange,
}: {
  type: MasterType;
  categorySlug?: string;
  parentCategories: MasterItem[];
  onChange: (nextVal: string) => void;
}) {
  if (type === "size") {
    return (
      <label className="block text-xs font-medium text-foreground/90">
        <span>Size / Variant Group</span>
        <select
          value={categorySlug || "textile"}
          onChange={(event) => onChange(event.target.value)}
          className="mt-1.5 w-full border border-input bg-white px-3 py-2.5 text-xs text-foreground outline-none focus:border-accent"
        >
          <option value="textile">Textile &amp; Apparel (e.g. S, M, L, XL, 2m Cut, 5m Cut...)</option>
          <option value="handicraft">Handicraft &amp; Decor (e.g. Small (8 in), Medium (12 in), Standard...)</option>
          <option value="export">E-Commerce &amp; Export Packs (e.g. Pack of 10, Pack of 25, Pack of 50...)</option>
          <option value="it">IT Plans &amp; Tiers (e.g. Starter, Growth, Enterprise)</option>
        </select>
      </label>
    );
  }

  if (type === "subcategory") {
    return (
      <label className="block text-xs font-medium text-foreground/90">
        <span>Parent Category</span>
        <select
          value={categorySlug || ""}
          onChange={(event) => onChange(event.target.value)}
          className="mt-1.5 w-full border border-input bg-white px-3 py-2.5 text-xs text-foreground outline-none focus:border-accent"
        >
          <option value="">Select Parent Category (e.g. Textile, Handicraft, Export, IT)</option>
          {parentCategories.map((cat) => (
            <option key={cat.slug} value={cat.slug}>
              {cat.name} ({cat.slug})
            </option>
          ))}
        </select>
      </label>
    );
  }

  return null;
}

export function MasterImageField({
  type,
  draft,
  uploadingImage,
  imageInputRef,
  onImageUpload,
  onImageUrlChange,
}: {
  type: MasterType;
  draft: MasterDraft;
  uploadingImage: boolean;
  imageInputRef: RefObject<HTMLInputElement | null>;
  onImageUpload: (event: ChangeEvent<HTMLInputElement>) => void;
  onImageUrlChange: (url: string) => void;
}) {
  return (
    <div className="border border-border bg-background p-3.5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <span className="text-xs font-medium text-foreground/90">
            Category Cover Image {type === "category" ? "*" : ""}
          </span>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            Recommended ratio: 4:5 (e.g. 800×1000px) · Max 5 MB
          </p>
        </div>
        <div>
          <input
            ref={imageInputRef}
            type="file"
            aria-label="Upload category image"
            accept="image/png,image/jpeg,image/webp,image/avif"
            onChange={onImageUpload}
            className="sr-only"
          />
          <button
            type="button"
            disabled={uploadingImage}
            onClick={() => imageInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 border border-primary bg-white px-2.5 py-1.5 text-[11px] font-medium text-primary transition hover:bg-primary hover:text-white disabled:opacity-50"
          >
            <Upload size={12} />
            {uploadingImage ? "Uploading..." : "Upload image"}
          </button>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <div className="relative size-14 shrink-0 overflow-hidden border border-input bg-secondary">
          <BlogCoverImage
            src={draft.image}
            alt={draft.name || "Category image"}
            sizes="56px"
            className="object-cover"
          />
        </div>
        <input
          type="text"
          aria-label="Category cover image URL"
          value={draft.image}
          onChange={(event) => onImageUrlChange(event.target.value)}
          placeholder="Paste image URL or click Upload"
          className="w-full border border-input bg-white px-3 py-2 text-xs text-foreground outline-none focus:border-accent"
        />
      </div>
    </div>
  );
}
