import type { OrderStatus, PaymentStatus } from "@/src/lib/api/services/order-service";

const INR_FORMATTER = new Intl.NumberFormat("en-IN");

export function formatInr(value: number): string {
  return INR_FORMATTER.format(value);
}

export const ORDER_STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; badgeClass: string }
> = {
  placed: { label: "Placed", badgeClass: "border-stone-300 bg-stone-100 text-stone-700" },
  confirmed: { label: "Confirmed", badgeClass: "border-blue-200 bg-blue-50 text-blue-700" },
  processing: { label: "Processing", badgeClass: "border-amber-200 bg-amber-50 text-amber-700" },
  shipped: { label: "Shipped", badgeClass: "border-sky-200 bg-sky-50 text-sky-700" },
  delivered: { label: "Delivered", badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-700" },
  cancelled: { label: "Cancelled", badgeClass: "border-rose-200 bg-rose-50 text-rose-700" },
};

export const PAYMENT_STATUS_CONFIG: Record<PaymentStatus, { badgeClass: string }> = {
  paid: { badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-700" },
  pending: { badgeClass: "border-amber-200 bg-amber-50 text-amber-700" },
  failed: { badgeClass: "border-rose-200 bg-rose-50 text-rose-700" },
  refunded: { badgeClass: "border-purple-200 bg-purple-50 text-purple-700" },
};
