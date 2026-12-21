"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { AlertCircle, Check, Film, Image as ImageIcon, Trash2, Upload, X } from "lucide-react";
import { sectionApiService } from "@/src/lib/api/services/section-service";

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
        <div className="flex items-start gap-2 border border-red-200 bg-red-50 p-2.5 text-xs text-red-700">
          <AlertCircle size={14} className="mt-0.5 shrink-0 text-red-600" />
          <span className="flex-1">{error}</span>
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
        hint="MP4, WEBM, MOV, M4V (max 30 MB)"
        onChange={(url) => onChange({ ...config, videoUrl: url })}
      />

      <MediaUploadInput
        id={`${idPrefix}-poster-url`}
        label="Poster Image"
        value={posterUrl}
        accept="image/png,image/jpeg,image/webp,image/avif"
        mediaKind="image"
        placeholder="/home/home-intro.jpg or https://..."
        hint="PNG, JPG, WEBP, AVIF (max 5 MB)"
        onChange={(url) => onChange({ ...config, posterUrl: url })}
      />
    </div>
  );
}
