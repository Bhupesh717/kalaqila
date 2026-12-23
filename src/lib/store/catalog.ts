export type ProductVariant = {
  id?: string;
  sku?: string;
  size: string;
  color: string;
  colorCode?: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  image?: string;
  status?: string;
};

export type ProductColorOption = {
  name: string;
  colorCode?: string;
};

export type StoreProduct = {
  id: string;
  slug: string;
  name: string;
  category: string;
  categorySlug: string;
  subCategory?: string;
  subCategorySlug?: string;
  price: number;
  compareAtPrice?: number;
  currency?: string;
  image: string;
  images?: string[];
  colorImages?: Record<string, string[]>;
  tag: string;
  description: string;
  longDescription?: string;
  fabric?: string;
  stock: number;
  variants?: ProductVariant[];
  colors?: string[];
  sizes?: string[];
  isFeatured?: boolean;
  is_featured?: boolean;
  status?: "active" | "inactive";
  available?: boolean;
  rating?: number;
  reviewCount?: number;
  updatedAt?: string;
};

export type StoreCategory = {
  name: string;
  slug: string;
  image: string;
  description: string;
  updatedAt?: string;
};

export type PromoCodeRule = {
  code: string;
  type: "percentage" | "fixed";
  value: number;
  label: string;
  active: boolean;
};

export const FREE_SHIPPING_THRESHOLD = 1999;
export const STANDARD_SHIPPING_FEE = 99;

export function resolveShippingConfig(settings?: {
  free_shipping_threshold?: number | null;
  default_shipping_fee?: number | null;
}) {
  const rawThreshold = settings?.free_shipping_threshold;
  const rawFee = settings?.default_shipping_fee;

  const freeThreshold =
    rawThreshold !== undefined &&
    rawThreshold !== null &&
    Number.isFinite(Number(rawThreshold))
      ? Math.max(0, Number(rawThreshold))
      : FREE_SHIPPING_THRESHOLD;

  const standardFee =
    rawFee !== undefined && rawFee !== null && Number.isFinite(Number(rawFee))
      ? Math.max(0, Number(rawFee))
      : STANDARD_SHIPPING_FEE;

  return { freeThreshold, standardFee };
}

export const AVAILABLE_PRODUCT_IMAGES = [
  { label: "Handloom Textiles", value: "/about/pillar-textile.png" },
  { label: "Heritage Silk Ensemble", value: "/hero-ethnic-wear.png" },
  {
    label: "Ethnic & Contemporary Fashion",
    value: "/about/pillar-fashion.png",
  },
  { label: "Jaipur Fashion Atelier", value: "/about/about-fashion-hero.webp" },
  { label: "B2B Wholesale Apparel", value: "/about/pillar-b2b-apparel.png" },
  { label: "Boutique Studio Collection", value: "/home/home-intro.jpg" },
] as const;

export const DEMO_PROMO_CODES: PromoCodeRule[] = [];

export const categories: StoreCategory[] = [];

export const products: StoreProduct[] = [];

export function formatPrice(price: number) {
  return `Rs. ${Number(price || 0).toLocaleString("en-IN")}`;
}

/** Deduplicated list of product colors preserving variant order and hex swatches. */
export function getProductColorOptions(
  product: Pick<StoreProduct, "variants" | "colors">,
): ProductColorOption[] {
  const seen = new Set<string>();
  const options: ProductColorOption[] = [];

  for (const v of product.variants ?? []) {
    const name = v.color?.trim();
    if (!name) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) {
      if (v.colorCode) {
        const existing = options.find((o) => o.name.toLowerCase() === key);
        if (existing && !existing.colorCode) existing.colorCode = v.colorCode;
      }
      continue;
    }
    seen.add(key);
    options.push({ name, colorCode: v.colorCode });
  }

  if (options.length === 0 && product.colors?.length) {
    for (const c of product.colors) {
      const name = c?.trim();
      if (!name) continue;
      const key = name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      options.push({ name });
    }
  }

  return options;
}

/** Case-insensitive lookup for color-specific gallery URLs. */
export function findColorImagesEntry(
  colorImages: Record<string, string[]> | undefined,
  color?: string,
): string[] {
  if (!colorImages || !color?.trim()) return [];
  const target = color.trim().toLowerCase();
  for (const [key, urls] of Object.entries(colorImages)) {
    if (key.trim().toLowerCase() === target && Array.isArray(urls)) {
      return Array.from(new Set(urls.filter((u): u is string => typeof u === "string" && u.trim() !== "")));
    }
  }
  return [];
}

/** Resolves gallery images for a selected color, falling back to default product gallery. */
export function getProductGalleryForColor(
  product: Pick<StoreProduct, "image" | "images" | "colorImages" | "variants">,
  color?: string,
): string[] {
  const colorGallery = findColorImagesEntry(product.colorImages, color);
  if (colorGallery.length > 0) {
    return colorGallery;
  }

  if (color?.trim()) {
    const target = color.trim().toLowerCase();
    const variantImage = product.variants?.find(
      (v) => v.color?.trim().toLowerCase() === target && v.image,
    )?.image;
    if (variantImage) {
      return Array.from(new Set([variantImage, product.image, ...(product.images ?? [])].filter(Boolean)));
    }
  }

  return Array.from(new Set([product.image, ...(product.images ?? [])].filter(Boolean)));
}

/** Resolves the primary/cover image for a selected color. */
export function getProductCoverForColor(
  product: Pick<StoreProduct, "image" | "images" | "colorImages" | "variants">,
  color?: string,
): string {
  return getProductGalleryForColor(product, color)[0] ?? product.image;
}

export function getProductBySlug(slug: string) {
  return products.find((item) => item.slug === slug);
}

export function getCategoryBySlug(slug: string) {
  return categories.find((item) => item.slug === slug);
}

export function getRelatedProducts(product: StoreProduct, limit = 4) {
  const sameCategory = products.filter(
    (item) =>
      item.id !== product.id && item.categorySlug === product.categorySlug,
  );
  const others = products.filter(
    (item) =>
      item.id !== product.id && item.categorySlug !== product.categorySlug,
  );
  return [...sameCategory, ...others].slice(0, limit);
}

export function computePromoDiscount(
  subtotal: number,
  rule: PromoCodeRule | null,
) {
  if (!rule || !rule.active || subtotal <= 0) return 0;
  if (rule.type === "percentage") {
    return Math.round((subtotal * rule.value) / 100);
  }
  return Math.min(subtotal, rule.value);
}
