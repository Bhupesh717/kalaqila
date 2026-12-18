"use client";

import Link from "next/link";
import { Boxes, Plus, RotateCcw, Search, X } from "lucide-react";
import { TablePagination } from "@/components/admin/table-pagination";
import { ProductTable } from "@/components/admin/product/product-table";
import { ProductViewBody } from "@/components/admin/product/product-view-dialog";
import { ProductFormBody } from "@/components/admin/product/product-form-dialog";
import { useProductManager } from "@/src/lib/hooks/use-product-manager";

export function ProductManager() {
  const pm = useProductManager();

  return (
    <section className="container mx-auto px-4 py-7 sm:px-6 lg:py-10">
      <div className="flex flex-col justify-between gap-5 border-b border-border pb-7 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">
            Catalog · Product &amp; stock management
          </p>
          <h1 className="mt-2 font-serif text-4xl text-primary">Products</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Create, view and edit products. Manage available stock right here alongside each
            product.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/inventory"
            className="inline-flex items-center justify-center gap-2 border border-border bg-white px-3 py-3 text-xs text-primary hover:border-accent"
          >
            <Boxes size={14} className="text-accent" /> SKU Inventory
          </Link>
          <button
            type="button"
            onClick={pm.loadLiveProducts}
            className="inline-flex items-center justify-center gap-2 border border-border bg-white px-3 py-3 text-xs text-muted-foreground hover:border-accent"
          >
            <RotateCcw size={14} /> Refresh
          </button>
          <button
            type="button"
            onClick={pm.startAdd}
            className="inline-flex items-center justify-center gap-2 bg-accent px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-accent/90"
          >
            <Plus size={15} /> Add product
          </button>
        </div>
      </div>

      <div className="mt-7 overflow-hidden border border-border bg-white">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex items-center gap-2 border border-border px-3 py-2 text-sm text-muted-foreground">
            <Search size={15} />
            <span className="sr-only">Search products</span>
            <input
              type="search"
              value={pm.search}
              onChange={(event) => {
                pm.setSearch(event.target.value);
                pm.pagination.setPage(1);
              }}
              placeholder="Search products or SKU..."
              className="w-full bg-transparent text-sm text-primary outline-none sm:w-56"
            />
          </label>
          <span className="text-xs text-muted-foreground">{pm.visibleProducts.length} products</span>
        </div>

        <ProductTable
          products={pm.pagination.paginatedItems}
          onAdjustStock={pm.adjustStock}
          onToggleStatus={pm.toggleStatus}
          onToggleFeatured={pm.toggleFeatured}
          onView={(id) => {
            pm.setActiveId(id);
            pm.setPreviewImage(null);
            pm.setDialog("view");
          }}
          onEdit={pm.startEdit}
          onDelete={pm.deleteProduct}
        />

        {pm.loading && (
          <p className="p-8 text-center text-sm text-muted-foreground">Loading catalog pieces...</p>
        )}
        {!pm.loading && !pm.visibleProducts.length && (
          <p className="p-8 text-center text-sm text-muted-foreground">
            {pm.search ? "No products match that search." : "No products found in catalog."}
          </p>
        )}
        <TablePagination
          page={pm.pagination.page}
          pageSize={pm.pagination.pageSize}
          totalItems={pm.pagination.totalItems}
          totalPages={pm.pagination.totalPages}
          startEntry={pm.pagination.startEntry}
          endEntry={pm.pagination.endEntry}
          onPageChange={pm.pagination.setPage}
          onPageSizeChange={pm.pagination.setPageSize}
          itemLabel="products"
        />
      </div>

      {pm.dialog && (
        <div
          role="presentation"
          className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-black/50 sm:items-center sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) pm.setDialog(null);
          }}
        >
          <dialog
            open
            aria-modal="true"
            aria-labelledby="product-dialog-title"
            className={`relative my-auto max-h-[92vh] w-full overflow-y-auto border-0 bg-popover p-5 sm:p-7 ${
              pm.dialog === "view" ? "sm:max-w-4xl" : "sm:max-w-2xl"
            }`}
          >
            <div className="flex items-start justify-between gap-3 border-b border-border/60 pb-3">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-accent">
                  Product catalog
                </p>
                <h2 id="product-dialog-title" className="mt-1 font-serif text-2xl">
                  {pm.dialog === "add"
                    ? "Add product"
                    : pm.dialog === "edit"
                      ? "Edit product & stock"
                      : "Product details"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => pm.setDialog(null)}
                aria-label="Close dialog"
                className="p-2 text-stone-400 hover:text-stone-700"
              >
                <X size={18} />
              </button>
            </div>

            {pm.dialog === "view" && pm.activeProduct ? (
              <ProductViewBody
                product={pm.activeProduct}
                previewImage={pm.previewImage}
                onSelectPreview={pm.setPreviewImage}
                onEdit={pm.startEdit}
                onClose={() => pm.setDialog(null)}
              />
            ) : (
              <ProductFormBody
                mode={pm.dialog === "edit" ? "edit" : "add"}
                draft={pm.draft}
                formError={pm.formError}
                imageError={pm.imageError}
                saving={pm.saving}
                uploadingImages={pm.uploadingImages}
                activeImageColor={pm.activeImageColor}
                draftColorOptions={pm.draftColorOptions}
                editorSessionKey={pm.editorSessionKey}
                fileInputRef={pm.fileInputRef}
                categoryOptions={pm.categoryOptions}
                filteredSubCategories={pm.filteredSubCategories}
                subCategoryOptions={pm.subCategoryOptions}
                tagOptions={pm.tagOptions}
                colorOptions={pm.colorOptions}
                sizeOptions={pm.sizeOptions}
                sizeGroupFilter={pm.sizeGroupFilter}
                selectedGenColorSet={pm.selectedGenColorSet}
                selectedGenSizeSet={pm.selectedGenSizeSet}
                genColors={pm.genColors}
                genSizes={pm.genSizes}
                genPrice={pm.genPrice}
                genComparePrice={pm.genComparePrice}
                genStock={pm.genStock}
                showColorModal={pm.showColorModal}
                newColorName={pm.newColorName}
                newColorHex={pm.newColorHex}
                colorSaving={pm.colorSaving}
                showSizeModal={pm.showSizeModal}
                newSizeName={pm.newSizeName}
                newSizeGroup={pm.newSizeGroup}
                sizeSaving={pm.sizeSaving}
                onSetDraft={pm.setDraft}
                onSetSizeGroupFilter={pm.setSizeGroupFilter}
                onToggleGenColor={pm.toggleGenColor}
                onToggleGenSize={pm.toggleGenSize}
                onSetGenColors={pm.setGenColors}
                onSetGenSizes={pm.setGenSizes}
                onSetGenPrice={pm.setGenPrice}
                onSetGenComparePrice={pm.setGenComparePrice}
                onSetGenStock={pm.setGenStock}
                onToggleColorModal={() => pm.setShowColorModal((p) => !p)}
                onSetNewColorName={pm.setNewColorName}
                onSetNewColorHex={pm.setNewColorHex}
                onQuickAddColor={pm.handleQuickAddColor}
                onToggleSizeModal={() => pm.setShowSizeModal((p) => !p)}
                onSetNewSizeName={pm.setNewSizeName}
                onSetNewSizeGroup={pm.setNewSizeGroup}
                onQuickAddSize={pm.handleQuickAddSize}
                onGenerateVariants={pm.generateVariants}
                onAddVariantRow={pm.addVariantRow}
                onUpdateVariant={pm.updateVariant}
                onRemoveVariant={pm.removeVariant}
                onUploadImages={pm.handleProductImageUpload}
                onSelectImageColor={pm.setActiveImageColor}
                onDismissImageError={() => pm.setImageError("")}
                onRemoveDraftImage={pm.removeDraftImage}
                onSetDraftCover={pm.setDraftCover}
                onCopyGeneralToColor={pm.copyGeneralToColor}
                onInsertMeterTemplate={pm.insertMeterTemplate}
                onClose={() => pm.setDialog(null)}
                onSubmit={pm.saveProduct}
              />
            )}
          </dialog>
        </div>
      )}
    </section>
  );
}
