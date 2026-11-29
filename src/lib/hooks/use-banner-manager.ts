import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { bannerApiService } from "@/src/lib/api/services/banner-service";
import type { BannerStatus, StoreBanner } from "@/src/lib/store/banners";
import { readImageDimensions } from "@/src/lib/utils/image-dimensions";
import { useTablePagination } from "@/components/admin/use-table-pagination";
import type { BannerDraft } from "@/components/admin/banner/banner-views";

function sortByOrder(list: StoreBanner[]): StoreBanner[] {
  return [...list].sort((a, b) => a.order - b.order);
}

const VALID_MIMES = new Set(["image/png", "image/jpeg", "image/jpg", "image/webp", "image/avif"]);

export function useBannerManager(initialBanners: StoreBanner[]) {
  const router = useRouter();
  const uploadInputRef = useRef<HTMLInputElement>(null);

  const [banners, setBanners] = useState<StoreBanner[]>(initialBanners ?? []);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<"all" | BannerStatus>("all");
  const [dialog, setDialog] = useState<"add" | "edit" | "view" | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState<BannerDraft>({ image: "", order: 1, status: "active" });

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; message: string } | null>(
    null,
  );
  const [uploadError, setUploadError] = useState("");

  const loadLiveBanners = () => {
    setLoading(true);
    bannerApiService
      .list("all", true)
      .then((live) => setBanners(Array.isArray(live) ? sortByOrder(live) : []))
      .catch((err) => console.error("Failed to fetch admin banners", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadLiveBanners();
  }, []);

  useEffect(() => {
    if (!dialog) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDialog(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dialog]);

  const activeCount = useMemo(
    () => banners.filter((banner) => banner.status === "active").length,
    [banners],
  );
  const inactiveCount = banners.length - activeCount;

  const visibleBanners = useMemo(
    () =>
      statusFilter === "all" ? banners : banners.filter((b) => b.status === statusFilter),
    [banners, statusFilter],
  );

  const pagination = useTablePagination(visibleBanners);
  const activeBanner = useMemo(
    () => banners.find((banner) => banner.id === activeId),
    [banners, activeId],
  );

  function startAdd() {
    setFeedback(null);
    setUploadError("");
    setActiveId(null);
    const nextOrder = banners.reduce((max, item) => Math.max(max, item.order), 0) + 1;
    setDraft({ image: "", order: nextOrder, status: "active" });
    setDialog("add");
  }

  function startEdit(banner: StoreBanner) {
    setFeedback(null);
    setUploadError("");
    setActiveId(banner.id);
    setDraft({ image: banner.image, order: banner.order, status: banner.status });
    setDialog("edit");
  }

  async function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploadError("");

    if (!VALID_MIMES.has(file.type.toLowerCase()) && !/\.(png|jpe?g|webp|avif)$/i.test(file.name)) {
      return setUploadError("Invalid file type. Only PNG, JPG, WEBP, and AVIF images are supported.");
    }
    if (file.size > 5 * 1024 * 1024) {
      return setUploadError(
        `Selected image is ${(file.size / (1024 * 1024)).toFixed(2)} MB. Maximum allowed upload size is 5 MB.`,
      );
    }

    try {
      const dims = await readImageDimensions(file);
      if (dims.height > 0) {
        const ratio = dims.width / dims.height;
        if (ratio < 1.35 || ratio > 2.25) {
          const orientation = dims.width < dims.height ? "Portrait" : "Square/Non-widescreen";
          return setUploadError(
            `Invalid aspect ratio! Homepage banner must be in 16:9 widescreen landscape ratio (recommended: 1920×1080px or 1600×900px). Selected image is ${dims.width}×${dims.height} (${orientation}, ratio ${ratio.toFixed(2)}:1).`,
          );
        }
      }
    } catch {
      // Backend fallback validation
    }

    setUploading(true);
    try {
      const url = await bannerApiService.uploadImage(file);
      setDraft((prev) => ({ ...prev, image: url }));
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Could not upload banner image");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.image.trim()) return setUploadError("Please upload a banner image.");

    setSubmitting(true);
    setFeedback(null);
    setUploadError("");
    const orderValue = Math.max(1, Math.floor(Number(draft.order) || 1));

    try {
      if (dialog === "edit" && activeId) {
        const updated = await bannerApiService.update(activeId, {
          image: draft.image,
          order: orderValue,
          status: draft.status,
        });
        setBanners((prev) => sortByOrder(prev.map((i) => (i.id === updated.id ? updated : i))));
        setFeedback({
          type: "success",
          message: `Banner updated (order #${updated.order}, ${updated.status}).`,
        });
      } else {
        const created = await bannerApiService.create({
          image: draft.image,
          order: orderValue,
          status: draft.status,
        });
        setBanners((prev) => sortByOrder([...prev, created]));
        setFeedback({
          type: "success",
          message: `Banner uploaded (order #${created.order}, ${created.status}).`,
        });
      }
      setDialog(null);
      router.refresh();
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Failed to save banner");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleMove(bannerId: string, direction: "up" | "down") {
    setBusyId(bannerId);
    setFeedback(null);
    try {
      setBanners(sortByOrder(await bannerApiService.move(bannerId, direction)));
      router.refresh();
    } catch (error) {
      setFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Failed to reorder banner",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function toggleStatus(banner: StoreBanner) {
    const nextStatus: BannerStatus = banner.status === "active" ? "inactive" : "active";
    setBusyId(banner.id);
    setFeedback(null);
    try {
      const updated = await bannerApiService.update(banner.id, { status: nextStatus });
      setBanners((prev) => sortByOrder(prev.map((i) => (i.id === updated.id ? updated : i))));
      setFeedback({ type: "success", message: `Banner marked as ${updated.status}.` });
      router.refresh();
    } catch (error) {
      setFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Could not update status",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(bannerId: string) {
    setBusyId(bannerId);
    setFeedback(null);
    try {
      const removed = await bannerApiService.remove(bannerId);
      setBanners((prev) => prev.filter((item) => item.id !== removed.id));
      if (activeId === bannerId) setDialog(null);
      setConfirmDeleteId(null);
      setFeedback({ type: "success", message: "Banner deleted." });
      router.refresh();
    } catch (error) {
      setFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Could not delete banner",
      });
    } finally {
      setBusyId(null);
    }
  }

  return {
    uploadInputRef,
    banners,
    loading,
    statusFilter,
    setStatusFilter,
    dialog,
    setDialog,
    setActiveId,
    draft,
    setDraft,
    uploading,
    submitting,
    busyId,
    confirmDeleteId,
    setConfirmDeleteId,
    feedback,
    setFeedback,
    uploadError,
    setUploadError,
    activeCount,
    inactiveCount,
    visibleBanners,
    pagination,
    activeBanner,
    loadLiveBanners,
    startAdd,
    startEdit,
    handleImageUpload,
    handleSubmit,
    handleMove,
    toggleStatus,
    handleDelete,
  };
}
