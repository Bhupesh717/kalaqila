import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useTablePagination } from "@/components/admin/use-table-pagination";
import {
  inventoryApiService,
  type InventoryHealth,
  type InventoryMovementLog,
  type InventorySkuItem,
  type InventorySummary,
} from "@/src/lib/api/services/inventory-service";

const EMPTY_SUMMARY: InventorySummary = {
  totalProducts: 0,
  totalSkus: 0,
  totalUnits: 0,
  lowStockCount: 0,
  outOfStockCount: 0,
  totalValue: 0,
  lowThreshold: 10,
};

export function useInventoryManager() {
  const [summary, setSummary] = useState<InventorySummary>(EMPTY_SUMMARY);
  const [items, setItems] = useState<InventorySkuItem[]>([]);
  const [logs, setLogs] = useState<InventoryMovementLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const [activeTab, setActiveTab] = useState<"stock" | "logs">("stock");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [healthFilter, setHealthFilter] = useState<"all" | InventoryHealth>("all");

  const [pendingEdits, setPendingEdits] = useState<Record<string, number>>({});
  const [savingBatch, setSavingBatch] = useState(false);

  const [modalItem, setModalItem] = useState<InventorySkuItem | null>(null);
  const [adjMode, setAdjMode] = useState<"set" | "delta">("delta");
  const [adjValue, setAdjValue] = useState<number>(10);
  const [adjType, setAdjType] = useState<"restock" | "adjustment" | "deduction" | "return">(
    "restock",
  );
  const [adjReason, setAdjReason] = useState("New stock batch received");
  const [adjSaving, setAdjSaving] = useState(false);

  const loadInventory = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await inventoryApiService.getOverview({
        search,
        category: categoryFilter,
        health: healthFilter,
      });
      setSummary(data.summary);
      setItems(data.items);
      setLogs(data.logs);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load inventory");
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, healthFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadInventory();
    }, 150);
    return () => clearTimeout(timer);
  }, [loadInventory]);

  useEffect(() => {
    if (!modalItem) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setModalItem(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalItem]);

  const pagination = useTablePagination(items);
  const logPagination = useTablePagination(logs);
  const pendingCount = useMemo(() => Object.keys(pendingEdits).length, [pendingEdits]);

  async function handleQuickDelta(item: InventorySkuItem, delta: number) {
    if (Math.max(0, item.stock + delta) === item.stock) return;
    setFeedback("");
    try {
      await inventoryApiService.adjustStock({
        productId: item.productId,
        variantId: item.variantId,
        mode: "delta",
        value: delta,
        type: delta > 0 ? "restock" : "deduction",
        reason: delta > 0 ? "Quick +1 restock" : "Quick -1 adjustment",
      });
      await loadInventory();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update stock");
    }
  }

  function handleInlineStockChange(item: InventorySkuItem, val: string) {
    const raw = val.trim();
    const parsedNum = raw === "" ? 0 : Number(raw);
    const parsed = Number.isFinite(parsedNum) ? Math.max(0, Math.trunc(parsedNum)) : 0;
    setPendingEdits((prev) => {
      if (parsed === item.stock) {
        const next = { ...prev };
        delete next[item.key];
        return next;
      }
      return { ...prev, [item.key]: parsed };
    });
  }

  async function handleSaveBatch() {
    if (pendingCount === 0) return;
    setSavingBatch(true);
    setError("");
    setFeedback("");
    try {
      const adjustments = Object.entries(pendingEdits)
        .map(([key, stock]) => {
          const item = items.find((it) => it.key === key);
          return item
            ? {
                productId: item.productId,
                variantId: item.variantId,
                stock,
                reason: "Batch stock count update",
              }
            : null;
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x));

      const res = await inventoryApiService.bulkAdjust(adjustments);
      setPendingEdits({});
      setFeedback(`Updated stock for ${res.updatedCount} SKU(s) and synced storefront availability.`);
      await loadInventory();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Batch save failed");
    } finally {
      setSavingBatch(false);
    }
  }

  function openAdjustModal(item: InventorySkuItem) {
    setModalItem(item);
    setAdjMode("delta");
    setAdjValue(10);
    setAdjType("restock");
    setAdjReason("New stock batch received");
  }

  async function submitModalAdjustment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!modalItem) return;
    setAdjSaving(true);
    setError("");
    setFeedback("");
    try {
      await inventoryApiService.adjustStock({
        productId: modalItem.productId,
        variantId: modalItem.variantId,
        mode: adjMode,
        value: adjValue,
        type: adjType,
        reason: adjReason.trim() || undefined,
      });
      setModalItem(null);
      setFeedback(`Stock updated for ${modalItem.productName} (${modalItem.sku}).`);
      await loadInventory();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save adjustment");
    } finally {
      setAdjSaving(false);
    }
  }

  return {
    summary,
    items,
    logs,
    loading,
    error,
    feedback,
    activeTab,
    setActiveTab,
    search,
    setSearch,
    categoryFilter,
    setCategoryFilter,
    healthFilter,
    setHealthFilter,
    pendingEdits,
    pendingCount,
    savingBatch,
    modalItem,
    setModalItem,
    adjMode,
    setAdjMode,
    adjValue,
    setAdjValue,
    adjType,
    setAdjType,
    adjReason,
    setAdjReason,
    adjSaving,
    pagination,
    logPagination,
    loadInventory,
    handleQuickDelta,
    handleInlineStockChange,
    handleSaveBatch,
    openAdjustModal,
    submitModalAdjustment,
  };
}
