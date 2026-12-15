"use client";

import { useState } from "react";
import { AlertCircle, Check, CheckCircle2, Clock, Copy, Eye, X, XCircle } from "lucide-react";
import type { AdminTransaction } from "@/src/lib/api/services/transaction-service";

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
                <TransactionStatusBadge status={txn.status} />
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
}: {
  transaction: AdminTransaction;
  onClose: () => void;
}) {
  const [copiedId, setCopiedId] = useState(false);

  function copyPaymentId(value: string) {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    navigator.clipboard.writeText(value).then(() => {
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1800);
    }).catch(() => {});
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
          {transaction.notes && (
            <div className="pt-2">
              <span className="text-muted-foreground">Audit Note:</span>
              <p className="mt-1 bg-background p-2.5 text-muted-foreground border border-border">
                {transaction.notes}
              </p>
            </div>
          )}
        </div>

        <div className="mt-6 flex justify-end">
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
