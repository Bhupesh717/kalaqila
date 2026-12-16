"use client";

import { useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  RefreshCw,
  RotateCcw,
  X,
  XCircle,
} from "lucide-react";
import {
  transactionApiService,
  type AdminTransaction,
} from "@/src/lib/api/services/transaction-service";

export function TransactionStatusBadge({ status }: { status: string }) {
  switch (status) {
    case "success":
      return (
        <span className="inline-flex items-center gap-1 bg-success/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-success">
          <CheckCircle2 size={11} /> Success
        </span>
      );
    case "pending":
      return (
        <span className="inline-flex items-center gap-1 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-amber-700">
          <Clock size={11} /> Pending
        </span>
      );
    case "failed":
      return (
        <span className="inline-flex items-center gap-1 bg-destructive/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-destructive">
          <XCircle size={11} /> Failed
        </span>
      );
    case "refunded":
      return (
        <span className="inline-flex items-center gap-1 bg-secondary/50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          <AlertCircle size={11} /> Refunded
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 bg-secondary/50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {status}
        </span>
      );
  }
}

export function TransactionsTable({
  items,
  onSelect,
}: {
  items: AdminTransaction[];
  onSelect: (txn: AdminTransaction) => void;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[850px] text-left text-sm">
        <thead className="bg-background text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
          <tr>
            <th className="px-4 py-4 font-semibold sm:px-5">TXN ID</th>
            <th className="px-4 py-4 font-semibold sm:px-5">Order</th>
            <th className="px-4 py-4 font-semibold sm:px-5">Customer</th>
            <th className="px-4 py-4 font-semibold sm:px-5">Method / Gateway</th>
            <th className="px-4 py-4 font-semibold sm:px-5">Amount</th>
            <th className="px-4 py-4 font-semibold sm:px-5">Date</th>
            <th className="px-4 py-4 font-semibold sm:px-5">Status</th>
            <th className="px-4 py-4 font-semibold sm:px-5">Details</th>
          </tr>
        </thead>
        <tbody>
          {items.map((txn) => (
            <tr
              key={txn.id}
              className="border-t border-border text-muted-foreground transition hover:bg-background/50"
            >
              <td className="px-4 py-3.5 font-mono text-xs font-medium text-primary sm:px-5">
                <div>
                  <p>{txn.transactionId}</p>
                  {txn.gatewayTransactionId && (
                    <p className="mt-0.5 text-[10px] font-normal text-muted-foreground">
                      Pay ID: {txn.gatewayTransactionId}
                    </p>
                  )}
                </div>
              </td>
              <td className="px-4 py-3.5 sm:px-5">
                <span className="font-mono text-xs font-semibold text-accent">
                  {txn.orderReference}
                </span>
              </td>
              <td className="px-4 py-3.5 sm:px-5">
                <div>
                  <p className="font-medium text-primary">{txn.customer}</p>
                  <p className="text-[11px] text-muted-foreground">{txn.phone || txn.email}</p>
                </div>
              </td>
              <td className="px-4 py-3.5 sm:px-5">
                <div>
                  <p className="text-xs font-medium text-primary">{txn.paymentMethod}</p>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    Via {txn.paymentGateway}
                  </p>
                </div>
              </td>
              <td className="px-4 py-3.5 font-semibold text-primary sm:px-5">
                {txn.formattedAmount}
              </td>
              <td className="px-4 py-3.5 text-xs text-muted-foreground sm:px-5">{txn.date}</td>
              <td className="px-4 py-3.5 sm:px-5">
                <div className="flex flex-col items-start gap-1">
                  <TransactionStatusBadge status={txn.status} />
                  {txn.refundStatus === "partial" && (
                    <span className="text-[10px] font-semibold text-purple-700">
                      Partial Refund: Rs. {Number(txn.refundAmount ?? 0).toLocaleString("en-IN")}
                    </span>
                  )}
                  {txn.refundStatus === "pending" && (
                    <span className="text-[10px] font-semibold text-amber-700">
                      Refund Pending
                    </span>
                  )}
                  {txn.refundId && (
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {txn.refundId}
                    </span>
                  )}
                </div>
              </td>
              <td className="px-4 py-3.5 sm:px-5">
                <button
                  type="button"
                  onClick={() => onSelect(txn)}
                  title="View Transaction Breakdown"
                  className="inline-flex items-center gap-1 border border-border bg-white px-2.5 py-1.5 text-xs font-medium text-primary transition hover:border-accent hover:text-accent"
                >
                  <Eye size={13} />
                  <span>View</span>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function TransactionReceiptDialog({
  transaction,
  onClose,
  onUpdated,
}: {
  transaction: AdminTransaction;
  onClose: () => void;
  onUpdated?: (updated: AdminTransaction) => void;
}) {
  const [copiedId, setCopiedId] = useState(false);
  const [showRefundForm, setShowRefundForm] = useState(false);
  const [refundMode, setRefundMode] = useState<"full" | "partial">("full");
  const [refundAmount, setRefundAmount] = useState("");
  const [refundSpeed, setRefundSpeed] = useState<"normal" | "optimum">("normal");
  const [refundReason, setRefundReason] = useState("");
  const [cancelOrder, setCancelOrder] = useState(true);
  const [restoreStock, setRestoreStock] = useState(true);
  const [busy, setBusy] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );

  const refundedSoFar = Number(transaction.refundAmount ?? 0);
  const remaining = Math.max(0, Number(transaction.amount) - refundedSoFar);
  const canIssueRazorpayRefund =
    transaction.paymentGateway === "Razorpay" &&
    Boolean(transaction.gatewayTransactionId) &&
    transaction.status === "success" &&
    transaction.refundStatus !== "pending" &&
    remaining >= 1;

  function copyPaymentId(value: string) {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    navigator.clipboard.writeText(value).then(() => {
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1800);
    }).catch(() => {});
  }

  async function handleIssueRefund() {
    const parsedAmount = refundMode === "partial" ? Number(refundAmount) : undefined;
    if (
      refundMode === "partial" &&
      (!Number.isFinite(parsedAmount) || (parsedAmount ?? 0) < 1 || (parsedAmount ?? 0) > remaining + 0.01)
    ) {
      setFeedback({
        type: "error",
        message: `Enter a valid amount between Rs. 1 and Rs. ${remaining.toFixed(2)}.`,
      });
      return;
    }

    setBusy(true);
    setFeedback(null);
    try {
      const res = await transactionApiService.refund(transaction.id, {
        amount: parsedAmount,
        reason: refundReason.trim() || undefined,
        speed: refundSpeed,
        cancelOrder: refundMode === "full" ? cancelOrder : false,
        restoreStock: refundMode === "full" && cancelOrder ? restoreStock : false,
      });
      setShowRefundForm(false);
      setFeedback({
        type: "success",
        message: `Refund ${res.refund.id || ""} (${res.refund.status || "initiated"}) created at Razorpay.`,
      });
      onUpdated?.(res.transaction);
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to initiate refund.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleSyncRefund() {
    setSyncing(true);
    setFeedback(null);
    try {
      const res = await transactionApiService.syncRefund(transaction.id);
      setFeedback({
        type: "success",
        message: `Refund status synced: ${res.transaction.refundStatus || res.transaction.status}.`,
      });
      onUpdated?.(res.transaction);
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to sync refund status.",
      });
    } finally {
      setSyncing(false);
    }
  }

  return (
    <dialog
      open
      aria-modal="true"
      aria-labelledby="txn-modal-title"
      className="fixed inset-0 z-50 m-0 flex h-dvh w-screen max-w-none max-h-none items-center justify-center border-0 bg-black/50 p-4"
    >
      <div className="w-full max-w-lg border border-input bg-white p-6 shadow-xl animate-in fade-in">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">
              Transaction Receipt
            </p>
            <h3 id="txn-modal-title" className="mt-1 font-mono text-lg font-bold text-primary">
              {transaction.transactionId}
            </h3>
          </div>
          <button
            type="button"
            aria-label="Close transaction receipt"
            onClick={onClose}
            className="p-1.5 text-muted-foreground hover:text-primary"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-5 space-y-3 text-xs">
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">Status:</span>
            <div>
              <TransactionStatusBadge status={transaction.status} />
            </div>
          </div>
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">Total Amount:</span>
            <span className="font-semibold text-sm text-primary">
              {transaction.formattedAmount}
            </span>
          </div>
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">Order Reference:</span>
            <span className="font-mono font-medium text-accent">{transaction.orderReference}</span>
          </div>
          <div className="flex items-center justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">Payment ID:</span>
            {transaction.gatewayTransactionId ? (
              <span className="inline-flex items-center gap-1.5 font-mono font-medium text-primary">
                <span>{transaction.gatewayTransactionId}</span>
                <button
                  type="button"
                  onClick={() => copyPaymentId(transaction.gatewayTransactionId!)}
                  title="Copy Payment ID"
                  aria-label="Copy Payment ID"
                  className="rounded p-1 text-muted-foreground transition hover:bg-secondary hover:text-primary"
                >
                  {copiedId ? <Check size={12} className="text-success" /> : <Copy size={12} />}
                </button>
              </span>
            ) : (
              <span className="text-muted-foreground">—</span>
            )}
          </div>
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">Customer:</span>
            <span className="font-medium text-primary">{transaction.customer}</span>
          </div>
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">Contact:</span>
            <span className="text-primary">
              {transaction.phone || "—"} · {transaction.email || "—"}
            </span>
          </div>
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">Payment Method:</span>
            <span className="font-medium text-primary">
              {transaction.paymentMethod} ({transaction.paymentGateway})
            </span>
          </div>
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">Timestamp:</span>
            <span className="text-primary">{transaction.date}</span>
          </div>
          {transaction.refundId && (
            <div className="flex justify-between border-b border-border pb-2">
              <span className="text-muted-foreground">Refund ID:</span>
              <span className="font-mono font-medium text-purple-700">{transaction.refundId}</span>
            </div>
          )}
          {refundedSoFar > 0 && (
            <div className="flex justify-between border-b border-border pb-2">
              <span className="text-muted-foreground">Refunded Amount:</span>
              <span className="font-semibold text-purple-700">
                Rs. {refundedSoFar.toLocaleString("en-IN")}
                {transaction.refundStatus ? ` (${transaction.refundStatus})` : ""}
              </span>
            </div>
          )}
          {transaction.refundReason && (
            <div className="flex justify-between border-b border-border pb-2">
              <span className="text-muted-foreground">Refund Reason:</span>
              <span className="text-primary">{transaction.refundReason}</span>
            </div>
          )}
          {transaction.notes && (
            <div className="pt-2">
              <span className="text-muted-foreground">Audit Note:</span>
              <p className="mt-1 bg-background p-2.5 text-muted-foreground border border-border">
                {transaction.notes}
              </p>
            </div>
          )}

          {feedback && (
            <div
              className={`border p-2.5 text-xs ${
                feedback.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-rose-200 bg-rose-50 text-rose-700"
              }`}
            >
              {feedback.message}
            </div>
          )}

          {showRefundForm && (
            <div className="mt-3 space-y-3 border border-purple-200 bg-purple-50/40 p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-purple-800">
                  Razorpay Refund (Remaining: Rs. {remaining.toLocaleString("en-IN")})
                </span>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setShowRefundForm(false)}
                  className="text-[11px] text-muted-foreground hover:text-primary"
                >
                  Cancel
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRefundMode("full")}
                  className={`border px-2.5 py-1.5 text-xs font-semibold ${
                    refundMode === "full"
                      ? "border-purple-600 bg-white text-purple-800"
                      : "border-input bg-white text-muted-foreground"
                  }`}
                >
                  Full Remaining
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRefundMode("partial");
                    if (!refundAmount) setRefundAmount(String(remaining));
                  }}
                  className={`border px-2.5 py-1.5 text-xs font-semibold ${
                    refundMode === "partial"
                      ? "border-purple-600 bg-white text-purple-800"
                      : "border-input bg-white text-muted-foreground"
                  }`}
                >
                  Partial Amount
                </button>
              </div>
              {refundMode === "partial" && (
                <input
                  type="number"
                  min={1}
                  max={remaining}
                  step="0.01"
                  value={refundAmount}
                  onChange={(e) => setRefundAmount(e.target.value)}
                  placeholder={`Amount in INR (max ${remaining})`}
                  className="w-full border border-input bg-white px-3 py-1.5 text-xs outline-none"
                />
              )}
              <select
                value={refundSpeed}
                onChange={(e) => setRefundSpeed(e.target.value as "normal" | "optimum")}
                className="w-full border border-input bg-white px-3 py-1.5 text-xs outline-none"
              >
                <option value="normal">Normal Speed (5–7 working days)</option>
                <option value="optimum">Optimum Speed (Instant if eligible)</option>
              </select>
              <input
                type="text"
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                placeholder="Reason (optional)"
                className="w-full border border-input bg-white px-3 py-1.5 text-xs outline-none"
              />
              {refundMode === "full" && (
                <div className="space-y-1.5 text-[11px] text-stone-700">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cancelOrder}
                      onChange={(e) => setCancelOrder(e.target.checked)}
                    />
                    <span>Cancel linked order</span>
                  </label>
                  {cancelOrder && (
                    <label className="flex items-center gap-2 cursor-pointer pl-5">
                      <input
                        type="checkbox"
                        checked={restoreStock}
                        onChange={(e) => setRestoreStock(e.target.checked)}
                      />
                      <span>Restore order inventory stock</span>
                    </label>
                  )}
                </div>
              )}
              <button
                type="button"
                disabled={busy}
                onClick={handleIssueRefund}
                className="w-full bg-purple-700 px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-white hover:bg-purple-800 disabled:opacity-50"
              >
                {busy ? "Processing Refund..." : "Confirm Razorpay Refund"}
              </button>
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            {canIssueRazorpayRefund && !showRefundForm && (
              <button
                type="button"
                onClick={() => setShowRefundForm(true)}
                className="inline-flex items-center gap-1.5 border border-purple-300 bg-purple-50 px-3 py-2 text-xs font-semibold text-purple-800 transition hover:bg-purple-100"
              >
                <RotateCcw size={13} />
                <span>{refundedSoFar > 0 ? "Refund Remaining" : "Issue Refund"}</span>
              </button>
            )}
            {(transaction.refundStatus === "pending" ||
              (transaction.paymentGateway === "Razorpay" && transaction.refundId)) && (
              <button
                type="button"
                disabled={syncing}
                onClick={handleSyncRefund}
                className="inline-flex items-center gap-1.5 border border-border bg-white px-3 py-2 text-xs font-medium text-primary transition hover:bg-stone-50 disabled:opacity-50"
              >
                <RefreshCw size={13} className={syncing ? "animate-spin" : ""} />
                <span>{syncing ? "Syncing..." : "Sync Refund"}</span>
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="bg-primary px-4 py-2 text-xs font-medium text-white transition hover:bg-primary/90"
          >
            Close Receipt
          </button>
        </div>
      </div>
    </dialog>
  );
}
