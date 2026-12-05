import { getAuthHeaders } from "@/src/lib/api/auth-token";
import { apiFetch, parseApiEnvelope } from "@/src/lib/api/http-client";

export type CustomerStatus = "active" | "blocked";

export type CustomerItem = {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: CustomerStatus;
  is_blocked: boolean;
  orders: number;
  total_spent: number;
  spent: string;
  joined: string;
  created_at?: string;
};

export type CustomerOrderItem = {
  id: string;
  productId: string;
  name: string;
  slug: string;
  image?: string;
  price: number;
  quantity: number;
  size?: string;
  color?: string;
  lineTotal: number;
};

export type CustomerOrder = {
  id: string;
  reference: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  address?: string;
  city?: string;
  stateName?: string;
  pinCode?: string;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  paymentMethod?: string;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
  formattedDate: string;
  items: CustomerOrderItem[];
};

export type CustomerAddress = {
  id: string | number;
  type?: string;
  address_line1?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  is_default?: boolean;
};

export type CustomerDetail = {
  customer: CustomerItem & {
    addresses?: CustomerAddress[];
  };
  orders: CustomerOrder[];
};

export const customerApiService = {
  async list(): Promise<CustomerItem[]> {
    const res = await apiFetch("/api/admin/customers", {
      headers: getAuthHeaders(false),
      cache: "no-store",
    });
    const data = await parseApiEnvelope<CustomerItem[] | { customers?: CustomerItem[] }>(
      res,
      "Failed to fetch customers",
      false,
    );
    return Array.isArray(data) ? data : (data?.customers ?? []);
  },

  async getDetail(id: string): Promise<CustomerDetail> {
    const res = await apiFetch(`/api/admin/customers/${encodeURIComponent(id)}`, {
      headers: getAuthHeaders(false),
      cache: "no-store",
    });
    return parseApiEnvelope<CustomerDetail>(
      res,
      "Failed to fetch customer details",
      false,
    );
  },

  async toggleBlock(id: string): Promise<{
    id: string;
    name: string;
    status: CustomerStatus;
    is_blocked: boolean;
    message: string;
  }> {
    const res = await apiFetch(
      `/api/admin/customers/${encodeURIComponent(id)}/toggle-block`,
      {
        method: "PATCH",
        headers: getAuthHeaders(true),
      },
    );
    return parseApiEnvelope(res, "Failed to update block status", false);
  },
};
