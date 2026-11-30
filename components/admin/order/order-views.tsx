"use client";

import type { FormEvent } from "react";
import {
  ChevronDown,
  CreditCard,
  Eye,
  Mail,
  MapPin,
  Package,
  Phone,
  Printer,
  RefreshCw,
  Send,
  ShoppingBag,
  Truck,
  User,
  X,
  XCircle,
} from "lucide-react";
import type {
  AdminOrderDetail,
  AdminOrderRow,
  OrderStatus,
  PaymentStatus,
} from "@/src/lib/api/services/order-service";

import {
  ORDER_STATUS_CONFIG,
  PAYMENT_STATUS_CONFIG,
  formatInr,
} from "@/components/admin/order/order-config";

export function OrdersTable({
  orders,
  busyId,
  onQuickStatusChange,
  onViewOrder,
  onConfirmCancel,
}: {
  orders: AdminOrderRow[];
  busyId: string | null;
  onQuickStatusChange: (orderId: string, newStatus: OrderStatus) => void;
  onViewOrder: (orderId: string) => void;
  onConfirmCancel: (orderId: string) => void;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[850px] text-left text-sm">
        <thead className="bg-background text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
          <tr>
            <th className="px-5 py-4 font-semibold">Order</th>
            <th className="px-5 py-4 font-semibold">Customer</th>
            <th className="px-5 py-4 font-semibold">Items</th>
            <th className="px-5 py-4 font-semibold">Date</th>
            <th className="px-5 py-4 font-semibold">Total</th>
            <th className="px-5 py-4 font-semibold">Status (Change)</th>
            <th className="px-5 py-4 text-right font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => {
            const isBusy = busyId === o.id;
            const statusMeta =
              ORDER_STATUS_CONFIG[o.order_status] || ORDER_STATUS_CONFIG.processing;
            const itemsCount = o.details?.items?.length ?? o.items_count ?? 1;

            return (
              <tr key={o.id} className="border-t border-border transition hover:bg-stone-50/70">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold tracking-wide text-primary">
                      {o.order}
                    </span>
                    {(o.order_type === "bulk" || o.details?.orderType === "bulk") && (
                      <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-primary">
                        Bulk
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-5 py-4">
                  <div className="flex flex-col">
                    <span className="font-serif text-sm font-medium text-primary">
                      {o.customer}
                    </span>
                    <span className="text-xs text-muted-foreground">{o.email}</span>
                  </div>
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-sm bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-700">
                      <Package size={12} className="text-stone-500" />
                      {itemsCount === 1 ? "1 Product" : `${itemsCount} Products`}
                    </span>
                    {o.details?.items?.[0] && (
                      <span className="hidden text-xs text-stone-500 xl:inline truncate max-w-[160px]">
                        {o.details.items[0].name}
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-5 py-4 text-xs text-muted-foreground whitespace-nowrap">
                  {o.date}
                </td>
                <td className="px-5 py-4">
                  <div className="flex flex-col">
                    <span className="font-medium text-primary">{o.total}</span>
                    <span className="text-[10px] text-stone-500">
                      {o.details?.paymentMethod || "COD"} •{" "}
                      <span
                        className={
                          (o.details?.paymentStatus || o.payment_status) === "paid"
                            ? "font-semibold text-emerald-700"
                            : (o.details?.paymentStatus || o.payment_status) === "failed"
                              ? "font-semibold text-rose-700"
                              : (o.details?.paymentStatus || o.payment_status) === "refunded"
                                ? "font-semibold text-purple-700"
                                : "font-semibold text-amber-700"
                        }
                      >
                        {(o.details?.paymentStatus || o.payment_status) === "paid"
                          ? "Paid"
                          : (o.details?.paymentStatus || o.payment_status) === "failed"
                            ? "Failed"
                            : (o.details?.paymentStatus || o.payment_status) === "refunded"
                              ? "Refunded"
                              : "Pending"}
                      </span>
                    </span>
                  </div>
                </td>
                <td className="px-5 py-4">
                  <div className="relative inline-block">
                    <select
                      disabled={isBusy}
                      aria-label={`Update status for order ${o.details?.reference || o.id}`}
                      value={o.order_status}
                      onChange={(e) =>
                        onQuickStatusChange(o.id, e.target.value as OrderStatus)
                      }
                      className={`appearance-none rounded-xs border px-3 py-1 pr-7 text-[11px] font-semibold uppercase tracking-wider outline-none cursor-pointer transition disabled:opacity-50 ${statusMeta.badgeClass}`}
                    >
                      <option value="placed">Placed</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                    <ChevronDown
                      size={13}
                      className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 opacity-70"
                    />
                  </div>
                </td>
                <td className="px-5 py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onViewOrder(o.id)}
                      className="inline-flex items-center gap-1.5 border border-border bg-white px-3 py-1.5 text-xs font-medium text-primary transition hover:border-primary hover:bg-stone-50"
                    >
                      <Eye size={13} />
                      <span>View</span>
                    </button>
                    {o.order_status !== "cancelled" && o.order_status !== "delivered" && (
                      <button
                        type="button"
                        onClick={() => onConfirmCancel(o.id)}
                        disabled={isBusy}
                        title="Cancel order"
                        className="border border-rose-200 bg-white p-1.5 text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                      >
                        <XCircle size={14} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function OrderFulfillmentForm({
  order,
  editStatus,
  editPaymentStatus,
  editCarrier,
  editTracking,
  updatingStatus,
  onStatusChange,
  onPaymentStatusChange,
  onCarrierChange,
  onTrackingChange,
  onRequestCancel,
  onSubmit,
}: {
  order: AdminOrderDetail;
  editStatus: OrderStatus;
  editPaymentStatus: PaymentStatus;
  editCarrier: string;
  editTracking: string;
  updatingStatus: boolean;
  onStatusChange: (val: OrderStatus) => void;
  onPaymentStatusChange: (val: PaymentStatus) => void;
  onCarrierChange: (val: string) => void;
  onTrackingChange: (val: string) => void;
  onRequestCancel: (id: string) => void;
  onSubmit: (e: FormEvent) => void;
}) {
  return (
    <form onSubmit={onSubmit} className="border border-accent/20 bg-amber-50/20 p-4 sm:p-5">
      <div className="flex items-center justify-between border-b border-border/60 pb-3">
        <div className="flex items-center gap-2 text-primary font-serif font-semibold">
          <Truck size={17} className="text-accent" />
          <span>Fulfillment &amp; Delivery Status</span>
        </div>
        {order.orderStatus !== "cancelled" && (
          <button
            type="button"
            onClick={() => onRequestCancel(order.id)}
            className="text-xs font-semibold uppercase tracking-wider text-rose-600 hover:underline"
          >
            Cancel Order
          </button>
        )}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="order-edit-status" className="text-xs font-medium text-stone-700">
            Order Status *
          </label>
          <div className="relative mt-1">
            <select
              id="order-edit-status"
              value={editStatus}
              onChange={(e) => onStatusChange(e.target.value as OrderStatus)}
              className="w-full appearance-none border border-input bg-white px-3 py-2 pr-7 text-xs font-medium text-primary outline-none focus:border-accent"
            >
              <option value="placed">Placed</option>
              <option value="confirmed">Confirmed</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <ChevronDown
              size={14}
              className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400"
            />
          </div>
        </div>

        <div>
          <label htmlFor="order-edit-payment-status" className="text-xs font-medium text-stone-700">
            Payment Status
          </label>
          <div className="relative mt-1">
            <select
              id="order-edit-payment-status"
              value={editPaymentStatus}
              onChange={(e) => onPaymentStatusChange(e.target.value as PaymentStatus)}
              className="w-full appearance-none border border-input bg-white px-3 py-2 pr-7 text-xs font-medium text-primary outline-none focus:border-accent"
            >
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>
            <ChevronDown
              size={14}
              className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400"
            />
          </div>
        </div>

        <div>
          <label htmlFor="order-edit-carrier" className="text-xs font-medium text-stone-700">
            Shipping Carrier
          </label>
          <input
            id="order-edit-carrier"
            type="text"
            value={editCarrier}
            onChange={(e) => onCarrierChange(e.target.value)}
            placeholder="e.g. Delhivery Express"
            className="mt-1 w-full border border-input bg-white px-3 py-2 text-xs outline-none focus:border-accent"
          />
        </div>

        <div>
          <label htmlFor="order-edit-tracking" className="text-xs font-medium text-stone-700">
            Tracking #
          </label>
          <input
            id="order-edit-tracking"
            type="text"
            value={editTracking}
            onChange={(e) => onTrackingChange(e.target.value)}
            placeholder="e.g. DELHIVERY8921389"
            className="mt-1 w-full border border-input bg-white px-3 py-2 text-xs font-mono outline-none focus:border-accent"
          />
        </div>
      </div>

      <div className="mt-4 flex justify-end">
        <button
          type="submit"
          disabled={updatingStatus}
          className="inline-flex items-center gap-1.5 bg-accent px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-accent/90 disabled:opacity-50"
        >
          <Send size={13} />
          <span>{updatingStatus ? "Updating..." : "Update Status & Fulfillment"}</span>
        </button>
      </div>
    </form>
  );
}

function OrderItemsCard({ order }: { order: AdminOrderDetail }) {
  return (
    <div className="border border-border bg-white p-5">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <Package size={17} className="text-accent" />
          <h3 className="font-serif text-lg text-primary">
            Products in this Order ({order.items?.length ?? 0})
          </h3>
        </div>
        <span className="text-xs text-muted-foreground">
          {order.items?.length === 1 ? "Single Item Order" : "Multiple Items Order"}
        </span>
      </div>

      <div className="mt-4 divide-y divide-border/60">
        {order.items?.map((item) => {
          const lineTotal = item.lineTotal || item.price * item.quantity;
          return (
            <div
              key={item.id}
              className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-3.5">
                <div className="relative size-16 shrink-0 overflow-hidden rounded-xs border border-border bg-stone-100">
                  {item.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.image}
                      alt={item.name}
                      className="size-full object-cover object-center"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center text-stone-400">
                      <ShoppingBag size={20} />
                    </div>
                  )}
                </div>
                <div>
                  <h4 className="font-serif text-sm font-semibold text-primary">{item.name}</h4>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-stone-600">
                    {item.size && (
                      <span className="rounded-xs bg-stone-100 px-2 py-0.5 text-[10px] font-medium text-stone-700">
                        Size: {item.size}
                      </span>
                    )}
                    {item.color && (
                      <span className="rounded-xs bg-stone-100 px-2 py-0.5 text-[10px] font-medium text-stone-700">
                        Color: {item.color}
                      </span>
                    )}
                    <span className="text-muted-foreground">
                      Qty: {item.quantity} × Rs. {formatInr(Number(item.price))}
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-right sm:shrink-0">
                <span className="font-serif text-base font-semibold text-primary">
                  Rs. {formatInr(Number(lineTotal))}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function OrderCustomerAndSummaryGrid({ order }: { order: AdminOrderDetail }) {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      <div className="border border-border bg-white p-5">
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <User size={16} className="text-accent" />
          <h4 className="font-serif text-base font-semibold text-primary">
            Customer &amp; Delivery
          </h4>
        </div>
        <div className="mt-4 space-y-3 text-xs">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Customer Name
            </p>
            <p className="mt-0.5 font-medium text-primary">{order.customerName}</p>
          </div>
          <div className="flex items-center gap-2 text-stone-700">
            <Mail size={13} className="text-stone-400" />
            <span>{order.customerEmail}</span>
          </div>
          {order.customerPhone && (
            <div className="flex items-center gap-2 text-stone-700">
              <Phone size={13} className="text-stone-400" />
              <span>{order.customerPhone}</span>
            </div>
          )}
          <div className="border-t border-border/60 pt-3">
            <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              <MapPin size={12} className="text-accent" />
              Shipping Address
            </p>
            <p className="mt-1 leading-relaxed text-stone-800">
              {order.address}
              <br />
              {order.city}, {order.stateName} {order.pinCode}
            </p>
          </div>
          {order.notes && (
            <div className="border-t border-border/60 pt-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Customer / Bulk Notes
              </p>
              <p className="mt-1 rounded bg-secondary/50 p-2 text-xs text-primary">
                {order.notes}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="border border-border bg-white p-5">
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <CreditCard size={16} className="text-accent" />
          <h4 className="font-serif text-base font-semibold text-primary">
            Payment &amp; Summary
          </h4>
        </div>
        <div className="mt-4 space-y-2.5 text-xs">
          <div className="flex justify-between">
            <span className="text-stone-600">Payment Method:</span>
            <span className="font-medium uppercase text-primary">
              {order.paymentMethod || "COD"}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-stone-600">Payment Status:</span>
            <span
              className={`border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${PAYMENT_STATUS_CONFIG[order.paymentStatus]?.badgeClass || ""
                }`}
            >
              {order.paymentStatus}
            </span>
          </div>
          <div className="flex justify-between border-t border-border/60 pt-2.5">
            <span className="text-stone-600">Subtotal:</span>
            <span className="font-medium text-primary">Rs. {formatInr(Number(order.subtotal))}</span>
          </div>
          {Number(order.bulkDiscount) > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Bulk Order Discount:</span>
              <span>- Rs. {formatInr(Number(order.bulkDiscount))}</span>
            </div>
          )}
          {order.discount > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Discount {order.promoCode ? `(${order.promoCode})` : ""}:</span>
              <span>- Rs. {formatInr(Number(order.discount))}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-stone-600">Shipping:</span>
            <span className="font-medium text-primary">
              {order.shipping > 0 ? `Rs. ${formatInr(Number(order.shipping))}` : "Free"}
            </span>
          </div>
          <div className="flex items-baseline justify-between border-t border-border pt-3">
            <span className="font-serif text-sm font-bold text-primary">Grand Total:</span>
            <span className="font-serif text-xl font-bold text-accent">
              Rs. {formatInr(Number(order.total))}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function OrderDetailDialog({
  selectedOrderId,
  order,
  detailLoading,
  editStatus,
  editPaymentStatus,
  editCarrier,
  editTracking,
  updatingStatus,
  onStatusChange,
  onPaymentStatusChange,
  onCarrierChange,
  onTrackingChange,
  onSaveFulfillment,
  onRequestCancel,
  onPrint,
  onClose,
}: {
  selectedOrderId: string;
  order: AdminOrderDetail | null;
  detailLoading: boolean;
  editStatus: OrderStatus;
  editPaymentStatus: PaymentStatus;
  editCarrier: string;
  editTracking: string;
  updatingStatus: boolean;
  onStatusChange: (val: OrderStatus) => void;
  onPaymentStatusChange: (val: PaymentStatus) => void;
  onCarrierChange: (val: string) => void;
  onTrackingChange: (val: string) => void;
  onSaveFulfillment: (e: FormEvent) => void;
  onRequestCancel: (id: string) => void;
  onPrint: () => void;
  onClose: () => void;
}) {
  return (
    <dialog
      open
      aria-modal="true"
      aria-labelledby="order-detail-title"
      className="fixed inset-0 z-50 m-0 flex h-dvh w-screen max-w-none max-h-none items-center justify-center overflow-y-auto border-0 bg-black/60 p-3 sm:p-5 backdrop-blur-xs"
    >
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={() => {
          if (!updatingStatus) onClose();
        }}
        className="fixed inset-0 -z-10 cursor-default bg-transparent"
      />
      <div
        className="relative my-auto flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden border border-border bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-border bg-stone-50/70 p-5 sm:p-6">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">
              Order Details &amp; Fulfillment
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <h2 id="order-detail-title" className="font-mono text-2xl font-bold text-primary">
                {order?.reference ?? `#MV-${selectedOrderId}`}
              </h2>
              {order?.orderType === "bulk" && (
                <span className="inline-flex items-center border border-primary/25 bg-primary/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-primary">
                  Bulk Order
                </span>
              )}
              {order && (
                <span
                  className={`inline-flex items-center gap-1 border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${ORDER_STATUS_CONFIG[order.orderStatus]?.badgeClass || ""
                    }`}
                >
                  {ORDER_STATUS_CONFIG[order.orderStatus]?.label || order.orderStatus}
                </span>
              )}
              <span className="text-xs text-muted-foreground">
                Placed on {order?.formattedDate}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onPrint}
              className="hidden sm:inline-flex items-center gap-1.5 border border-border bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
              title="Print invoice / order summary"
            >
              <Printer size={14} />
              <span>Print</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={updatingStatus}
              aria-label="Close order details"
              className="p-1.5 text-stone-400 hover:text-stone-700 disabled:opacity-50"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {detailLoading ? (
            <div className="flex flex-col items-center justify-center py-16">
              <RefreshCw className="size-6 animate-spin text-accent" />
              <p className="mt-3 text-xs text-muted-foreground">
                Loading full order details &amp; items...
              </p>
            </div>
          ) : order ? (
            <>
              <OrderFulfillmentForm
                order={order}
                editStatus={editStatus}
                editPaymentStatus={editPaymentStatus}
                editCarrier={editCarrier}
                editTracking={editTracking}
                updatingStatus={updatingStatus}
                onStatusChange={onStatusChange}
                onPaymentStatusChange={onPaymentStatusChange}
                onCarrierChange={onCarrierChange}
                onTrackingChange={onTrackingChange}
                onRequestCancel={onRequestCancel}
                onSubmit={onSaveFulfillment}
              />

              <OrderItemsCard order={order} />

              <OrderCustomerAndSummaryGrid order={order} />
            </>
          ) : null}
        </div>

        <div className="flex justify-end border-t border-border bg-stone-50/70 p-4">
          <button
            type="button"
            onClick={onClose}
            className="bg-primary px-5 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-white hover:bg-primary/90"
          >
            Done
          </button>
        </div>
      </div>
    </dialog>
  );
}

export function OrderCancelDialog({
  busy,
  cancelReason,
  onReasonChange,
  onClose,
  onConfirm,
}: {
  busy: boolean;
  cancelReason: string;
  onReasonChange: (val: string) => void;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <dialog
      open
      aria-modal="true"
      aria-labelledby="cancel-dialog-title"
      className="fixed inset-0 z-50 m-0 flex h-dvh w-screen max-w-none max-h-none items-center justify-center overflow-y-auto border-0 bg-black/60 p-4"
    >
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={() => {
          if (!busy) onClose();
        }}
        className="fixed inset-0 -z-10 cursor-default bg-transparent"
      />
      <div
        className="relative my-auto w-full max-w-sm border border-border bg-white p-6 shadow-2xl"
      >
        <div className="flex items-center gap-3 text-rose-600">
          <XCircle size={22} />
          <h3 id="cancel-dialog-title" className="font-serif text-xl text-primary">
            Cancel Order
          </h3>
        </div>
        <p className="mt-3 text-xs text-muted-foreground leading-relaxed">
          Are you sure you want to cancel this order? This will mark the order as
          cancelled and notify the records.
        </p>
        <div className="mt-3">
          <label htmlFor="cancel-order-reason" className="text-[11px] font-medium text-stone-700">
            Cancellation Reason (Optional)
          </label>
          <input
            id="cancel-order-reason"
            type="text"
            value={cancelReason}
            onChange={(e) => onReasonChange(e.target.value)}
            placeholder="e.g. Customer requested cancellation"
            className="mt-1 w-full border border-input bg-white px-3 py-2 text-xs outline-none focus:border-accent"
          />
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="border border-input px-4 py-2 text-[10px] uppercase tracking-wider text-stone-700 hover:bg-stone-50"
          >
            Keep Order
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="bg-rose-600 px-4 py-2 text-[10px] font-semibold uppercase tracking-wider text-white hover:bg-rose-700 disabled:opacity-50"
          >
            {busy ? "Cancelling..." : "Confirm Cancel"}
          </button>
        </div>
      </div>
    </dialog>
  );
}
