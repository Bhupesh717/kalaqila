import {
  DEFAULT_CONTACT_EMAIL,
  DEFAULT_OG_IMAGE,
  DEFAULT_PHONE,
  SITE_DEFAULT_DESCRIPTION,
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
  const city = settings?.city || "Jaipur";
  const state = settings?.state || "Rajasthan";
  const streetAddress = settings?.address || "Plot No. 12, Textile & Apparel Hub, Mansarovar";
  const postalCode = settings?.pincode || "302001";

  const sameAs = [
    settings?.instagram_url || "https://instagram.com/kalaqila",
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
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl("/logo.png"),
    },
    image: absoluteUrl(DEFAULT_OG_IMAGE),
    description: settings?.meta_description || SITE_DEFAULT_DESCRIPTION,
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

/** Builds the WebSite schema with sitewide SearchAction for Sitelinks Searchbox. */
export function buildWebsiteSchema(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: SITE_NAME,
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

/** Builds a Product schema with Offer pricing, stock availability, brand, and ratings. */
export function buildProductSchema(
  product: StoreProduct & { rating?: number; reviews?: unknown[] },
): Record<string, unknown> {
  const productUrl = absoluteUrl(`/products/${product.slug}`);
  const images = Array.from(
    new Set([product.image, ...(product.images ?? [])].filter(Boolean)),
  ).map((img) => absoluteUrl(img));

  const variantPrices =
    product.variants?.map((v) => v.price).filter((p) => Number.isFinite(p) && p > 0) ?? [];
  const lowPrice = variantPrices.length > 0 ? Math.min(...variantPrices) : product.price;
  const highPrice = variantPrices.length > 0 ? Math.max(...variantPrices) : product.price;
  const inStock = product.stock > 0 || Boolean(product.variants?.some((v) => v.stock > 0));

  const offers =
    variantPrices.length > 1 && lowPrice !== highPrice
      ? {
          "@type": "AggregateOffer",
          url: productUrl,
          priceCurrency: product.currency || "INR",
          lowPrice,
          highPrice,
          offerCount: variantPrices.length,
          availability: inStock
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
        }
      : {
          "@type": "Offer",
          url: productUrl,
          priceCurrency: product.currency || "INR",
          price: product.price,
          availability: inStock
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
          seller: {
            "@id": `${SITE_URL}/#organization`,
          },
        };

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
    ...(product.rating && product.rating > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: Number(product.rating).toFixed(1),
            reviewCount: Math.max(1, product.reviews?.length || 1),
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

/** Builds a BlogPosting schema for editorial articles and trade guides. */
export function buildArticleSchema(post: BlogPost): Record<string, unknown> {
  const articleUrl = absoluteUrl(`/blog/${post.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${articleUrl}#article`,
    headline: post.title,
    description: post.excerpt,
    image: [absoluteUrl(post.coverImage)],
    datePublished: post.publishedAt,
    dateModified: post.updatedAt || post.publishedAt,
    mainEntityOfPage: articleUrl,
    author: {
      "@type": "Organization",
      name: post.author || `${SITE_NAME} Editorial`,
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
  const city = settings?.city || "Jaipur";
  const state = settings?.state || "Rajasthan";
  const streetAddress = settings?.address || "Plot No. 12, Textile & Apparel Hub, Mansarovar";
  const postalCode = settings?.pincode || "302001";
  const sameAs = [
    settings?.instagram_url || "https://instagram.com/kalaqila",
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
    url: SITE_URL,
    image: absoluteUrl(DEFAULT_OG_IMAGE),
    description: settings?.meta_description || SITE_DEFAULT_DESCRIPTION,
    email,
    telephone: phone,
    priceRange: "₹₹",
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
