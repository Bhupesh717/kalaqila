"use client";

import { Trash2 } from "lucide-react";
import type { ProductVariant } from "@/src/lib/store/catalog";
import type { MasterItem } from "@/src/lib/store/masters";

export function ProductVariantsTable({
  variants,
  colorOptions,
  sizeOptions,
  onUpdateVariant,
  onRemoveVariant,
}: {
  variants: ProductVariant[];
  colorOptions: MasterItem[];
  sizeOptions: MasterItem[];
  onUpdateVariant: (index: number, patch: Partial<ProductVariant>) => void;
  onRemoveVariant: (index: number) => void;
}) {
  return (
    <>
      <div className="mt-3 max-h-56 overflow-y-auto border border-input bg-white">
        <table className="w-full text-left text-xs">
          <thead className="sticky top-0 bg-background text-[10px] uppercase text-muted-foreground">
            <tr>
              <th className="p-2 font-semibold">Color *</th>
              <th className="p-2 font-semibold">Size *</th>
              <th className="p-2 font-semibold">Price (Rs.) *</th>
              <th className="p-2 font-semibold">Compare At</th>
              <th className="p-2 font-semibold">Stock *</th>
              <th className="p-2 text-center font-semibold">Remove</th>
            </tr>
          </thead>
          <tbody>
            {variants.map((v, idx) => {
              const matchedColor = !v.colorCode
                ? colorOptions.find((c) => c.name.toLowerCase() === v.color.toLowerCase())
                : undefined;
              const swatchHex = v.colorCode || matchedColor?.colorCode || matchedColor?.color_code;

              return (
                <tr
                  key={v.id || v.sku || `${v.color}::${v.size}::${v.price}`}
                  className="border-t border-border"
                >
                  <td className="p-2">
                    <div className="flex items-center gap-1.5">
                      {swatchHex && (
                        <span
                          className="size-3.5 shrink-0 rounded-full border border-black/20 shadow-2xs"
                          style={{ backgroundColor: swatchHex }}
                          title={swatchHex}
                        />
                      )}
                      <input
                        required
                        type="text"
                        aria-label={`Variant ${idx + 1} color`}
                        list="master-color-list"
                        value={v.color}
                        onChange={(e) => {
                          const val = e.target.value;
                          const matched = colorOptions.find(
                            (c) => c.name.toLowerCase() === val.toLowerCase(),
                          );
                          onUpdateVariant(idx, {
                            color: val,
                            colorCode: matched?.colorCode || matched?.color_code || v.colorCode,
                          });
                        }}
                        placeholder="Color"
                        className="w-24 border border-input px-2 py-1 text-xs outline-none"
                      />
                    </div>
                  </td>
                  <td className="p-2">
                    <input
                      required
                      type="text"
                      aria-label={`Variant ${idx + 1} size`}
                      list="master-size-list"
                      value={v.size}
                      onChange={(e) => onUpdateVariant(idx, { size: e.target.value })}
                      placeholder="Size"
                      className="w-20 border border-input px-2 py-1 text-xs outline-none"
                    />
                  </td>
                  <td className="p-2">
                    <input
                      required
                      type="number"
                      min="0"
                      aria-label={`Variant ${idx + 1} selling price`}
                      value={v.price || ""}
                      onChange={(e) => {
                        const parsed = Number.parseFloat(e.target.value);
                        onUpdateVariant(idx, {
                          price: Number.isFinite(parsed) ? Math.max(0, parsed) : 0,
                        });
                      }}
                      className="w-20 border border-input px-2 py-1 text-xs outline-none"
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="number"
                      min="0"
                      aria-label={`Variant ${idx + 1} compare at price`}
                      value={v.compareAtPrice || ""}
                      onChange={(e) => {
                        const raw = e.target.value.trim();
                        if (!raw) {
                          onUpdateVariant(idx, { compareAtPrice: undefined });
                          return;
                        }
                        const parsed = Number.parseFloat(raw);
                        onUpdateVariant(idx, {
                          compareAtPrice:
                            Number.isFinite(parsed) && parsed > 0 ? parsed : undefined,
                        });
                      }}
                      placeholder="MRP"
                      className="w-20 border border-input px-2 py-1 text-xs outline-none"
                    />
                  </td>
                  <td className="p-2">
                    <input
                      required
                      type="number"
                      min="0"
                      aria-label={`Variant ${idx + 1} stock`}
                      value={v.stock}
                      onChange={(e) => {
                        const parsed = Number.parseInt(e.target.value, 10);
                        onUpdateVariant(idx, {
                          stock: Number.isFinite(parsed) ? Math.max(0, parsed) : 0,
                        });
                      }}
                      className="w-16 border border-input px-2 py-1 text-xs outline-none"
                    />
                  </td>
                  <td className="p-2 text-center">
                    <button
                      type="button"
                      onClick={() => onRemoveVariant(idx)}
                      title="Delete variant"
                      className="text-accent hover:opacity-75"
                    >
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <datalist id="master-color-list">
        {colorOptions.map((c) => (
          <option key={`dl-col-${c.id}-${c.name}`} value={c.name} />
        ))}
      </datalist>
      <datalist id="master-size-list">
        {sizeOptions.map((s) => (
          <option key={`dl-siz-${s.id}-${s.name}`} value={s.name} />
        ))}
      </datalist>

      {variants.length === 0 && (
        <p className="mt-2 text-center text-xs text-accent">
          No variants configured yet. Click &quot;Add Row&quot; or use &quot;Quick Variant
          Generator&quot;.
        </p>
      )}
    </>
  );
}
