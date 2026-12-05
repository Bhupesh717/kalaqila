import { apiFetch, parseApiEnvelope } from "@/src/lib/api/http-client";
import type { StoreCategory } from "@/src/lib/store/catalog";
import type { MasterItem } from "@/src/lib/store/masters";

export type IndianStateOption = {
  code: string;
  name: string;
};

export const storefrontApiService = {
  async getCategories(): Promise<StoreCategory[]> {
    const response = await apiFetch("/api/categories");
    const data = await parseApiEnvelope<StoreCategory[]>(
      response,
      "Failed to fetch categories",
      false,
    );
    return Array.isArray(data) ? data : [];
  },

  async getSubcategories(): Promise<MasterItem[]> {
    const response = await apiFetch("/api/masters/subcategory");
    const data = await parseApiEnvelope<MasterItem[]>(
      response,
      "Failed to fetch subcategories",
      false,
    );
    return Array.isArray(data) ? data : [];
  },

  async getIndianStates(): Promise<IndianStateOption[]> {
    const response = await apiFetch("/api/locations/india");
    const data = await parseApiEnvelope<{ states?: IndianStateOption[] }>(
      response,
      "Failed to fetch states",
      false,
    );
    return Array.isArray(data?.states) ? data.states : [];
  },
};
