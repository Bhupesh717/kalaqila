import { getAuthHeaders } from "@/src/lib/api/auth-token";
import { apiFetch, parseApiEnvelope } from "@/src/lib/api/http-client";
import type {
  BannerStatus,
  StoreBanner,
  StoreBannerInput,
} from "@/src/lib/store/banners";

const parseEnvelope = <T,>(response: Response) =>
  parseApiEnvelope<T>(response, "Unable to sync banner request with server");

export const bannerApiService = {
  /**
   * List banners. If in admin context, fetches from /api/admin/banners; otherwise public /api/banners.
   */
  async list(status: BannerStatus | "all" = "all", isAdmin = true): Promise<StoreBanner[]> {
    const query = status === "all" ? "" : `?status=${encodeURIComponent(status)}`;
    const endpoint = isAdmin ? `/api/admin/banners${query}` : `/api/banners${query}`;
    const response = await apiFetch(endpoint, {
      headers: isAdmin ? getAuthHeaders(false) : { Accept: "application/json" },
      cache: "no-store",
    });
    return parseEnvelope<StoreBanner[]>(response);
  },

  async create(input: StoreBannerInput): Promise<StoreBanner> {
    const response = await apiFetch("/api/admin/banners", {
      method: "POST",
      headers: getAuthHeaders(true),
      body: JSON.stringify(input),
    });
    return parseEnvelope<StoreBanner>(response);
  },

  async update(
    id: string,
    patch: Partial<StoreBannerInput>,
  ): Promise<StoreBanner> {
    const response = await apiFetch(
      `/api/admin/banners/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        headers: getAuthHeaders(true),
        body: JSON.stringify(patch),
      },
    );
    return parseEnvelope<StoreBanner>(response);
  },

  async move(id: string, direction: "up" | "down"): Promise<StoreBanner[]> {
    const response = await apiFetch("/api/admin/banners", {
      method: "POST",
      headers: getAuthHeaders(true),
      body: JSON.stringify({ action: "reorder", id, direction }),
    });
    return parseEnvelope<StoreBanner[]>(response);
  },

  async remove(id: string): Promise<StoreBanner> {
    const response = await apiFetch(
      `/api/admin/banners/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
        headers: getAuthHeaders(false),
      },
    );
    return parseEnvelope<StoreBanner>(response);
  },

  async reset(): Promise<StoreBanner[]> {
    return this.list("all", true);
  },

  async uploadImage(file: File): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);
    const headers = getAuthHeaders(false) as Record<string, string>;
    delete headers["Content-Type"];

    const response = await apiFetch("/api/admin/banners/upload", {
      method: "POST",
      headers,
      body: formData,
    });
    const data = await parseEnvelope<{ url: string }>(response);
    return data.url;
  },
};
