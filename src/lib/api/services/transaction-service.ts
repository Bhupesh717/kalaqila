import { getAuthHeaders } from "@/src/lib/api/auth-token";
import { apiFetch, parseApiEnvelope } from "@/src/lib/api/http-client";

export type AdminTransaction = {
  id: string;
  transactionId: string;
  orderId?: number;
  orderReference: string;
  customer: string;
  email?: string;
  phone?: string;
  amount: number;
  formattedAmount: string;
  paymentMethod: string;
  paymentGateway: string;
  gatewayTransactionId?: string;
  status: "success" | "pending" | "failed" | "refunded";
  date: string;
  notes?: string;
  order?: any;
};

const parseEnvelope = <T,>(response: Response) =>
  parseApiEnvelope<T>(response, "Failed to fetch transactions");

export const transactionApiService = {
  async list(params?: { search?: string; status?: string }): Promise<AdminTransaction[]> {
    const searchParams = new URLSearchParams();
    if (params?.search) searchParams.set("search", params.search);
    if (params?.status && params.status !== "all") searchParams.set("status", params.status);

    const qs = searchParams.toString();
    const endpoint = `/api/admin/transactions${qs ? `?${qs}` : ""}`;

    const response = await apiFetch(endpoint, {
      headers: getAuthHeaders(false),
      cache: "no-store",
    });

    return parseEnvelope<AdminTransaction[]>(response);
  },

  async getById(id: string): Promise<AdminTransaction> {
    const response = await apiFetch(`/api/admin/transactions/${encodeURIComponent(id)}`, {
      headers: getAuthHeaders(false),
      cache: "no-store",
    });

    return parseEnvelope<AdminTransaction>(response);
  },

  async updateStatus(
    id: string,
    status: "success" | "pending" | "failed" | "refunded",
    notes?: string,
  ): Promise<any> {
    const response = await apiFetch(
      `/api/admin/transactions/${encodeURIComponent(id)}/status`,
      {
        method: "PATCH",
        headers: getAuthHeaders(true),
        body: JSON.stringify({ status, notes }),
      },
    );

    return parseEnvelope<any>(response);
  },
};
