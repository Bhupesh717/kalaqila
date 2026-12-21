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

function extractConfig(section: StorefrontSection): Record<string, unknown> {
  return section.config && typeof section.config === "object" && !Array.isArray(section.config)
    ? (section.config as Record<string, unknown>)
    : {};
}

function SectionCard({
  section,
  onSaved,
  onError,
}: {
  section: StorefrontSection;
  onSaved: (updated: StorefrontSection) => void;
  onError: (message: string) => void;
}) {
  const [config, setConfig] = useState<Record<string, unknown>>(() => extractConfig(section));
  const [saving, setSaving] = useState(false);

  const savedConfig = extractConfig(section);
  const isDirty =
    (config.videoUrl ?? "") !== (savedConfig.videoUrl ?? "") ||
    (config.posterUrl ?? "") !== (savedConfig.posterUrl ?? "");

  useEffect(() => {
    setConfig(extractConfig(section));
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
    <div className="overflow-hidden border border-border bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-5">
        <div>
          <h2 className="font-serif text-2xl text-primary">{section.label}</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Upload a 16:9 widescreen video and matching poster image for the homepage showcase.
          </p>
        </div>
        {isDirty && (
          <span className="border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-amber-800">
            Unsaved changes
          </span>
        )}
      </div>

      <div className="p-6">
        <VideoSectionEditor idPrefix={section.key} config={config} onChange={setConfig} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-background/50 px-6 py-4">
        <span className="text-[11px] text-muted-foreground">
          {section.updatedAt
            ? `Last updated: ${section.updatedAt.slice(0, 16).replace("T", " ")}`
            : "Ready to save"}
        </span>

        <button
          type="button"
          onClick={() => void handleSave()}
          disabled={saving}
          className="inline-flex items-center gap-1.5 bg-accent px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-accent/90 disabled:opacity-50"
        >
          <Save size={14} />
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  );
}

/** Clean admin workspace for updating small dynamic storefront parts. */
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
    <section className="container mx-auto px-6 py-8 lg:px-10 lg:py-12">
      <div className="flex flex-col justify-between gap-5 border-b border-border pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">
            Storefront
          </p>
          <h1 className="mt-2 font-serif text-4xl text-primary">Page Sections</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Manage dynamic media blocks displayed across your storefront.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-2 border border-border bg-white px-4 py-2.5 text-xs font-medium text-primary transition hover:border-primary"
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
            className="inline-flex items-center gap-2 border border-border bg-white px-4 py-2.5 text-xs font-medium text-muted-foreground transition hover:border-accent hover:text-primary disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh
          </button>
        </div>
      </div>

      <AdminFeedbackBanner feedback={feedback} />

      <div className="mt-8 space-y-6">
        {loading && (
          <div className="border border-border bg-white p-10 text-center text-sm text-muted-foreground">
            Loading page sections...
          </div>
        )}

        {!loading && sections.length === 0 && (
          <div className="border border-border bg-white p-10 text-center text-sm text-muted-foreground">
            No page sections found.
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
