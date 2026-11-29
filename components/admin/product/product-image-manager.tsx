"use client";

import type { ChangeEvent, RefObject } from "react";
import { AlertCircle, Check, Star, Upload, X } from "lucide-react";
import { BlogCoverImage } from "@/components/storefront/blog-cover-image";
import { MAX_PRODUCT_IMAGES } from "@/components/admin/product/product-types";

export function ProductImageManager({
  images,
  coverImage,
  uploadingImages,
  imageError,
  fileInputRef,
  onUploadImages,
  onDismissError,
  onRemoveImage,
  onSetCover,
}: {
  images: string[];
  coverImage: string;
  uploadingImages: boolean;
  imageError: string;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onUploadImages: (event: ChangeEvent<HTMLInputElement>) => void;
  onDismissError: () => void;
  onRemoveImage: (url: string) => void;
  onSetCover: (url: string) => void;
}) {
  return (
    <div className="border border-border bg-background p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-primary">
            Product Images ({images.length}/{MAX_PRODUCT_IMAGES})
          </p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            Upload up to 4 images and select which one is the cover image.
          </p>
        </div>
        <div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            aria-label="Upload product images"
            accept="image/png,image/jpeg,image/webp,image/avif"
            onChange={onUploadImages}
            className="sr-only"
          />
          <button
            type="button"
            disabled={uploadingImages || images.length >= MAX_PRODUCT_IMAGES}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 border border-primary bg-white px-3 py-2 text-xs font-medium text-primary transition hover:bg-primary hover:text-white disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Upload size={13} />
            {uploadingImages
              ? "Uploading..."
              : images.length >= MAX_PRODUCT_IMAGES
                ? "Max 4 reached"
                : "Upload images"}
          </button>
        </div>
      </div>

      {imageError && (
        <div className="mt-3 flex items-start gap-2.5 rounded-sm border border-red-200 bg-red-50 p-3 text-xs text-red-800 animate-in fade-in">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <div className="flex-1">
            <p className="font-semibold text-red-900">Image Validation Error</p>
            <p className="mt-0.5 text-red-700 leading-relaxed">{imageError}</p>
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

      {images.length > 0 ? (
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {images.map((imgUrl, index) => {
            const isCover = coverImage === imgUrl;
            return (
              <div
                key={imgUrl}
                className={`flex flex-col overflow-hidden border bg-white ${
                  isCover ? "border-accent ring-1 ring-accent" : "border-input"
                }`}
              >
                <div className="relative aspect-[3/4] bg-secondary">
                  <BlogCoverImage
                    src={imgUrl}
                    alt={`Product preview ${index + 1}`}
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
                    onClick={() => onRemoveImage(imgUrl)}
                    aria-label={`Remove image ${index + 1}`}
                    className="absolute right-1.5 top-1.5 flex size-6 items-center justify-center rounded-full bg-white/95 text-primary shadow-sm transition hover:bg-accent hover:text-white"
                  >
                    <X size={12} />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onSetCover(imgUrl)}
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
            Click to upload product photos (1 to 4 images)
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
