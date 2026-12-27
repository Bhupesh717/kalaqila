import {
  DEFAULT_CITY,
  DEFAULT_CONTACT_EMAIL,
  DEFAULT_FREE_SHIPPING_THRESHOLD,
  DEFAULT_OG_IMAGE,
  DEFAULT_PHONE,
  DEFAULT_POSTAL_CODE,
  DEFAULT_RETURN_WINDOW_DAYS,
  DEFAULT_SHIPPING_FEE,
  DEFAULT_STATE,
  DEFAULT_STREET_ADDRESS,
  SITE_ALTERNATE_NAMES,
  SITE_DEFAULT_DESCRIPTION,
  SITE_DISAMBIGUATING_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  absoluteUrl,
} from "@/src/lib/seo/site-metadata";
import type { AeoFaqItem } from "@/src/lib/seo/aeo-faqs";
import type { StoreProduct } from "@/src/lib/store/catalog";
import type { BlogPost } from "@/src/lib/store/blog";
import type { WebsiteSettings } from "@/src/lib/api/services/settings-service";

export interface BreadcrumbSchemaItem {
  name: string;
  path: string;
}

/** Builds the canonical Organization schema anchoring Kala Qila's brand entity for GEO/SEO. */
export function buildOrganizationSchema(
  settings?: Partial<WebsiteSettings> | null,
): Record<string, unknown> {
  const name = settings?.brand_name || SITE_NAME;
  const email = settings?.support_email || DEFAULT_CONTACT_EMAIL;
  const phone = settings?.support_phone || DEFAULT_PHONE;
  const city = settings?.city || DEFAULT_CITY;
  const state = settings?.state || DEFAULT_STATE;
  const streetAddress = settings?.address || DEFAULT_STREET_ADDRESS;
  const postalCode = settings?.pincode || DEFAULT_POSTAL_CODE;

  const sameAs = [
    settings?.instagram_url || "https://instagram.com/kalaqilafashion",
    settings?.facebook_url || "https://facebook.com/kalaqila",
    settings?.youtube_url || "",
    settings?.snapchat_url || "",
    settings?.linkedin_url || "",
  ].filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name,
    alternateName: [...SITE_ALTERNATE_NAMES],
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl("/logo.png"),
      width: 2400,
      height: 527,
      caption: name,
    },
    image: absoluteUrl(DEFAULT_OG_IMAGE),
    description: settings?.meta_description || SITE_DEFAULT_DESCRIPTION,
    disambiguatingDescription: SITE_DISAMBIGUATING_DESCRIPTION,
    email,
    telephone: phone,
    address: {
      "@type": "PostalAddress",
      streetAddress,
      addressLocality: city,
      addressRegion: state,
      postalCode,
      addressCountry: "IN",
    },
    areaServed: ["IN", "US", "GB", "AE", "EU"],
    knowsAbout: [
      "Indian Handloom Textiles",
      "Ethnic & Contemporary Fashion",
      "B2B Wholesale Apparel",
      "Bagru Block Print Clothing",
      "Private-Label Garment Sourcing",
    ],
    sameAs,
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer service",
        email,
        telephone: phone,
        availableLanguage: ["English", "Hindi"],
      },
    ],
  };
}

/** Builds the WebSite schema with alternate brand names and sitewide SearchAction. */
export function buildWebsiteSchema(
  settings?: Partial<WebsiteSettings> | null,
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: settings?.brand_name || SITE_NAME,
    alternateName: [...SITE_ALTERNATE_NAMES],
    description: settings?.meta_description || SITE_DEFAULT_DESCRIPTION,
    inLanguage: "en-IN",
    publisher: {
      "@id": `${SITE_URL}/#organization`,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/collection?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

/** Combines Organization and WebSite schemas into a single Schema.org @graph document. */
export function buildBrandEntityGraph(
  settings?: Partial<WebsiteSettings> | null,
): Record<string, unknown> {
  const { "@context": _orgCtx, ...organization } = buildOrganizationSchema(settings);
  const { "@context": _siteCtx, ...website } = buildWebsiteSchema(settings);
  void _orgCtx;
  void _siteCtx;

  return {
    "@context": "https://schema.org",
    "@graph": [website, organization],
  };
}

/** Builds a Schema.org BreadcrumbList for hierarchical navigation rich results. */
export function buildBreadcrumbSchema(
  items: BreadcrumbSchemaItem[],
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export interface ProductSchemaOptions {
  freeShippingThreshold?: number;
  shippingFee?: number;
  returnWindowDays?: number;
}

/** Builds a Product schema with Offer pricing, shipping, return policy, availability, brand, and verified ratings. */
export function buildProductSchema(
  product: StoreProduct & { rating?: number; reviewCount?: number; reviews?: unknown[] },
  options: ProductSchemaOptions = {},
): Record<string, unknown> {
  const productUrl = absoluteUrl(`/products/${product.slug}`);
  const images = Array.from(
    new Set([product.image, ...(product.images ?? [])].filter(Boolean)),
  ).map((img) => absoluteUrl(img));

  const variantPrices =
    product.variants?.map((v) => v.price).filter((p) => Number.isFinite(p) && p > 0) ?? [];
  const lowPrice = variantPrices.length > 0 ? Math.min(...variantPrices) : product.price;
  const highPrice = variantPrices.length > 0 ? Math.max(...variantPrices) : product.price;
  const currency = product.currency || "INR";
  const inStock = product.stock > 0 || Boolean(product.variants?.some((v) => v.stock > 0));
  const availability = inStock
    ? "https://schema.org/InStock"
    : "https://schema.org/OutOfStock";

  const freeThreshold =
    options.freeShippingThreshold !== undefined &&
    Number.isFinite(options.freeShippingThreshold)
      ? Math.max(0, options.freeShippingThreshold)
      : DEFAULT_FREE_SHIPPING_THRESHOLD;
  const standardFee =
    options.shippingFee !== undefined && Number.isFinite(options.shippingFee)
      ? Math.max(0, options.shippingFee)
      : DEFAULT_SHIPPING_FEE;
  const returnDays =
    options.returnWindowDays !== undefined && Number.isFinite(options.returnWindowDays)
      ? Math.max(0, options.returnWindowDays)
      : DEFAULT_RETURN_WINDOW_DAYS;

  const priceValidUntil = `${new Date().getUTCFullYear() + 1}-12-31`;
  const effectiveShippingValue = lowPrice >= freeThreshold ? 0 : standardFee;

  const shippingDetails = {
    "@type": "OfferShippingDetails",
    shippingRate: {
      "@type": "MonetaryAmount",
      value: effectiveShippingValue,
      currency,
    },
    shippingDestination: {
      "@type": "DefinedRegion",
      addressCountry: "IN",
    },
    deliveryTime: {
      "@type": "ShippingDeliveryTime",
      handlingTime: {
        "@type": "QuantitativeValue",
        minValue: 1,
        maxValue: 2,
        unitCode: "DAY",
      },
      transitTime: {
        "@type": "QuantitativeValue",
        minValue: 2,
        maxValue: 6,
        unitCode: "DAY",
      },
    },
  };

  const hasMerchantReturnPolicy = {
    "@type": "MerchantReturnPolicy",
    applicableCountry: "IN",
    returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
    merchantReturnDays: returnDays,
    returnMethod: "https://schema.org/ReturnByMail",
  };

  const offers =
    variantPrices.length > 1 && lowPrice !== highPrice
      ? {
          "@type": "AggregateOffer",
          url: productUrl,
          priceCurrency: currency,
          lowPrice,
          highPrice,
          offerCount: variantPrices.length,
          availability,
          priceValidUntil,
          itemCondition: "https://schema.org/NewCondition",
          shippingDetails,
          hasMerchantReturnPolicy,
        }
      : {
          "@type": "Offer",
          url: productUrl,
          priceCurrency: currency,
          price: product.price,
          availability,
          priceValidUntil,
          itemCondition: "https://schema.org/NewCondition",
          shippingDetails,
          hasMerchantReturnPolicy,
          seller: {
            "@id": `${SITE_URL}/#organization`,
          },
        };

  const verifiedReviewCount =
    typeof product.reviewCount === "number" && product.reviewCount > 0
      ? product.reviewCount
      : Array.isArray(product.reviews)
        ? product.reviews.length
        : 0;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${productUrl}#product`,
    name: product.name,
    description: product.description || product.longDescription,
    sku: product.variants?.[0]?.sku || product.id,
    image: images.length > 0 ? images : [absoluteUrl("/placeholder.jpg")],
    url: productUrl,
    category: product.category,
    ...(product.fabric ? { material: product.fabric } : {}),
    brand: {
      "@type": "Brand",
      name: SITE_NAME,
    },
    offers,
    ...(verifiedReviewCount > 0 && product.rating && product.rating > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: Number(product.rating).toFixed(1),
            reviewCount: verifiedReviewCount,
          },
        }
      : {}),
  };
}

/** Builds a CollectionPage + ItemList schema for collection and category landing pages. */
export function buildCollectionSchema({
  name,
  description,
  path,
  products,
}: {
  name: string;
  description: string;
  path: string;
  products: StoreProduct[];
}): Record<string, unknown> {
  const url = absoluteUrl(path);
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#collection`,
    name,
    description,
    url,
    isPartOf: {
      "@id": `${SITE_URL}/#website`,
    },
    about: {
      "@id": `${SITE_URL}/#organization`,
    },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: products.length,
      itemListElement: products.slice(0, 12).map((product, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: absoluteUrl(`/products/${product.slug}`),
        name: product.name,
      })),
    },
  };
}

/** Normalizes date strings (e.g. YYYY-MM-DD) into ISO 8601 datetimes with timezone offset for Rich Results. */
function toIsoDateTimeWithTimezone(raw?: string | null): string | undefined {
  const value = raw?.trim();
  if (!value) return undefined;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return `${value}T00:00:00+05:30`;
  }
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(value)) {
    return `${value}+05:30`;
  }
  return value;
}

/** Builds a BlogPosting schema for editorial articles and trade guides. */
export function buildArticleSchema(post: BlogPost): Record<string, unknown> {
  const articleUrl = absoluteUrl(`/blog/${post.slug}`);
  const authorName = (post.author || `${SITE_NAME} Editorial`).trim();
  const isOrganizationAuthor = /kala\s*qila|editorial|team|studio|desk/i.test(authorName);
  const datePublished = toIsoDateTimeWithTimezone(post.publishedAt) || post.publishedAt;
  const dateModified =
    toIsoDateTimeWithTimezone(post.updatedAt || post.publishedAt) || datePublished;

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${articleUrl}#article`,
    headline: post.title,
    description: post.excerpt,
    image: [absoluteUrl(post.coverImage)],
    datePublished,
    dateModified,
    mainEntityOfPage: articleUrl,
    author: {
      "@type": isOrganizationAuthor ? "Organization" : "Person",
      name: authorName,
      url: absoluteUrl("/about"),
    },
    publisher: {
      "@id": `${SITE_URL}/#organization`,
    },
    articleSection: post.category,
  };
}

/** Builds an FAQPage schema for AEO featured snippets and generative AI citations. */
export function buildFaqSchema(faqs: readonly AeoFaqItem[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

/** Builds a ClothingStore schema anchoring Kala Qila's retail & B2B physical storefront entity. */
export function buildClothingStoreSchema(
  settings?: Partial<WebsiteSettings> | null,
): Record<string, unknown> {
  const name = settings?.brand_name || SITE_NAME;
  const email = settings?.support_email || DEFAULT_CONTACT_EMAIL;
  const phone = settings?.support_phone || DEFAULT_PHONE;
  const city = settings?.city || DEFAULT_CITY;
  const state = settings?.state || DEFAULT_STATE;
  const streetAddress = settings?.address || DEFAULT_STREET_ADDRESS;
  const postalCode = settings?.pincode || DEFAULT_POSTAL_CODE;
  const sameAs = [
    settings?.instagram_url || "https://instagram.com/kalaqilafashion",
    settings?.facebook_url || "https://facebook.com/kalaqila",
    settings?.youtube_url || "",
    settings?.snapchat_url || "",
    settings?.linkedin_url || "",
  ].filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@type": "ClothingStore",
    "@id": `${SITE_URL}/#store`,
    name,
    alternateName: [...SITE_ALTERNATE_NAMES],
    url: SITE_URL,
    logo: absoluteUrl("/logo.png"),
    image: absoluteUrl(DEFAULT_OG_IMAGE),
    description: settings?.meta_description || SITE_DEFAULT_DESCRIPTION,
    disambiguatingDescription: SITE_DISAMBIGUATING_DESCRIPTION,
    parentOrganization: {
      "@id": `${SITE_URL}/#organization`,
    },
    email,
    telephone: phone,
    priceRange: "₹₹",
    currenciesAccepted: "INR",
    address: {
      "@type": "PostalAddress",
      streetAddress,
      addressLocality: city,
      addressRegion: state,
      postalCode,
      addressCountry: "IN",
    },
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

/** Builds an ItemList of BlogPosting entries for editorial discovery by AI and search engines. */
export function buildBlogListSchema(blogs: BlogPost[]): Record<string, unknown> | null {
  if (!blogs || blogs.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${SITE_URL}/#journal`,
    name: `${SITE_NAME} Blog & Journal`,
    itemListElement: blogs.slice(0, 6).map((post, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: buildArticleSchema(post),
    })),
  };
}
