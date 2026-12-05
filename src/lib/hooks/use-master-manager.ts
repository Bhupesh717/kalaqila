import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { masterApiService } from "@/src/lib/api/services/master-service";
import {
  MASTER_META,
  type MasterItem,
  type MasterStatus,
  type MasterType,
} from "@/src/lib/store/masters";
import { readImageDimensions } from "@/src/lib/utils/image-dimensions";
import { useTablePagination } from "@/components/admin/use-table-pagination";
import {
  validateMasterDraft,
  type MasterDraft,
} from "@/components/admin/master/master-validation";

function createEmptyDraft(type: MasterType): MasterDraft {
  return {
    name: "",
    slug: "",
    categorySlug: type === "size" ? "textile" : "",
    colorCode: type === "color" ? "#800020" : "",
    description: "",
    image: "",
    status: "active",
  };
}

function dedupeMasterItems(live: MasterItem[]): MasterItem[] {
  const seen = new Set<string>();
  return live.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

const VALID_MIMES = new Set(["image/png", "image/jpeg", "image/jpg", "image/webp", "image/avif"]);

export function useMasterManager(type: MasterType, initialItems: MasterItem[]) {
  const router = useRouter();
  const imageInputRef = useRef<HTMLInputElement>(null);
  const meta = MASTER_META[type];

  const [items, setItems] = useState<MasterItem[]>(initialItems ?? []);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | MasterStatus>("all");
  const [dialog, setDialog] = useState<"add" | "edit" | null>(null);
  const activeIdRef = useRef<string | null>(null);
  const slugLockedRef = useRef(false);
  const [draft, setDraft] = useState<MasterDraft>(() => createEmptyDraft(type));
  const [parentCategories, setParentCategories] = useState<MasterItem[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [modalError, setModalError] = useState("");
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; message: string } | null>(
    null,
  );

  const loadLiveItems = useCallback(() => {
    setLoading(true);
    masterApiService
      .list(type, "all", true)
      .then((live) => setItems(Array.isArray(live) ? dedupeMasterItems(live) : []))
      .catch((err) => console.error("Failed to load admin master items", err))
      .finally(() => setLoading(false));
  }, [type]);

  useEffect(() => {
    let active = true;
    loadLiveItems();
    if (type === "subcategory") {
      masterApiService
        .list("category", "all", true)
        .then((cats) => {
          if (active && Array.isArray(cats)) setParentCategories(cats);
        })
        .catch(() => {});
    }
    return () => {
      active = false;
    };
  }, [type, loadLiveItems]);

  useEffect(() => {
    if (!dialog) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDialog(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dialog]);

  const activeCount = useMemo(() => items.filter((i) => i.status === "active").length, [items]);
  const inactiveCount = items.length - activeCount;

  const visibleItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!q) return true;
      return `${item.name} ${item.slug} ${item.description}`.toLowerCase().includes(q);
    });
  }, [items, search, statusFilter]);

  const pagination = useTablePagination(visibleItems);

  function startAdd() {
    setFeedback(null);
    setModalError("");
    activeIdRef.current = null;
    slugLockedRef.current = false;
    setDraft(createEmptyDraft(type));
    setDialog("add");
  }

  function startEdit(item: MasterItem) {
    setFeedback(null);
    setModalError("");
    activeIdRef.current = item.id;
    slugLockedRef.current = true;
    setDraft({
      name: item.name,
      slug: item.slug,
      categorySlug: item.categorySlug ?? "",
      colorCode: item.colorCode || item.color_code || "#800020",
      description: item.description,
      image: item.image ?? "",
      status: item.status,
    });
    setDialog("edit");
  }

  async function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setModalError("");

    if (!VALID_MIMES.has(file.type.toLowerCase()) && !/\.(png|jpe?g|webp|avif)$/i.test(file.name)) {
      event.target.value = "";
      return setModalError("Invalid file type. Only PNG, JPG, WEBP, and AVIF images are supported.");
    }
    if (file.size > 5 * 1024 * 1024) {
      event.target.value = "";
      return setModalError(
        `Selected image is ${(file.size / (1024 * 1024)).toFixed(2)} MB. Maximum allowed upload size is 5 MB.`,
      );
    }

    try {
      const dims = await readImageDimensions(file);
      if (type === "category" && dims.height > 0) {
        const ratio = dims.width / dims.height;
        if (ratio > 0.9 || ratio < 0.65) {
          const orientation =
            ratio > 1.35 ? "16:9 Landscape" : ratio > 1.0 ? "Landscape" : "Square/Narrow";
          event.target.value = "";
          return setModalError(
            `Invalid aspect ratio! Category cover image must be in 4:5 portrait ratio (recommended: 800×1000px). Selected image is ${dims.width}×${dims.height} (${orientation}, ratio ${ratio.toFixed(2)}:1). Please select a vertical 4:5 image.`,
          );
        }
      }
    } catch {
      // Backend fallback
    }

    setUploadingImage(true);
    setFeedback(null);
    try {
      const url = await masterApiService.uploadImage(type, file);
      setDraft((prev) => ({ ...prev, image: url }));
    } catch (error) {
      setModalError(error instanceof Error ? error.message : "Image upload failed");
    } finally {
      setUploadingImage(false);
      event.target.value = "";
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);
    setModalError("");

    const check = validateMasterDraft({
      draft,
      type,
      label: meta.label,
      items,
      activeId: activeIdRef.current,
    });
    if (check.error) return setModalError(check.error);

    setSubmitting(true);
    const payload = {
      name: check.targetName,
      slug: check.targetSlug,
      categorySlug: type === "subcategory" || type === "size" ? draft.categorySlug : undefined,
      colorCode: type === "color" ? draft.colorCode : undefined,
      description: draft.description.trim(),
      ...(meta.supportsImage ? { image: draft.image.trim() } : {}),
      status: draft.status,
    };

    try {
      if (dialog === "edit" && activeIdRef.current) {
        const updated = await masterApiService.update(type, activeIdRef.current, payload);
        setItems((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
        setFeedback({ type: "success", message: `${meta.label} "${updated.name}" updated (${updated.status}).` });
      } else {
        const created = await masterApiService.create(type, payload);
        setItems((prev) => [created, ...prev]);
        setFeedback({ type: "success", message: `${meta.label} "${created.name}" added (${created.status}).` });
      }
      setDialog(null);
      router.refresh();
    } catch (error) {
      const msg = error instanceof Error ? error.message : `Could not save ${meta.label.toLowerCase()}`;
      setModalError(msg);
      setFeedback({ type: "error", message: msg });
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleStatus(item: MasterItem) {
    const nextStatus: MasterStatus = item.status === "active" ? "inactive" : "active";
    setBusyId(item.id);
    setFeedback(null);
    try {
      const updated = await masterApiService.update(type, item.id, { status: nextStatus });
      setItems((prev) => prev.map((row) => (row.id === updated.id ? updated : row)));
      setFeedback({ type: "success", message: `"${updated.name}" marked as ${updated.status}.` });
      router.refresh();
    } catch (error) {
      setFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Failed to update status",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(itemId: string) {
    setBusyId(itemId);
    setFeedback(null);
    try {
      const removed = await masterApiService.remove(type, itemId);
      setItems((prev) => prev.filter((item) => item.id !== removed.id));
      setConfirmDeleteId(null);
      setFeedback({ type: "success", message: `${meta.label} "${removed.name}" deleted.` });
      router.refresh();
    } catch (error) {
      setFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Could not delete item",
      });
    } finally {
      setBusyId(null);
    }
  }

  return {
    meta,
    imageInputRef,
    items,
    loading,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    dialog,
    setDialog,
    slugLockedRef,
    draft,
    setDraft,
    parentCategories,
    submitting,
    uploadingImage,
    busyId,
    confirmDeleteId,
    setConfirmDeleteId,
    modalError,
    setModalError,
    feedback,
    setFeedback,
    activeCount,
    inactiveCount,
    visibleItems,
    pagination,
    loadLiveItems,
    startAdd,
    startEdit,
    handleImageUpload,
    handleSubmit,
    toggleStatus,
    handleDelete,
  };
}
