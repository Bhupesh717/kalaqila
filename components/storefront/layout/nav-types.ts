import type { MasterItem } from "@/src/lib/store/masters";

export type NavGroup = {
  title: string;
  categorySlug: string;
  path: string;
  subcategories: MasterItem[];
};
