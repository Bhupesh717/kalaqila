import type { ProductVariant } from "@/src/lib/store/catalog";
import { readImageDimensions } from "@/src/lib/utils/image-dimensions";

export const MAX_PRODUCT_IMAGES = 4;

export const PRODUCT_DETAILS_TEMPLATE =
  "<ul><li><strong>Material &amp; Quality:</strong> Authentic craft / export-grade specification</li><li><strong>Compliance / Edition:</strong> Quality-inspected for domestic &amp; global buyers</li><li><strong>Packaging &amp; Delivery:</strong> Eco-kraft protective dispatch / instant digital onboarding</li></ul>";

export const INR_NUMBER_FORMATTER = new Intl.NumberFormat("en-IN");

export type ProductDraft = {
  name: string;
  categorySlug: string;
  subCategorySlug: string;
  price: number;
  compareAtPrice: number;
  stock: number;
  fabric: string;
  tag: string;
  images: string[];
  coverImage: string;
  colorImages: Record<string, string[]>;
  description: string;
  longDescription: string;
  variants: ProductVariant[];
  isFeatured: boolean;
  status: "active" | "inactive";
};

export const EMPTY_PRODUCT_DRAFT: ProductDraft = {
  name: "",
  categorySlug: "textile",
  subCategorySlug: "",
  price: 0,
  compareAtPrice: 0,
  stock: 0,
  fabric: "",
  tag: "New Arrival",
  images: [],
  coverImage: "",
  colorImages: {},
  description: "",
  longDescription: "<p></p>",
  variants: [],
  isFeatured: false,
  status: "active",
};

export function summarizeVariants(variants: ProductVariant[], fallbackPrice = 0) {
  const prices = variants.map((v) => Number(v.price) || 0).filter((p) => p > 0);
  const price = prices.length ? Math.min(...prices) : fallbackPrice;
  const stock = variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0);
  return { price, stock };
}

const VALID_PRODUCT_MIMES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "image/avif",
]);

export async function validateProductImages(files: File[]): Promise<string | null> {
  for (const file of files) {
    if (
      !VALID_PRODUCT_MIMES.has(file.type.toLowerCase()) &&
      !/\.(png|jpe?g|webp|avif)$/i.test(file.name)
    ) {
      return `Invalid file format for "${file.name}". Only PNG, JPG, WEBP, and AVIF images are supported.`;
    }
    if (file.size > 5 * 1024 * 1024) {
      const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
      return `"${file.name}" is ${sizeMb} MB. Maximum allowed image size is 5 MB.`;
    }
  }

  for (const file of files) {
    try {
      const dimensions = await readImageDimensions(file);
      if (dimensions.height > 0) {
        const ratio = dimensions.width / dimensions.height;
        if (ratio > 0.9 || ratio < 0.65) {
          const orientation =
            ratio > 1.35 ? "16:9 Landscape" : ratio > 1.0 ? "Landscape" : "Square/Narrow";
          return `Invalid aspect ratio for "${file.name}"! Product image must be in portrait ratio (recommended: 3:4 or 4:5, e.g. 900×1200px or 800×1000px). Selected image is ${dimensions.width}×${dimensions.height} (${orientation}, ratio ${ratio.toFixed(2)}:1). Please upload a vertical portrait photo.`;
        }
      }
    } catch {
      // Let backend validate if client decode fails
    }
  }

  return null;
}
