import type { Metadata } from "next";

export const SITE_NAME = "Kala Qila";
export const SITE_ALTERNATE_NAMES = [
  "Kalaqila",
  "Kala Qila Clothing",
  "Kala Qila Fashion",
  "Kala Qila Apparel",
] as const;
export const SITE_TAGLINE = "Clothing, Fashion & B2B Apparel";
export const SITE_HOME_TITLE =
  "Kala Qila — Official Handloom Fashion & B2B Apparel";
export const SITE_DISAMBIGUATING_DESCRIPTION =
  "Official Indian clothing, handloom textile, ethnic & contemporary fashion, and B2B wholesale apparel brand at kalaqila.in.";
export const SITE_DEFAULT_DESCRIPTION =
  "Kala Qila — Official store for handloom textiles, ethnic & contemporary fashion, and reliable B2B wholesale apparel crafted in Rajasthan, India.";
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://kalaqila.in"
).replace(/\/+$/, "");

export const DEFAULT_OG_IMAGE = "/Majisavesh_Banner.webp";
export const DEFAULT_CONTACT_EMAIL = "hello@kalaqila.in";
export const DEFAULT_PHONE = "+91 8209038205";
export const DEFAULT_STREET_ADDRESS =
  "Plot No. 12, Textile & Apparel Hub, Mansarovar";
export const DEFAULT_CITY = "Jaipur";
export const DEFAULT_STATE = "Rajasthan";
export const DEFAULT_POSTAL_CODE = "302001";
export const DEFAULT_FREE_SHIPPING_THRESHOLD = 1999;
export const DEFAULT_SHIPPING_FEE = 99;
export const DEFAULT_RETURN_WINDOW_DAYS = 7;

export const DEFAULT_KEYWORDS = [
  "Kala Qila",
  "Kalaqila",
  "Kala Qila clothing",
  "Kala Qila fashion",
  "Kala Qila official store",
  "Indian handloom textiles",
  "Ethnic & contemporary fashion",
  "Bagru block print clothing",
  "B2B wholesale apparel India",
  "Jaipur boutique clothing",
  "Handloom sarees and kurtas",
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
