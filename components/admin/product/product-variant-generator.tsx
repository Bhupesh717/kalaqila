"use client";

import { Check, Palette, Plus, Ruler, Sparkles } from "lucide-react";
import type { MasterItem } from "@/src/lib/store/masters";

const SIZE_FILTER_TABS = [
  { id: "all", label: "All" },
  { id: "textile", label: "Textile" },
  { id: "fashion", label: "Fashion" },
  { id: "b2b-wholesale", label: "B2B Wholesale" },
  { id: "kids-wear", label: "Kids Wear" },
] as const;

function QuickColorPickerCard({
  colorOptions,
  selectedGenColorSet,
  genColors,
  showColorModal,
  newColorName,
  newColorHex,
  colorSaving,
  onToggleGenColor,
  onSetGenColors,
  onToggleColorModal,
  onSetNewColorName,
  onSetNewColorHex,
  onQuickAddColor,
}: {
  colorOptions: MasterItem[];
  selectedGenColorSet: Set<string>;
  genColors: string;
  showColorModal: boolean;
  newColorName: string;
  newColorHex: string;
  colorSaving: boolean;
  onToggleGenColor: (name: string) => void;
  onSetGenColors: (val: string) => void;
  onToggleColorModal: () => void;
  onSetNewColorName: (val: string) => void;
  onSetNewColorHex: (val: string) => void;
  onQuickAddColor: () => void;
}) {
  return (
    <div className="rounded-xs border border-border bg-background/50 p-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-primary">
          <Palette size={13} className="text-accent" />
          Colors from Master ({colorOptions.length})
        </span>
        <button
          type="button"
          onClick={onToggleColorModal}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-accent hover:underline"
        >
          <Plus size={12} /> {showColorModal ? "Close" : "Add New Color"}
        </button>
      </div>

      {showColorModal && (
        <div className="mt-2.5 flex flex-wrap items-center gap-2 rounded-xs border border-accent/30 bg-accent/5 p-2 text-xs">
          <input
            type="color"
            aria-label="Pick new color hex"
            value={newColorHex}
            onChange={(e) => onSetNewColorHex(e.target.value)}
            title="Pick color"
            className="h-8 w-9 cursor-pointer border border-input bg-white p-0.5"
          />
          <input
            type="text"
            aria-label="New color name"
            value={newColorName}
            onChange={(e) => onSetNewColorName(e.target.value)}
            placeholder="Color name (e.g. Olive Green)"
            className="min-w-[140px] flex-1 border border-input bg-white px-2 py-1 text-xs outline-none"
          />
          <input
            type="text"
            aria-label="New color hex value"
            value={newColorHex}
            onChange={(e) => onSetNewColorHex(e.target.value)}
            placeholder="#HEX"
            className="w-20 border border-input bg-white px-2 py-1 font-mono text-xs outline-none"
          />
          <button
            type="button"
            disabled={colorSaving || !newColorName.trim()}
            onClick={onQuickAddColor}
            className="bg-accent px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-accent/90 disabled:opacity-50"
          >
            {colorSaving ? "Saving..." : "Save to Master & Select"}
          </button>
        </div>
      )}

      <div className="mt-2 flex flex-wrap gap-1.5">
        {colorOptions.map((c) => {
          const isSelected = selectedGenColorSet.has(c.name.toLowerCase());
          return (
            <button
              key={`gen-col-${c.id}-${c.name}`}
              type="button"
              onClick={() => onToggleGenColor(c.name)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                isSelected
                  ? "border-accent bg-accent/15 text-accent shadow-xs ring-1 ring-accent"
                  : "border-border bg-white text-muted-foreground hover:border-accent hover:text-primary"
              }`}
            >
              <span
                className="size-3 shrink-0 rounded-full border border-black/20"
                style={{ backgroundColor: c.colorCode || c.color_code || "#ccc" }}
              />
              <span>{c.name}</span>
              {isSelected && <Check size={11} className="stroke-[3]" />}
            </button>
          );
        })}
      </div>

      <div className="mt-2">
        <label className="text-[10px] text-muted-foreground">
          Selected colors (editable comma-separated):
          <input
            type="text"
            value={genColors}
            onChange={(e) => onSetGenColors(e.target.value)}
            placeholder="e.g. Navy Blue, Black, White"
            className="mt-0.5 w-full border border-input bg-white px-2 py-1 text-xs outline-none"
          />
        </label>
      </div>
    </div>
  );
}

function QuickSizePickerCard({
  sizeOptions,
  sizeGroupFilter,
  selectedGenSizeSet,
  genSizes,
  showSizeModal,
  newSizeName,
  newSizeGroup,
  sizeSaving,
  onSetSizeGroupFilter,
  onToggleGenSize,
  onSetGenSizes,
  onToggleSizeModal,
  onSetNewSizeName,
  onSetNewSizeGroup,
  onQuickAddSize,
}: {
  sizeOptions: MasterItem[];
  sizeGroupFilter: string;
  selectedGenSizeSet: Set<string>;
  genSizes: string;
  showSizeModal: boolean;
  newSizeName: string;
  newSizeGroup: string;
  sizeSaving: boolean;
  onSetSizeGroupFilter: (group: string) => void;
  onToggleGenSize: (name: string) => void;
  onSetGenSizes: (val: string) => void;
  onToggleSizeModal: () => void;
  onSetNewSizeName: (val: string) => void;
  onSetNewSizeGroup: (val: string) => void;
  onQuickAddSize: () => void;
}) {
  const visibleSizes = sizeOptions.filter(
    (s) => sizeGroupFilter === "all" || !s.categorySlug || s.categorySlug === sizeGroupFilter,
  );

  return (
    <div className="rounded-xs border border-border bg-background/50 p-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-primary">
          <Ruler size={13} className="text-accent" />
          Sizes from Master ({sizeOptions.length})
        </span>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xs border border-border bg-white p-0.5 text-[10px]">
            {SIZE_FILTER_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSetSizeGroupFilter(tab.id)}
                className={`px-1.5 py-0.5 font-medium transition ${
                  sizeGroupFilter === tab.id
                    ? "bg-accent text-white"
                    : "text-muted-foreground hover:text-primary"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onToggleSizeModal}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-accent hover:underline"
          >
            <Plus size={12} /> {showSizeModal ? "Close" : "Add New Size"}
          </button>
        </div>
      </div>

      {showSizeModal && (
        <div className="mt-2.5 flex flex-wrap items-center gap-2 rounded-xs border border-accent/30 bg-accent/5 p-2 text-xs">
          <input
            type="text"
            aria-label="New size name"
            value={newSizeName}
            onChange={(e) => onSetNewSizeName(e.target.value)}
            placeholder="Size name (e.g. 7-8Y or 38)"
            className="min-w-[120px] flex-1 border border-input bg-white px-2 py-1 text-xs outline-none"
          />
          <select
            aria-label="New size group"
            value={newSizeGroup}
            onChange={(e) => onSetNewSizeGroup(e.target.value)}
            className="border border-input bg-white px-2 py-1 text-xs outline-none"
          >
            <option value="textile">Textile &amp; Apparel</option>
            <option value="fashion">Fashion &amp; Ethnic Wear</option>
            <option value="b2b-wholesale">B2B Wholesale Packs</option>
            <option value="kids-wear">Kids Wear</option>
          </select>
          <button
            type="button"
            disabled={sizeSaving || !newSizeName.trim()}
            onClick={onQuickAddSize}
            className="bg-accent px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-accent/90 disabled:opacity-50"
          >
            {sizeSaving ? "Saving..." : "Save to Master & Select"}
          </button>
        </div>
      )}

      <div className="mt-2 flex flex-wrap gap-1.5">
        {visibleSizes.map((s) => {
          const isSelected = selectedGenSizeSet.has(s.name.toLowerCase());
          return (
            <button
              key={`gen-size-${s.id}-${s.name}`}
              type="button"
              onClick={() => onToggleGenSize(s.name)}
              className={`inline-flex items-center gap-1 rounded-xs border px-2.5 py-1 text-[11px] font-medium transition ${
                isSelected
                  ? "border-accent bg-accent/15 text-accent shadow-xs ring-1 ring-accent"
                  : "border-border bg-white text-muted-foreground hover:border-accent hover:text-primary"
              }`}
            >
              <span>{s.name}</span>
              {isSelected && <Check size={11} className="stroke-[3]" />}
            </button>
          );
        })}
      </div>

      <div className="mt-2">
        <label className="text-[10px] text-muted-foreground">
          Selected sizes (editable comma-separated):
          <input
            type="text"
            value={genSizes}
            onChange={(e) => onSetGenSizes(e.target.value)}
            placeholder="e.g. S, M, L, XL or 2-3Y, 3-4Y"
            className="mt-0.5 w-full border border-input bg-white px-2 py-1 text-xs outline-none"
          />
        </label>
      </div>
    </div>
  );
}

/** Expandable panel for generating size-by-color variant combinations from master values. */
export function ProductVariantGenerator(props: {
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
  onGenerate: () => void;
}) {
  return (
    <details className="mt-3 border border-border bg-white p-3 text-xs" open>
      <summary className="flex cursor-pointer select-none items-center justify-between font-medium text-primary">
        <span className="flex items-center gap-1.5">
          <Sparkles size={14} className="text-accent" />⚡ Quick Variant Generator (Sizes × Colors
          Matrix from Master)
        </span>
        <span className="text-[10px] font-normal text-muted-foreground">
          Click to expand/collapse
        </span>
      </summary>

      <div className="mt-3 space-y-3.5 border-t border-border pt-3">
        <QuickColorPickerCard
          colorOptions={props.colorOptions}
          selectedGenColorSet={props.selectedGenColorSet}
          genColors={props.genColors}
          showColorModal={props.showColorModal}
          newColorName={props.newColorName}
          newColorHex={props.newColorHex}
          colorSaving={props.colorSaving}
          onToggleGenColor={props.onToggleGenColor}
          onSetGenColors={props.onSetGenColors}
          onToggleColorModal={props.onToggleColorModal}
          onSetNewColorName={props.onSetNewColorName}
          onSetNewColorHex={props.onSetNewColorHex}
          onQuickAddColor={props.onQuickAddColor}
        />

        <QuickSizePickerCard
          sizeOptions={props.sizeOptions}
          sizeGroupFilter={props.sizeGroupFilter}
          selectedGenSizeSet={props.selectedGenSizeSet}
          genSizes={props.genSizes}
          showSizeModal={props.showSizeModal}
          newSizeName={props.newSizeName}
          newSizeGroup={props.newSizeGroup}
          sizeSaving={props.sizeSaving}
          onSetSizeGroupFilter={props.onSetSizeGroupFilter}
          onToggleGenSize={props.onToggleGenSize}
          onSetGenSizes={props.onSetGenSizes}
          onToggleSizeModal={props.onToggleSizeModal}
          onSetNewSizeName={props.onSetNewSizeName}
          onSetNewSizeGroup={props.onSetNewSizeGroup}
          onQuickAddSize={props.onQuickAddSize}
        />

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-[11px]">
            Default Price (Rs.):
            <input
              type="number"
              min="0"
              value={props.genPrice}
              onChange={(e) =>
                props.onSetGenPrice(e.target.value === "" ? "" : Number(e.target.value))
              }
              placeholder="e.g. 499"
              className="mt-1 w-full border border-input bg-white px-2 py-1.5 text-xs outline-none"
            />
          </label>
          <label className="text-[11px]">
            Compare At Price (MRP):
            <input
              type="number"
              min="0"
              value={props.genComparePrice}
              onChange={(e) =>
                props.onSetGenComparePrice(e.target.value === "" ? "" : Number(e.target.value))
              }
              placeholder="e.g. 699"
              className="mt-1 w-full border border-input bg-white px-2 py-1.5 text-xs outline-none"
            />
          </label>
          <label className="text-[11px]">
            Default Stock per Variant:
            <input
              type="number"
              min="0"
              value={props.genStock}
              onChange={(e) =>
                props.onSetGenStock(e.target.value === "" ? "" : Number(e.target.value))
              }
              placeholder="e.g. 10"
              className="mt-1 w-full border border-input bg-white px-2 py-1.5 text-xs outline-none"
            />
          </label>
        </div>
      </div>

      <div className="mt-3 flex justify-end">
        <button
          type="button"
          onClick={props.onGenerate}
          className="bg-primary px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-primary/90"
        >
          Generate Combinations
        </button>
      </div>
    </details>
  );
}
