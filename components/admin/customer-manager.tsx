"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw, Search } from "lucide-react";
import { TablePagination } from "@/components/admin/table-pagination";
import { useTablePagination } from "@/components/admin/use-table-pagination";
import { AdminFeedbackBanner } from "@/components/admin/shared-feedback-banner";
import {
  CustomerDetailDialog,
  CustomerTable,
} from "@/components/admin/customer/customer-views";
import {
  customerApiService,
  type CustomerDetail,
  type CustomerItem,
  type CustomerStatus,
} from "@/src/lib/api/services/customer-service";

export function CustomerManager() {
  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | CustomerStatus>("all");

  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [customerDetail, setCustomerDetail] = useState<CustomerDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    try {
      setCustomers(await customerApiService.list());
    } catch (err) {
      console.error("Failed to fetch admin customers", err);
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to load customers",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  useEffect(() => {
    if (!selectedCustomerId) {
      setCustomerDetail(null);
      return;
    }
    setDetailLoading(true);
    customerApiService
      .getDetail(selectedCustomerId)
      .then((data) => setCustomerDetail(data))
      .catch((err) =>
        setFeedback({
          type: "error",
          message: err instanceof Error ? err.message : "Failed to load customer profile",
        }),
      )
      .finally(() => setDetailLoading(false));
  }, [selectedCustomerId]);

  useEffect(() => {
    if (!selectedCustomerId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedCustomerId(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedCustomerId]);

  const activeCount = useMemo(
    () => customers.filter((c) => c.status !== "blocked").length,
    [customers],
  );
  const blockedCount = useMemo(
    () => customers.filter((c) => c.status === "blocked").length,
    [customers],
  );

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (statusFilter === "active" && c.status === "blocked") return false;
      if (statusFilter === "blocked" && c.status !== "blocked") return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q)
      );
    });
  }, [customers, search, statusFilter]);

  const pagination = useTablePagination(filteredCustomers);

  async function handleToggleBlock(id: string, customerName: string) {
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await customerApiService.toggleBlock(id);
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === id ? { ...c, status: res.status, is_blocked: res.is_blocked } : c,
        ),
      );
      if (customerDetail && customerDetail.customer.id === id) {
        setCustomerDetail({
          ...customerDetail,
          customer: {
            ...customerDetail.customer,
            status: res.status,
            is_blocked: res.is_blocked,
          },
        });
      }
      setFeedback({ type: "success", message: res.message || "Customer status updated." });
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error ? err.message : `Failed to update status for ${customerName}`,
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="container mx-auto px-6 py-8 lg:px-10 lg:py-12">
      <div className="flex flex-col justify-between gap-5 border-b border-border pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">
            Relationships
          </p>
          <h1 className="mt-2 font-serif text-4xl text-primary">Customers</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Understand and care for the people who wear KiddieQuick (
            {loading ? "Loading..." : `${customers.length} registered patrons`}).
          </p>
        </div>
        <button
          type="button"
          onClick={loadCustomers}
          disabled={loading}
          className="inline-flex items-center gap-1.5 border border-border bg-white px-3.5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-primary transition hover:bg-stone-50 disabled:opacity-50"
          title="Refresh list"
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
              <span className="sr-only">Search customers</span>
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  pagination.setPage(1);
                }}
                placeholder="Search customers..."
                className="w-full bg-transparent text-sm text-primary outline-none placeholder:text-muted-foreground sm:w-64"
              />
            </label>

            <div className="flex items-center border border-border bg-background p-0.5 text-xs">
              {(
                [
                  ["all", `All (${customers.length})`],
                  ["active", `Active (${activeCount})`],
                  ["blocked", `Blocked (${blockedCount})`],
                ] as const
              ).map(([value, label]) => (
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
              : `${filteredCustomers.length} ${
                  filteredCustomers.length === 1 ? "record" : "records"
                }`}
          </span>
        </div>

        <CustomerTable
          customers={pagination.paginatedItems}
          busyId={busyId}
          onViewCustomer={setSelectedCustomerId}
          onToggleBlock={handleToggleBlock}
        />

        {loading && (
          <p className="p-8 text-center text-sm text-muted-foreground">Loading customers...</p>
        )}
        {!loading && !filteredCustomers.length && (
          <p className="p-8 text-center text-sm text-muted-foreground">
            {search ? `No customers match "${search}".` : "No customers found."}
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
          itemLabel="customers"
        />
      </div>

      {selectedCustomerId && (
        <CustomerDetailDialog
          customerDetail={customerDetail}
          detailLoading={detailLoading}
          busyId={busyId}
          onClose={() => setSelectedCustomerId(null)}
          onToggleBlock={handleToggleBlock}
        />
      )}
    </section>
  );
}
