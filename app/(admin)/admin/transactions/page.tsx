"use client";

import { useEffect, useMemo, useState } from "react";
import { RefreshCw, Search } from "lucide-react";
import { TablePagination } from "@/components/admin/table-pagination";
import { useTablePagination } from "@/components/admin/use-table-pagination";
import {
  transactionApiService,
  type AdminTransaction,
} from "@/src/lib/api/services/transaction-service";
import {
  TransactionsTable,
  TransactionReceiptDialog,
} from "@/components/admin/transactions/transaction-views";

type StatusTab = "all" | "success" | "pending" | "failed" | "refunded";

const TRANSACTION_TABS = [
  { key: "all", label: "All Transactions" },
  { key: "success", label: "Success / Paid" },
  { key: "pending", label: "Pending" },
  { key: "refunded", label: "Refunded" },
  { key: "failed", label: "Failed" },
] as const;

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<AdminTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<StatusTab>("all");
  const [selectedTxn, setSelectedTxn] = useState<AdminTransaction | null>(null);

  const fetchTransactions = () => {
    setLoading(true);
    transactionApiService
      .list()
      .then((data) => setTransactions(Array.isArray(data) ? data : []))
      .catch((err) => console.error("Failed to load transactions", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const counts = useMemo(
    () => ({
      all: transactions.length,
      success: transactions.filter((t) => t.status === "success").length,
      pending: transactions.filter((t) => t.status === "pending").length,
      failed: transactions.filter((t) => t.status === "failed").length,
      refunded: transactions.filter((t) => t.status === "refunded").length,
    }),
    [transactions],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((item) => {
      if (activeTab !== "all" && item.status !== activeTab) return false;
      if (!q) return true;
      return (
        item.transactionId.toLowerCase().includes(q) ||
        (item.gatewayTransactionId && item.gatewayTransactionId.toLowerCase().includes(q)) ||
        item.orderReference.toLowerCase().includes(q) ||
        item.customer.toLowerCase().includes(q) ||
        (item.email && item.email.toLowerCase().includes(q)) ||
        (item.phone && item.phone.toLowerCase().includes(q)) ||
        item.paymentMethod.toLowerCase().includes(q)
      );
    });
  }, [transactions, activeTab, search]);

  const pagination = useTablePagination(filtered, 12);

  return (
    <section className="container mx-auto px-4 py-7 sm:px-6 lg:py-10">
      <div className="flex flex-col gap-4 border-b border-border pb-7 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">
            Finance &amp; Ledger · Kala Qila
          </p>
          <h1 className="mt-2 font-serif text-3xl text-primary sm:text-4xl">
            Transactions
          </h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Audit and track customer payments, gateway settlement IDs, payment
            methods, and refund logs in real-time.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchTransactions}
          disabled={loading}
          className="inline-flex items-center gap-2 border border-input bg-white px-4 py-2.5 text-xs font-medium text-primary transition hover:bg-background disabled:opacity-50"
        >
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          <span>Refresh</span>
        </button>
      </div>

      <div className="mt-7 flex flex-wrap gap-2 border-b border-border pb-4">
        {TRANSACTION_TABS.map(({ key, label }) => {
          const active = activeTab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                setActiveTab(key);
                pagination.setPage(1);
              }}
              className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium transition ${active
                  ? "bg-primary text-white"
                  : "border border-border bg-white text-muted-foreground hover:bg-background hover:text-primary"
                }`}
            >
              <span>{label}</span>
              <span
                className={`px-1.5 py-0.2 text-[10px] font-semibold ${active ? "bg-white/20 text-white" : "bg-secondary text-muted-foreground"
                  }`}
              >
                {counts[key]}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-6 overflow-hidden border border-border bg-white">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex items-center gap-2 border border-border px-3 py-2 text-sm text-muted-foreground">
            <Search size={15} />
            <span className="sr-only">Search transactions</span>
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                pagination.setPage(1);
              }}
              placeholder="Search TXN ID, Order #, Customer..."
              className="w-full bg-transparent text-sm text-primary outline-none sm:w-64"
            />
          </label>
          <span className="text-xs text-muted-foreground">
            Showing {filtered.length} of {transactions.length} records
          </span>
        </div>

        <TransactionsTable items={pagination.paginatedItems} onSelect={setSelectedTxn} />

        {loading && (
          <p className="p-8 text-center text-sm text-muted-foreground">
            Loading transaction ledger...
          </p>
        )}

        {!loading && !filtered.length && (
          <p className="p-8 text-center text-sm text-muted-foreground">
            {search
              ? "No transactions match your search query."
              : "No transactions found in this category."}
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
          itemLabel="transactions"
        />
      </div>

      {selectedTxn && (
        <TransactionReceiptDialog
          transaction={selectedTxn}
          onClose={() => setSelectedTxn(null)}
          onUpdated={(updated) => {
            setSelectedTxn(updated);
            setTransactions((prev) =>
              prev.map((item) => (item.id === updated.id ? { ...item, ...updated } : item)),
            );
          }}
        />
      )}
    </section>
  );
}
