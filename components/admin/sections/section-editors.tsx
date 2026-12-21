"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { AlertCircle, Check, Film, Image as ImageIcon, Trash2, Upload, X } from "lucide-react";
import { sectionApiService } from "@/src/lib/api/services/section-service";
import {
  readImageDimensions,
  readVideoDimensions,
} from "@/src/lib/utils/image-dimensions";

const VALID_VIDEO_MIMES = new Set([
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "video/x-m4v",
]);
const VALID_IMAGE_MIMES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "image/avif",
]);

const MAX_VIDEO_BYTES = 30 * 1024 * 1024; // 30 MB
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

// Showcase container is exact 16:9 (1.78). Keep uploads tightly within 16:9 so nothing gets cropped.
const MIN_RATIO = 1.6;
const MAX_RATIO = 1.95;
const MIN_WIDTH = 960;
const MIN_HEIGHT = 540;

async function validateShowcaseMedia(
  file: File,
  mediaKind: "video" | "image",
): Promise<string | null> {
  const isVideo = mediaKind === "video";
  const label = isVideo ? "Video" : "Poster image";

  if (isVideo) {
    const okType =
      VALID_VIDEO_MIMES.has(file.type.toLowerCase()) ||
      /\.(mp4|webm|mov|m4v)$/i.test(file.name);
    if (!okType) {
      return "Invalid video format. Only MP4, WEBM, MOV, and M4V files are allowed.";
    }
    if (file.size > MAX_VIDEO_BYTES) {
      return `Video size is ${(file.size / (1024 * 1024)).toFixed(2)} MB. Maximum allowed size is 30 MB.`;
    }
  } else {
    const okType =
      VALID_IMAGE_MIMES.has(file.type.toLowerCase()) ||
      /\.(png|jpe?g|webp|avif)$/i.test(file.name);
    if (!okType) {
      return "Invalid image format. Only PNG, JPG, WEBP, and AVIF images are allowed.";
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return `Image size is ${(file.size / (1024 * 1024)).toFixed(2)} MB. Maximum allowed size is 5 MB.`;
    }
  }

  try {
    const { width, height } = isVideo
      ? await readVideoDimensions(file)
      : await readImageDimensions(file);

    if (!width || !height) {
      return `Could not read ${label.toLowerCase()} dimensions. Please select a valid 16:9 file.`;
    }

    const ratio = width / height;
    if (ratio < MIN_RATIO || ratio > MAX_RATIO) {
      const orientation =
        width < height
          ? "Portrait / Vertical"
          : ratio < MIN_RATIO
            ? "Square / Too tall"
            : "Ultra-wide";
      return `Invalid aspect ratio! ${label} must be 16:9 widescreen (recommended: 1920×1080px or 1280×720px) so it does not get cropped. Selected file is ${width}×${height}px (${orientation}, ratio ${ratio.toFixed(2)}:1).`;
    }

    if (width < MIN_WIDTH || height < MIN_HEIGHT) {
      return `${label} resolution is too low (${width}×${height}px). Minimum required is ${MIN_WIDTH}×${MIN_HEIGHT}px (recommended: 1920×1080px or 1280×720px).`;
    }
  } catch {
    return `Could not read ${label.toLowerCase()} dimensions. Please make sure it is a valid ${isVideo ? "MP4/WEBM/MOV/M4V video" : "PNG/JPG/WEBP/AVIF image"}.`;
  }

  return null;
}

function MediaUploadInput({
  id,
  label,
  value,
  accept,
  mediaKind,
  placeholder,
  hint,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  accept: string;
  mediaKind: "video" | "image";
  placeholder: string;
  hint: string;
  onChange: (url: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [uploadedOk, setUploadedOk] = useState(false);

  async function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setError("");
    setUploadedOk(false);

    const validationError = await validateShowcaseMedia(file, mediaKind);
    if (validationError) {
      setError(validationError);
      return;
    }

    setUploading(true);
    try {
      const result = await sectionApiService.uploadMedia(file);
      onChange(result.url);
      setUploadedOk(true);
      window.setTimeout(() => setUploadedOk(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload file.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-medium text-primary">
          {label}
        </label>
        <div className="flex items-center gap-1.5">
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            onChange={handleFileSelect}
            className="sr-only"
          />
          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="inline-flex items-center gap-1 border border-border bg-white px-2.5 py-1.5 text-[11px] text-muted-foreground transition hover:border-red-300 hover:text-red-600"
              title="Clear"
            >
              <Trash2 size={12} /> Clear
            </button>
          )}
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 border border-primary bg-white px-3 py-1.5 text-[11px] font-medium text-primary transition hover:bg-primary hover:text-white disabled:opacity-50"
          >
            {uploadedOk ? (
              <>
                <Check size={12} /> Uploaded
              </>
            ) : (
              <>
                <Upload size={12} />
                {uploading
                  ? "Uploading..."
                  : mediaKind === "video"
                    ? "Upload video"
                    : "Upload poster"}
              </>
            )}
          </button>
        </div>
      </div>

      <div className="relative flex items-center">
        <span className="pointer-events-none absolute left-3 text-muted-foreground">
          {mediaKind === "video" ? <Film size={14} /> : <ImageIcon size={14} />}
        </span>
        <input
          id={id}
          type="text"
          value={value}
          onChange={(e) => {
            setError("");
            onChange(e.target.value);
          }}
          placeholder={placeholder}
          className="w-full border border-input bg-white py-2.5 pl-9 pr-3 font-mono text-xs text-foreground outline-none focus:border-accent"
        />
      </div>

      <p className="text-[11px] text-muted-foreground">{hint}</p>

      {error && (
        <div className="flex items-start gap-2 border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          <AlertCircle size={14} className="mt-0.5 shrink-0 text-red-600" />
          <div className="flex-1">
            <p className="font-semibold text-red-900">Upload Validation Error</p>
            <p className="mt-0.5 leading-relaxed">{error}</p>
          </div>
          <button type="button" onClick={() => setError("")} aria-label="Dismiss error">
            <X size={13} />
          </button>
        </div>
      )}
    </div>
  );
}

/** Simple 2-field editor for video showcase sections: Video + Poster. */
export function VideoSectionEditor({
  idPrefix,
  config,
  onChange,
}: {
  idPrefix: string;
  config: Record<string, unknown>;
  onChange: (next: Record<string, unknown>) => void;
}) {
  const videoUrl = typeof config.videoUrl === "string" ? config.videoUrl : "";
  const posterUrl = typeof config.posterUrl === "string" ? config.posterUrl : "";

  return (
    <div className="space-y-5">
      <MediaUploadInput
        id={`${idPrefix}-video-url`}
        label="Video *"
        value={videoUrl}
        accept="video/mp4,video/webm,video/quicktime,video/x-m4v"
        mediaKind="video"
        placeholder="/kalaqila.mp4 or https://..."
        hint="Required: 16:9 widescreen (min 960×540px, recommended 1920×1080px or 1280×720px) · MP4, WEBM, MOV, M4V · Max 30 MB"
        onChange={(url) => onChange({ ...config, videoUrl: url })}
      />

      <MediaUploadInput
        id={`${idPrefix}-poster-url`}
        label="Poster Image"
        value={posterUrl}
        accept="image/png,image/jpeg,image/webp,image/avif"
        mediaKind="image"
        placeholder="/home/home-intro.jpg or https://..."
        hint="Required: 16:9 widescreen (min 960×540px, recommended 1920×1080px or 1280×720px) · PNG, JPG, WEBP, AVIF · Max 5 MB"
        onChange={(url) => onChange({ ...config, posterUrl: url })}
      />
    </div>
  );
}
