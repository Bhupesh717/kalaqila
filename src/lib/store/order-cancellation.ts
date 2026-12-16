export type CancellableItemLike = {
  id?: string | number | null;
  productId?: string | number | null;
  product?: { id?: string | number | null } | null;
  quantity: number;
};

export type CancelPolicyReasonCode =
  | "ALREADY_CANCELLED"
  | "MULTI_QUANTITY_NOT_CANCELLABLE"
  | "ORDER_ALREADY_SHIPPED";

export type CustomerCancellationPolicy = {
  canCancel: boolean;
  reasonCode: CancelPolicyReasonCode | null;
  message: string | null;
};

/**
 * Returns true when any single product in the cart/order has quantity > 1.
 * Multi-product orders with quantity 1 per product return false.
 */
export function hasSingleProductOverOneQty(items: CancellableItemLike[] = []): boolean {
  const productTotals = new Map<string, number>();

  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    const qty = Number(item?.quantity ?? 0);
    if (qty > 1) return true;

    const rawProductId = item?.product?.id ?? item?.productId;
    const normalizedProductId =
      rawProductId !== undefined && rawProductId !== null && String(rawProductId).trim() !== ""
        ? `product:${String(rawProductId).trim()}`
        : `item:${String(item?.id ?? i)}`;

    const nextTotal = (productTotals.get(normalizedProductId) ?? 0) + qty;
    if (nextTotal > 1) return true;
    productTotals.set(normalizedProductId, nextTotal);
  }

  return false;
}

const SHIPPED_OR_FINAL_STATUSES = new Set([
  "shipped",
  "out_for_delivery",
  "delivered",
]);

/**
 * Evaluates whether a customer can cancel an order online from the storefront.
 */
export function getCustomerOrderCancellationPolicy(order: {
  orderStatus: string;
  items?: CancellableItemLike[];
  hasMultiQuantityItem?: boolean;
  canCancel?: boolean;
  cancelReasonCode?: string | null;
  cancelBlockedReason?: string | null;
}): CustomerCancellationPolicy {
  const status = String(order.orderStatus || "").toLowerCase();

  if (status === "cancelled") {
    return {
      canCancel: false,
      reasonCode: "ALREADY_CANCELLED",
      message: null,
    };
  }

  const isMultiQty =
    order.hasMultiQuantityItem ?? hasSingleProductOverOneQty(order.items ?? []);

  if (isMultiQty || order.cancelReasonCode === "MULTI_QUANTITY_NOT_CANCELLABLE") {
    return {
      canCancel: false,
      reasonCode: "MULTI_QUANTITY_NOT_CANCELLABLE",
      message:
        order.cancelBlockedReason ||
        "Orders containing more than 1 quantity of any product cannot be cancelled online once confirmed. Please contact administration if you need assistance.",
    };
  }

  if (
    SHIPPED_OR_FINAL_STATUSES.has(status) ||
    order.cancelReasonCode === "ORDER_ALREADY_SHIPPED"
  ) {
    return {
      canCancel: false,
      reasonCode: "ORDER_ALREADY_SHIPPED",
      message:
        status === "delivered"
          ? null
          : order.cancelBlockedReason ||
            "This order has already been shipped and can no longer be cancelled online. Please contact administration for assistance.",
    };
  }

  return {
    canCancel: order.canCancel ?? true,
    reasonCode: null,
    message: null,
  };
}
