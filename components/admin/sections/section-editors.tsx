"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { AlertCircle, Check, Film, Image as ImageIcon, Trash2, Upload, X } from "lucide-react";
import { sectionApiService } from "@/src/lib/api/services/section-service";

function SectionToggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`flex items-start justify-between gap-3 border p-3 text-left transition ${
        checked ? "border-accent/50 bg-accent/5" : "border-border bg-white hover:border-primary/40"
      }`}
    >
      <div>
        <span className="block text-xs font-medium text-primary">{label}</span>
        {hint && <span className="mt-0.5 block text-[11px] text-muted-foreground">{hint}</span>}
      </div>
      <span
        className={`mt-0.5 flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition ${
          checked ? "bg-accent" : "bg-stone-300"
        }`}
      >
        <span
          className={`size-4 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-4" : "translate-x-0"
          }`}
        />
      </span>
    </button>
  );
}

function MediaUploadInput({
  id,
  label,
  hint,
  value,
  accept,
  mediaKind,
  placeholder,
  onChange,
}: {
  id: string;
  label: string;
  hint?: string;
  value: string;
  accept: string;
  mediaKind: "video" | "image";
  placeholder: string;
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
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-medium text-stone-700">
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
              title="Clear URL"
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
                    : "Upload image"}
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

      {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}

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

/** Tailored editor for video showcase sections (like Home Showcase Video). */
export function VideoSectionEditor({
  config,
  onChange,
}: {
  config: Record<string, unknown>;
  onChange: (next: Record<string, unknown>) => void;
}) {
  const videoUrl = typeof config.videoUrl === "string" ? config.videoUrl : "";
  const posterUrl = typeof config.posterUrl === "string" ? config.posterUrl : "";
  const ariaLabel = typeof config.ariaLabel === "string" ? config.ariaLabel : "";
  const heading = typeof config.heading === "string" ? config.heading : "";
  const subheading = typeof config.subheading === "string" ? config.subheading : "";
  const linkUrl = typeof config.linkUrl === "string" ? config.linkUrl : "";
  const autoPlay = config.autoPlay !== false;
  const muted = config.muted !== false;
  const loop = config.loop !== false;
  const showControls = config.showControls === true;

  const setField = (key: string, val: unknown) => onChange({ ...config, [key]: val });

  return (
    <div className="space-y-6">
      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Live Preview
          </span>
          {videoUrl && (
            <span className="font-mono text-[10px] text-muted-foreground truncate max-w-xs">
              {videoUrl}
            </span>
          )}
        </div>
        <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-border bg-secondary">
          {videoUrl ? (
            <video
              key={`${videoUrl}::${posterUrl}`}
              src={videoUrl}
              poster={posterUrl || undefined}
              controls
              muted={muted}
              loop={loop}
              playsInline
              preload="metadata"
              className="absolute inset-0 size-full object-cover"
            />
          ) : posterUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={posterUrl}
              alt="Poster preview"
              className="absolute inset-0 size-full object-cover"
            />
          ) : (
            <div className="flex size-full flex-col items-center justify-center gap-2 text-muted-foreground">
              <Film size={28} />
              <span className="text-xs">Upload a video or paste a video URL below</span>
            </div>
          )}
          {(heading || subheading) && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-4 pb-10 pt-6">
              {heading && <p className="font-serif text-lg text-white">{heading}</p>}
              {subheading && <p className="text-xs text-white/90">{subheading}</p>}
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-5">
        <MediaUploadInput
          id="sec-video-url"
          label="Video File / URL *"
          value={videoUrl}
          accept="video/mp4,video/webm,video/quicktime,video/x-m4v"
          mediaKind="video"
          placeholder="/kalaqila.mp4 or https://..."
          hint="Supported formats: MP4, WEBM, MOV, M4V (max 30 MB). You can upload directly or paste a CDN/relative URL."
          onChange={(url) => setField("videoUrl", url)}
        />

        <MediaUploadInput
          id="sec-poster-url"
          label="Poster / Thumbnail Image"
          value={posterUrl}
          accept="image/png,image/jpeg,image/webp,image/avif"
          mediaKind="image"
          placeholder="/home/home-intro.jpg or https://..."
          hint="Shown while the video loads. PNG, JPG, WEBP or AVIF (max 5 MB). Recommended 16:9 ratio."
          onChange={(url) => setField("posterUrl", url)}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="sec-video-heading" className="text-xs font-medium text-stone-700">
            Overlay Heading (Optional)
          </label>
          <input
            id="sec-video-heading"
            type="text"
            value={heading}
            onChange={(e) => setField("heading", e.target.value)}
            placeholder="e.g. Festive Edit 2026"
            className="mt-1 w-full border border-input bg-white px-3 py-2.5 text-xs outline-none focus:border-accent"
          />
        </div>
        <div>
          <label htmlFor="sec-video-subheading" className="text-xs font-medium text-stone-700">
            Overlay Subheading (Optional)
          </label>
          <input
            id="sec-video-subheading"
            type="text"
            value={subheading}
            onChange={(e) => setField("subheading", e.target.value)}
            placeholder="e.g. Handcrafted Jaipur block prints"
            className="mt-1 w-full border border-input bg-white px-3 py-2.5 text-xs outline-none focus:border-accent"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="sec-video-link" className="text-xs font-medium text-stone-700">
            Click-through Link URL (Optional)
          </label>
          <input
            id="sec-video-link"
            type="text"
            value={linkUrl}
            onChange={(e) => setField("linkUrl", e.target.value)}
            placeholder="/collection or https://..."
            className="mt-1 w-full border border-input bg-white px-3 py-2.5 font-mono text-xs outline-none focus:border-accent"
          />
        </div>
        <div>
          <label htmlFor="sec-video-aria" className="text-xs font-medium text-stone-700">
            Accessibility Label
          </label>
          <input
            id="sec-video-aria"
            type="text"
            value={ariaLabel}
            onChange={(e) => setField("ariaLabel", e.target.value)}
            placeholder="Kala Qila showcase video"
            className="mt-1 w-full border border-input bg-white px-3 py-2.5 text-xs outline-none focus:border-accent"
          />
        </div>
      </div>

      <div>
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          Playback Behavior
        </p>
        <div className="grid gap-2.5 sm:grid-cols-2">
          <SectionToggle
            label="Auto-play"
            hint="Starts automatically when loaded"
            checked={autoPlay}
            onChange={(val) => setField("autoPlay", val)}
          />
          <SectionToggle
            label="Muted by default"
            hint="Recommended for reliable auto-play"
            checked={muted}
            onChange={(val) => setField("muted", val)}
          />
          <SectionToggle
            label="Loop continuously"
            hint="Replays smoothly after ending"
            checked={loop}
            onChange={(val) => setField("loop", val)}
          />
          <SectionToggle
            label="Show Play / Mute controls"
            hint="Displays compact buttons on bottom-right"
            checked={showControls}
            onChange={(val) => setField("showControls", val)}
          />
        </div>
      </div>
    </div>
  );
}

/** Tailored editor for image/media blocks. */
export function MediaSectionEditor({
  config,
  onChange,
}: {
  config: Record<string, unknown>;
  onChange: (next: Record<string, unknown>) => void;
}) {
  const imageUrl = typeof config.imageUrl === "string" ? config.imageUrl : "";
  const alt = typeof config.alt === "string" ? config.alt : "";
  const heading = typeof config.heading === "string" ? config.heading : "";
  const subheading = typeof config.subheading === "string" ? config.subheading : "";
  const ctaLabel = typeof config.ctaLabel === "string" ? config.ctaLabel : "";
  const linkUrl = typeof config.linkUrl === "string" ? config.linkUrl : "";
  const setField = (key: string, val: unknown) => onChange({ ...config, [key]: val });

  return (
    <div className="space-y-5">
      {imageUrl && (
        <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-border bg-secondary">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imageUrl} alt={alt || heading || "Media preview"} className="size-full object-cover" />
        </div>
      )}
      <MediaUploadInput
        id="sec-media-image"
        label="Image File / URL *"
        value={imageUrl}
        accept="image/png,image/jpeg,image/webp,image/avif"
        mediaKind="image"
        placeholder="/home/... or https://..."
        hint="PNG, JPG, WEBP or AVIF (max 5 MB)."
        onChange={(url) => setField("imageUrl", url)}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="sec-media-heading" className="text-xs font-medium text-stone-700">
            Heading
          </label>
          <input
            id="sec-media-heading"
            type="text"
            value={heading}
            onChange={(e) => setField("heading", e.target.value)}
            className="mt-1 w-full border border-input bg-white px-3 py-2.5 text-xs outline-none focus:border-accent"
          />
        </div>
        <div>
          <label htmlFor="sec-media-alt" className="text-xs font-medium text-stone-700">
            Alt Text
          </label>
          <input
            id="sec-media-alt"
            type="text"
            value={alt}
            onChange={(e) => setField("alt", e.target.value)}
            className="mt-1 w-full border border-input bg-white px-3 py-2.5 text-xs outline-none focus:border-accent"
          />
        </div>
      </div>
      <div>
        <label htmlFor="sec-media-sub" className="text-xs font-medium text-stone-700">
          Subheading
        </label>
        <input
          id="sec-media-sub"
          type="text"
          value={subheading}
          onChange={(e) => setField("subheading", e.target.value)}
          className="mt-1 w-full border border-input bg-white px-3 py-2.5 text-xs outline-none focus:border-accent"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="sec-media-cta" className="text-xs font-medium text-stone-700">
            CTA Button Label
          </label>
          <input
            id="sec-media-cta"
            type="text"
            value={ctaLabel}
            onChange={(e) => setField("ctaLabel", e.target.value)}
            placeholder="Explore now"
            className="mt-1 w-full border border-input bg-white px-3 py-2.5 text-xs outline-none focus:border-accent"
          />
        </div>
        <div>
          <label htmlFor="sec-media-link" className="text-xs font-medium text-stone-700">
            Link URL
          </label>
          <input
            id="sec-media-link"
            type="text"
            value={linkUrl}
            onChange={(e) => setField("linkUrl", e.target.value)}
            placeholder="/collection"
            className="mt-1 w-full border border-input bg-white px-3 py-2.5 font-mono text-xs outline-none focus:border-accent"
          />
        </div>
      </div>
    </div>
  );
}

/** Tailored editor for compact promo strip blocks. */
export function StripSectionEditor({
  config,
  onChange,
}: {
  config: Record<string, unknown>;
  onChange: (next: Record<string, unknown>) => void;
}) {
  const badge = typeof config.badge === "string" ? config.badge : "";
  const text = typeof config.text === "string" ? config.text : "";
  const ctaLabel = typeof config.ctaLabel === "string" ? config.ctaLabel : "";
  const linkUrl = typeof config.linkUrl === "string" ? config.linkUrl : "";
  const setField = (key: string, val: unknown) => onChange({ ...config, [key]: val });

  return (
    <div className="space-y-4">
      {(badge || text) && (
        <div className="flex flex-wrap items-center justify-center gap-3 rounded border border-border bg-primary px-4 py-2.5 text-xs text-white">
          {badge && (
            <span className="rounded bg-accent px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
              {badge}
            </span>
          )}
          <span>{text}</span>
          {ctaLabel && <span className="underline underline-offset-4">{ctaLabel}</span>}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="sec-strip-badge" className="text-xs font-medium text-stone-700">
            Badge (Optional)
          </label>
          <input
            id="sec-strip-badge"
            type="text"
            value={badge}
            onChange={(e) => setField("badge", e.target.value)}
            placeholder="NEW"
            className="mt-1 w-full border border-input bg-white px-3 py-2.5 text-xs outline-none focus:border-accent"
          />
        </div>
        <div>
          <label htmlFor="sec-strip-cta" className="text-xs font-medium text-stone-700">
            CTA Label
          </label>
          <input
            id="sec-strip-cta"
            type="text"
            value={ctaLabel}
            onChange={(e) => setField("ctaLabel", e.target.value)}
            placeholder="Shop now"
            className="mt-1 w-full border border-input bg-white px-3 py-2.5 text-xs outline-none focus:border-accent"
          />
        </div>
      </div>
      <div>
        <label htmlFor="sec-strip-text" className="text-xs font-medium text-stone-700">
          Strip Message
        </label>
        <input
          id="sec-strip-text"
          type="text"
          value={text}
          onChange={(e) => setField("text", e.target.value)}
          placeholder="Complimentary festive packaging on orders above ₹2,999"
          className="mt-1 w-full border border-input bg-white px-3 py-2.5 text-xs outline-none focus:border-accent"
        />
      </div>
      <div>
        <label htmlFor="sec-strip-link" className="text-xs font-medium text-stone-700">
          Link URL
        </label>
        <input
          id="sec-strip-link"
          type="text"
          value={linkUrl}
          onChange={(e) => setField("linkUrl", e.target.value)}
          placeholder="/collection"
          className="mt-1 w-full border border-input bg-white px-3 py-2.5 font-mono text-xs outline-none focus:border-accent"
        />
      </div>
    </div>
  );
}

/** Tailored editor for editorial text/copy blocks. */
export function TextSectionEditor({
  config,
  onChange,
}: {
  config: Record<string, unknown>;
  onChange: (next: Record<string, unknown>) => void;
}) {
  const eyebrow = typeof config.eyebrow === "string" ? config.eyebrow : "";
  const heading = typeof config.heading === "string" ? config.heading : "";
  const body = typeof config.body === "string" ? config.body : "";
  const ctaLabel = typeof config.ctaLabel === "string" ? config.ctaLabel : "";
  const linkUrl = typeof config.linkUrl === "string" ? config.linkUrl : "";
  const setField = (key: string, val: unknown) => onChange({ ...config, [key]: val });

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="sec-text-eyebrow" className="text-xs font-medium text-stone-700">
            Eyebrow
          </label>
          <input
            id="sec-text-eyebrow"
            type="text"
            value={eyebrow}
            onChange={(e) => setField("eyebrow", e.target.value)}
            className="mt-1 w-full border border-input bg-white px-3 py-2.5 text-xs outline-none focus:border-accent"
          />
        </div>
        <div>
          <label htmlFor="sec-text-heading" className="text-xs font-medium text-stone-700">
            Heading
          </label>
          <input
            id="sec-text-heading"
            type="text"
            value={heading}
            onChange={(e) => setField("heading", e.target.value)}
            className="mt-1 w-full border border-input bg-white px-3 py-2.5 text-xs outline-none focus:border-accent"
          />
        </div>
      </div>
      <div>
        <label htmlFor="sec-text-body" className="text-xs font-medium text-stone-700">
          Body Copy
        </label>
        <textarea
          id="sec-text-body"
          rows={4}
          value={body}
          onChange={(e) => setField("body", e.target.value)}
          className="mt-1 w-full border border-input bg-white px-3 py-2.5 text-xs outline-none focus:border-accent"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="sec-text-cta" className="text-xs font-medium text-stone-700">
            CTA Label
          </label>
          <input
            id="sec-text-cta"
            type="text"
            value={ctaLabel}
            onChange={(e) => setField("ctaLabel", e.target.value)}
            className="mt-1 w-full border border-input bg-white px-3 py-2.5 text-xs outline-none focus:border-accent"
          />
        </div>
        <div>
          <label htmlFor="sec-text-link" className="text-xs font-medium text-stone-700">
            Link URL
          </label>
          <input
            id="sec-text-link"
            type="text"
            value={linkUrl}
            onChange={(e) => setField("linkUrl", e.target.value)}
            className="mt-1 w-full border border-input bg-white px-3 py-2.5 font-mono text-xs outline-none focus:border-accent"
          />
        </div>
      </div>
    </div>
  );
}

/** Raw JSON config editor for custom blocks or advanced fields. */
export function JsonConfigEditor({
  value,
  error,
  onChange,
}: {
  value: string;
  error: string;
  onChange: (nextRaw: string) => void;
}) {
  return (
    <div className="space-y-2">
      <label htmlFor="sec-json-config" className="text-xs font-medium text-stone-700">
        Configuration JSON
      </label>
      <textarea
        id="sec-json-config"
        rows={10}
        spellCheck={false}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-input bg-stone-950 p-3 font-mono text-xs leading-relaxed text-stone-100 outline-none focus:border-accent"
      />
      {error ? (
        <p className="flex items-center gap-1.5 text-xs text-red-600">
          <AlertCircle size={13} /> {error}
        </p>
      ) : (
        <p className="text-[11px] text-muted-foreground">
          Must be a valid JSON object. Storefront components can read any custom keys from{" "}
          <code className="bg-background px-1 py-0.5 text-primary">section.config</code>.
        </p>
      )}
    </div>
  );
}
