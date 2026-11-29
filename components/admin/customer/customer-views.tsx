"use client";

import {
  Ban,
  Calendar,
  Eye,
  Mail,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  UserCheck,
  UserX,
  X,
} from "lucide-react";
import type { CustomerDetail, CustomerItem } from "@/src/lib/api/services/customer-service";

const INR_FORMATTER = new Intl.NumberFormat("en-IN");

function formatInr(amount: number): string {
  return INR_FORMATTER.format(amount);
}

function getOrderStatusBadge(status: string) {
  const s = status.toLowerCase();
  if (s === "delivered") return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (s === "shipped") return "bg-sky-50 text-sky-700 border-sky-200";
  if (s === "processing" || s === "confirmed") return "bg-amber-50 text-amber-700 border-amber-200";
  if (s === "cancelled") return "bg-rose-50 text-rose-700 border-rose-200";
  return "bg-stone-100 text-stone-700 border-stone-200";
}

function getPaymentStatusBadge(status: string) {
  const s = status.toLowerCase();
  if (s === "paid") return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (s === "pending") return "bg-amber-50 text-amber-700 border-amber-200";
  return "bg-rose-50 text-rose-700 border-rose-200";
}

const CUSTOMER_HEADERS = ["Customer", "Email", "Orders", "Spent", "Joined", "Status"];

export function CustomerTable({
  customers,
  busyId,
  onViewCustomer,
  onToggleBlock,
}: {
  customers: CustomerItem[];
  busyId: string | null;
  onViewCustomer: (id: string) => void;
  onToggleBlock: (id: string, name: string) => void;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="bg-background text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
          <tr>
            {CUSTOMER_HEADERS.map((heading) => (
              <th key={heading} className="px-5 py-4 font-semibold">
                {heading}
              </th>
            ))}
            <th className="px-5 py-4 text-right font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          {customers.map((c) => {
            const isBlocked = c.status === "blocked";
            const isBusy = busyId === c.id;
            return (
              <tr
                key={c.id}
                className={`border-t border-border transition hover:bg-stone-50/70 ${
                  isBlocked ? "bg-rose-50/20" : ""
                }`}
              >
                <td className="px-5 py-4">
                  <div className="flex flex-col">
                    <span className="font-serif text-base font-medium text-primary">{c.name}</span>
                    {c.phone && c.phone !== "—" && (
                      <span className="text-xs text-muted-foreground">{c.phone}</span>
                    )}
                  </div>
                </td>
                <td className="px-5 py-4 text-xs font-mono text-stone-700">{c.email}</td>
                <td className="px-5 py-4 text-xs font-semibold text-primary">{c.orders}</td>
                <td className="px-5 py-4 text-xs font-medium text-stone-800">{c.spent}</td>
                <td className="px-5 py-4 text-xs text-muted-foreground">{c.joined}</td>
                <td className="px-5 py-4">
                  {isBlocked ? (
                    <span className="inline-flex items-center gap-1.5 border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-rose-700">
                      <UserX size={12} /> Blocked
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                      <UserCheck size={12} /> Active
                    </span>
                  )}
                </td>
                <td className="px-5 py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onViewCustomer(c.id)}
                      className="inline-flex items-center gap-1.5 border border-border bg-white px-3 py-1.5 text-xs font-medium text-primary transition hover:border-primary hover:bg-stone-50"
                    >
                      <Eye size={13} />
                      <span>View</span>
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => onToggleBlock(c.id, c.name)}
                      title={isBlocked ? "Click to Unblock Customer" : "Click to Block Customer"}
                      className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-medium transition disabled:opacity-50 ${
                        isBlocked
                          ? "border-emerald-300 bg-white text-emerald-700 hover:bg-emerald-50"
                          : "border-rose-200 bg-white text-rose-700 hover:bg-rose-50"
                      }`}
                    >
                      {isBlocked ? (
                        <>
                          <ShieldCheck size={13} className="text-emerald-600" />
                          <span>{isBusy ? "Unblocking..." : "Unblock"}</span>
                        </>
                      ) : (
                        <>
                          <ShieldAlert size={13} className="text-rose-600" />
                          <span>{isBusy ? "Blocking..." : "Block"}</span>
                        </>
                      )}
                    </button>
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

function CustomerDetailBody({ customerDetail }: { customerDetail: CustomerDetail }) {
  const { customer, orders } = customerDetail;
  const metrics = [
    { icon: Mail, label: "Email", value: customer.email, mono: true },
    { icon: Phone, label: "Phone", value: customer.phone || "—", mono: false },
    { icon: ShoppingBag, label: "Total Orders", value: String(orders.length), mono: false },
    { icon: Calendar, label: "Joined", value: customer.joined, mono: false },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map(({ icon: Icon, label, value, mono }) => (
          <div key={label} className="border border-border bg-stone-50/40 p-4">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Icon size={14} />
              <span className="text-[10px] font-semibold uppercase tracking-wider">{label}</span>
            </div>
            <p
              className={`mt-2 text-xs font-medium text-primary ${mono ? "font-mono break-all" : ""}`}
            >
              {value}
            </p>
          </div>
        ))}
      </div>

      {customer.addresses && customer.addresses.length > 0 && (
        <div className="border border-border p-4">
          <h4 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
            <MapPin size={14} className="text-accent" /> Saved Address
          </h4>
          <div className="mt-2 text-xs text-muted-foreground">
            {customer.addresses.map((addr) => (
              <p key={addr.id}>
                {addr.address_line1}, {addr.city}, {addr.state} - {addr.postal_code}
              </p>
            ))}
          </div>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between border-b border-border pb-3">
          <div className="flex items-center gap-2">
            <Package size={16} className="text-accent" />
            <h3 className="font-serif text-lg text-primary">Order History</h3>
          </div>
          <span className="text-xs text-muted-foreground">
            {orders.length} {orders.length === 1 ? "order" : "orders"}
          </span>
        </div>

        {orders.length === 0 ? (
          <div className="py-8 text-center text-xs text-muted-foreground">
            No orders placed by this customer yet.
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="border border-border bg-white p-4 transition hover:border-stone-400"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-3">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-bold tracking-wide text-primary">
                      {order.reference}
                    </span>
                    <span className="text-xs text-muted-foreground">{order.formattedDate}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${getOrderStatusBadge(
                        order.orderStatus,
                      )}`}
                    >
                      {order.orderStatus}
                    </span>
                    <span
                      className={`border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${getPaymentStatusBadge(
                        order.paymentStatus,
                      )}`}
                    >
                      {order.paymentStatus}
                    </span>
                    <span className="font-serif text-sm font-semibold text-primary">
                      Rs. {formatInr(Number(order.total))}
                    </span>
                  </div>
                </div>

                {order.items && order.items.length > 0 && (
                  <div className="mt-3 divide-y divide-border/40">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center justify-between py-2 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-primary">{item.name}</span>
                          {(item.size || item.color) && (
                            <span className="text-muted-foreground">
                              ({[item.size, item.color].filter(Boolean).join(" / ")})
                            </span>
                          )}
                          <span className="text-stone-500">× {item.quantity}</span>
                        </div>
                        <span className="font-medium text-stone-700">
                          Rs. {formatInr(Number(item.lineTotal))}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {order.city && (
                  <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <MapPin size={12} className="shrink-0" />
                    <span>
                      Shipped to: {order.address}, {order.city}, {order.stateName} {order.pinCode}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function CustomerDetailDialog({
  customerDetail,
  detailLoading,
  busyId,
  onClose,
  onToggleBlock,
}: {
  customerDetail: CustomerDetail | null;
  detailLoading: boolean;
  busyId: string | null;
  onClose: () => void;
  onToggleBlock: (id: string, name: string) => void;
}) {
  const isBlocked = customerDetail?.customer.status === "blocked";

  return (
    <div
      role="presentation"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-xs"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <dialog
        open
        aria-modal="true"
        aria-labelledby="customer-detail-title"
        className="relative my-auto flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden border-0 bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-border bg-stone-50/60 p-6">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">
              Customer Profile &amp; Orders
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <h2 id="customer-detail-title" className="font-serif text-2xl text-primary">
                {customerDetail?.customer?.name ?? "Customer Details"}
              </h2>
              {customerDetail && (
                <span
                  className={`inline-flex items-center gap-1 border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${
                    isBlocked
                      ? "border-rose-200 bg-rose-50 text-rose-700"
                      : "border-emerald-200 bg-emerald-50 text-emerald-700"
                  }`}
                >
                  {isBlocked ? <Ban size={12} /> : <UserCheck size={12} />}
                  {isBlocked ? "Blocked" : "Active"}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {customerDetail && (
              <button
                type="button"
                disabled={Boolean(busyId)}
                onClick={() =>
                  onToggleBlock(customerDetail.customer.id, customerDetail.customer.name)
                }
                className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition ${
                  isBlocked
                    ? "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                    : "border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100"
                }`}
              >
                {isBlocked ? (
                  <ShieldCheck size={14} className="text-emerald-700" />
                ) : (
                  <ShieldAlert size={14} className="text-rose-700" />
                )}
                <span>{isBlocked ? "Unblock Customer" : "Block Customer"}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close customer details"
              className="p-1.5 text-stone-400 hover:text-stone-700"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {detailLoading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <RefreshCw className="size-6 animate-spin text-accent" />
              <p className="mt-3 text-xs text-muted-foreground">
                Loading customer profile and order history...
              </p>
            </div>
          ) : (
            customerDetail && <CustomerDetailBody customerDetail={customerDetail} />
          )}
        </div>

        <div className="flex justify-end border-t border-border bg-stone-50/60 p-4">
          <button
            type="button"
            onClick={onClose}
            className="bg-primary px-5 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-white hover:bg-primary/90"
          >
            Done
          </button>
        </div>
      </dialog>
    </div>
  );
}
