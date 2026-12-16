"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { ORDER_STATUS_CONFIG } from "@/components/admin/order/order-config";
import { useTablePagination } from "@/components/admin/use-table-pagination";
import {
  orderApiService,
  type AdminOrderDetail,
  type AdminOrderRow,
  type OrderStatus,
  type PaymentStatus,
  type RefundSpeed,
} from "@/src/lib/api/services/order-service";

export type OrderStatusFilter = "all" | OrderStatus;

/** Manages admin order listing, filtering, detail loading, and fulfillment mutations. */
export function useOrderManager() {
  const [orders, setOrders] = useState<AdminOrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatusFilter>("all");

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [activeOrderDetail, setActiveOrderDetail] = useState<AdminOrderDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [editStatus, setEditStatus] = useState<OrderStatus>("processing");
  const [editTracking, setEditTracking] = useState("");
  const [editCarrier, setEditCarrier] = useState("");
  const [editPaymentStatus, setEditPaymentStatus] = useState<PaymentStatus>("pending");
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelWithRefund, setCancelWithRefund] = useState(false);

  const [refundTargetOrder, setRefundTargetOrder] = useState<AdminOrderDetail | null>(null);
  const [refundMode, setRefundMode] = useState<"full" | "partial">("full");
  const [refundAmount, setRefundAmount] = useState("");
  const [refundSpeed, setRefundSpeed] = useState<RefundSpeed>("normal");
  const [refundReason, setRefundReason] = useState("");
  const [refundCancelOrder, setRefundCancelOrder] = useState(true);
  const [refundRestoreStock, setRefundRestoreStock] = useState(true);
  const [refundBusy, setRefundBusy] = useState(false);
  const [syncingRefundId, setSyncingRefundId] = useState<string | null>(null);

  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );

  const syncFulfillmentDraft = useCallback((detail: AdminOrderDetail) => {
    setActiveOrderDetail(detail);
    setEditStatus(detail.orderStatus || "processing");
    setEditTracking(detail.trackingNumber || "");
    setEditCarrier(detail.shippingCarrier || "");
    setEditPaymentStatus(detail.paymentStatus || "pending");
  }, []);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      setOrders(await orderApiService.list());
    } catch (err) {
      console.error("Failed to fetch admin orders", err);
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to load orders",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  useEffect(() => {
    if (!selectedOrderId) {
      setActiveOrderDetail(null);
      return;
    }

    const found = orders.find((o) => o.id === selectedOrderId || o.order === selectedOrderId);
    if (found?.details) {
      syncFulfillmentDraft(found.details);
    }

    setDetailLoading(true);
    orderApiService
      .get(selectedOrderId)
      .then(syncFulfillmentDraft)
      .catch((err) => console.error("Failed to load full order detail", err))
      .finally(() => setDetailLoading(false));
  }, [selectedOrderId, orders, syncFulfillmentDraft]);

  useEffect(() => {
    if (!selectedOrderId && !confirmCancelId && !refundTargetOrder) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedOrderId(null);
        setConfirmCancelId(null);
        setRefundTargetOrder(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedOrderId, confirmCancelId, refundTargetOrder]);

  const counts = useMemo(
    () => ({
      processing: orders.filter((o) => o.order_status === "processing").length,
      shipped: orders.filter((o) => o.order_status === "shipped").length,
      delivered: orders.filter((o) => o.order_status === "delivered").length,
      cancelled: orders.filter((o) => o.order_status === "cancelled").length,
    }),
    [orders],
  );

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "all" && o.order_status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.order.toLowerCase().includes(q) ||
        o.customer.toLowerCase().includes(q) ||
        o.email.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter]);

  const pagination = useTablePagination(filteredOrders);

  const applyUpdatedOrder = useCallback(
    (updated: AdminOrderDetail) => {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === updated.id || o.order === updated.reference
            ? {
                ...o,
                status: updated.orderStatus.charAt(0).toUpperCase() + updated.orderStatus.slice(1),
                order_status: updated.orderStatus,
                payment_status: updated.paymentStatus,
                refund_status: updated.refundStatus ?? null,
                refunded_amount: updated.refundedAmount ?? 0,
                details: updated,
              }
            : o,
        ),
      );
      if (
        activeOrderDetail &&
        (activeOrderDetail.id === updated.id || activeOrderDetail.reference === updated.reference)
      ) {
        syncFulfillmentDraft(updated);
      }
    },
    [activeOrderDetail, syncFulfillmentDraft],
  );

  async function handleQuickStatusChange(orderId: string, newStatus: OrderStatus) {
    setBusyId(orderId);
    setFeedback(null);
    try {
      const updated = await orderApiService.update(orderId, { orderStatus: newStatus });
      applyUpdatedOrder(updated);
      setFeedback({
        type: "success",
        message: `Order ${updated.reference} status updated to ${ORDER_STATUS_CONFIG[newStatus]?.label || newStatus}.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to update status",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleSaveFulfillment(e: FormEvent) {
    e.preventDefault();
    if (!activeOrderDetail) return;

    setUpdatingStatus(true);
    setFeedback(null);
    try {
      const updated = await orderApiService.update(activeOrderDetail.id, {
        orderStatus: editStatus,
        shippingCarrier: editCarrier.trim() || undefined,
        trackingNumber: editTracking.trim() || undefined,
        paymentStatus: editPaymentStatus,
      });

      applyUpdatedOrder(updated);
      setFeedback({
        type: "success",
        message: `Order ${updated.reference} fulfillment details updated successfully.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to update order",
      });
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function handleConfirmCancel() {
    if (!confirmCancelId) return;
    setBusyId(confirmCancelId);
    setFeedback(null);
    try {
      const updated = await orderApiService.cancel(
        confirmCancelId,
        cancelReason.trim() || "Cancelled by admin",
        { refund: cancelWithRefund },
      );
      applyUpdatedOrder(updated);
      setFeedback({
        type: "success",
        message: cancelWithRefund
          ? `Order ${updated.reference} cancelled and Razorpay refund initiated (${updated.refundId || updated.refundStatus || "submitted"}).`
          : `Order ${updated.reference} has been cancelled.`,
      });
      setConfirmCancelId(null);
      setCancelReason("");
      setCancelWithRefund(false);
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to cancel order",
      });
    } finally {
      setBusyId(null);
    }
  }

  const openRefundDialog = useCallback((order: AdminOrderDetail) => {
    const remaining = Math.max(0, Number(order.total) - Number(order.refundedAmount ?? 0));
    setRefundTargetOrder(order);
    setRefundMode("full");
    setRefundAmount(remaining > 0 ? remaining.toFixed(2).replace(/\.00$/, "") : "");
    setRefundSpeed("normal");
    setRefundReason("");
    setRefundCancelOrder(order.orderStatus !== "cancelled");
    setRefundRestoreStock(order.orderStatus !== "cancelled");
  }, []);

  async function handleConfirmRefund() {
    if (!refundTargetOrder) return;
    const remaining = Math.max(
      0,
      Number(refundTargetOrder.total) - Number(refundTargetOrder.refundedAmount ?? 0),
    );
    const parsedAmount = refundMode === "partial" ? Number(refundAmount) : undefined;

    if (refundMode === "partial") {
      if (!Number.isFinite(parsedAmount) || (parsedAmount ?? 0) < 1 || (parsedAmount ?? 0) > remaining + 0.01) {
        setFeedback({
          type: "error",
          message: `Please enter a valid refund amount between Rs. 1 and Rs. ${remaining.toFixed(2)}.`,
        });
        return;
      }
    }

    setRefundBusy(true);
    setFeedback(null);
    try {
      const result = await orderApiService.refund(refundTargetOrder.id, {
        amount: parsedAmount,
        reason: refundReason.trim() || undefined,
        speed: refundSpeed,
        cancelOrder: refundMode === "full" ? refundCancelOrder : false,
        restoreStock: refundMode === "full" && refundCancelOrder ? refundRestoreStock : false,
      });

      applyUpdatedOrder(result.order);
      setFeedback({
        type: "success",
        message: `Razorpay refund ${result.refund.id || ""} (${result.refund.status || "initiated"}) recorded for ${result.order.reference}.`,
      });
      setRefundTargetOrder(null);
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to initiate Razorpay refund",
      });
    } finally {
      setRefundBusy(false);
    }
  }

  async function handleSyncRefund(orderId: string) {
    setSyncingRefundId(orderId);
    setFeedback(null);
    try {
      const result = await orderApiService.syncRefund(orderId);
      applyUpdatedOrder(result.order);
      setFeedback({
        type: "success",
        message: `Synced Razorpay refund status for ${result.order.reference}: ${result.order.refundStatus || result.order.paymentStatus}.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to sync refund status",
      });
    } finally {
      setSyncingRefundId(null);
    }
  }

  const cancelTargetOrder = useMemo(() => {
    if (!confirmCancelId) return null;
    if (
      activeOrderDetail &&
      (activeOrderDetail.id === confirmCancelId || activeOrderDetail.reference === confirmCancelId)
    ) {
      return activeOrderDetail;
    }
    return orders.find((o) => o.id === confirmCancelId || o.order === confirmCancelId)?.details ?? null;
  }, [confirmCancelId, activeOrderDetail, orders]);

  return {
    orders,
    loading,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    selectedOrderId,
    setSelectedOrderId,
    activeOrderDetail,
    detailLoading,
    editStatus,
    setEditStatus,
    editTracking,
    setEditTracking,
    editCarrier,
    setEditCarrier,
    editPaymentStatus,
    setEditPaymentStatus,
    updatingStatus,
    busyId,
    confirmCancelId,
    setConfirmCancelId,
    cancelTargetOrder,
    cancelReason,
    setCancelReason,
    cancelWithRefund,
    setCancelWithRefund,
    refundTargetOrder,
    setRefundTargetOrder,
    refundMode,
    setRefundMode,
    refundAmount,
    setRefundAmount,
    refundSpeed,
    setRefundSpeed,
    refundReason,
    setRefundReason,
    refundCancelOrder,
    setRefundCancelOrder,
    refundRestoreStock,
    setRefundRestoreStock,
    refundBusy,
    syncingRefundId,
    feedback,
    counts,
    filteredOrders,
    pagination,
    loadOrders,
    handleQuickStatusChange,
    handleSaveFulfillment,
    handleConfirmCancel,
    openRefundDialog,
    handleConfirmRefund,
    handleSyncRefund,
  };
}
