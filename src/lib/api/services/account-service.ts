import {
  getCustomerAuthHeaders,
  type CustomerUser,
} from "@/src/lib/api/customer-auth";
import { apiFetch, parseApiEnvelope } from "@/src/lib/api/http-client";

export type AccountAddress = {
  id: string | number;
  fullName?: string;
  phone?: string;
  addressLine?: string;
  city?: string;
  stateName?: string;
  stateCode?: string;
  pincode?: string;
  isDefault?: boolean;
};

export type AccountOrderItem = {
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

export type AccountOrder = {
  id: string;
  reference: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  city: string;
  stateName: string;
  pinCode: string;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  promoCode?: string;
  paymentMethod: string;
  paymentStatus: string;
  refundedAmount?: number;
  refundStatus?: "pending" | "partial" | "processed" | "failed" | null;
  refundId?: string | null;
  refundReason?: string | null;
  refundedAt?: string | null;
  orderStatus: string;
  hasMultiQuantityItem?: boolean;
  canCancel?: boolean;
  cancelReasonCode?: string | null;
  cancelBlockedReason?: string | null;
  trackingNumber?: string;
  shippingCarrier?: string;
  createdAt: string;
  formattedDate: string;
  items: AccountOrderItem[];
};

export const accountApiService = {
  async getProfile(): Promise<{
    unauthorized: boolean;
    user: CustomerUser | null;
  }> {
    const response = await apiFetch("/api/users/me", {
      headers: getCustomerAuthHeaders(false),
      cache: "no-store",
    });
    if (response.status === 401) {
      return { unauthorized: true, user: null };
    }
    if (!response.ok) {
      const payload = await response.json().catch(() => null);
      if (payload?.status === 401 || payload?.error === "UNAUTHENTICATED") {
        return { unauthorized: true, user: null };
      }
      return { unauthorized: false, user: null };
    }

    const payload = await response.json().catch(() => null);
    if (payload?.status === 401 || payload?.error === "UNAUTHENTICATED") {
      return { unauthorized: true, user: null };
    }
    return {
      unauthorized: false,
      user: payload?.success && payload.data ? (payload.data as CustomerUser) : null,
    };
  },

  async getAddresses(): Promise<AccountAddress[]> {
    const response = await apiFetch("/api/users/me/addresses", {
      headers: getCustomerAuthHeaders(),
    });
    const data = await parseApiEnvelope<AccountAddress[]>(
      response,
      "Failed to fetch addresses",
      false,
    );
    return Array.isArray(data) ? data : [];
  },

  async getOrders(): Promise<AccountOrder[]> {
    const response = await apiFetch("/api/orders", {
      headers: getCustomerAuthHeaders(),
    });
    const data = await parseApiEnvelope<AccountOrder[]>(
      response,
      "Failed to fetch orders",
      false,
    );
    return Array.isArray(data) ? data : [];
  },

  async trackOrder(
    reference: string,
    phone?: string,
  ): Promise<AccountOrder> {
    const params = new URLSearchParams();
    params.set("reference", reference.trim());
    if (phone?.trim()) {
      params.set("phone", phone.trim());
    }
    const response = await apiFetch(`/api/orders/track?${params.toString()}`);
    return parseApiEnvelope<AccountOrder>(
      response,
      "No matching order found. Please check your order reference number.",
      false,
    );
  },

  async cancelOrder(orderId: string, reason?: string): Promise<AccountOrder> {
    const response = await apiFetch(
      `/api/orders/${encodeURIComponent(orderId)}/cancel`,
      {
        method: "POST",
        headers: getCustomerAuthHeaders(true),
        body: JSON.stringify({ reason }),
      },
    );
    return parseApiEnvelope<AccountOrder>(
      response,
      "Unable to cancel this order right now.",
      false,
    );
  },
};
