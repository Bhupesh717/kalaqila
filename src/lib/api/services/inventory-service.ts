import { getAuthHeaders } from "@/src/lib/api/auth-token";
import { apiFetch } from "@/src/lib/api/http-client";
import { parseApiEnvelope } from "@/src/lib/api/http-client";

const parseEnvelope = <T,>(response: Response) =>
  parseApiEnvelope<T>(response, "Failed to communicate with inventory server");

export type InventoryHealth = "in_stock" | "low_stock" | "out_of_stock";

export type InventorySummary = {
  totalProducts: number;
  totalSkus: number;
  totalUnits: number;
  lowStockCount: number;
  outOfStockCount: number;
  totalValue: number;
  lowThreshold: number;
};

export type InventorySkuItem = {
  key: string;
  productId: string;
  productDbId: number;
  productSlug: string;
  productName: string;
  productImage: string;
  productStatus: "active" | "inactive";
  category: string;
  categorySlug: string;
  variantId: string | null;
  sku: string;
  color: string;
  colorCode: string | null;
  size: string;
  price: number;
  stock: number;
  stockValue: number;
  health: InventoryHealth;
  updatedAt?: string;
};

export type InventoryMovementLog = {
  id: string;
  productId: string;
  variantId: string | null;
  sku: string | null;
  productName: string;
  variantLabel: string | null;
  type: "restock" | "deduction" | "adjustment" | "order" | "return" | string;
  delta: number;
  previousStock: number;
  newStock: number;
  reason: string | null;
  reference: string | null;
  performedBy: string | null;
  createdAt: string | null;
  formattedTime?: string;
};

export type InventoryOverviewResponse = {
  summary: InventorySummary;
  items: InventorySkuItem[];
  logs: InventoryMovementLog[];
};

export type InventoryFilters = {
  search?: string;
  category?: string;
  health?: "all" | InventoryHealth;
};

const IST_LOG_FORMATTER = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

export const inventoryApiService = {
  async getOverview(filters: InventoryFilters = {}): Promise<InventoryOverviewResponse> {
    const params = new URLSearchParams();
    if (filters.search?.trim()) params.set("search", filters.search.trim());
    if (filters.category && filters.category !== "all") params.set("category", filters.category);
    if (filters.health && filters.health !== "all") params.set("health", filters.health);

    const qs = params.toString();
    const response = await apiFetch(`/api/admin/inventory${qs ? `?${qs}` : ""}`, {
      headers: getAuthHeaders(false),
      cache: "no-store",
    });
    const data = await parseEnvelope<InventoryOverviewResponse>(response);
    return {
      ...data,
      logs: data.logs.map((log) => ({
        ...log,
        formattedTime: log.createdAt
          ? `${IST_LOG_FORMATTER.format(new Date(log.createdAt))} IST`
          : "—",
      })),
    };
  },

  async adjustStock(payload: {
    productId: string;
    variantId?: string | null;
    mode: "set" | "delta";
    value: number;
    type?: "restock" | "deduction" | "adjustment" | "return";
    reason?: string;
  }): Promise<{
    productId: string;
    variantId: string | null;
    stock: number;
    productStock: number;
    logCreated: boolean;
  }> {
    const response = await apiFetch("/api/admin/inventory/adjust", {
      method: "PATCH",
      headers: getAuthHeaders(true),
      body: JSON.stringify(payload),
    });
    return parseEnvelope(response);
  },

  async bulkAdjust(
    adjustments: Array<{
      productId: string;
      variantId?: string | null;
      stock: number;
      reason?: string;
    }>,
  ): Promise<{ updatedCount: number }> {
    const response = await apiFetch("/api/admin/inventory/bulk-adjust", {
      method: "POST",
      headers: getAuthHeaders(true),
      body: JSON.stringify({ adjustments }),
    });
    return parseEnvelope(response);
  },
};
