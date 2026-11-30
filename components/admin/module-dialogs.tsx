"use client";

import type { FormEvent } from "react";
import { X } from "lucide-react";

export function ModuleDetailDialog({
  title,
  columns,
  selectedRow,
  onClose,
}: {
  title: string;
  columns: string[];
  selectedRow: string[];
  onClose: () => void;
}) {
  return (
    <dialog
      open
      aria-modal="true"
      aria-labelledby="module-detail-title"
      className="fixed inset-0 z-50 m-0 flex h-dvh w-screen max-w-none max-h-none items-center justify-center overflow-y-auto border-0 bg-black/50 p-5"
    >
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 -z-10 cursor-default bg-transparent"
      />
      <div
        className="relative my-auto w-full max-w-md border border-border bg-popover p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-accent">
              {title}
            </p>
            <h2 id="module-detail-title" className="mt-1 font-serif text-2xl text-primary">
              {selectedRow[0]}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close record details"
            className="p-1.5"
          >
            <X size={18} />
          </button>
        </div>
        <dl className="mt-5 divide-y divide-border border-y border-border">
          {columns.map((column, index) => (
            <div key={column} className="flex justify-between gap-4 py-3 text-sm">
              <dt className="text-muted-foreground">{column}</dt>
              <dd className="text-right font-medium text-primary">
                {selectedRow[index] ?? "—"}
              </dd>
            </div>
          ))}
        </dl>
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="bg-primary px-5 py-2.5 text-[10px] uppercase tracking-wider text-white"
          >
            Done
          </button>
        </div>
      </div>
    </dialog>
  );
}

export function ModuleCreateDialog({
  title,
  action,
  columns,
  createFields,
  formValues,
  formError,
  saving,
  onFormValuesChange,
  onClose,
  onSubmit,
}: {
  title: string;
  action?: string;
  columns: string[];
  createFields?: Array<{ key?: string; label: string; placeholder: string }>;
  formValues: string[];
  formError: string;
  saving: boolean;
  onFormValuesChange: (updater: (current: string[]) => string[]) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <dialog
      open
      aria-modal="true"
      aria-labelledby="module-create-title"
      className="fixed inset-0 z-50 m-0 flex h-dvh w-screen max-w-none max-h-none items-center justify-center overflow-y-auto border-0 bg-black/50 p-5"
    >
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 -z-10 cursor-default bg-transparent"
      />
      <div
        className="relative my-auto w-full max-w-md border border-border bg-popover p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-accent">
              {title}
            </p>
            <h2 id="module-create-title" className="mt-1 font-serif text-2xl text-primary">
              {action}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            className="p-1.5"
          >
            <X size={18} />
          </button>
        </div>
        {formError && (
          <div className="mt-3 border border-accent/30 bg-accent/10 p-2.5 text-xs text-accent">
            {formError}
          </div>
        )}
        <form onSubmit={onSubmit} className="mt-5 flex flex-col gap-4">
          {columns.map((column, index) => (
            <label key={column} className="text-xs">
              {createFields?.[index]?.label ?? column}
              <input
                required
                value={formValues[index] ?? ""}
                onChange={(event) =>
                  onFormValuesChange((current) =>
                    current.map((val, i) => (i === index ? event.target.value : val)),
                  )
                }
                placeholder={createFields?.[index]?.placeholder ?? column}
                className="mt-1.5 w-full border border-input bg-white px-3 py-2.5 text-sm outline-none focus:border-accent"
              />
            </label>
          ))}
          <div className="mt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="border border-input px-4 py-2.5 text-[10px] uppercase tracking-wider"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bg-accent px-5 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-white disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
