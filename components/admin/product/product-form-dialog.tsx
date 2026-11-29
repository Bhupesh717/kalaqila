"use client";

import type { ChangeEvent, FormEvent, RefObject } from "react";
import { Plus, Star } from "lucide-react";
import type { ProductVariant } from "@/src/lib/store/catalog";
import type { MasterItem } from "@/src/lib/store/masters";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { ProductImageManager } from "@/components/admin/product/product-image-manager";
import { ProductVariantGenerator } from "@/components/admin/product/product-variant-generator";
import { ProductVariantsTable } from "@/components/admin/product/product-variants-table";
import {
  INR_NUMBER_FORMATTER,
  type ProductDraft,
} from "@/components/admin/product/product-types";

function ProductCategorySelects({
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

function ProductFeaturedSwitch({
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

function ProductDescriptionFields({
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

/** Main admin product form body combining taxonomy, variants, images, and descriptions. */
export function ProductFormBody({
  mode,
  draft,
  formError,
  imageError,
  saving,
  uploadingImages,
  editorSessionKey,
  fileInputRef,
  categoryOptions,
  filteredSubCategories,
  subCategoryOptions,
  tagOptions,
  colorOptions,
  sizeOptions,
  sizeGroupFilter,
  selectedGenColorSet,
  selectedGenSizeSet,
  genColors,
  genSizes,
  genPrice,
  genComparePrice,
  genStock,
  showColorModal,
  newColorName,
  newColorHex,
  colorSaving,
  showSizeModal,
  newSizeName,
  newSizeGroup,
  sizeSaving,
  onSetDraft,
  onSetSizeGroupFilter,
  onToggleGenColor,
  onToggleGenSize,
  onSetGenColors,
  onSetGenSizes,
  onSetGenPrice,
  onSetGenComparePrice,
  onSetGenStock,
  onToggleColorModal,
  onSetNewColorName,
  onSetNewColorHex,
  onQuickAddColor,
  onToggleSizeModal,
  onSetNewSizeName,
  onSetNewSizeGroup,
  onQuickAddSize,
  onGenerateVariants,
  onAddVariantRow,
  onUpdateVariant,
  onRemoveVariant,
  onUploadImages,
  onDismissImageError,
  onRemoveDraftImage,
  onSetDraftCover,
  onInsertMeterTemplate,
  onClose,
  onSubmit,
}: {
  mode: "add" | "edit";
  draft: ProductDraft;
  formError: string;
  imageError: string;
  saving: boolean;
  uploadingImages: boolean;
  editorSessionKey: number;
  fileInputRef: RefObject<HTMLInputElement | null>;
  categoryOptions: MasterItem[];
  filteredSubCategories: MasterItem[];
  subCategoryOptions: MasterItem[];
  tagOptions: MasterItem[];
  colorOptions: MasterItem[];
  sizeOptions: MasterItem[];
  sizeGroupFilter: string;
  selectedGenColorSet: Set<string>;
  selectedGenSizeSet: Set<string>;
  genColors: string;
  genSizes: string;
  genPrice: number | "";
  genComparePrice: number | "";
  genStock: number | "";
  showColorModal: boolean;
  newColorName: string;
  newColorHex: string;
  colorSaving: boolean;
  showSizeModal: boolean;
  newSizeName: string;
  newSizeGroup: string;
  sizeSaving: boolean;
  onSetDraft: (updater: (prev: ProductDraft) => ProductDraft) => void;
  onSetSizeGroupFilter: (group: string) => void;
  onToggleGenColor: (name: string) => void;
  onToggleGenSize: (name: string) => void;
  onSetGenColors: (val: string) => void;
  onSetGenSizes: (val: string) => void;
  onSetGenPrice: (val: number | "") => void;
  onSetGenComparePrice: (val: number | "") => void;
  onSetGenStock: (val: number | "") => void;
  onToggleColorModal: () => void;
  onSetNewColorName: (val: string) => void;
  onSetNewColorHex: (val: string) => void;
  onQuickAddColor: () => void;
  onToggleSizeModal: () => void;
  onSetNewSizeName: (val: string) => void;
  onSetNewSizeGroup: (val: string) => void;
  onQuickAddSize: () => void;
  onGenerateVariants: () => void;
  onAddVariantRow: () => void;
  onUpdateVariant: (index: number, patch: Partial<ProductVariant>) => void;
  onRemoveVariant: (index: number) => void;
  onUploadImages: (event: ChangeEvent<HTMLInputElement>) => void;
  onDismissImageError: () => void;
  onRemoveDraftImage: (url: string) => void;
  onSetDraftCover: (url: string) => void;
  onInsertMeterTemplate: () => void;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <>
      {formError && (
        <div
          role="alert"
          className="mt-4 border border-accent/30 bg-accent/10 p-3 text-xs leading-5 text-accent"
        >
          {formError}
        </div>
      )}
      <form onSubmit={onSubmit} className="mt-5 flex flex-col gap-4">
        <label className="text-xs">
          Product name
          <input
            required
            value={draft.name}
            onChange={(event) => onSetDraft((prev) => ({ ...prev, name: event.target.value }))}
            className="mt-2 w-full border border-input bg-white px-3 py-3 text-sm"
          />
        </label>

        <ProductCategorySelects
          draft={draft}
          categoryOptions={categoryOptions}
          filteredSubCategories={filteredSubCategories}
          subCategoryOptions={subCategoryOptions}
          tagOptions={tagOptions}
          onSetDraft={onSetDraft}
        />

        <ProductFeaturedSwitch
          isFeatured={draft.isFeatured}
          onToggle={() => onSetDraft((prev) => ({ ...prev, isFeatured: !prev.isFeatured }))}
        />

        <div className="border border-input bg-background p-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h4 className="font-serif text-base text-primary">
                Product Variants &amp; Variant Pricing
              </h4>
              <p className="text-[11px] text-muted-foreground">
                Manage Size, Color, per-variant price (Rs.), and inventory stock.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {draft.variants.length > 0 ? (
                <span className="text-[11px] font-semibold text-accent">
                  Starting: Rs. {INR_NUMBER_FORMATTER.format(Number(draft.price || 0))} · Total:{" "}
                  {draft.stock} in stock
                </span>
              ) : (
                <span className="text-[11px] text-muted-foreground">0 variants configured</span>
              )}
              <button
                type="button"
                onClick={onAddVariantRow}
                className="inline-flex items-center gap-1 border border-accent bg-white px-2.5 py-1 text-xs font-medium text-accent hover:bg-accent hover:text-white"
              >
                <Plus size={12} /> Add Row
              </button>
            </div>
          </div>

          <ProductVariantGenerator
            colorOptions={colorOptions}
            sizeOptions={sizeOptions}
            sizeGroupFilter={sizeGroupFilter}
            selectedGenColorSet={selectedGenColorSet}
            selectedGenSizeSet={selectedGenSizeSet}
            genColors={genColors}
            genSizes={genSizes}
            genPrice={genPrice}
            genComparePrice={genComparePrice}
            genStock={genStock}
            showColorModal={showColorModal}
            newColorName={newColorName}
            newColorHex={newColorHex}
            colorSaving={colorSaving}
            showSizeModal={showSizeModal}
            newSizeName={newSizeName}
            newSizeGroup={newSizeGroup}
            sizeSaving={sizeSaving}
            onSetSizeGroupFilter={onSetSizeGroupFilter}
            onToggleGenColor={onToggleGenColor}
            onToggleGenSize={onToggleGenSize}
            onSetGenColors={onSetGenColors}
            onSetGenSizes={onSetGenSizes}
            onSetGenPrice={onSetGenPrice}
            onSetGenComparePrice={onSetGenComparePrice}
            onSetGenStock={onSetGenStock}
            onToggleColorModal={onToggleColorModal}
            onSetNewColorName={onSetNewColorName}
            onSetNewColorHex={onSetNewColorHex}
            onQuickAddColor={onQuickAddColor}
            onToggleSizeModal={onToggleSizeModal}
            onSetNewSizeName={onSetNewSizeName}
            onSetNewSizeGroup={onSetNewSizeGroup}
            onQuickAddSize={onQuickAddSize}
            onGenerate={onGenerateVariants}
          />

          <ProductVariantsTable
            variants={draft.variants}
            colorOptions={colorOptions}
            sizeOptions={sizeOptions}
            onUpdateVariant={onUpdateVariant}
            onRemoveVariant={onRemoveVariant}
          />
        </div>

        <ProductImageManager
          images={draft.images}
          coverImage={draft.coverImage}
          uploadingImages={uploadingImages}
          imageError={imageError}
          fileInputRef={fileInputRef}
          onUploadImages={onUploadImages}
          onDismissError={onDismissImageError}
          onRemoveImage={onRemoveDraftImage}
          onSetCover={onSetDraftCover}
        />

        <ProductDescriptionFields
          description={draft.description}
          longDescription={draft.longDescription}
          editorSessionKey={editorSessionKey}
          onSetDraft={onSetDraft}
          onInsertMeterTemplate={onInsertMeterTemplate}
        />

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="border border-input px-4 py-3 text-[10px] uppercase tracking-wider"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={uploadingImages || saving}
            className="bg-primary px-5 py-3 text-[10px] uppercase tracking-wider text-white disabled:opacity-50"
          >
            {saving ? "Saving..." : mode === "add" ? "Create product" : "Save changes"}
          </button>
        </div>
      </form>
    </>
  );
}
