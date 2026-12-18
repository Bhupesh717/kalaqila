"use client";

import type { ChangeEvent, RefObject } from "react";
import { AlertCircle, Check, Palette, Star, Upload, X } from "lucide-react";
import { BlogCoverImage } from "@/components/storefront/blog-cover-image";
import { MAX_PRODUCT_IMAGES } from "@/components/admin/product/product-types";
import {
  findColorImagesEntry,
  type ProductColorOption,
} from "@/src/lib/store/catalog";

export function ProductImageManager({
  images,
  coverImage,
  colorImages,
  colorOptions,
  activeColor,
  uploadingImages,
  imageError,
  fileInputRef,
  onSelectColor,
  onUploadImages,
  onDismissError,
  onRemoveImage,
  onSetCover,
  onCopyGeneralToColor,
}: {
  images: string[];
  coverImage: string;
  colorImages: Record<string, string[]>;
  colorOptions: ProductColorOption[];
  activeColor: string;
  uploadingImages: boolean;
  imageError: string;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onSelectColor: (color: string) => void;
  onUploadImages: (event: ChangeEvent<HTMLInputElement>, targetColor?: string) => void;
  onDismissError: () => void;
  onRemoveImage: (url: string, targetColor?: string) => void;
  onSetCover: (url: string, targetColor?: string) => void;
  onCopyGeneralToColor?: (targetColor: string) => void;
}) {
  const hasColorTabs = colorOptions.length > 0;
  const isGeneralTab = !hasColorTabs || activeColor === "__general__";
  const resolvedColor = isGeneralTab
    ? null
    : (colorOptions.find((c) => c.name.toLowerCase() === activeColor.toLowerCase())?.name ??
      colorOptions[0]?.name ??
      null);

  const displayedImages = resolvedColor
    ? findColorImagesEntry(colorImages, resolvedColor)
    : images;
  const displayedCover = resolvedColor ? (displayedImages[0] ?? "") : coverImage;
  const activeScopeLabel = resolvedColor ? `${resolvedColor} Images` : "Product Images";

  return (
    <div className="border border-border bg-background p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-primary">
            {activeScopeLabel} ({displayedImages.length}/{MAX_PRODUCT_IMAGES})
          </p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            {hasColorTabs
              ? "Upload up to 4 images per color and pick each color's cover image."
              : "Upload up to 4 images and select which one is the cover image. Add variant colors above for color-wise galleries."}
          </p>
        </div>
        <div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            aria-label={`Upload ${activeScopeLabel}`}
            accept="image/png,image/jpeg,image/webp,image/avif"
            onChange={(event) => onUploadImages(event, resolvedColor ?? "__general__")}
            className="sr-only"
          />
          <button
            type="button"
            disabled={uploadingImages || displayedImages.length >= MAX_PRODUCT_IMAGES}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 border border-primary bg-white px-3 py-2 text-xs font-medium text-primary transition hover:bg-primary hover:text-white disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Upload size={13} />
            {uploadingImages
              ? "Uploading..."
              : displayedImages.length >= MAX_PRODUCT_IMAGES
                ? "Max 4 reached"
                : resolvedColor
                  ? `Upload for ${resolvedColor}`
                  : "Upload images"}
          </button>
        </div>
      </div>

      {hasColorTabs && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-border/70 pt-3">
          <span className="mr-1 inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            <Palette size={12} className="text-accent" />
            Color Galleries:
          </span>
          {colorOptions.map((col) => {
            const count = findColorImagesEntry(colorImages, col.name).length;
            const isActive = resolvedColor?.toLowerCase() === col.name.toLowerCase();
            return (
              <button
                key={`img-tab-${col.name}`}
                type="button"
                onClick={() => onSelectColor(col.name)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                  isActive
                    ? "border-accent bg-accent text-white shadow-xs"
                    : "border-border bg-white text-primary hover:border-accent"
                }`}
              >
                {col.colorCode && (
                  <span
                    className="size-2.5 shrink-0 rounded-full border border-black/20"
                    style={{ backgroundColor: col.colorCode }}
                  />
                )}
                <span>{col.name}</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] font-semibold ${
                    isActive
                      ? "bg-white/20 text-white"
                      : count > 0
                        ? "bg-accent/10 text-accent"
                        : "bg-secondary text-muted-foreground"
                  }`}
                >
                  {count}/{MAX_PRODUCT_IMAGES}
                </span>
              </button>
            );
          })}

          {images.length > 0 && (
            <button
              type="button"
              onClick={() => onSelectColor("__general__")}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                isGeneralTab
                  ? "border-primary bg-primary text-white"
                  : "border-border bg-white text-muted-foreground hover:border-primary"
              }`}
            >
              <span>General ({images.length})</span>
            </button>
          )}
        </div>
      )}

      {isGeneralTab && hasColorTabs && images.length > 0 && onCopyGeneralToColor && (
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-900">
          <span>Move these general images directly into a color gallery:</span>
          <div className="flex flex-wrap gap-1.5">
            {colorOptions.map((col) => (
              <button
                key={`move-gen-${col.name}`}
                type="button"
                onClick={() => onCopyGeneralToColor(col.name)}
                className="border border-amber-400 bg-white px-2 py-0.5 text-[10px] font-semibold text-amber-900 hover:bg-amber-100"
              >
                Move to {col.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {imageError && (
        <div className="mt-3 flex items-start gap-2.5 rounded-sm border border-red-200 bg-red-50 p-3 text-xs text-red-800 animate-in fade-in">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <div className="flex-1">
            <p className="font-semibold text-red-900">Image Validation Error</p>
            <p className="mt-0.5 leading-relaxed text-red-700">{imageError}</p>
          </div>
          <button
            type="button"
            onClick={onDismissError}
            className="text-red-400 hover:text-red-700"
            aria-label="Dismiss error"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {displayedImages.length > 0 ? (
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {displayedImages.map((imgUrl, index) => {
            const isCover = displayedCover === imgUrl;
            return (
              <div
                key={`${resolvedColor ?? "general"}-${imgUrl}`}
                className={`flex flex-col overflow-hidden border bg-white ${
                  isCover ? "border-accent ring-1 ring-accent" : "border-input"
                }`}
              >
                <div className="relative aspect-[3/4] bg-secondary">
                  <BlogCoverImage
                    src={imgUrl}
                    alt={`${resolvedColor ? `${resolvedColor} ` : ""}preview ${index + 1}`}
                    sizes="140px"
                    className="object-cover"
                  />
                  {isCover && (
                    <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 bg-accent px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-white">
                      <Star size={9} fill="currentColor" />
                      Cover
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => onRemoveImage(imgUrl, resolvedColor ?? "__general__")}
                    aria-label={`Remove image ${index + 1}`}
                    className="absolute right-1.5 top-1.5 flex size-6 items-center justify-center rounded-full bg-white/95 text-primary shadow-sm transition hover:bg-accent hover:text-white"
                  >
                    <X size={12} />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onSetCover(imgUrl, resolvedColor ?? "__general__")}
                  className={`flex items-center justify-center gap-1 py-1.5 text-[10px] font-semibold uppercase tracking-wider transition ${
                    isCover
                      ? "bg-primary text-white"
                      : "bg-background text-muted-foreground hover:bg-secondary hover:text-primary"
                  }`}
                >
                  {isCover ? (
                    <>
                      <Check size={11} /> Cover image
                    </>
                  ) : (
                    "Set as cover"
                  )}
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="mt-3 flex w-full flex-col items-center justify-center gap-1.5 border border-dashed border-input bg-white px-4 py-7 text-center text-xs text-muted-foreground transition hover:border-accent hover:text-primary"
        >
          <Upload size={18} className="text-accent" />
          <span className="font-medium text-primary">
            {resolvedColor
              ? `Click to upload ${resolvedColor} photos (1 to 4 images)`
              : "Click to upload product photos (1 to 4 images)"}
          </span>
          <span className="text-[11px] text-muted-foreground">
            Recommended portrait ratio: 3:4 or 4:5 (e.g. 900×1200px) · Max 5 MB per image · PNG, JPG,
            WEBP or AVIF
          </span>
        </button>
      )}
    </div>
  );
}
