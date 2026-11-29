import type { StoreProduct } from "@/src/lib/store/catalog";

export const CART_STORAGE_KEY = "kiddiequick_store_cart_v2";
export const WISHLIST_STORAGE_KEY = "kiddiequick_store_wishlist_v2";
export const DEFAULT_LINE_VARIANT = "standard";

export type CartVariantInfo = {
  size: string;
  color?: string;
  sku?: string;
  variantId?: string;
  price?: number;
  stock?: number;
};

export type CartLine = {
  productId: string;
  size: string;
  color?: string;
  sku?: string;
  variantId?: string;
  price?: number;
  quantity: number;
  selected: boolean;
};

export function getCartLineKey(productId: string, size: string, color?: string) {
  return `${productId}::${color || "standard"}::${size || "standard"}`;
}

export function readStoredCartLines(liveProducts: StoreProduct[]): CartLine[] {
  const savedCart = window.localStorage.getItem(CART_STORAGE_KEY);
  if (!savedCart) return [];
  const parsed = JSON.parse(savedCart) as unknown;
  if (!Array.isArray(parsed)) return [];

  return parsed.flatMap((entry): CartLine[] => {
    if (!entry || typeof entry !== "object") return [];
    const record = entry as Partial<CartLine> & { productId?: string | number };
    if (typeof record.productId !== "string" && typeof record.productId !== "number") {
      return [];
    }
    const pid = String(record.productId);
    const product = liveProducts.find((item) => String(item.id) === pid);
    if (!product || product.stock <= 0) return [];

    const size =
      typeof record.size === "string" && record.size.length > 0
        ? record.size
        : DEFAULT_LINE_VARIANT;
    const color = typeof record.color === "string" ? record.color : undefined;
    const quantity =
      typeof record.quantity === "number" && Number.isFinite(record.quantity)
        ? Math.max(1, Math.min(Math.floor(record.quantity), product.stock))
        : 1;

    return [
      {
        productId: pid,
        size,
        color,
        sku: record.sku,
        variantId: record.variantId,
        price: typeof record.price === "number" ? record.price : product.price,
        quantity,
        selected: record.selected !== false,
      },
    ];
  });
}

export function readStoredWishlist(liveProducts: StoreProduct[]): string[] {
  const savedWishlist = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
  if (!savedWishlist) return [];
  const parsed = JSON.parse(savedWishlist) as unknown;
  if (!Array.isArray(parsed)) return [];
  return parsed.filter(
    (id): id is string =>
      typeof id === "string" && liveProducts.some((item) => String(item.id) === id),
  );
}

export function resolveVariantSelection(
  product: StoreProduct,
  variantOrSize?: string | CartVariantInfo,
) {
  let size = DEFAULT_LINE_VARIANT;
  let color: string | undefined;
  let sku: string | undefined;
  let variantId: string | undefined;
  let price = product.price;
  let maxStock = product.stock;

  if (typeof variantOrSize === "string") {
    size = variantOrSize || DEFAULT_LINE_VARIANT;
  } else if (variantOrSize && typeof variantOrSize === "object") {
    size = variantOrSize.size || DEFAULT_LINE_VARIANT;
    color = variantOrSize.color;
    sku = variantOrSize.sku;
    variantId = variantOrSize.variantId;
    if (typeof variantOrSize.price === "number") price = variantOrSize.price;
    if (typeof variantOrSize.stock === "number") maxStock = variantOrSize.stock;
  }

  return { size, color, sku, variantId, price, maxStock };
}
