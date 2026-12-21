"use client";

import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import {
  SECTION_GROUP_OPTIONS,
  SECTION_TYPE_OPTIONS,
  starterConfigForType,
  type SectionType,
  type StorefrontSectionInput,
} from "@/src/lib/store/sections";

function slugifyKey(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function CreateSectionDialog({
  submitting,
  onClose,
  onSubmit,
}: {
  submitting: boolean;
  onClose: () => void;
  onSubmit: (payload: StorefrontSectionInput) => Promise<void>;
}) {
  const [label, setLabel] = useState("");
  const [key, setKey] = useState("");
  const [keyTouched, setKeyTouched] = useState(false);
  const [group, setGroup] = useState("home");
  const [type, setType] = useState<SectionType>("video");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const finalKey = slugifyKey(key || label);
    if (!label.trim()) {
      setError("Section name is required.");
      return;
    }
    if (!finalKey) {
      setError("A valid section key (lowercase letters, numbers, hyphens) is required.");
      return;
    }

    try {
      await onSubmit({
        label: label.trim(),
        key: finalKey,
        group,
        type,
        description: description.trim(),
        isActive,
        config: starterConfigForType(type),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create section.");
    }
  }

  return (
    <div
      role="presentation"
      className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-black/50 sm:items-center sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <dialog
        open
        aria-modal="true"
        aria-labelledby="create-section-title"
        className="relative my-auto max-h-[92vh] w-full overflow-y-auto border-0 bg-popover p-5 sm:max-w-xl sm:p-7"
      >
        <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">
              Page Sections
            </p>
            <h2 id="create-section-title" className="mt-1 font-serif text-2xl text-primary">
              Add Dynamic Section
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-2 text-muted-foreground hover:text-primary"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="new-sec-label" className="text-xs font-medium text-stone-700">
              Section Name *
            </label>
            <input
              id="new-sec-label"
              type="text"
              required
              value={label}
              onChange={(e) => {
                const next = e.target.value;
                setLabel(next);
                if (!keyTouched) setKey(slugifyKey(next));
              }}
              placeholder="e.g. Festive Promo Strip"
              className="mt-1 w-full border border-input bg-white px-3 py-2.5 text-xs outline-none focus:border-accent"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="new-sec-key" className="text-xs font-medium text-stone-700">
                Section Key *
              </label>
              <input
                id="new-sec-key"
                type="text"
                required
                value={key}
                onChange={(e) => {
                  setKeyTouched(true);
                  setKey(slugifyKey(e.target.value));
                }}
                placeholder="festive-promo-strip"
                className="mt-1 w-full border border-input bg-white px-3 py-2.5 font-mono text-xs outline-none focus:border-accent"
              />
            </div>

            <div>
              <label htmlFor="new-sec-group" className="text-xs font-medium text-stone-700">
                Placement Group
              </label>
              <select
                id="new-sec-group"
                value={group}
                onChange={(e) => setGroup(e.target.value)}
                className="mt-1 w-full border border-input bg-white px-3 py-2.5 text-xs outline-none focus:border-accent"
              >
                {SECTION_GROUP_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <span className="text-xs font-medium text-stone-700">Block Type *</span>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {SECTION_TYPE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setType(opt.value)}
                  className={`border p-3 text-left transition ${
                    type === opt.value
                      ? "border-accent bg-accent/5"
                      : "border-border bg-white hover:border-primary/40"
                  }`}
                >
                  <span className="block text-xs font-semibold text-primary">{opt.label}</span>
                  <span className="mt-0.5 block text-[11px] leading-snug text-muted-foreground">
                    {opt.description}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="new-sec-desc" className="text-xs font-medium text-stone-700">
              Description (Optional)
            </label>
            <textarea
              id="new-sec-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Where this dynamic part appears on the website..."
              className="mt-1 w-full border border-input bg-white px-3 py-2 text-xs outline-none focus:border-accent"
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-stone-700">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="accent-accent"
            />
            Active immediately on storefront
          </label>

          {error && (
            <p className="border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-border pt-4">
            <button
              type="button"
              onClick={onClose}
              className="border border-input bg-white px-4 py-2.5 text-xs font-medium text-muted-foreground"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="bg-accent px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-accent/90 disabled:opacity-50"
            >
              {submitting ? "Creating..." : "Create Section"}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
