"use client";

import type { ChangeEvent, FormEvent, RefObject } from "react";
import { Plus } from "lucide-react";
import type { ProductColorOption, ProductVariant } from "@/src/lib/store/catalog";
import type { MasterItem } from "@/src/lib/store/masters";
import { ProductImageManager } from "@/components/admin/product/product-image-manager";
import { ProductVariantGenerator } from "@/components/admin/product/product-variant-generator";
import { ProductVariantsTable } from "@/components/admin/product/product-variants-table";
import {
  ProductCategorySelects,
  ProductDescriptionFields,
  ProductFeaturedSwitch,
  ProductMaterialAndVisibility,
} from "@/components/admin/product/product-form-sections";
import {
  INR_NUMBER_FORMATTER,
  type ProductDraft,
} from "@/components/admin/product/product-types";

type ProductFormBodyProps = {
  mode: "add" | "edit";
  draft: ProductDraft;
  formError: string;
  imageError: string;
  saving: boolean;
  uploadingImages: boolean;
  activeImageColor: string;
  draftColorOptions: ProductColorOption[];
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
  onUploadImages: (event: ChangeEvent<HTMLInputElement>, targetColor?: string) => void;
  onSelectImageColor: (color: string) => void;
  onDismissImageError: () => void;
  onRemoveDraftImage: (url: string, targetColor?: string) => void;
  onSetDraftCover: (url: string, targetColor?: string) => void;
  onCopyGeneralToColor: (targetColor: string) => void;
  onInsertMeterTemplate: () => void;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

/** Main admin product form body combining taxonomy, variants, images, and descriptions. */
export function ProductFormBody(props: ProductFormBodyProps) {
  const {
    mode,
    draft,
    formError,
    imageError,
    saving,
    uploadingImages,
    activeImageColor,
    draftColorOptions,
    editorSessionKey,
    fileInputRef,
    categoryOptions,
    filteredSubCategories,
    subCategoryOptions,
    tagOptions,
    colorOptions,
    sizeOptions,
    onSetDraft,
    onAddVariantRow,
    onUpdateVariant,
    onRemoveVariant,
    onUploadImages,
    onSelectImageColor,
    onDismissImageError,
    onRemoveDraftImage,
    onSetDraftCover,
    onCopyGeneralToColor,
    onInsertMeterTemplate,
    onClose,
    onSubmit,
  } = props;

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

        <ProductMaterialAndVisibility
          fabric={draft.fabric}
          status={draft.status}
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
            sizeGroupFilter={props.sizeGroupFilter}
            selectedGenColorSet={props.selectedGenColorSet}
            selectedGenSizeSet={props.selectedGenSizeSet}
            genColors={props.genColors}
            genSizes={props.genSizes}
            genPrice={props.genPrice}
            genComparePrice={props.genComparePrice}
            genStock={props.genStock}
            showColorModal={props.showColorModal}
            newColorName={props.newColorName}
            newColorHex={props.newColorHex}
            colorSaving={props.colorSaving}
            showSizeModal={props.showSizeModal}
            newSizeName={props.newSizeName}
            newSizeGroup={props.newSizeGroup}
            sizeSaving={props.sizeSaving}
            onSetSizeGroupFilter={props.onSetSizeGroupFilter}
            onToggleGenColor={props.onToggleGenColor}
            onToggleGenSize={props.onToggleGenSize}
            onSetGenColors={props.onSetGenColors}
            onSetGenSizes={props.onSetGenSizes}
            onSetGenPrice={props.onSetGenPrice}
            onSetGenComparePrice={props.onSetGenComparePrice}
            onSetGenStock={props.onSetGenStock}
            onToggleColorModal={props.onToggleColorModal}
            onSetNewColorName={props.onSetNewColorName}
            onSetNewColorHex={props.onSetNewColorHex}
            onQuickAddColor={props.onQuickAddColor}
            onToggleSizeModal={props.onToggleSizeModal}
            onSetNewSizeName={props.onSetNewSizeName}
            onSetNewSizeGroup={props.onSetNewSizeGroup}
            onQuickAddSize={props.onQuickAddSize}
            onGenerate={props.onGenerateVariants}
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
          colorImages={draft.colorImages}
          colorOptions={draftColorOptions}
          activeColor={activeImageColor}
          uploadingImages={uploadingImages}
          imageError={imageError}
          fileInputRef={fileInputRef}
          onSelectColor={onSelectImageColor}
          onUploadImages={onUploadImages}
          onDismissError={onDismissImageError}
          onRemoveImage={onRemoveDraftImage}
          onSetCover={onSetDraftCover}
          onCopyGeneralToColor={onCopyGeneralToColor}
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
