"use client";

import { Star } from "lucide-react";
import type { MasterItem } from "@/src/lib/store/masters";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import type { ProductDraft } from "@/components/admin/product/product-types";

export function ProductCategorySelects({
  draft,
  categoryOptions,
  filteredSubCategories,
  subCategoryOptions,
  tagOptions,
  onSetDraft,
}: {
  draft: ProductDraft;
  categoryOptions: MasterItem[];
  filteredSubCategories: MasterItem[];
  subCategoryOptions: MasterItem[];
  tagOptions: MasterItem[];
  onSetDraft: (updater: (prev: ProductDraft) => ProductDraft) => void;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <label className="text-xs">
        Category *
        <select
          value={draft.categorySlug}
          onChange={(event) => {
            const newCat = event.target.value;
            const matchingSubs = subCategoryOptions.filter(
              (s) => !s.categorySlug || s.categorySlug === newCat,
            );
            onSetDraft((prev) => ({
              ...prev,
              categorySlug: newCat,
              subCategorySlug: matchingSubs[0]?.slug ?? "",
            }));
          }}
          className="mt-2 w-full border border-input bg-white px-3 py-3 text-sm"
        >
          {categoryOptions.map((category) => (
            <option key={category.id || category.slug} value={category.slug}>
              {category.name}
            </option>
          ))}
          {draft.categorySlug &&
            !categoryOptions.some((item) => item.slug === draft.categorySlug) && (
              <option value={draft.categorySlug}>{draft.categorySlug}</option>
            )}
        </select>
      </label>

      <label className="text-xs">
        Sub Category *
        <select
          value={draft.subCategorySlug}
          onChange={(event) =>
            onSetDraft((prev) => ({ ...prev, subCategorySlug: event.target.value }))
          }
          className="mt-2 w-full border border-input bg-white px-3 py-3 text-sm"
        >
          <option value="">Select Sub Category</option>
          {filteredSubCategories.map((item) => (
            <option key={item.id || item.slug} value={item.slug}>
              {item.name}
            </option>
          ))}
          {draft.subCategorySlug &&
            !filteredSubCategories.some((item) => item.slug === draft.subCategorySlug) && (
              <option value={draft.subCategorySlug}>{draft.subCategorySlug}</option>
            )}
        </select>
      </label>

      <label className="text-xs">
        Merchandising Tag
        <select
          value={draft.tag}
          onChange={(event) => onSetDraft((prev) => ({ ...prev, tag: event.target.value }))}
          className="mt-2 w-full border border-input bg-white px-3 py-3 text-sm"
        >
          {tagOptions.map((item) => (
            <option key={item.id || item.slug || item.name} value={item.name}>
              {item.name}
            </option>
          ))}
          {draft.tag && !tagOptions.some((item) => item.name === draft.tag) && (
            <option value={draft.tag}>{draft.tag}</option>
          )}
        </select>
      </label>
    </div>
  );
}

export function ProductMaterialAndVisibility({
  fabric,
  status,
  onSetDraft,
}: {
  fabric: string;
  status: "active" | "inactive";
  onSetDraft: (updater: (prev: ProductDraft) => ProductDraft) => void;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="text-xs">
        Material / Specification
        <input
          type="text"
          value={fabric}
          onChange={(event) =>
            onSetDraft((prev) => ({ ...prev, fabric: event.target.value }))
          }
          placeholder="e.g., Pure Handloom Silk, Glazed Clay, Cloud SaaS..."
          className="mt-2 w-full border border-input bg-white px-3 py-2.5 text-sm"
        />
      </label>
      <label className="text-xs">
        Storefront Visibility
        <select
          value={status}
          onChange={(event) =>
            onSetDraft((prev) => ({
              ...prev,
              status: event.target.value as "active" | "inactive",
            }))
          }
          className="mt-2 w-full border border-input bg-white px-3 py-2.5 text-sm"
        >
          <option value="active">Live on Storefront</option>
          <option value="inactive">Hidden (Draft)</option>
        </select>
      </label>
    </div>
  );
}

export function ProductFeaturedSwitch({
  isFeatured,
  onToggle,
}: {
  isFeatured: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-center justify-between border border-input bg-background p-3.5">
      <div>
        <label
          htmlFor="is-featured-toggle"
          className="flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-primary"
        >
          <Star
            size={14}
            className={isFeatured ? "fill-accent text-accent" : "text-muted-foreground"}
          />
          Feature on Homepage
        </label>
        <p className="mt-0.5 text-[11px] text-muted-foreground">
          Display this product in the &quot;Featured Collections&quot; section on the storefront
          homepage.
        </p>
      </div>
      <button
        type="button"
        id="is-featured-toggle"
        role="switch"
        aria-checked={isFeatured}
        onClick={onToggle}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
          isFeatured ? "bg-accent" : "bg-neutral-300"
        }`}
      >
        <span className="sr-only">Toggle Featured</span>
        <span
          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
            isFeatured ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}

export function ProductDescriptionFields({
  description,
  longDescription,
  editorSessionKey,
  onSetDraft,
  onInsertMeterTemplate,
}: {
  description: string;
  longDescription: string;
  editorSessionKey: number;
  onSetDraft: (updater: (prev: ProductDraft) => ProductDraft) => void;
  onInsertMeterTemplate: () => void;
}) {
  return (
    <>
      <label className="text-xs">
        Short description (shown below product name) *
        <textarea
          required
          rows={2}
          value={description}
          onChange={(event) =>
            onSetDraft((prev) => ({ ...prev, description: event.target.value }))
          }
          placeholder="Brief 1-2 line overview displayed right below the product title..."
          className="mt-2 w-full border border-input bg-white px-3 py-2.5 text-sm"
        />
      </label>

      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-primary">
            Long description / Product details (Rich Text)
          </span>
          <button
            type="button"
            onClick={onInsertMeterTemplate}
            className="border border-input bg-white px-2.5 py-1.5 text-[11px] font-medium text-accent transition hover:border-accent"
          >
            + Insert meter list template
          </button>
        </div>
        <RichTextEditor
          value={longDescription}
          onChange={(html) => onSetDraft((prev) => ({ ...prev, longDescription: html }))}
          sessionKey={editorSessionKey}
          uploadUrl="/api/admin/products/upload"
          minHeightClass="min-h-[190px] max-h-[340px]"
          ariaLabel="Long description rich text editor"
          hideImageOption={true}
        />
      </div>
    </>
  );
}
