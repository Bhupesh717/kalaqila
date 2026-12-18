"use client";

import { useState } from "react";
import {
  formatPrice,
  getProductColorOptions,
  getProductGalleryForColor,
  type StoreProduct,
} from "@/src/lib/store/catalog";
import { normalizeRichContentInput } from "@/src/lib/store/blog";
import { BlogCoverImage } from "@/components/storefront/blog-cover-image";
import { BlogRichContent } from "@/components/storefront/blog-rich-content";

export function ProductViewBody({
  product,
  previewImage,
  onSelectPreview,
  onEdit,
  onClose,
}: {
  product: StoreProduct;
  previewImage: string | null;
  onSelectPreview: (url: string) => void;
  onEdit: (product: StoreProduct) => void;
  onClose: () => void;
}) {
  const isFeatured = Boolean(product.isFeatured ?? product.is_featured);
  const colorOptions = getProductColorOptions(product);
  const hasColorGalleries = Boolean(
    product.colorImages && Object.keys(product.colorImages).length > 0,
  );
  const [selectedColor, setSelectedColor] = useState<string>(
    colorOptions[0]?.name ?? "",
  );
  const activeGallery = hasColorGalleries
    ? getProductGalleryForColor(product, selectedColor)
    : Array.from(new Set([product.image, ...(product.images ?? [])].filter(Boolean)));
  const activeMainImage =
    previewImage && activeGallery.includes(previewImage)
      ? previewImage
      : (activeGallery[0] ?? product.image);

  return (
    <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-12">
      <div className="md:col-span-5 flex flex-col gap-3">
        {hasColorGalleries && colorOptions.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {colorOptions.map((col) => {
              const isActive = col.name.toLowerCase() === selectedColor.toLowerCase();
              return (
                <button
                  key={`view-col-${col.name}`}
                  type="button"
                  onClick={() => {
                    setSelectedColor(col.name);
                    const nextGallery = getProductGalleryForColor(product, col.name);
                    if (nextGallery[0]) onSelectPreview(nextGallery[0]);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium transition ${
                    isActive
                      ? "border-accent bg-accent text-white"
                      : "border-border bg-white text-primary hover:border-accent"
                  }`}
                >
                  {col.colorCode && (
                    <span
                      className="size-2.5 rounded-full border border-black/20"
                      style={{ backgroundColor: col.colorCode }}
                    />
                  )}
                  <span>{col.name}</span>
                </button>
              );
            })}
          </div>
        )}
        <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xs border border-border bg-stone-100 shadow-xs">
          <BlogCoverImage
            src={activeMainImage}
            alt={product.name}
            sizes="(max-width: 768px) 100vw, 400px"
            className="object-cover object-center"
          />
        </div>
        {activeGallery.length > 1 && (
          <div className="grid grid-cols-4 gap-2">
            {activeGallery.map((imgUrl, idx) => {
              const isSelected = activeMainImage === imgUrl;
              return (
                <button
                  key={`${selectedColor}-${imgUrl}`}
                  type="button"
                  onClick={() => onSelectPreview(imgUrl)}
                  className={`relative aspect-[3/4] overflow-hidden rounded-xs border transition cursor-pointer ${
                    isSelected
                      ? "border-accent ring-2 ring-accent/60"
                      : "border-border hover:border-stone-400"
                  } bg-secondary`}
                >
                  <BlogCoverImage
                    src={imgUrl}
                    alt={`${product.name} ${idx + 1}`}
                    sizes="90px"
                    className="object-cover object-center"
                  />
                  {imgUrl === activeGallery[0] && (
                    <span className="absolute left-1 top-1 bg-primary/90 px-1 py-0.5 text-[8px] font-semibold uppercase tracking-wider text-white">
                      Cover
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="md:col-span-7 flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="border border-border bg-stone-100 px-2.5 py-1 text-[11px] font-medium text-stone-700">
              {product.category}
            </span>
            {product.subCategory && (
              <span className="border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-accent">
                {product.subCategory}
              </span>
            )}
            {isFeatured && (
              <span className="border border-accent/20 bg-accent/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-accent">
                ★ Featured
              </span>
            )}
          </div>

          <h3 className="font-serif text-2xl font-bold text-primary">{product.name}</h3>

          <div className="flex flex-wrap items-baseline gap-4 border-b border-border/60 pb-3">
            <span className="font-serif text-2xl font-bold text-accent">
              {formatPrice(product.price)}
            </span>
            <span className="text-xs text-muted-foreground">
              Total Stock: <strong className="text-foreground">{product.stock} units</strong>
            </span>
            {product.slug && (
              <span className="text-xs font-mono text-muted-foreground">
                Slug: {product.slug}
              </span>
            )}
          </div>

          {product.description && (
            <p className="text-xs leading-relaxed text-muted-foreground">{product.description}</p>
          )}

          {product.variants && product.variants.length > 0 && (
            <div className="border border-border p-3.5 bg-stone-50/40">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">
                Variants &amp; Inventory ({product.variants.length})
              </p>
              <div className="max-h-44 overflow-y-auto border border-border bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-background text-[10px] uppercase text-muted-foreground">
                    <tr>
                      <th className="p-2 font-semibold">Color</th>
                      <th className="p-2 font-semibold">Size</th>
                      <th className="p-2 font-semibold">Price</th>
                      <th className="p-2 font-semibold">Stock</th>
                    </tr>
                  </thead>
                  <tbody>
                    {product.variants.map((v) => (
                      <tr
                        key={v.id || v.sku || `${v.color}::${v.size}`}
                        className="border-t border-border"
                      >
                        <td className="p-2 font-medium text-primary">
                          <div className="flex items-center gap-1.5">
                            {v.colorCode ? (
                              <span
                                className="inline-block size-3 rounded-full border border-black/20 shrink-0"
                                style={{ backgroundColor: v.colorCode }}
                              />
                            ) : null}
                            <span>{v.color}</span>
                          </div>
                        </td>
                        <td className="p-2 text-muted-foreground">{v.size}</td>
                        <td className="p-2 font-semibold text-accent">{formatPrice(v.price)}</td>
                        <td className="p-2 font-medium text-success">{v.stock} in stock</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {product.longDescription && (
            <div className="border-t border-border/60 pt-3">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">
                Product Specifications
              </p>
              <div className="max-h-44 overflow-y-auto text-xs leading-relaxed text-stone-700">
                <BlogRichContent
                  html={normalizeRichContentInput(product.longDescription)}
                  className="text-xs"
                />
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-end gap-3 border-t border-border pt-4">
          <button
            type="button"
            onClick={onClose}
            className="border border-input px-4 py-2.5 text-[10px] uppercase tracking-wider text-stone-700 hover:bg-stone-50"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => onEdit(product)}
            className="bg-primary px-5 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-white hover:bg-primary/90"
          >
            Edit product
          </button>
        </div>
      </div>
    </div>
  );
}
