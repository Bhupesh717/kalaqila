import { getCustomerAuthHeaders } from "@/src/lib/api/customer-auth";
import { apiFetch, parseApiEnvelope } from "@/src/lib/api/http-client";

export type PaymentOrderItemSummary = {
  id: string;
  productId: string;
  name: string;
  slug?: string | null;
  image?: string | null;
  price: number;
  quantity: number;
  size?: string | null;
  color?: string | null;
  lineTotal: number;
};

export type PaymentOrderSummary = {
  id: string;
  reference: string;
  orderType?: "retail" | "bulk";
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address?: string;
  city: string;
  stateCode?: string;
  stateName: string;
  pinCode: string;
  subtotal: number;
  bulkDiscount?: number;
  discount: number;
  shipping: number;
  total: number;
  promoCode?: string | null;
  paymentMethod: string;
  paymentStatus: "pending" | "paid" | "failed" | "refunded";
  orderStatus: string;
  createdAt?: string;
  formattedDate?: string;
  items?: PaymentOrderItemSummary[];
};

export type CheckoutInitiationResponse = {
  order: PaymentOrderSummary;
  gateway?: string;
  keyId?: string | null;
  razorpayOrderId?: string | null;
  amount?: number;
  currency?: string;
};

export type RazorpayVerifyPayload = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

export type PaymentStatusResponse = {
  orderId: string;
  orderReference: string;
  razorpayOrderId?: string;
  paymentStatus: "pending" | "paid" | "failed" | "refunded";
  orderStatus: string;
  gatewayTxnId?: string | null;
  order?: PaymentOrderSummary | null;
};

const parsePaymentEnvelope = <T,>(response: Response) =>
  parseApiEnvelope<T>(
    response,
    "Unable to process payment request right now.",
    false,
  );

export const paymentApiService = {
  /**
   * Verify Razorpay Checkout signature with backend and finalize the order.
   */
  async verifyRazorpayPayment(
    payload: RazorpayVerifyPayload,
  ): Promise<PaymentStatusResponse> {
    const response = await apiFetch("/api/razorpay/verify", {
      method: "POST",
      headers: getCustomerAuthHeaders(true),
      body: JSON.stringify(payload),
      cache: "no-store",
    });
    return parsePaymentEnvelope<PaymentStatusResponse>(response);
  },

  /**
   * Report a failed Razorpay Checkout attempt while keeping the order retryable.
   */
  async reportRazorpayFailure(payload: {
    order_id?: string;
    razorpay_order_id?: string;
    reason?: string;
  }): Promise<PaymentStatusResponse> {
    const response = await apiFetch("/api/razorpay/failed", {
      method: "POST",
      headers: getCustomerAuthHeaders(true),
      body: JSON.stringify(payload),
      cache: "no-store",
    });
    return parsePaymentEnvelope<PaymentStatusResponse>(response);
  },

  /**
   * Check Razorpay order payment status for recovery/polling.
   */
  async checkStatus(ref: string): Promise<PaymentStatusResponse> {
    const response = await apiFetch("/api/razorpay/check-status", {
      method: "POST",
      headers: getCustomerAuthHeaders(true),
      body: JSON.stringify({ razorpay_order_id: ref, order_id: ref }),
      cache: "no-store",
    });
    return parsePaymentEnvelope<PaymentStatusResponse>(response);
  },

  /**
   * Create a fresh Razorpay order for an unpaid / failed Kala Qila order.
   */
  async retryOrderPayment(orderId: string): Promise<CheckoutInitiationResponse> {
    const response = await apiFetch(
      `/api/orders/${encodeURIComponent(orderId)}/retry`,
      {
        method: "POST",
        headers: getCustomerAuthHeaders(true),
      },
    );
    return parsePaymentEnvelope<CheckoutInitiationResponse>(response);
  },

  /**
   * Fetch order details by numeric ID or #KQ-XXXX reference.
   */
  async getOrder(orderId: string): Promise<PaymentOrderSummary> {
    const response = await apiFetch(
      `/api/orders/${encodeURIComponent(orderId)}`,
      {
        headers: getCustomerAuthHeaders(false),
        cache: "no-store",
      },
    );
    return parsePaymentEnvelope<PaymentOrderSummary>(response);
  },
};
