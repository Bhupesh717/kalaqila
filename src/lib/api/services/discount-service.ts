import { getAuthHeaders } from "@/src/lib/api/auth-token";
import { apiFetch, parseApiEnvelope } from "@/src/lib/api/http-client";

export type DiscountType = "percentage" | "fixed";
export type DiscountStatus = "active" | "expired" | "disabled";

export type DiscountItem = {
  id: string;
  code: string;
  type: DiscountType;
  value: number;
  label?: string;
  active: boolean;
  status: DiscountStatus;
  usageLimit: number | null;
  timesUsed: number;
  minOrderAmount?: number;
  maxDiscountAmount?: number | null;
};

export type CreateDiscountPayload = {
  code: string;
  type: DiscountType;
  value: number;
  label?: string;
  usageLimit?: number | null;
  minOrderAmount?: number;
  maxDiscountAmount?: number | null;
  status?: DiscountStatus;
};

export type UpdateDiscountPayload = Partial<CreateDiscountPayload>;

export const discountApiService = {
  async list(): Promise<DiscountItem[]> {
    const res = await apiFetch("/api/admin/discounts", {
      headers: getAuthHeaders(false),
      cache: "no-store",
    });
    const data = await parseApiEnvelope<DiscountItem[] | { discounts?: DiscountItem[] }>(
      res,
      "Failed to fetch discounts",
      false,
    );
    return Array.isArray(data) ? data : (data?.discounts ?? []);
  },

  async create(data: CreateDiscountPayload): Promise<DiscountItem> {
    const res = await apiFetch("/api/admin/discounts", {
      method: "POST",
      headers: getAuthHeaders(true),
      body: JSON.stringify(data),
    });
    return parseApiEnvelope<DiscountItem>(res, "Failed to create discount", false);
  },

  async update(id: string, data: UpdateDiscountPayload): Promise<DiscountItem> {
    const res = await apiFetch(`/api/admin/discounts/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: getAuthHeaders(true),
      body: JSON.stringify(data),
    });
    return parseApiEnvelope<DiscountItem>(res, "Failed to update discount", false);
  },

  async delete(id: string): Promise<void> {
    const res = await apiFetch(`/api/admin/discounts/${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: getAuthHeaders(false),
    });
    await parseApiEnvelope<unknown>(res, "Failed to delete discount", false);
  },
};
