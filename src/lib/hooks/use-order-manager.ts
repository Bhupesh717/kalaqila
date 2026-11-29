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
    if (!selectedOrderId && !confirmCancelId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedOrderId(null);
        setConfirmCancelId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedOrderId, confirmCancelId]);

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

  async function handleQuickStatusChange(orderId: string, newStatus: OrderStatus) {
    setBusyId(orderId);
    setFeedback(null);
    try {
      const updated = await orderApiService.update(orderId, { orderStatus: newStatus });
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId || o.order === orderId
            ? {
                ...o,
                status: newStatus.charAt(0).toUpperCase() + newStatus.slice(1),
                order_status: newStatus,
                details: updated,
              }
            : o,
        ),
      );
      if (
        activeOrderDetail &&
        (activeOrderDetail.id === orderId || activeOrderDetail.reference === orderId)
      ) {
        setActiveOrderDetail(updated);
        setEditStatus(updated.orderStatus);
      }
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

      setOrders((prev) =>
        prev.map((o) =>
          o.id === activeOrderDetail.id || o.order === activeOrderDetail.reference
            ? {
                ...o,
                status: editStatus.charAt(0).toUpperCase() + editStatus.slice(1),
                order_status: editStatus,
                payment_status: editPaymentStatus,
                details: updated,
              }
            : o,
        ),
      );
      setActiveOrderDetail(updated);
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
      );
      setOrders((prev) =>
        prev.map((o) =>
          o.id === confirmCancelId || o.order === confirmCancelId
            ? { ...o, status: "Cancelled", order_status: "cancelled", details: updated }
            : o,
        ),
      );
      if (
        activeOrderDetail &&
        (activeOrderDetail.id === confirmCancelId ||
          activeOrderDetail.reference === confirmCancelId)
      ) {
        setActiveOrderDetail(updated);
        setEditStatus("cancelled");
      }
      setFeedback({ type: "success", message: `Order ${updated.reference} has been cancelled.` });
      setConfirmCancelId(null);
      setCancelReason("");
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to cancel order",
      });
    } finally {
      setBusyId(null);
    }
  }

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
    cancelReason,
    setCancelReason,
    feedback,
    counts,
    filteredOrders,
    pagination,
    loadOrders,
    handleQuickStatusChange,
    handleSaveFulfillment,
    handleConfirmCancel,
  };
}
