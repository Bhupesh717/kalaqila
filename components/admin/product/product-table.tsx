"use client";

import Link from "next/link";
import { ExternalLink, Eye, EyeOff, Minus, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { formatPrice, type StoreProduct } from "@/src/lib/store/catalog";
import { BlogCoverImage } from "@/components/storefront/blog-cover-image";
import { INR_NUMBER_FORMATTER } from "@/components/admin/product/product-types";

function renderProductPriceSummary(product: StoreProduct) {
  if (!product.variants || product.variants.length <= 1) {
    return formatPrice(product.price);
  }
  const prices = product.variants.map((v) => Number(v.price) || 0).filter((p) => p > 0);
  if (!prices.length) return formatPrice(product.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const priceText =
    min !== max
      ? `Rs. ${INR_NUMBER_FORMATTER.format(min)} – ${INR_NUMBER_FORMATTER.format(max)}`
      : formatPrice(min);

  return (
    <div>
      <p className="font-medium text-primary">{priceText}</p>
      <p className="text-[10px] text-muted-foreground">{product.variants.length} variants</p>
    </div>
  );
}

export function ProductTable({
  products,
  onAdjustStock,
  onToggleStatus,
  onToggleFeatured,
  onView,
  onEdit,
  onDelete,
}: {
  products: StoreProduct[];
  onAdjustStock: (id: string, delta: number) => void;
  onToggleStatus: (id: string, nextStatus: "active" | "inactive") => void;
  onToggleFeatured: (id: string, nextFeatured: boolean) => void;
  onView: (id: string) => void;
  onEdit: (product: StoreProduct) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[780px] text-left text-sm">
        <thead className="bg-background text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
          <tr>
            {["Product", "Category", "Price", "Stock", "Storefront", "Featured", "Actions"].map((label) => (
              <th key={label} className="px-4 py-4 font-semibold sm:px-5">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {products.map((product) => {
            const isFeatured = Boolean(product.isFeatured ?? product.is_featured);
            const isActive = product.status !== "inactive";
            return (
              <tr key={product.id} className="border-t border-border text-muted-foreground">
                <td className="px-4 py-3 sm:px-5">
                  <div className="flex items-center gap-3">
                    <div className="relative size-12 shrink-0 overflow-hidden bg-secondary">
                      <BlogCoverImage
                        src={product.image}
                        alt={product.name}
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <p className="font-medium text-primary">{product.name}</p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px]">
                        <span className="text-muted-foreground">
                          SKU {product.id.toUpperCase()}
                        </span>
                        {product.subCategory && (
                          <span className="bg-accent/10 px-1.5 py-0.5 font-medium text-accent">
                            {product.subCategory}
                          </span>
                        )}
                        {product.tag && (
                          <span className="bg-secondary/50 px-1.5 py-0.5 font-medium text-muted-foreground">
                            {product.tag}
                          </span>
                        )}
                        {isFeatured && (
                          <span className="inline-flex items-center gap-1 bg-amber-500/10 px-1.5 py-0.5 font-medium text-amber-700">
                            <Star size={10} className="fill-amber-600 text-amber-600" />
                            Featured
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 sm:px-5">
                  <div>
                    <p className="font-medium text-primary">{product.category}</p>
                    {product.subCategory && (
                      <p className="text-[11px] text-accent">{product.subCategory}</p>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 sm:px-5">{renderProductPriceSummary(product)}</td>
                <td className="px-4 py-3 sm:px-5">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onAdjustStock(product.id, -1)}
                      disabled={product.stock <= 0}
                      aria-label={`Decrease stock for ${product.name}`}
                      className="border border-border p-1 disabled:opacity-40"
                    >
                      <Minus size={12} />
                    </button>
                    <span
                      className={`min-w-20 text-center text-xs font-medium ${
                        product.stock < 5 ? "text-accent" : "text-success"
                      }`}
                    >
                      {product.stock} in stock
                    </span>
                    <button
                      type="button"
                      onClick={() => onAdjustStock(product.id, 1)}
                      aria-label={`Increase stock for ${product.name}`}
                      className="border border-border p-1"
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                </td>
                <td className="px-4 py-3 sm:px-5">
                  <button
                    type="button"
                    onClick={() => onToggleStatus(product.id, isActive ? "inactive" : "active")}
                    aria-label={isActive ? "Hide from storefront" : "Publish to storefront"}
                    className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-xs font-medium transition ${
                      isActive
                        ? "border-success/40 bg-success/10 text-success hover:bg-success/15"
                        : "border-border bg-secondary text-muted-foreground hover:border-accent hover:text-primary"
                    }`}
                  >
                    {isActive ? <Eye size={12} /> : <EyeOff size={12} />}
                    <span>{isActive ? "Live" : "Hidden"}</span>
                  </button>
                </td>
                <td className="px-4 py-3 sm:px-5">
                  <button
                    type="button"
                    onClick={() => onToggleFeatured(product.id, !isFeatured)}
                    aria-label={isFeatured ? "Remove from featured" : "Mark as featured"}
                    title={
                      isFeatured
                        ? "Featured on homepage (click to remove)"
                        : "Click to feature on homepage"
                    }
                    className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-xs font-medium transition ${
                      isFeatured
                        ? "border-amber-400 bg-amber-50 text-amber-800 hover:bg-amber-100"
                        : "border-border bg-white text-muted-foreground hover:border-accent hover:text-primary"
                    }`}
                  >
                    <Star
                      size={12}
                      className={
                        isFeatured ? "fill-amber-600 text-amber-600" : "text-muted-foreground"
                      }
                    />
                    <span>{isFeatured ? "Featured" : "Standard"}</span>
                  </button>
                </td>
                <td className="px-4 py-3 sm:px-5">
                  <div className="flex gap-2">
                    {isActive && (
                      <Link
                        href={`/products/${product.slug}`}
                        target="_blank"
                        aria-label={`Open ${product.name} on store`}
                        title="View on Storefront"
                        className="border border-border p-2 hover:border-accent"
                      >
                        <ExternalLink size={15} />
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => onView(product.id)}
                      aria-label={`View ${product.name}`}
                      className="border border-border p-2 hover:border-accent"
                    >
                      <Eye size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(product)}
                      aria-label={`Edit ${product.name}`}
                      className="border border-border p-2 hover:border-accent"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(product.id)}
                      aria-label={`Delete ${product.name}`}
                      className="border border-border p-2 text-accent hover:border-accent"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
