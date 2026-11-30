import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { getRelatedProducts, type StoreProduct } from "@/src/lib/store/catalog";
import { useCart } from "@/components/storefront/cart-provider";
import { productApiService } from "@/src/lib/api/services/product-service";

export function useProductDetail(initialProduct: StoreProduct) {
  const router = useRouter();
  const [product, setProduct] = useState<StoreProduct>(initialProduct);
  const [relatedProducts, setRelatedProducts] = useState<StoreProduct[]>(() =>
    getRelatedProducts(initialProduct, 4),
  );
  const [quantity, setQuantity] = useState(1);
  const [bulkOrderOpen, setBulkOrderOpen] = useState(false);

  const [selectedColor, setSelectedColor] = useState<string>(() =>
    initialProduct.variants?.length
      ? initialProduct.variants[0].color
      : (initialProduct.colors?.[0] ?? "Standard"),
  );
  const [selectedSize, setSelectedSize] = useState<string>(() =>
    initialProduct.variants?.length
      ? initialProduct.variants[0].size
      : (initialProduct.sizes?.[0] ?? "Standard"),
  );

  const gallery = useMemo(
    () => Array.from(new Set([product.image, ...(product.images ?? [])].filter(Boolean))),
    [product.image, product.images],
  );
  const [activeImage, setActiveImage] = useState(gallery[0] ?? product.image);
  const { addItem, openCart, isWishlisted, toggleWishlist } = useCart();

  useEffect(() => {
    let active = true;
    productApiService
      .bySlug(initialProduct.slug)
      .then((live) => {
        if (!active || !live) return;
        setProduct(live);
        if (live.image) setActiveImage(live.image);
        if (live.variants?.length) {
          setSelectedColor(live.variants[0].color);
          setSelectedSize(live.variants[0].size);
        }
      })
      .catch(() => {});

    productApiService
      .list(initialProduct.categorySlug, 4)
      .then((rel) => {
        if (active && Array.isArray(rel) && rel.length > 0) {
          setRelatedProducts(rel.filter((item) => item.id !== initialProduct.id));
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [initialProduct.id, initialProduct.slug, initialProduct.categorySlug]);

  const availableColors = useMemo(() => {
    if (product.variants?.length) {
      return Array.from(new Set(product.variants.map((v) => v.color).filter(Boolean)));
    }
    return product.colors?.length ? product.colors : ["Standard"];
  }, [product.variants, product.colors]);

  const availableSizes = useMemo(() => {
    if (product.variants?.length) {
      return Array.from(new Set(product.variants.map((v) => v.size).filter(Boolean)));
    }
    return product.sizes?.length ? product.sizes : ["Standard"];
  }, [product.variants, product.sizes]);

  const activeVariant = useMemo(() => {
    if (!product.variants?.length) return null;
    const exact = product.variants.find(
      (v) =>
        v.color.toLowerCase() === selectedColor.toLowerCase() &&
        v.size.toLowerCase() === selectedSize.toLowerCase(),
    );
    if (exact) return exact;
    return (
      product.variants.find((v) => v.color.toLowerCase() === selectedColor.toLowerCase()) ||
      product.variants[0]
    );
  }, [product.variants, selectedColor, selectedSize]);

  const currentPrice = activeVariant ? activeVariant.price : product.price;
  const currentCompareAt = activeVariant?.compareAtPrice ?? product.compareAtPrice;
  const currentStock = activeVariant ? activeVariant.stock : product.stock;
  const isOutOfStock = currentStock <= 0;
  const effectiveQuantity = currentStock > 0 ? Math.min(quantity, currentStock) : quantity;

  const discountPercent =
    currentCompareAt && currentCompareAt > currentPrice
      ? Math.round(((currentCompareAt - currentPrice) / currentCompareAt) * 100)
      : null;

  function handleColorSelect(color: string) {
    setSelectedColor(color);
    if (!product.variants?.length) return;
    const match = product.variants.find(
      (v) =>
        v.color.toLowerCase() === color.toLowerCase() &&
        v.size.toLowerCase() === selectedSize.toLowerCase(),
    );
    if (!match) {
      const firstInColor = product.variants.find(
        (v) => v.color.toLowerCase() === color.toLowerCase(),
      );
      if (firstInColor) setSelectedSize(firstInColor.size);
    }
  }

  function handleAddToCart() {
    if (isOutOfStock) return;
    addItem(product.id, effectiveQuantity, {
      size: selectedSize,
      color: selectedColor,
      sku: activeVariant?.sku,
      variantId: activeVariant?.id,
      price: currentPrice,
      stock: currentStock,
    });
    openCart();
  }

  function handleBuyNow() {
    if (isOutOfStock) return;
    const directBuyItem = {
      productId: product.id,
      size: selectedSize,
      color: selectedColor,
      sku: activeVariant?.sku,
      variantId: activeVariant?.id,
      price: currentPrice,
      quantity: effectiveQuantity,
      selected: true,
      lineKey: `${product.id}::${selectedColor || "standard"}::${selectedSize || "standard"}`,
      product,
      unitPrice: currentPrice,
    };
    try {
      window.sessionStorage.setItem("kalaqila_buynow_item", JSON.stringify(directBuyItem));
    } catch {
      // ignore storage errors
    }
    router.push("/checkout?buyNow=1");
  }

  return {
    product,
    relatedProducts,
    gallery,
    activeImage,
    setActiveImage,
    selectedColor,
    selectedSize,
    setSelectedSize,
    availableColors,
    availableSizes,
    activeVariant,
    currentPrice,
    currentCompareAt,
    discountPercent,
    currentStock,
    isOutOfStock,
    effectiveQuantity,
    liked: isWishlisted(product.id),
    handleColorSelect,
    handleAddToCart,
    handleBuyNow,
    bulkOrderOpen,
    openBulkOrder: () => setBulkOrderOpen(true),
    closeBulkOrder: () => setBulkOrderOpen(false),
    decrementQty: () => setQuantity((v) => Math.max(1, Math.min(currentStock, v) - 1)),
    incrementQty: () => setQuantity((v) => Math.min(currentStock, v + 1)),
    toggleWishlist: () => toggleWishlist(product.id),
  };
}
