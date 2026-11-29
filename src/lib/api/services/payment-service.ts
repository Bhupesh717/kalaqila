import { getCustomerAuthHeaders } from "@/src/lib/api/customer-auth";
import type { ApiEnvelope } from "@/src/lib/api/types/common";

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
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address?: string;
  city: string;
  stateCode?: string;
  stateName: string;
  pinCode: string;
  subtotal: number;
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
  upiIntentUrl: string | null;
  custRefNum: string;
  order_no: string;
};

export type PaymentStatusResponse = {
  orderId: string;
  orderReference: string;
  custRefNum: string;
  paymentStatus: "pending" | "paid" | "failed" | "refunded";
  orderStatus: string;
  gatewayTxnId?: string | null;
  order?: PaymentOrderSummary | null;
};

async function parsePaymentEnvelope<T>(response: Response): Promise<T> {
  const payload = (await response.json().catch(() => null)) as ApiEnvelope<T> | null;
  if (!response.ok || !payload?.success) {
    throw new Error(
      payload?.error?.message ?? "Unable to process payment request right now.",
    );
  }
  return payload.data;
}

export const paymentApiService = {
  /**
   * Poll PrimeXPay payment status for an active UPI Intent / QR session.
   */
  async checkStatus(orderNo: string): Promise<PaymentStatusResponse> {
    const response = await fetch("/api/primexpay/check-status", {
      method: "POST",
      headers: getCustomerAuthHeaders(true),
      body: JSON.stringify({ order_no: orderNo }),
      cache: "no-store",
    });
    return parsePaymentEnvelope<PaymentStatusResponse>(response);
  },

  /**
   * Create a fresh PrimeXPay UPI Intent for an unpaid / failed order.
   */
  async retryOrderPayment(orderId: string): Promise<CheckoutInitiationResponse> {
    const response = await fetch(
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
    const response = await fetch(
      `/api/orders/${encodeURIComponent(orderId)}`,
      {
        headers: getCustomerAuthHeaders(false),
        cache: "no-store",
      },
    );
    return parsePaymentEnvelope<PaymentOrderSummary>(response);
  },
};
