import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  discountApiService,
  type DiscountItem,
  type DiscountStatus,
} from "@/src/lib/api/services/discount-service";
import { useTablePagination } from "@/components/admin/use-table-pagination";
import type { DiscountDraft } from "@/components/admin/discount/discount-views";

const EMPTY_DRAFT: DiscountDraft = {
  code: "",
  type: "percentage",
  value: "15",
  usageLimit: "100",
  label: "",
};

export function useDiscountManager() {
  const [items, setItems] = useState<DiscountItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "expired">("all");

  const [dialog, setDialog] = useState<"create" | "edit" | null>(null);
  const editingIdRef = useRef<string | null>(null);
  const [draft, setDraft] = useState<DiscountDraft>(EMPTY_DRAFT);

  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [formError, setFormError] = useState("");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );

  const loadDiscounts = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await discountApiService.list());
    } catch (err) {
      console.error("Failed to fetch admin discounts", err);
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to fetch discounts",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDiscounts();
  }, [loadDiscounts]);

  useEffect(() => {
    if (!dialog && !confirmDeleteId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDialog(null);
        setConfirmDeleteId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dialog, confirmDeleteId]);

  const activeCount = useMemo(
    () => items.filter((d) => d.status === "active").length,
    [items],
  );
  const expiredCount = useMemo(
    () => items.filter((d) => d.status !== "active").length,
    [items],
  );

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter === "active" && item.status !== "active") return false;
      if (statusFilter === "expired" && item.status === "active") return false;
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        Boolean(item.label && item.label.toLowerCase().includes(q)) ||
        item.type.toLowerCase().includes(q)
      );
    });
  }, [items, search, statusFilter]);

  const pagination = useTablePagination(filteredItems);

  function openCreateDialog() {
    setDraft(EMPTY_DRAFT);
    setFormError("");
    editingIdRef.current = null;
    setDialog("create");
  }

  function openEditDialog(item: DiscountItem) {
    setDraft({
      code: item.code,
      type: item.type,
      value: String(item.value),
      usageLimit: item.usageLimit ? String(item.usageLimit) : "",
      label: item.label || "",
    });
    setFormError("");
    editingIdRef.current = item.id;
    setDialog("edit");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError("");
    const code = draft.code.trim().toUpperCase();
    if (!code) return setFormError("Promo code is required.");

    const numericValue = parseFloat(draft.value);
    if (isNaN(numericValue) || numericValue <= 0) {
      return setFormError("Please enter a valid discount value greater than 0.");
    }
    if (draft.type === "percentage" && numericValue > 100) {
      return setFormError("Percentage discount cannot exceed 100%.");
    }
    const usageLimit = draft.usageLimit.trim() ? parseInt(draft.usageLimit.trim(), 10) : null;
    if (usageLimit !== null && (isNaN(usageLimit) || usageLimit < 1)) {
      return setFormError("Usage limit must be at least 1 or left blank for unlimited.");
    }

    setSubmitting(true);
    try {
      const payload = {
        code,
        type: draft.type,
        value: numericValue,
        label: draft.label.trim() || `${code} Discount`,
        usageLimit,
      };
      if (dialog === "create") {
        const created = await discountApiService.create({ ...payload, status: "active" });
        setItems((prev) => [created, ...prev]);
        setFeedback({ type: "success", message: `Discount code "${created.code}" created successfully!` });
      } else if (dialog === "edit" && editingIdRef.current) {
        const targetId = editingIdRef.current;
        const updated = await discountApiService.update(targetId, payload);
        setItems((prev) => prev.map((row) => (row.id === targetId ? updated : row)));
        setFeedback({ type: "success", message: `Discount code "${updated.code}" updated successfully!` });
      }
      setDialog(null);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to save discount.");
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleStatus(item: DiscountItem) {
    const nextStatus: DiscountStatus = item.status === "active" ? "expired" : "active";
    setBusyId(item.id);
    setFeedback(null);
    try {
      const updated = await discountApiService.update(item.id, { status: nextStatus });
      setItems((prev) => prev.map((row) => (row.id === updated.id ? updated : row)));
      setFeedback({
        type: "success",
        message: `Discount "${updated.code}" marked as ${updated.status === "active" ? "Active" : "Expired"}.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to update discount status",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    setBusyId(id);
    setFeedback(null);
    try {
      await discountApiService.delete(id);
      setItems((prev) => prev.filter((row) => row.id !== id));
      setFeedback({ type: "success", message: "Discount deleted successfully." });
      setConfirmDeleteId(null);
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to delete discount",
      });
    } finally {
      setBusyId(null);
    }
  }

  return {
    items,
    loading,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    dialog,
    setDialog,
    draft,
    setDraft,
    submitting,
    busyId,
    confirmDeleteId,
    setConfirmDeleteId,
    formError,
    feedback,
    activeCount,
    expiredCount,
    filteredItems,
    pagination,
    loadDiscounts,
    openCreateDialog,
    openEditDialog,
    handleSubmit,
    toggleStatus,
    handleDelete,
  };
}
