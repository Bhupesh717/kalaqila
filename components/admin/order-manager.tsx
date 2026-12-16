"use client";

import { RefreshCw, Search } from "lucide-react";
import { TablePagination } from "@/components/admin/table-pagination";
import { AdminFeedbackBanner } from "@/components/admin/shared-feedback-banner";
import {
  OrderCancelDialog,
  OrderDetailDialog,
  OrderRefundDialog,
  OrdersTable,
} from "@/components/admin/order/order-views";
import { useOrderManager } from "@/src/lib/hooks/use-order-manager";

/** Admin workspace for searching, filtering, inspecting, and updating customer orders. */
export function OrderManager() {
  const {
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
  } = useOrderManager();

  const statusTabs = [
    ["all", `All (${orders.length})`],
    ["processing", `Processing (${counts.processing})`],
    ["shipped", `Shipped (${counts.shipped})`],
    ["delivered", `Delivered (${counts.delivered})`],
    ["cancelled", `Cancelled (${counts.cancelled})`],
  ] as const;

  return (
    <section className="container mx-auto px-6 py-8 lg:px-10 lg:py-12">
      <div className="flex flex-col justify-between gap-5 border-b border-border pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">Sales</p>
          <h1 className="mt-2 font-serif text-4xl text-primary">Orders</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Track every order from your atelier to your customer’s doorstep (
            {loading ? "Loading..." : `${orders.length} orders recorded`}).
          </p>
        </div>
        <button
          type="button"
          onClick={loadOrders}
          disabled={loading}
          className="inline-flex items-center gap-1.5 border border-border bg-white px-3.5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-primary transition hover:bg-stone-50 disabled:opacity-50"
          title="Refresh orders"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>

      <AdminFeedbackBanner feedback={feedback} />

      <div className="mt-8 overflow-hidden border border-border bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 border border-border bg-background px-3 py-2 text-sm text-muted-foreground">
              <Search size={15} />
              <span className="sr-only">Search orders</span>
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  pagination.setPage(1);
                }}
                placeholder="Search order #, customer..."
                className="w-full bg-transparent text-sm text-primary outline-none placeholder:text-muted-foreground sm:w-64"
              />
            </label>

            <div className="flex items-center border border-border bg-background p-0.5 text-xs">
              {statusTabs.map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => {
                    setStatusFilter(value);
                    pagination.setPage(1);
                  }}
                  className={`px-3 py-1.5 font-medium transition ${
                    statusFilter === value
                      ? "bg-white text-primary shadow-xs"
                      : "text-muted-foreground hover:text-primary"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <span className="text-xs text-muted-foreground">
            {loading
              ? "Loading..."
              : `${filteredOrders.length} ${
                  filteredOrders.length === 1 ? "order" : "orders"
                }`}
          </span>
        </div>

        <OrdersTable
          orders={pagination.paginatedItems}
          busyId={busyId}
          onQuickStatusChange={handleQuickStatusChange}
          onViewOrder={setSelectedOrderId}
          onConfirmCancel={(id) => {
            setCancelWithRefund(false);
            setConfirmCancelId(id);
          }}
          onOpenRefund={openRefundDialog}
        />

        {loading && (
          <p className="p-8 text-center text-sm text-muted-foreground">Loading orders...</p>
        )}
        {!loading && !filteredOrders.length && (
          <p className="p-8 text-center text-sm text-muted-foreground">
            {search ? `No orders match "${search}".` : "No orders found."}
          </p>
        )}

        <TablePagination
          page={pagination.page}
          pageSize={pagination.pageSize}
          totalItems={pagination.totalItems}
          totalPages={pagination.totalPages}
          startEntry={pagination.startEntry}
          endEntry={pagination.endEntry}
          onPageChange={pagination.setPage}
          onPageSizeChange={pagination.setPageSize}
          itemLabel="orders"
        />
      </div>

      {selectedOrderId && (
        <OrderDetailDialog
          selectedOrderId={selectedOrderId}
          order={activeOrderDetail}
          detailLoading={detailLoading}
          editStatus={editStatus}
          editPaymentStatus={editPaymentStatus}
          editCarrier={editCarrier}
          editTracking={editTracking}
          updatingStatus={updatingStatus}
          onStatusChange={setEditStatus}
          onPaymentStatusChange={setEditPaymentStatus}
          onCarrierChange={setEditCarrier}
          onTrackingChange={setEditTracking}
          onSaveFulfillment={handleSaveFulfillment}
          onRequestCancel={(id) => {
            setCancelWithRefund(false);
            setConfirmCancelId(id);
          }}
          onOpenRefund={openRefundDialog}
          onSyncRefund={handleSyncRefund}
          syncingRefundId={syncingRefundId}
          onPrint={() => {
            if (typeof window !== "undefined") window.print();
          }}
          onClose={() => setSelectedOrderId(null)}
        />
      )}

      {confirmCancelId && (
        <OrderCancelDialog
          busy={Boolean(busyId)}
          order={cancelTargetOrder}
          cancelReason={cancelReason}
          cancelWithRefund={cancelWithRefund}
          onReasonChange={setCancelReason}
          onCancelWithRefundChange={setCancelWithRefund}
          onClose={() => {
            setConfirmCancelId(null);
            setCancelWithRefund(false);
          }}
          onConfirm={handleConfirmCancel}
        />
      )}

      {refundTargetOrder && (
        <OrderRefundDialog
          order={refundTargetOrder}
          busy={refundBusy}
          refundMode={refundMode}
          refundAmount={refundAmount}
          refundSpeed={refundSpeed}
          refundReason={refundReason}
          refundCancelOrder={refundCancelOrder}
          refundRestoreStock={refundRestoreStock}
          onModeChange={setRefundMode}
          onAmountChange={setRefundAmount}
          onSpeedChange={setRefundSpeed}
          onReasonChange={setRefundReason}
          onCancelOrderChange={setRefundCancelOrder}
          onRestoreStockChange={setRefundRestoreStock}
          onClose={() => setRefundTargetOrder(null)}
          onConfirm={handleConfirmRefund}
        />
      )}
    </section>
  );
}
