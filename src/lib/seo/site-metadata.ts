import type { Metadata } from "next";

export const SITE_NAME = "Kala Qila";
export const SITE_TAGLINE = "Textile, Handicraft, E-Commerce, Export & IT";
export const SITE_DEFAULT_DESCRIPTION =
  "Kala Qila — Authentic Indian handloom textiles, Jaipur handicrafts, D2C e-commerce bundles, HS-coded global export consignments, and enterprise IT solutions.";
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://kalaqila.com"
).replace(/\/+$/, "");

export const DEFAULT_OG_IMAGE = "/Majisavesh_Banner.png";
export const DEFAULT_CONTACT_EMAIL = "hello@kalaqila.com";
export const DEFAULT_PHONE = "+91 98765 43210";

export const DEFAULT_KEYWORDS = [
  "Kala Qila",
  "Indian handloom textiles",
  "Jaipur handicrafts",
  "Bagru block print cotton",
  "D2C e-commerce India",
  "global textile export India",
  "enterprise IT ERP solutions",
];

/** Resolves a site-relative path or remote media URL into an absolute canonical URL. */
export function absoluteUrl(pathOrUrl?: string | null): string {
  const raw = (pathOrUrl || "/").trim();
  if (/^https?:\/\//i.test(raw)) {
    return raw;
  }
  const normalizedPath = raw.startsWith("/") ? raw : `/${raw}`;
  return normalizedPath === "/" ? SITE_URL : `${SITE_URL}${normalizedPath}`;
}

/** Strips legacy brand suffixes so the root title template ("%s | Kala Qila") never duplicates. */
export function normalizePageTitle(rawTitle: string): string {
  return rawTitle
    .replace(/\s*(?:\||·|-|—)\s*Kala\s*Qila(?:\s*LLP)?\s*$/i, "")
    .trim();
}

export interface PageMetadataOptions {
  title: string;
  description?: string | null;
  path?: string;
  image?: string | null;
  type?: "website" | "article";
  noIndex?: boolean;
  keywords?: string[];
  publishedTime?: string;
  authors?: string[];
  absoluteTitle?: boolean;
}

/** Builds standardized page metadata with canonical URL, Open Graph, Twitter Card, and robots directives. */
export function createPageMetadata({
  title,
  description,
  path = "/",
  image = DEFAULT_OG_IMAGE,
  type = "website",
  noIndex = false,
  keywords,
  publishedTime,
  authors,
  absoluteTitle = false,
}: PageMetadataOptions): Metadata {
  const cleanTitle = absoluteTitle ? title.trim() : normalizePageTitle(title);
  const resolvedDescription = (description || SITE_DEFAULT_DESCRIPTION).trim();
  const canonicalUrl = absoluteUrl(path);
  const ogImageUrl = absoluteUrl(image || DEFAULT_OG_IMAGE);
  const ogTitle = absoluteTitle ? cleanTitle : `${cleanTitle} | ${SITE_NAME}`;

  return {
    title: absoluteTitle ? { absolute: cleanTitle } : cleanTitle,
    description: resolvedDescription,
    ...(keywords && keywords.length > 0 ? { keywords } : {}),
    ...(!noIndex ? { alternates: { canonical: canonicalUrl } } : {}),
    robots: noIndex
      ? {
          index: false,
          follow: false,
          nocache: true,
          googleBot: {
            index: false,
            follow: false,
          },
        }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },
    openGraph: {
      title: ogTitle,
      description: resolvedDescription,
      url: canonicalUrl,
      siteName: SITE_NAME,
      locale: "en_IN",
      type,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: ogTitle,
        },
      ],
      ...(type === "article" && publishedTime ? { publishedTime } : {}),
      ...(type === "article" && authors ? { authors } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: resolvedDescription,
      images: [ogImageUrl],
    },
  };
}
