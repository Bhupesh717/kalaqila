import { getAuthHeaders } from "@/src/lib/api/auth-token";
import { apiFetch, parseApiEnvelope } from "@/src/lib/api/http-client";

export type OrderStatus =
  | "placed"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";
export type RefundStatus = "pending" | "partial" | "processed" | "failed" | null;
export type RefundSpeed = "normal" | "optimum";

export type OrderItemDetail = {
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

export type AdminOrderDetail = {
  id: string;
  reference: string;
  orderType?: "retail" | "bulk";
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  address?: string;
  city?: string;
  stateCode?: string;
  stateName?: string;
  pinCode?: string;
  subtotal: number;
  bulkDiscount?: number;
  discount: number;
  shipping: number;
  total: number;
  promoCode?: string | null;
  notes?: string | null;
  paymentMethod?: string;
  paymentStatus: PaymentStatus;
  paymentGateway?: string | null;
  gatewayTransactionId?: string | null;
  refundedAmount?: number;
  refundStatus?: RefundStatus;
  refundId?: string | null;
  refundReason?: string | null;
  refundedAt?: string | null;
  orderStatus: OrderStatus;
  trackingNumber?: string | null;
  shippingCarrier?: string | null;
  createdAt: string;
  formattedDate: string;
  items: OrderItemDetail[];
};

export type AdminOrderRow = {
  id: string;
  order: string;
  order_type?: "retail" | "bulk";
  customer: string;
  email: string;
  phone: string;
  date: string;
  total: string;
  total_raw: number;
  status: string;
  order_status: OrderStatus;
  payment_status: PaymentStatus;
  payment_method: string;
  refund_status?: RefundStatus;
  refunded_amount?: number;
  items_count: number;
  details: AdminOrderDetail;
};

export type OrderRefundResult = {
  order: AdminOrderDetail;
  refund: {
    id?: string | null;
    status?: string | null;
    amount?: number | null;
    speed?: string | null;
  };
};

export const orderApiService = {
  async list(): Promise<AdminOrderRow[]> {
    const res = await apiFetch("/api/admin/orders", {
      headers: getAuthHeaders(false),
      cache: "no-store",
    });
    const data = await parseApiEnvelope<AdminOrderRow[] | { orders?: AdminOrderRow[] }>(
      res,
      "Failed to fetch orders",
      false,
    );
    return Array.isArray(data) ? data : (data?.orders ?? []);
  },

  async get(id: string): Promise<AdminOrderDetail> {
    const res = await apiFetch(`/api/admin/orders/${encodeURIComponent(id)}`, {
      headers: getAuthHeaders(false),
      cache: "no-store",
    });
    return parseApiEnvelope<AdminOrderDetail>(
      res,
      "Failed to fetch order details",
      false,
    );
  },

  async update(
    id: string,
    data: {
      orderStatus?: OrderStatus;
      trackingNumber?: string;
      shippingCarrier?: string;
      paymentStatus?: PaymentStatus;
      notes?: string;
    },
  ): Promise<AdminOrderDetail> {
    const res = await apiFetch(`/api/admin/orders/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: getAuthHeaders(true),
      body: JSON.stringify(data),
    });
    return parseApiEnvelope<AdminOrderDetail>(res, "Failed to update order", false);
  },

  async cancel(
    id: string,
    notes?: string,
    options?: { refund?: boolean; speed?: RefundSpeed },
  ): Promise<AdminOrderDetail> {
    const res = await apiFetch(
      `/api/admin/orders/${encodeURIComponent(id)}/cancel`,
      {
        method: "POST",
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          notes,
          refund: options?.refund ?? false,
          speed: options?.speed ?? "normal",
        }),
      },
    );
    return parseApiEnvelope<AdminOrderDetail>(res, "Failed to cancel order", false);
  },

  async refund(
    id: string,
    payload: {
      amount?: number;
      reason?: string;
      speed?: RefundSpeed;
      cancelOrder?: boolean;
      restoreStock?: boolean;
    },
  ): Promise<OrderRefundResult> {
    const res = await apiFetch(
      `/api/admin/orders/${encodeURIComponent(id)}/refund`,
      {
        method: "POST",
        headers: getAuthHeaders(true),
        body: JSON.stringify(payload),
      },
    );
    return parseApiEnvelope<OrderRefundResult>(res, "Failed to initiate Razorpay refund", false);
  },

  async syncRefund(id: string): Promise<{ order: AdminOrderDetail }> {
    const res = await apiFetch(
      `/api/admin/orders/${encodeURIComponent(id)}/refund/sync`,
      {
        method: "POST",
        headers: getAuthHeaders(true),
      },
    );
    return parseApiEnvelope<{ order: AdminOrderDetail }>(
      res,
      "Failed to sync refund status",
      false,
    );
  },
};
