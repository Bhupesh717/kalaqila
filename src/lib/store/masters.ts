import { AVAILABLE_PRODUCT_IMAGES, categories } from "@/src/lib/store/catalog";

export type MasterType = "category" | "subcategory" | "fabric" | "tag" | "color" | "size";
export type MasterStatus = "active" | "inactive";

export type MasterItem = {
  id: string;
  type: MasterType;
  categorySlug?: string;
  name: string;
  slug: string;
  description: string;
  image?: string;
  colorCode?: string;
  color_code?: string;
  status: MasterStatus;
  updatedAt: string;
};

export type MasterItemInput = {
  name: string;
  categorySlug?: string;
  slug?: string;
  description?: string;
  image?: string;
  colorCode?: string;
  color_code?: string;
  status?: MasterStatus;
};

export const MASTER_TYPES: readonly MasterType[] = [
  "category",
  "subcategory",
  "color",
  "size",
  "tag",
] as const;

export function isMasterType(value: string): value is MasterType {
  return (
    value === "category" ||
    value === "subcategory" ||
    value === "fabric" ||
    value === "tag" ||
    value === "color" ||
    value === "size"
  );
}

export const MASTER_META: Record<
  MasterType,
  {
    label: string;
    plural: string;
    description: string;
    placeholderName: string;
    placeholderDesc: string;
    supportsImage: boolean;
    supportsCategory?: boolean;
    supportsColorCode?: boolean;
  }
> = {
  category: {
    label: "Category",
    plural: "Categories",
    description:
      "Manage Kala Qila main categories (Textile, Handicraft, E-commerce, Export, IT), cover visuals, and visibility.",
    placeholderName: "e.g., Textile",
    placeholderDesc: "Short note about this domain category...",
    supportsImage: true,
  },
  subcategory: {
    label: "Sub Category",
    plural: "Sub Categories",
    description:
      "Maintain sub-categories mapped to Textile, Handicraft, E-commerce, Export, and IT.",
    placeholderName: "e.g., Handloom & Silk Fabrics",
    placeholderDesc: "Short note on product line, craft, or solution...",
    supportsImage: false,
    supportsCategory: true,
  },
  color: {
    label: "Color",
    plural: "Colors",
    description:
      "Manage product variant colors with exact names and visual hex codes (e.g. Indigo Blue, Royal Maroon, Saffron Gold).",
    placeholderName: "e.g., Indigo Blue",
    placeholderDesc: "Natural Bagru indigo dye shade...",
    supportsImage: false,
    supportsColorCode: true,
  },
  size: {
    label: "Size",
    plural: "Sizes",
    description:
      "Maintain standardized sizes & pack tiers across Textile (S, M, L, 5m Cut), Handicraft (8 in, 12 in), Export (Pack of 25/50), and IT (Starter, Growth, Enterprise).",
    placeholderName: "e.g., M, 5m Cut, Pack of 25",
    placeholderDesc: "e.g., 5-meter fabric cut or wholesale pack of 25 units...",
    supportsImage: false,
    supportsCategory: true,
  },
  fabric: {
    label: "Fabric",
    plural: "Fabrics",
    description:
      "Maintain fabric weaves and textile specifications.",
    placeholderName: "e.g., Pure Cotton",
    placeholderDesc: "Weave texture or fabric care note...",
    supportsImage: false,
  },
  tag: {
    label: "Tag",
    plural: "Tags",
    description:
      "Control merchandising badges and highlight tags (such as Bestseller, New Arrival, Export Ready, Handmade, Enterprise).",
    placeholderName: "e.g., Export Ready",
    placeholderDesc: "Where or when this badge is highlighted...",
    supportsImage: false,
  },
};

export const AVAILABLE_CATEGORY_IMAGES = AVAILABLE_PRODUCT_IMAGES;

export function slugifyMasterName(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/(^-|-$)/g, "") || `item-${Date.now()}`
  );
}

export const defaultMasterStore: Record<MasterType, MasterItem[]> = {
  category: [],
  subcategory: [],
  color: [],
  size: [],
  fabric: [],
  tag: [],
};
