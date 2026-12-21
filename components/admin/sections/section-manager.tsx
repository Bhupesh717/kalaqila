"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, RefreshCw, Save } from "lucide-react";
import {
  AdminFeedbackBanner,
  type FeedbackBannerState,
} from "@/components/admin/shared-feedback-banner";
import { VideoSectionEditor } from "@/components/admin/sections/section-editors";
import { sectionApiService } from "@/src/lib/api/services/section-service";
import type { StorefrontSection } from "@/src/lib/store/sections";

function SectionCard({
  section,
  onSaved,
  onError,
}: {
  section: StorefrontSection;
  onSaved: (updated: StorefrontSection) => void;
  onError: (message: string) => void;
}) {
  const initialConfig =
    section.config && typeof section.config === "object" && !Array.isArray(section.config)
      ? (section.config as Record<string, unknown>)
      : {};

  const [config, setConfig] = useState<Record<string, unknown>>(initialConfig);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const nextConfig =
      section.config && typeof section.config === "object" && !Array.isArray(section.config)
        ? (section.config as Record<string, unknown>)
        : {};
    setConfig(nextConfig);
  }, [section]);

  async function handleSave() {
    setSaving(true);
    try {
      const updated = await sectionApiService.update(section.id, { config });
      onSaved(updated);
    } catch (err) {
      onError(err instanceof Error ? err.message : `Failed to save ${section.label}.`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="border border-border bg-white p-6">
      <h2 className="font-serif text-xl text-primary">{section.label}</h2>

      <div className="mt-5">
        <VideoSectionEditor idPrefix={section.key} config={config} onChange={setConfig} />
      </div>

      <div className="mt-6 flex justify-end border-t border-border pt-4">
        <button
          type="button"
          onClick={() => void handleSave()}
          disabled={saving}
          className="inline-flex items-center gap-1.5 bg-accent px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-accent/90 disabled:opacity-50"
        >
          <Save size={14} />
          {saving ? "Saving..." : "Save"}
        </button>
      </div>
    </div>
  );
}

/** Minimal admin workspace for updating small dynamic storefront parts. */
export function PageSectionsManager() {
  const [sections, setSections] = useState<StorefrontSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<FeedbackBannerState>(null);

  const loadSections = useCallback(async () => {
    setLoading(true);
    try {
      const list = await sectionApiService.listAdmin();
      setSections(list);
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to load page sections.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSections();
  }, [loadSections]);

  function handleSaved(updated: StorefrontSection) {
    setSections((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    setFeedback({
      type: "success",
      message: `${updated.label} saved successfully.`,
    });
  }

  return (
    <section className="container mx-auto max-w-3xl px-4 py-7 sm:px-6 lg:py-10">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">
            Storefront
          </p>
          <h1 className="mt-2 font-serif text-4xl text-primary">Page Sections</h1>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-2 border border-border bg-white px-3.5 py-2.5 text-xs font-medium text-primary transition hover:border-primary"
          >
            <ExternalLink size={14} /> View homepage
          </Link>
          <button
            type="button"
            onClick={() => {
              setFeedback(null);
              void loadSections();
            }}
            disabled={loading}
            className="inline-flex items-center gap-2 border border-border bg-white px-3 py-2.5 text-xs text-muted-foreground transition hover:border-accent disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh
          </button>
        </div>
      </div>

      <AdminFeedbackBanner feedback={feedback} />

      <div className="mt-6 space-y-6">
        {loading && (
          <div className="border border-border bg-white p-8 text-center text-sm text-muted-foreground">
            Loading...
          </div>
        )}

        {!loading && sections.length === 0 && (
          <div className="border border-border bg-white p-8 text-center text-sm text-muted-foreground">
            No sections found.
          </div>
        )}

        {!loading &&
          sections.map((section) => (
            <SectionCard
              key={section.id}
              section={section}
              onSaved={handleSaved}
              onError={(message) => setFeedback({ type: "error", message })}
            />
          ))}
      </div>
    </section>
  );
}
