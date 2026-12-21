import { getAuthHeaders } from "@/src/lib/api/auth-token";
import { apiFetch, parseApiEnvelope } from "@/src/lib/api/http-client";
import type {
  StorefrontSection,
  StorefrontSectionInput,
} from "@/src/lib/store/sections";

export interface UploadedSectionMedia {
  url: string;
  mediaType: "video" | "image";
  mime: string;
  size: number;
}

const parseEnvelope = <T,>(response: Response) =>
  parseApiEnvelope<T>(response, "Unable to sync page section request with server");

export const sectionApiService = {
  /** Public: Fetch active storefront sections (optionally filtered by group). */
  async listPublic(group?: string): Promise<StorefrontSection[]> {
    const query = group ? `?group=${encodeURIComponent(group)}` : "";
    const response = await apiFetch(`/api/sections${query}`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    return parseEnvelope<StorefrontSection[]>(response);
  },

  /** Public: Fetch a single active section by its unique key. */
  async getByKey(key: string): Promise<StorefrontSection> {
    const response = await apiFetch(`/api/sections/${encodeURIComponent(key)}`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    return parseEnvelope<StorefrontSection>(response);
  },

  /** Admin: Fetch all dynamic sections (active and inactive). */
  async listAdmin(): Promise<StorefrontSection[]> {
    const response = await apiFetch("/api/admin/sections", {
      headers: getAuthHeaders(false),
      cache: "no-store",
    });
    return parseEnvelope<StorefrontSection[]>(response);
  },

  /** Admin: Create a new dynamic storefront section block. */
  async create(input: StorefrontSectionInput): Promise<StorefrontSection> {
    const response = await apiFetch("/api/admin/sections", {
      method: "POST",
      headers: getAuthHeaders(true),
      body: JSON.stringify(input),
    });
    return parseEnvelope<StorefrontSection>(response);
  },

  /** Admin: Update an existing section by id or key. */
  async update(
    idOrKey: string,
    patch: Partial<StorefrontSectionInput>,
  ): Promise<StorefrontSection> {
    const response = await apiFetch(
      `/api/admin/sections/${encodeURIComponent(idOrKey)}`,
      {
        method: "PATCH",
        headers: getAuthHeaders(true),
        body: JSON.stringify(patch),
      },
    );
    return parseEnvelope<StorefrontSection>(response);
  },

  /** Admin: Delete a section by id or key. */
  async remove(idOrKey: string): Promise<StorefrontSection> {
    const response = await apiFetch(
      `/api/admin/sections/${encodeURIComponent(idOrKey)}`,
      {
        method: "DELETE",
        headers: getAuthHeaders(false),
      },
    );
    return parseEnvelope<StorefrontSection>(response);
  },

  /** Admin: Upload an image (<=5 MB) or video (<=30 MB) asset for a dynamic section. */
  async uploadMedia(file: File): Promise<UploadedSectionMedia> {
    const formData = new FormData();
    formData.append("file", file);
    const headers = getAuthHeaders(false) as Record<string, string>;
    delete headers["Content-Type"];

    const response = await apiFetch("/api/admin/sections/upload", {
      method: "POST",
      headers,
      body: formData,
    });
    return parseEnvelope<UploadedSectionMedia>(response);
  },
};
