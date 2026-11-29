import {
  slugifyMasterName,
  type MasterItem,
  type MasterStatus,
  type MasterType,
} from "@/src/lib/store/masters";

export type MasterDraft = {
  name: string;
  slug: string;
  categorySlug?: string;
  colorCode?: string;
  description: string;
  image: string;
  status: MasterStatus;
};

export function validateMasterDraft({
  draft,
  type,
  label,
  items,
  activeId,
}: {
  draft: MasterDraft;
  type: MasterType;
  label: string;
  items: MasterItem[];
  activeId: string | null;
}): { error?: string; targetName: string; targetSlug: string } {
  const targetName = draft.name.trim();
  const targetSlug = (draft.slug.trim() || slugifyMasterName(draft.name)).toLowerCase();

  if (!targetName) return { error: `${label} name is required.`, targetName, targetSlug };
  if (targetName.length < 2) {
    return { error: `${label} name must be at least 2 characters.`, targetName, targetSlug };
  }
  if (targetName.length > 100) {
    return { error: `${label} name cannot exceed 100 characters.`, targetName, targetSlug };
  }
  if (!targetSlug) return { error: "Slug is required.", targetName, targetSlug };
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(targetSlug)) {
    return {
      error: "Slug must contain only lowercase letters, numbers, and hyphens (e.g. boys-wear).",
      targetName,
      targetSlug,
    };
  }
  if (type === "category" && !draft.image.trim()) {
    return {
      error:
        "Category cover image is required for the storefront category slider. Please upload or provide an image (4:5 ratio recommended).",
      targetName,
      targetSlug,
    };
  }
  if (draft.description.trim().length > 500) {
    return { error: "Description cannot exceed 500 characters.", targetName, targetSlug };
  }

  const dupName = items.find(
    (item) => item.id !== activeId && item.name.trim().toLowerCase() === targetName.toLowerCase(),
  );
  if (dupName) {
    return {
      error: `A ${label.toLowerCase()} with the name "${targetName}" already exists. Please choose a unique name.`,
      targetName,
      targetSlug,
    };
  }

  const dupSlug = items.find(
    (item) => item.id !== activeId && item.slug.trim().toLowerCase() === targetSlug,
  );
  if (dupSlug) {
    return {
      error: `A ${label.toLowerCase()} with the slug "${targetSlug}" already exists. Please choose a unique slug.`,
      targetName,
      targetSlug,
    };
  }

  return { targetName, targetSlug };
}
