import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  findColorImagesEntry,
  getProductColorOptions,
  type ProductVariant,
  type StoreProduct,
} from "@/src/lib/store/catalog";
import { normalizeRichContentInput } from "@/src/lib/store/blog";
import { masterApiService } from "@/src/lib/api/services/master-service";
import type { MasterItem } from "@/src/lib/store/masters";
import { useTablePagination } from "@/components/admin/use-table-pagination";
import { productApiService } from "@/src/lib/api/services/product-service";
import {
  EMPTY_PRODUCT_DRAFT,
  MAX_PRODUCT_IMAGES,
  PRODUCT_DETAILS_TEMPLATE,
  summarizeVariants,
  validateProductImages,
  type ProductDraft,
} from "@/components/admin/product/product-types";

function dedupeMasterList(items: MasterItem[], keyFn: (item: MasterItem) => string) {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = keyFn(item);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function toggleCommaList(raw: string, itemName: string): string {
  const current = raw.split(",").map((s) => s.trim()).filter(Boolean);
  const exists = current.some((s) => s.toLowerCase() === itemName.toLowerCase());
  return (
    exists ? current.filter((s) => s.toLowerCase() !== itemName.toLowerCase()) : [...current, itemName]
  ).join(", ");
}

export function useProductManager() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dialog, setDialog] = useState<"add" | "edit" | "view" | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [draft, setDraft] = useState<ProductDraft>(EMPTY_PRODUCT_DRAFT);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [imageError, setImageError] = useState("");
  const [activeImageColor, setActiveImageColor] = useState<string>("__general__");
  const [editorSessionKey, setEditorSessionKey] = useState(0);

  const [categoryOptions, setCategoryOptions] = useState<MasterItem[]>([]);
  const [subCategoryOptions, setSubCategoryOptions] = useState<MasterItem[]>([]);
  const [tagOptions, setTagOptions] = useState<MasterItem[]>([]);
  const [colorOptions, setColorOptions] = useState<MasterItem[]>([]);
  const [sizeOptions, setSizeOptions] = useState<MasterItem[]>([]);
  const [sizeGroupFilter, setSizeGroupFilter] = useState("all");

  const [showColorModal, setShowColorModal] = useState(false);
  const [newColorName, setNewColorName] = useState("");
  const [newColorHex, setNewColorHex] = useState("#800020");
  const [colorSaving, setColorSaving] = useState(false);

  const [showSizeModal, setShowSizeModal] = useState(false);
  const [newSizeName, setNewSizeName] = useState("");
  const [newSizeGroup, setNewSizeGroup] = useState("textile");
  const [sizeSaving, setSizeSaving] = useState(false);

  const [genSizes, setGenSizes] = useState("");
  const [genColors, setGenColors] = useState("");
  const [genPrice, setGenPrice] = useState<number | "">("");
  const [genComparePrice, setGenComparePrice] = useState<number | "">("");
  const [genStock, setGenStock] = useState<number | "">("");

  const selectedGenColorSet = useMemo(
    () => new Set(genColors.split(",").map((v) => v.trim().toLowerCase()).filter(Boolean)),
    [genColors],
  );
  const selectedGenSizeSet = useMemo(
    () => new Set(genSizes.split(",").map((v) => v.trim().toLowerCase()).filter(Boolean)),
    [genSizes],
  );

  const loadLiveProducts = () => {
    setLoading(true);
    productApiService
      .adminList()
      .then((live) => setProducts(Array.isArray(live) ? live : []))
      .catch((err) => console.error("Failed to load admin products", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadLiveProducts();
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      masterApiService.list("category", "active"),
      masterApiService.list("subcategory", "active"),
      masterApiService.list("tag", "active"),
      masterApiService.list("color", "active"),
      masterApiService.list("size", "active"),
    ])
      .then(([cats, subs, tags, cols, sizes]) => {
        if (cancelled) return;
        if (cats.length) setCategoryOptions(dedupeMasterList(cats, (c) => c.slug || c.id));
        if (subs.length) setSubCategoryOptions(dedupeMasterList(subs, (s) => s.slug || s.id));
        if (tags.length) setTagOptions(dedupeMasterList(tags, (t) => t.name || t.id));
        if (cols?.length) setColorOptions(dedupeMasterList(cols, (c) => c.name || c.id));
        if (sizes?.length) setSizeOptions(dedupeMasterList(sizes, (s) => s.name || s.id));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!dialog) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDialog(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dialog]);

  const filteredSubCategories = useMemo(() => {
    if (!draft.categorySlug) return subCategoryOptions;
    const matches = subCategoryOptions.filter(
      (s) => !s.categorySlug || s.categorySlug === draft.categorySlug,
    );
    return matches.length > 0 ? matches : subCategoryOptions;
  }, [subCategoryOptions, draft.categorySlug]);

  const draftColorOptions = useMemo(
    () => getProductColorOptions({ variants: draft.variants }),
    [draft.variants],
  );

  useEffect(() => {
    if (draftColorOptions.length === 0) {
      if (activeImageColor !== "__general__") setActiveImageColor("__general__");
      return;
    }
    const matchesColor = draftColorOptions.some(
      (c) => c.name.toLowerCase() === activeImageColor.toLowerCase(),
    );
    if (!matchesColor && !(activeImageColor === "__general__" && draft.images.length > 0)) {
      setActiveImageColor(draftColorOptions[0].name);
    }
  }, [draftColorOptions, activeImageColor, draft.images.length]);

  const activeProduct = products.find((p) => p.id === activeId);
  const visibleProducts = useMemo(
    () =>
      products.filter((product) =>
        `${product.name} ${product.category} ${product.id}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [products, search],
  );
  const pagination = useTablePagination(visibleProducts);

  function resetGenerator() {
    setGenSizes("");
    setGenColors("");
    setGenPrice("");
    setGenComparePrice("");
    setGenStock("");
  }

  function startAdd() {
    setFormError("");
    setImageError("");
    setDraft({
      ...EMPTY_PRODUCT_DRAFT,
      categorySlug: categoryOptions[0]?.slug ?? "textile",
      tag: tagOptions[0]?.name ?? "New Arrival",
    });
    setActiveImageColor("__general__");
    resetGenerator();
    setActiveId(null);
    setEditorSessionKey((k) => k + 1);
    setDialog("add");
  }

  function startEdit(product: StoreProduct) {
    setFormError("");
    setImageError("");
    setActiveId(product.id);
    const rawColorImages = product.colorImages ?? {};
    const normalizedColorImages: Record<string, string[]> = {};
    for (const [col, urls] of Object.entries(rawColorImages)) {
      if (Array.isArray(urls) && urls.length > 0) {
        normalizedColorImages[col] = Array.from(new Set(urls.filter(Boolean))).slice(
          0,
          MAX_PRODUCT_IMAGES,
        );
      }
    }
    const hasColorImages = Object.keys(normalizedColorImages).length > 0;
    const existingGallery = hasColorImages
      ? []
      : Array.from(new Set([product.image, ...(product.images ?? [])].filter(Boolean))).slice(
          0,
          MAX_PRODUCT_IMAGES,
        );
    const rawVariants = product.variants?.length
      ? product.variants
      : [
          {
            size: "Standard",
            color: "Default",
            price: product.price,
            compareAtPrice: product.compareAtPrice ?? 0,
            stock: product.stock,
          },
        ];
    const variants = rawVariants.map((v) => {
      if (v.colorCode || !v.color) return v;
      const matched = colorOptions.find((c) => c.name.toLowerCase() === v.color.toLowerCase());
      return { ...v, colorCode: matched?.colorCode || matched?.color_code };
    });

    setDraft({
      name: product.name,
      categorySlug: product.categorySlug,
      subCategorySlug: product.subCategorySlug ?? "",
      price: product.price,
      compareAtPrice: product.compareAtPrice ?? 0,
      stock: product.stock,
      fabric: product.fabric ?? "",
      tag: product.tag,
      images: existingGallery,
      coverImage: hasColorImages ? "" : product.image,
      colorImages: normalizedColorImages,
      description: product.description,
      longDescription: product.longDescription || `<p>${product.description}</p>`,
      variants,
      isFeatured: Boolean(product.isFeatured ?? product.is_featured),
      status: product.status === "inactive" ? "inactive" : "active",
    });
    const firstCol = variants.find((v) => v.color?.trim())?.color;
    setActiveImageColor(firstCol || "__general__");
    resetGenerator();
    setEditorSessionKey((k) => k + 1);
    setDialog("edit");
  }

  async function handleQuickAddColor() {
    const name = newColorName.trim();
    if (!name) return;
    const existing = colorOptions.find((c) => c.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      setGenColors((prev) => toggleCommaList(prev, existing.name));
      setNewColorName("");
      return setShowColorModal(false);
    }
    setColorSaving(true);
    try {
      const created = await masterApiService.create("color", { name, colorCode: newColorHex });
      setColorOptions((prev) => [
        created,
        ...prev.filter((c) => c.name.toLowerCase() !== name.toLowerCase()),
      ]);
      setGenColors((prev) => toggleCommaList(prev, created.name));
      setNewColorName("");
    } catch {
      setGenColors((prev) => toggleCommaList(prev, name));
    } finally {
      setShowColorModal(false);
      setColorSaving(false);
    }
  }

  async function handleQuickAddSize() {
    const name = newSizeName.trim();
    if (!name) return;
    const existing = sizeOptions.find((s) => s.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      setGenSizes((prev) => toggleCommaList(prev, existing.name));
      setNewSizeName("");
      return setShowSizeModal(false);
    }
    setSizeSaving(true);
    try {
      const created = await masterApiService.create("size", { name, categorySlug: newSizeGroup });
      setSizeOptions((prev) => [
        created,
        ...prev.filter((s) => s.name.toLowerCase() !== name.toLowerCase()),
      ]);
      setGenSizes((prev) => toggleCommaList(prev, created.name));
      setNewSizeName("");
    } catch {
      setGenSizes((prev) => toggleCommaList(prev, name));
    } finally {
      setShowSizeModal(false);
      setSizeSaving(false);
    }
  }

  function generateVariants() {
    const sizes = genSizes.split(",").map((s) => s.trim()).filter(Boolean);
    const colors = genColors.split(",").map((c) => c.trim()).filter(Boolean);
    if (!sizes.length || !colors.length) return;

    const generated: ProductVariant[] = [];
    for (const c of colors) {
      const matched = colorOptions.find((co) => co.name.toLowerCase() === c.toLowerCase());
      const colorCode = matched?.colorCode || matched?.color_code;
      for (const s of sizes) {
        generated.push({
          color: c,
          colorCode,
          size: s,
          price: Number(genPrice) || 0,
          compareAtPrice: Number(genComparePrice) || undefined,
          stock: Number(genStock) || 0,
        });
      }
    }
    setDraft((prev) => {
      const variants = [...prev.variants, ...generated];
      return { ...prev, variants, ...summarizeVariants(variants, prev.price) };
    });
  }

  function addVariantRow() {
    const defaultColor = colorOptions[0]?.name || "Black";
    const defaultColorCode = colorOptions[0]?.colorCode || colorOptions[0]?.color_code;
    const defaultSize = sizeOptions[0]?.name || "M";
    setDraft((prev) => {
      const variants = [
        ...prev.variants,
        {
          size: defaultSize,
          color: defaultColor,
          colorCode: defaultColorCode,
          price: prev.price || 499,
          compareAtPrice: prev.compareAtPrice || 0,
          stock: 10,
        },
      ];
      return { ...prev, variants, ...summarizeVariants(variants, prev.price) };
    });
  }

  function updateVariant(index: number, patch: Partial<ProductVariant>) {
    setDraft((prev) => {
      const variants = prev.variants.map((item, idx) =>
        idx === index ? { ...item, ...patch } : item,
      );
      return { ...prev, variants, ...summarizeVariants(variants, prev.price) };
    });
  }

  function removeVariant(index: number) {
    setDraft((prev) => {
      const variants = prev.variants.filter((_, idx) => idx !== index);
      return { ...prev, variants, ...summarizeVariants(variants, 0) };
    });
  }

  function insertMeterTemplate() {
    setDraft((prev) => {
      const stripped = prev.longDescription.replace(/<[^>]*>/g, "").trim();
      return {
        ...prev,
        longDescription: stripped
          ? `${prev.longDescription}${PRODUCT_DETAILS_TEMPLATE}`
          : PRODUCT_DETAILS_TEMPLATE,
      };
    });
    setEditorSessionKey((k) => k + 1);
  }

  async function handleProductImageUpload(
    event: ChangeEvent<HTMLInputElement>,
    targetColor?: string,
  ) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!files.length) return;

    const effectiveColor =
      targetColor && targetColor !== "__general__"
        ? targetColor
        : activeImageColor !== "__general__" && draftColorOptions.length > 0
          ? activeImageColor
          : null;

    const currentImages = effectiveColor
      ? findColorImagesEntry(draft.colorImages, effectiveColor)
      : draft.images;

    const remainingSlots = MAX_PRODUCT_IMAGES - currentImages.length;
    if (remainingSlots <= 0) {
      return setImageError(
        effectiveColor
          ? `Maximum ${MAX_PRODUCT_IMAGES} images allowed for ${effectiveColor}.`
          : `Maximum ${MAX_PRODUCT_IMAGES} images allowed per product.`,
      );
    }

    const selected = files.slice(0, remainingSlots);
    const skippedCount = files.length - selected.length;
    setImageError("");

    const validationErr = await validateProductImages(selected);
    if (validationErr) return setImageError(validationErr);

    setUploadingImages(true);
    try {
      const uploadedUrls = await Promise.all(selected.map((f) => productApiService.uploadImage(f)));
      setDraft((prev) => {
        if (effectiveColor) {
          const existingKey = Object.keys(prev.colorImages).find(
            (k) => k.toLowerCase() === effectiveColor.toLowerCase(),
          );
          const key = existingKey || effectiveColor;
          const prevList = prev.colorImages[key] ?? [];
          const nextList = Array.from(new Set([...prevList, ...uploadedUrls])).slice(
            0,
            MAX_PRODUCT_IMAGES,
          );
          return {
            ...prev,
            colorImages: { ...prev.colorImages, [key]: nextList },
          };
        }

        const nextImages = Array.from(new Set([...prev.images, ...uploadedUrls])).slice(
          0,
          MAX_PRODUCT_IMAGES,
        );
        const nextCover =
          prev.coverImage && nextImages.includes(prev.coverImage)
            ? prev.coverImage
            : (nextImages[0] ?? "");
        return { ...prev, images: nextImages, coverImage: nextCover };
      });
      if (skippedCount > 0) {
        setImageError(`Only ${MAX_PRODUCT_IMAGES} images are allowed; ${skippedCount} extra file(s) skipped.`);
      }
    } catch (error) {
      setImageError(error instanceof Error ? error.message : "Image upload failed");
    } finally {
      setUploadingImages(false);
    }
  }

  async function adjustStock(productId: string, delta: number) {
    const current = products.find((p) => p.id === productId);
    if (!current) return;
    const nextStock = Math.max(0, current.stock + delta);
    setProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, stock: nextStock } : p)));
    try {
      const updated = await productApiService.update(productId, { stock: nextStock });
      setProducts((prev) => prev.map((p) => (p.id === productId ? updated : p)));
    } catch {
      loadLiveProducts();
    }
  }

  async function toggleStatus(productId: string, nextStatus: "active" | "inactive") {
    const previous = products;
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, status: nextStatus } : p)),
    );
    try {
      const updated = await productApiService.update(productId, { status: nextStatus });
      setProducts((prev) => prev.map((p) => (p.id === productId ? updated : p)));
    } catch (err) {
      setProducts(previous);
      alert(err instanceof Error ? err.message : "Failed to update visibility status");
    }
  }

  async function toggleFeatured(productId: string, nextFeatured: boolean) {
    const previous = products;
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId ? { ...p, isFeatured: nextFeatured, is_featured: nextFeatured } : p,
      ),
    );
    try {
      await productApiService.update(productId, { isFeatured: nextFeatured });
    } catch (err) {
      setProducts(previous);
      alert(err instanceof Error ? err.message : "Failed to update featured status");
    }
  }

  async function deleteProduct(productId: string) {
    const previous = products;
    setProducts((prev) => prev.filter((product) => product.id !== productId));
    if (activeId === productId) setDialog(null);
    try {
      await productApiService.remove(productId);
    } catch (err) {
      setProducts(previous);
      alert(err instanceof Error ? err.message : "Failed to delete product");
    }
  }

  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    if (draft.variants.length === 0) {
      return setFormError("Please configure at least 1 variant (Size & Color) for this product.");
    }

    const cleanColorImages: Record<string, string[]> = {};
    for (const col of draftColorOptions) {
      const urls = findColorImagesEntry(draft.colorImages, col.name).slice(0, MAX_PRODUCT_IMAGES);
      if (urls.length > 0) {
        cleanColorImages[col.name] = urls;
      }
    }

    const firstColorImages = Object.values(cleanColorImages)[0] ?? [];
    const hasGeneralImages = draft.images.length > 0;
    const hasAnyColorImages = firstColorImages.length > 0;

    if (!hasGeneralImages && !hasAnyColorImages) {
      return setImageError("Please upload at least 1 product image (up to 4 per color).");
    }

    const minPrice = Math.min(...draft.variants.map((v) => Number(v.price) || 0));
    const totalStock = draft.variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0);
    const coverImage = hasAnyColorImages
      ? firstColorImages[0]
      : draft.images.includes(draft.coverImage)
        ? draft.coverImage
        : draft.images[0];
    const galleryImages = hasAnyColorImages
      ? firstColorImages
      : [coverImage, ...draft.images.filter((url) => url !== coverImage)].slice(
          0,
          MAX_PRODUCT_IMAGES,
        );

    setSaving(true);
    try {
      const payload = {
        name: draft.name.trim(),
        categorySlug: draft.categorySlug,
        subCategorySlug: draft.subCategorySlug || undefined,
        price: minPrice,
        compareAtPrice: Number(draft.compareAtPrice) > minPrice ? Number(draft.compareAtPrice) : undefined,
        stock: totalStock,
        fabric: draft.fabric.trim() || undefined,
        tag: draft.tag.trim() || "New Arrival",
        image: coverImage,
        images: galleryImages,
        colorImages: cleanColorImages,
        description: draft.description.trim(),
        longDescription: normalizeRichContentInput(draft.longDescription || draft.description),
        variants: draft.variants,
        isFeatured: draft.isFeatured,
        status: draft.status,
      };
      if (dialog === "edit" && activeId) {
        await productApiService.update(activeId, payload);
      } else {
        await productApiService.create(payload);
      }
      loadLiveProducts();
      setDialog(null);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to save product on server");
    } finally {
      setSaving(false);
    }
  }

  return {
    fileInputRef,
    loading,
    search,
    setSearch,
    dialog,
    setDialog,
    setActiveId,
    previewImage,
    setPreviewImage,
    draft,
    setDraft,
    uploadingImages,
    saving,
    formError,
    imageError,
    setImageError,
    activeImageColor,
    setActiveImageColor,
    draftColorOptions,
    editorSessionKey,
    categoryOptions,
    filteredSubCategories,
    subCategoryOptions,
    tagOptions,
    colorOptions,
    sizeOptions,
    sizeGroupFilter,
    setSizeGroupFilter,
    showColorModal,
    setShowColorModal,
    newColorName,
    setNewColorName,
    newColorHex,
    setNewColorHex,
    colorSaving,
    showSizeModal,
    setShowSizeModal,
    newSizeName,
    setNewSizeName,
    newSizeGroup,
    setNewSizeGroup,
    sizeSaving,
    genSizes,
    setGenSizes,
    genColors,
    setGenColors,
    genPrice,
    setGenPrice,
    genComparePrice,
    setGenComparePrice,
    genStock,
    setGenStock,
    selectedGenColorSet,
    selectedGenSizeSet,
    activeProduct,
    visibleProducts,
    pagination,
    loadLiveProducts,
    startAdd,
    startEdit,
    toggleGenColor: (name: string) => setGenColors((prev) => toggleCommaList(prev, name)),
    toggleGenSize: (name: string) => setGenSizes((prev) => toggleCommaList(prev, name)),
    handleQuickAddColor,
    handleQuickAddSize,
    generateVariants,
    addVariantRow,
    updateVariant,
    removeVariant,
    insertMeterTemplate,
    handleProductImageUpload,
    removeDraftImage: (targetUrl: string, targetColor?: string) => {
      setImageError("");
      setDraft((prev) => {
        if (targetColor && targetColor !== "__general__") {
          const existingKey = Object.keys(prev.colorImages).find(
            (k) => k.toLowerCase() === targetColor.toLowerCase(),
          );
          if (!existingKey) return prev;
          const nextList = (prev.colorImages[existingKey] ?? []).filter((url) => url !== targetUrl);
          const nextColorImages = { ...prev.colorImages };
          if (nextList.length > 0) {
            nextColorImages[existingKey] = nextList;
          } else {
            delete nextColorImages[existingKey];
          }
          return { ...prev, colorImages: nextColorImages };
        }
        const nextImages = prev.images.filter((url) => url !== targetUrl);
        return {
          ...prev,
          images: nextImages,
          coverImage: prev.coverImage === targetUrl ? (nextImages[0] ?? "") : prev.coverImage,
        };
      });
    },
    setDraftCover: (targetUrl: string, targetColor?: string) => {
      setDraft((prev) => {
        if (targetColor && targetColor !== "__general__") {
          const existingKey = Object.keys(prev.colorImages).find(
            (k) => k.toLowerCase() === targetColor.toLowerCase(),
          );
          if (!existingKey) return prev;
          const current = prev.colorImages[existingKey] ?? [];
          const nextList = [targetUrl, ...current.filter((url) => url !== targetUrl)];
          return {
            ...prev,
            colorImages: { ...prev.colorImages, [existingKey]: nextList },
          };
        }
        return { ...prev, coverImage: targetUrl };
      });
    },
    copyGeneralToColor: (targetColor: string) => {
      if (!targetColor || targetColor === "__general__") return;
      setImageError("");
      setDraft((prev) => {
        if (prev.images.length === 0) return prev;
        const existingKey =
          Object.keys(prev.colorImages).find(
            (k) => k.toLowerCase() === targetColor.toLowerCase(),
          ) ?? targetColor;
        const orderedGeneral =
          prev.coverImage && prev.images.includes(prev.coverImage)
            ? [prev.coverImage, ...prev.images.filter((u) => u !== prev.coverImage)]
            : prev.images;
        const merged = Array.from(
          new Set([...(prev.colorImages[existingKey] ?? []), ...orderedGeneral]),
        ).slice(0, MAX_PRODUCT_IMAGES);
        return {
          ...prev,
          colorImages: { ...prev.colorImages, [existingKey]: merged },
          images: [],
          coverImage: "",
        };
      });
      setActiveImageColor(targetColor);
    },
    adjustStock,
    toggleStatus,
    toggleFeatured,
    deleteProduct,
    saveProduct,
  };
}
