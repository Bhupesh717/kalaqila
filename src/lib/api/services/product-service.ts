import { getAuthHeaders } from "@/src/lib/api/auth-token";
import { apiFetch } from "@/src/lib/api/http-client";
import { parseApiEnvelope } from "@/src/lib/api/http-client";
import type { ProductVariant, StoreProduct } from "@/src/lib/store/catalog";

const parseEnvelope = <T,>(response: Response) =>
  parseApiEnvelope<T>(response, "Failed to communicate with product server");

export type ProductInput = {
  name: string;
  categorySlug: string;
  subCategorySlug?: string;
  subCategoryName?: string;
  price?: number;
  compareAtPrice?: number;
  stock?: number;
  fabric?: string;
  tag?: string;
  image?: string;
  images?: string[];
  colorImages?: Record<string, string[]>;
  description?: string;
  longDescription?: string;
  variants?: ProductVariant[];
  status?: string;
  isFeatured?: boolean;
  is_featured?: boolean;
};

export type ProductListFilters = {
  category?: string;
  subcategory?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "featured" | "price-low" | "price-high" | "name-asc";
  page?: number;
  limit?: number;
  featured?: boolean;
};

export type PaginatedProductsResult = {
  items: StoreProduct[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
};

type PaginatedEnvelope = {
  success?: boolean;
  data?: StoreProduct[];
  meta?: { page?: number; limit?: number; total?: number };
  error?: { message?: string };
  message?: string;
};

const SORT_QUERY_MAP: Record<NonNullable<ProductListFilters["sort"]>, string | undefined> = {
  featured: undefined,
  "price-low": "price-asc",
  "price-high": "price-desc",
  "name-asc": "name-asc",
};

export const productApiService = {
  /**
   * Public Storefront Product List
   */
  async list(
    categorySlug?: string,
    limit?: number,
    featured?: boolean,
  ): Promise<StoreProduct[]> {
    const params = new URLSearchParams();
    if (categorySlug && categorySlug !== "all") params.set("category", categorySlug);
    if (limit) params.set("limit", String(limit));
    if (featured !== undefined) params.set("featured", featured ? "1" : "0");
    const url = `/api/products${params.toString() ? `?${params.toString()}` : ""}`;
    const response = await apiFetch(url, { cache: "no-store" });
    return parseEnvelope<StoreProduct[]>(response);
  },

  /**
   * Public Storefront Paginated Product List with server-side filters
   */
  async listPaginated(
    filters: ProductListFilters = {},
    signal?: AbortSignal,
  ): Promise<PaginatedProductsResult> {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 24;
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", String(limit));

    if (filters.category && filters.category !== "all") {
      params.set("category", filters.category);
    }
    if (filters.subcategory && filters.subcategory !== "all") {
      params.set("subcategory", filters.subcategory);
    }
    if (filters.search?.trim()) {
      params.set("search", filters.search.trim());
    }
    if (filters.minPrice !== undefined && filters.minPrice > 0) {
      params.set("minPrice", String(filters.minPrice));
    }
    if (filters.maxPrice !== undefined && filters.maxPrice < 50000) {
      params.set("maxPrice", String(filters.maxPrice));
    }
    if (filters.featured !== undefined) {
      params.set("featured", filters.featured ? "1" : "0");
    }
    const sortParam = filters.sort ? SORT_QUERY_MAP[filters.sort] : undefined;
    if (sortParam) {
      params.set("sort", sortParam);
    }

    const response = await apiFetch(`/api/products?${params.toString()}`, {
      cache: "no-store",
      signal,
    });
    if (!response.ok) {
      const errPayload = (await response.json().catch(() => null)) as PaginatedEnvelope | null;
      throw new Error(
        errPayload?.error?.message ?? errPayload?.message ?? "Failed to load products",
      );
    }

    const payload = (await response.json().catch(() => null)) as PaginatedEnvelope | null;
    if (!payload?.success) {
      throw new Error(
        payload?.error?.message ?? payload?.message ?? "Failed to load products",
      );
    }

    const items = Array.isArray(payload.data) ? payload.data : [];
    const meta = {
      page: payload.meta?.page ?? page,
      limit: payload.meta?.limit ?? limit,
      total: payload.meta?.total ?? items.length,
    };

    return { items, meta };
  },

  /**
   * Public Storefront Single Product
   */
  async bySlug(slug: string): Promise<StoreProduct> {
    const response = await apiFetch(`/api/products/${encodeURIComponent(slug)}`, {
      cache: "no-store",
    });
    return parseEnvelope<StoreProduct>(response);
  },

  /**
   * Admin: List all products (requires Sanctum Bearer token)
   */
  async adminList(): Promise<StoreProduct[]> {
    const response = await apiFetch("/api/admin/products?status=all", {
      headers: getAuthHeaders(false),
      cache: "no-store",
    });
    return parseEnvelope<StoreProduct[]>(response);
  },

  /**
   * Admin: Create product (requires Sanctum Bearer token)
   */
  async create(input: ProductInput): Promise<StoreProduct> {
    const response = await apiFetch("/api/admin/products", {
      method: "POST",
      headers: getAuthHeaders(true),
      body: JSON.stringify(input),
    });
    return parseEnvelope<StoreProduct>(response);
  },

  /**
   * Admin: Update product (requires Sanctum Bearer token)
   */
  async update(id: string, patch: Partial<ProductInput>): Promise<StoreProduct> {
    const response = await apiFetch(`/api/admin/products/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: getAuthHeaders(true),
      body: JSON.stringify(patch),
    });
    return parseEnvelope<StoreProduct>(response);
  },

  /**
   * Admin: Delete product (requires Sanctum Bearer token)
   */
  async remove(id: string): Promise<StoreProduct> {
    const response = await apiFetch(`/api/admin/products/${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: getAuthHeaders(false),
    });
    return parseEnvelope<StoreProduct>(response);
  },

  /**
   * Admin: Upload product image (requires Sanctum Bearer token)
   */
  async uploadImage(file: File): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);
    const headers = getAuthHeaders(false) as Record<string, string>;
    delete headers["Content-Type"];

    const response = await apiFetch("/api/admin/products/upload", {
      method: "POST",
      headers,
      body: formData,
    });
    const data = await parseEnvelope<{ url: string }>(response);
    return data.url;
  },
};

