import { getAuthHeaders } from "@/src/lib/api/auth-token";
import { apiFetch, parseApiEnvelope } from "@/src/lib/api/http-client";

export type DashboardData = {
  stats: {
    grossSales?: number;
    formattedGrossSales?: string;
    grossSalesGrowth?: string;
    totalOrders?: number;
    ordersCount?: number;
    ordersGrowth?: string;
    totalCustomers?: number;
    customersCount?: number;
    customersGrowth?: string;
    lowStockCount?: number;
  };
  salesSeries: Array<{ label: string; amount: string; pct: number }>;
  recentOrders: Array<{
    id: string;
    reference: string;
    customerName?: string;
    customerEmail?: string;
    total: number;
    orderStatus?: string;
    paymentStatus?: string;
    formattedDate?: string;
    paymentMethod?: string;
  }>;
  lowStockProducts: Array<{
    id: string;
    name: string;
    category: string;
    price: number;
    stock: number;
  }>;
};

export const dashboardApiService = {
  async getOverview(): Promise<DashboardData> {
    const res = await apiFetch("/api/admin/dashboard", {
      headers: getAuthHeaders(false),
      cache: "no-store",
    });
    return parseApiEnvelope<DashboardData>(
      res,
      "Failed to fetch admin dashboard",
      true,
    );
  },
};
