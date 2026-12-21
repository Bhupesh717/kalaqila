export type SectionType = "video" | "media" | "banner_strip" | "text" | "custom";

export interface ShowcaseVideoConfig {
  videoUrl: string;
  posterUrl: string;
  ariaLabel: string;
  autoPlay: boolean;
  muted: boolean;
  loop: boolean;
  showControls: boolean;
  heading: string;
  subheading: string;
  linkUrl: string;
}

export interface StorefrontSection<TConfig = Record<string, unknown>> {
  id: string;
  key: string;
  label: string;
  group: string;
  type: SectionType;
  description: string;
  isActive: boolean;
  sortOrder: number;
  config: TConfig;
  updatedAt: string;
}

export interface StorefrontSectionInput {
  key?: string;
  label: string;
  group?: string;
  type: SectionType;
  description?: string;
  isActive?: boolean;
  sortOrder?: number;
  config?: Record<string, unknown>;
}

export const HOME_SHOWCASE_SECTION_KEY = "home-showcase-video";

export const DEFAULT_SHOWCASE_VIDEO_CONFIG: ShowcaseVideoConfig = {
  videoUrl: "/kalaqila.mp4",
  posterUrl: "/home/home-intro.jpg",
  ariaLabel: "Kala Qila showcase video",
  autoPlay: true,
  muted: true,
  loop: true,
  showControls: false,
  heading: "",
  subheading: "",
  linkUrl: "",
};

export const SECTION_TYPE_OPTIONS: Array<{
  value: SectionType;
  label: string;
  description: string;
}> = [
  {
    value: "video",
    label: "Video Showcase",
    description: "Auto-playing or controlled video block with optional poster, overlay & link.",
  },
  {
    value: "media",
    label: "Image / Media Block",
    description: "Standalone promotional image or visual section with optional CTA.",
  },
  {
    value: "banner_strip",
    label: "Promo Strip",
    description: "Compact horizontal announcement, campaign, or offer strip.",
  },
  {
    value: "text",
    label: "Text / Editorial Copy",
    description: "Reusable heading, body copy, or link block for any storefront page.",
  },
  {
    value: "custom",
    label: "Custom JSON Block",
    description: "Flexible key-value configuration for future small dynamic features.",
  },
];

export const SECTION_GROUP_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "home", label: "Homepage" },
  { value: "storefront", label: "Storefront" },
  { value: "global", label: "Global" },
];

/** Allow only http(s) URLs or single-slash relative paths for safe media/link rendering. */
export function sanitizeSectionUrl(value: unknown, fallback = ""): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return fallback;
}

/** Normalize raw JSON config into a typed ShowcaseVideoConfig with safe defaults. */
export function normalizeShowcaseConfig(
  raw?: Record<string, unknown> | null,
): ShowcaseVideoConfig {
  const src = raw && typeof raw === "object" ? raw : {};

  return {
    videoUrl: sanitizeSectionUrl(src.videoUrl, DEFAULT_SHOWCASE_VIDEO_CONFIG.videoUrl),
    posterUrl:
      src.posterUrl === ""
        ? ""
        : sanitizeSectionUrl(src.posterUrl, DEFAULT_SHOWCASE_VIDEO_CONFIG.posterUrl),
    ariaLabel:
      typeof src.ariaLabel === "string" && src.ariaLabel.trim()
        ? src.ariaLabel.trim()
        : DEFAULT_SHOWCASE_VIDEO_CONFIG.ariaLabel,
    autoPlay:
      typeof src.autoPlay === "boolean"
        ? src.autoPlay
        : DEFAULT_SHOWCASE_VIDEO_CONFIG.autoPlay,
    muted:
      typeof src.muted === "boolean"
        ? src.muted
        : DEFAULT_SHOWCASE_VIDEO_CONFIG.muted,
    loop:
      typeof src.loop === "boolean" ? src.loop : DEFAULT_SHOWCASE_VIDEO_CONFIG.loop,
    showControls:
      typeof src.showControls === "boolean"
        ? src.showControls
        : DEFAULT_SHOWCASE_VIDEO_CONFIG.showControls,
    heading: typeof src.heading === "string" ? src.heading.trim() : "",
    subheading: typeof src.subheading === "string" ? src.subheading.trim() : "",
    linkUrl: sanitizeSectionUrl(src.linkUrl, ""),
  };
}

/** Create starter JSON config when an admin adds a new dynamic section. */
export function starterConfigForType(type: SectionType): Record<string, unknown> {
  switch (type) {
    case "video":
      return { ...DEFAULT_SHOWCASE_VIDEO_CONFIG, videoUrl: "", posterUrl: "", ariaLabel: "" };
    case "media":
      return { imageUrl: "", alt: "", heading: "", subheading: "", ctaLabel: "", linkUrl: "" };
    case "banner_strip":
      return { text: "", badge: "", linkUrl: "", ctaLabel: "" };
    case "text":
      return { eyebrow: "", heading: "", body: "", ctaLabel: "", linkUrl: "" };
    default:
      return {};
  }
}
