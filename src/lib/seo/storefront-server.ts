import { getServerApiUrl } from "@/src/lib/api/config";
import type { StoreBanner } from "@/src/lib/store/banners";
import type { BlogPost } from "@/src/lib/store/blog";
import type { StoreCategory, StoreProduct } from "@/src/lib/store/catalog";
import type { MasterItem } from "@/src/lib/store/masters";
import type { StorefrontSection } from "@/src/lib/store/sections";
import type { WebsiteSettings } from "@/src/lib/api/services/settings-service";
import type { AeoFaqItem } from "@/src/lib/seo/aeo-faqs";

export interface HomeSeoPayload {
  title: string;
  description: string;
  canonicalPath: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  locale: string;
  brandName: string;
  tagline: string;
  location: {
    city: string;
    state: string;
    country: string;
  };
  keywords: string[];
  faqs: AeoFaqItem[];
}

export interface StorefrontHomePayload {
  seo: HomeSeoPayload | null;
  settings: Partial<WebsiteSettings> | null;
  banners: StoreBanner[];
  categories: StoreCategory[];
  subcategories: MasterItem[];
  featuredProducts: StoreProduct[];
  blogs: BlogPost[];
  sections: Record<string, StorefrontSection>;
}

const EMPTY_HOME_PAYLOAD: StorefrontHomePayload = {
  seo: null,
  settings: null,
  banners: [],
  categories: [],
  subcategories: [],
  featuredProducts: [],
  blogs: [],
  sections: {},
};

async function fetchApiJson<T>(
  endpoint: string,
  revalidateSeconds: number,
  tags: string[],
): Promise<T | null> {
  try {
    const res = await fetch(getServerApiUrl(endpoint), {
      next: { revalidate: revalidateSeconds, tags },
    });
    if (!res.ok) return null;
    const payload = await res.json().catch(() => null);
    if (payload?.success && payload.data !== undefined) {
      return payload.data as T;
    }
  } catch {
    // Graceful fallback when backend is unreachable during offline static build.
  }
  return null;
}

/** Fetches the single aggregated Home endpoint (SEO, settings, banners, categories, subcategories, featured products, blogs). */
export async function fetchHomePayload(
  revalidateSeconds = 60,
): Promise<StorefrontHomePayload> {
  const data = await fetchApiJson<Partial<StorefrontHomePayload>>(
    "/api/home",
    revalidateSeconds,
    ["home", "products", "categories", "content"],
  );
  if (!data) return EMPTY_HOME_PAYLOAD;

  return {
    seo: data.seo ?? null,
    settings: data.settings ?? null,
    banners: Array.isArray(data.banners) ? data.banners : [],
    categories: Array.isArray(data.categories) ? data.categories : [],
    subcategories: Array.isArray(data.subcategories) ? data.subcategories : [],
    featuredProducts: Array.isArray(data.featuredProducts) ? data.featuredProducts : [],
    blogs: Array.isArray(data.blogs) ? data.blogs : [],
    sections:
      data.sections && typeof data.sections === "object" && !Array.isArray(data.sections)
        ? (data.sections as Record<string, StorefrontSection>)
        : {},
  };
}

/** Fetches a single active product by slug with ISR caching. */
export async function fetchProductBySlug(
  slug: string,
  revalidateSeconds = 60,
): Promise<StoreProduct | null> {
  return fetchApiJson<StoreProduct>(
    `/api/products/${encodeURIComponent(slug)}`,
    revalidateSeconds,
    ["products", `product-${slug}`],
  );
}

/** Fetches active catalog products with optional page limit for ISR pages and sitemap generation. */
export async function fetchAllProducts(
  limit = 100,
  revalidateSeconds = 120,
): Promise<{ items: StoreProduct[]; total: number }> {
  try {
    const res = await fetch(
      getServerApiUrl(`/api/products?page=1&limit=${limit}`),
      {
        next: { revalidate: revalidateSeconds, tags: ["products"] },
      },
    );
    if (!res.ok) return { items: [], total: 0 };
    const payload = await res.json().catch(() => null);
    if (payload?.success && Array.isArray(payload.data)) {
      return {
        items: payload.data as StoreProduct[],
        total:
          typeof payload.meta?.total === "number"
            ? payload.meta.total
            : payload.data.length,
      };
    }
  } catch {
    // Graceful fallback when backend is offline.
  }
  return { items: [], total: 0 };
}

/** Fetches all active catalog products across pages for sitemap generation. */
export async function fetchAllProductsPaginated(
  pageSize = 200,
  revalidateSeconds = 3600,
  maxPages = 25,
): Promise<StoreProduct[]> {
  const allItems: StoreProduct[] = [];

  try {
    for (let page = 1; page <= maxPages; page++) {
      const res = await fetch(
        getServerApiUrl(`/api/products?page=${page}&limit=${pageSize}`),
        {
          next: { revalidate: revalidateSeconds, tags: ["products"] },
        },
      );
      if (!res.ok) break;
      const payload = await res.json().catch(() => null);
      if (!payload?.success || !Array.isArray(payload.data) || payload.data.length === 0) {
        break;
      }

      allItems.push(...(payload.data as StoreProduct[]));

      const total =
        typeof payload.meta?.total === "number" ? payload.meta.total : allItems.length;
      if (allItems.length >= total || payload.data.length < pageSize) {
        break;
      }
    }
  } catch {
    // Graceful fallback when backend is offline.
  }

  return allItems;
}

/** Fetches active categories for navigation, collection ISR, and sitemap generation. */
export async function fetchAllCategories(
  revalidateSeconds = 120,
): Promise<StoreCategory[]> {
  const data = await fetchApiJson<StoreCategory[]>("/api/categories", revalidateSeconds, [
    "categories",
  ]);
  return Array.isArray(data) ? data : [];
}

/** Fetches a single category by slug with ISR caching. */
export async function fetchCategoryBySlug(
  slug: string,
  revalidateSeconds = 120,
): Promise<StoreCategory | null> {
  return fetchApiJson<StoreCategory>(
    `/api/categories/${encodeURIComponent(slug)}`,
    revalidateSeconds,
    ["categories", `category-${slug}`],
  );
}

/** Fetches paginated category products with ISR caching. */
export async function fetchCategoryProducts(
  slug: string,
  limit = 24,
  revalidateSeconds = 120,
): Promise<{ items: StoreProduct[]; total: number }> {
  try {
    const res = await fetch(
      getServerApiUrl(
        `/api/products?category=${encodeURIComponent(slug)}&page=1&limit=${limit}`,
      ),
      {
        next: { revalidate: revalidateSeconds, tags: ["products", `category-${slug}`] },
      },
    );
    if (!res.ok) return { items: [], total: 0 };
    const payload = await res.json().catch(() => null);
    if (payload?.success && Array.isArray(payload.data)) {
      return {
        items: payload.data as StoreProduct[],
        total:
          typeof payload.meta?.total === "number"
            ? payload.meta.total
            : payload.data.length,
      };
    }
  } catch {
    // Graceful fallback when backend is offline.
  }
  return { items: [], total: 0 };
}

/** Fetches active blog stories with ISR caching. */
export async function fetchBlogPosts(
  revalidateSeconds = 300,
): Promise<BlogPost[]> {
  const data = await fetchApiJson<BlogPost[]>(
    "/api/blogs?status=active",
    revalidateSeconds,
    ["blog"],
  );
  return Array.isArray(data) ? data : [];
}

/** Fetches a single blog post by slug with ISR caching. */
export async function fetchBlogBySlug(
  slug: string,
  revalidateSeconds = 300,
): Promise<BlogPost | null> {
  return fetchApiJson<BlogPost>(
    `/api/blogs/${encodeURIComponent(slug)}`,
    revalidateSeconds,
    ["blog", `blog-${slug}`],
  );
}
