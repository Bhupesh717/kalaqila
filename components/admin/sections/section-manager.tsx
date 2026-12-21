"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  Code2,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Film,
  Image as ImageIcon,
  Layers,
  Plus,
  RefreshCw,
  Save,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  AdminFeedbackBanner,
  type FeedbackBannerState,
} from "@/components/admin/shared-feedback-banner";
import { CreateSectionDialog } from "@/components/admin/sections/section-create-dialog";
import {
  JsonConfigEditor,
  MediaSectionEditor,
  StripSectionEditor,
  TextSectionEditor,
  VideoSectionEditor,
} from "@/components/admin/sections/section-editors";
import { sectionApiService } from "@/src/lib/api/services/section-service";
import {
  HOME_SHOWCASE_SECTION_KEY,
  SECTION_GROUP_OPTIONS,
  SECTION_TYPE_OPTIONS,
  type SectionType,
  type StorefrontSection,
  type StorefrontSectionInput,
} from "@/src/lib/store/sections";

function typeIcon(type: SectionType) {
  switch (type) {
    case "video":
      return Film;
    case "media":
      return ImageIcon;
    case "banner_strip":
      return Sparkles;
    case "text":
      return FileText;
    default:
      return Code2;
  }
}

function typeLabel(type: SectionType) {
  return SECTION_TYPE_OPTIONS.find((item) => item.value === type)?.label ?? type;
}

/** Admin workspace for managing small dynamic storefront sections (video showcase & future blocks). */
export function PageSectionsManager() {
  const [sections, setSections] = useState<StorefrontSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [groupFilter, setGroupFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [feedback, setFeedback] = useState<FeedbackBannerState>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showRawJson, setShowRawJson] = useState(false);

  // Editable draft for the selected section
  const [draftLabel, setDraftLabel] = useState("");
  const [draftGroup, setDraftGroup] = useState("home");
  const [draftDescription, setDraftDescription] = useState("");
  const [draftSortOrder, setDraftSortOrder] = useState(0);
  const [draftIsActive, setDraftIsActive] = useState(true);
  const [draftConfig, setDraftConfig] = useState<Record<string, unknown>>({});
  const [rawJson, setRawJson] = useState("{}");
  const [jsonError, setJsonError] = useState("");

  const syncDraftFromSection = useCallback((section: StorefrontSection) => {
    const cfg =
      section.config && typeof section.config === "object" && !Array.isArray(section.config)
        ? (section.config as Record<string, unknown>)
        : {};
    setDraftLabel(section.label);
    setDraftGroup(section.group || "home");
    setDraftDescription(section.description || "");
    setDraftSortOrder(section.sortOrder ?? 0);
    setDraftIsActive(Boolean(section.isActive));
    setDraftConfig(cfg);
    setRawJson(JSON.stringify(cfg, null, 2));
    setJsonError("");
    setShowRawJson(section.type === "custom");
  }, []);

  const loadSections = useCallback(
    async (keepKey?: string) => {
      setLoading(true);
      try {
        const list = await sectionApiService.listAdmin();
        setSections(list);
        if (list.length === 0) {
          setSelectedId(null);
          return;
        }
        const preferred =
          (keepKey && list.find((s) => s.key === keepKey || s.id === keepKey)) ||
          list.find((s) => s.key === HOME_SHOWCASE_SECTION_KEY) ||
          list[0];
        setSelectedId(preferred.id);
        syncDraftFromSection(preferred);
      } catch (err) {
        setFeedback({
          type: "error",
          message: err instanceof Error ? err.message : "Failed to load page sections.",
        });
      } finally {
        setLoading(false);
      }
    },
    [syncDraftFromSection],
  );

  useEffect(() => {
    void loadSections();
  }, [loadSections]);

  const selectedSection = useMemo(
    () => sections.find((item) => item.id === selectedId) ?? null,
    [sections, selectedId],
  );

  const filteredSections = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sections.filter((item) => {
      if (groupFilter !== "all" && item.group !== groupFilter) return false;
      if (!q) return true;
      return (
        item.label.toLowerCase().includes(q) ||
        item.key.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });
  }, [sections, groupFilter, search]);

  function selectSection(section: StorefrontSection) {
    setSelectedId(section.id);
    setConfirmDeleteId(null);
    setFeedback(null);
    syncDraftFromSection(section);
  }

  function updateConfigFromVisual(next: Record<string, unknown>) {
    setDraftConfig(next);
    setRawJson(JSON.stringify(next, null, 2));
    setJsonError("");
  }

  function handleRawJsonChange(nextRaw: string) {
    setRawJson(nextRaw);
    try {
      const parsed = JSON.parse(nextRaw);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        setJsonError("Config must be a JSON object (e.g. { \"key\": \"value\" }).");
        return;
      }
      setDraftConfig(parsed as Record<string, unknown>);
      setJsonError("");
    } catch {
      setJsonError("Invalid JSON syntax.");
    }
  }

  async function handleSave() {
    if (!selectedSection) return;
    if (showRawJson && jsonError) {
      setFeedback({ type: "error", message: "Fix the JSON syntax error before saving." });
      return;
    }

    setSaving(true);
    setFeedback(null);
    try {
      const updated = await sectionApiService.update(selectedSection.id, {
        label: draftLabel.trim() || selectedSection.label,
        group: draftGroup,
        description: draftDescription.trim(),
        sortOrder: Math.max(0, Number(draftSortOrder) || 0),
        isActive: draftIsActive,
        config: draftConfig,
      });
      setSections((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      syncDraftFromSection(updated);
      setFeedback({
        type: "success",
        message: `"${updated.label}" saved successfully. Storefront cache refreshed.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to save section changes.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleQuickToggle(section: StorefrontSection) {
    setFeedback(null);
    try {
      const updated = await sectionApiService.update(section.id, {
        isActive: !section.isActive,
      });
      setSections((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      if (selectedSection?.id === updated.id) {
        setDraftIsActive(updated.isActive);
      }
      setFeedback({
        type: "success",
        message: `"${updated.label}" is now ${updated.isActive ? "active" : "hidden"} on the storefront.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to update visibility.",
      });
    }
  }

  async function handleCreate(payload: StorefrontSectionInput) {
    setCreating(true);
    try {
      const created = await sectionApiService.create(payload);
      setSections((prev) => [...prev, created]);
      setSelectedId(created.id);
      syncDraftFromSection(created);
      setCreateOpen(false);
      setFeedback({
        type: "success",
        message: `Dynamic section "${created.label}" (${created.key}) created.`,
      });
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(section: StorefrontSection) {
    setSaving(true);
    setFeedback(null);
    try {
      await sectionApiService.remove(section.id);
      const nextList = sections.filter((item) => item.id !== section.id);
      setSections(nextList);
      setConfirmDeleteId(null);
      if (nextList.length > 0) {
        setSelectedId(nextList[0].id);
        syncDraftFromSection(nextList[0]);
      } else {
        setSelectedId(null);
      }
      setFeedback({
        type: "success",
        message: `Section "${section.label}" deleted.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to delete section.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function copyKey(key: string) {
    try {
      await navigator.clipboard.writeText(key);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard may be blocked in non-HTTPS contexts
    }
  }

  return (
    <section className="container mx-auto px-4 py-7 sm:px-6 lg:px-10 lg:py-10">
      <div className="flex flex-col justify-between gap-5 border-b border-border pb-7 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">
            Storefront · Dynamic blocks
          </p>
          <h1 className="mt-2 font-serif text-4xl text-primary">Page Sections</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Manage small dynamic storefront blocks like the homepage showcase video, promo strips,
            and custom content sections without editing code.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center justify-center gap-2 border border-border bg-white px-3.5 py-2.5 text-xs font-medium text-primary transition hover:border-primary"
          >
            <ExternalLink size={14} /> View homepage
          </Link>
          <button
            type="button"
            onClick={() => {
              setFeedback(null);
              void loadSections(selectedSection?.key);
            }}
            disabled={loading || saving}
            className="inline-flex items-center justify-center gap-2 border border-border bg-white px-3 py-2.5 text-xs text-muted-foreground transition hover:border-accent disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh
          </button>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center justify-center gap-2 bg-accent px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-accent/90"
          >
            <Plus size={15} /> Add section
          </button>
        </div>
      </div>

      <AdminFeedbackBanner feedback={feedback} />

      <div className="mt-7 grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        {/* Sidebar list of registered dynamic sections */}
        <aside className="flex flex-col border border-border bg-white">
          <div className="space-y-3 border-b border-border p-4">
            <label className="flex items-center gap-2 border border-border px-3 py-2 text-xs text-muted-foreground">
              <Search size={14} />
              <span className="sr-only">Search sections</span>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search sections..."
                className="w-full bg-transparent text-xs text-primary outline-none placeholder:text-muted-foreground"
              />
            </label>
            <div className="flex flex-wrap gap-1.5">
              {[{ value: "all", label: "All" }, ...SECTION_GROUP_OPTIONS].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setGroupFilter(opt.value)}
                  className={`px-2.5 py-1 text-[11px] font-medium transition ${
                    groupFilter === opt.value
                      ? "bg-primary text-white"
                      : "border border-border bg-background text-muted-foreground hover:border-primary"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-border overflow-y-auto lg:max-h-[70vh]">
            {loading && (
              <p className="p-6 text-center text-xs text-muted-foreground">Loading sections...</p>
            )}
            {!loading && filteredSections.length === 0 && (
              <div className="p-6 text-center text-xs text-muted-foreground">
                <Layers size={22} className="mx-auto mb-2 opacity-50" />
                <p>No sections found.</p>
                <button
                  type="button"
                  onClick={() => setCreateOpen(true)}
                  className="mt-2 font-medium text-accent underline underline-offset-4"
                >
                  Create your first section
                </button>
              </div>
            )}
            {!loading &&
              filteredSections.map((item) => {
                const Icon = typeIcon(item.type);
                const isSelected = item.id === selectedSection?.id;
                return (
                  <div
                    key={item.id}
                    className={`flex items-start gap-3 p-4 transition ${
                      isSelected ? "border-l-2 border-l-accent bg-accent/5" : "hover:bg-background"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => selectSection(item)}
                      className="flex min-w-0 flex-1 items-start gap-3 text-left"
                    >
                      <span
                        className={`mt-0.5 flex size-8 shrink-0 items-center justify-center border ${
                          isSelected
                            ? "border-accent/40 bg-accent/10 text-accent"
                            : "border-border bg-background text-muted-foreground"
                        }`}
                      >
                        <Icon size={15} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-primary">{item.label}</p>
                        <p className="mt-0.5 truncate font-mono text-[10px] text-muted-foreground">
                          {item.key}
                        </p>
                        <div className="mt-1.5 flex items-center gap-1.5">
                          <span className="bg-secondary px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-primary/80">
                            {typeLabel(item.type)}
                          </span>
                          <span className="text-[10px] capitalize text-muted-foreground">
                            {item.group}
                          </span>
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleQuickToggle(item)}
                      title={item.isActive ? "Visible — click to hide" : "Hidden — click to show"}
                      aria-label={`Toggle ${item.label} visibility`}
                      className={`mt-1 shrink-0 p-1.5 transition ${
                        item.isActive
                          ? "text-success hover:bg-success/10"
                          : "text-muted-foreground hover:bg-secondary"
                      }`}
                    >
                      {item.isActive ? <Eye size={15} /> : <EyeOff size={15} />}
                    </button>
                  </div>
                );
              })}
          </div>
        </aside>

        {/* Active section editor */}
        <div className="border border-border bg-white">
          {!selectedSection ? (
            <div className="flex min-h-[360px] flex-col items-center justify-center gap-3 p-8 text-center text-muted-foreground">
              <Layers size={30} className="opacity-40" />
              <p className="text-sm">Select a section on the left to edit, or add a new block.</p>
            </div>
          ) : (
            <div className="flex flex-col">
              {/* Editor header */}
              <div className="flex flex-col justify-between gap-4 border-b border-border p-5 sm:flex-row sm:items-start sm:p-6">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="bg-accent/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-accent">
                      {typeLabel(selectedSection.type)}
                    </span>
                    <button
                      type="button"
                      onClick={() => void copyKey(selectedSection.key)}
                      className="inline-flex items-center gap-1 border border-border bg-background px-2 py-0.5 font-mono text-[10px] text-primary transition hover:border-accent"
                      title="Copy section key"
                    >
                      {selectedSection.key}
                      {copiedKey === selectedSection.key ? (
                        <Check size={11} className="text-success" />
                      ) : (
                        <Copy size={11} className="text-muted-foreground" />
                      )}
                    </button>
                  </div>
                  <h2 className="mt-2 font-serif text-2xl text-primary">{draftLabel}</h2>
                  {draftDescription && (
                    <p className="mt-1 text-xs text-muted-foreground">{draftDescription}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDraftIsActive((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.1em] transition ${
                      draftIsActive
                        ? "bg-success/10 text-success hover:bg-success/20"
                        : "bg-secondary text-muted-foreground hover:bg-stone-200"
                    }`}
                  >
                    {draftIsActive ? <Eye size={13} /> : <EyeOff size={13} />}
                    {draftIsActive ? "Active" : "Hidden"}
                  </button>

                  {selectedSection.type !== "custom" && (
                    <button
                      type="button"
                      onClick={() => setShowRawJson((prev) => !prev)}
                      className={`inline-flex items-center gap-1.5 border px-3 py-2 text-[11px] font-medium transition ${
                        showRawJson
                          ? "border-primary bg-primary text-white"
                          : "border-border bg-white text-muted-foreground hover:border-primary"
                      }`}
                    >
                      <Code2 size={13} />
                      {showRawJson ? "Visual Editor" : "JSON"}
                    </button>
                  )}

                  {confirmDeleteId === selectedSection.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => void handleDelete(selectedSection)}
                        className="bg-red-600 px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-white"
                      >
                        Confirm delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="border border-border px-2.5 py-2 text-[10px]"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(selectedSection.id)}
                      title="Delete section"
                      aria-label="Delete section"
                      className="border border-border p-2 text-muted-foreground transition hover:border-red-300 hover:text-red-600"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>

              {/* Editor body */}
              <div className="space-y-6 p-5 sm:p-6">
                {/* Metadata row */}
                <div className="grid gap-4 border-b border-border pb-6 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label htmlFor="sec-meta-label" className="text-xs font-medium text-stone-700">
                      Section Name
                    </label>
                    <input
                      id="sec-meta-label"
                      type="text"
                      value={draftLabel}
                      onChange={(e) => setDraftLabel(e.target.value)}
                      className="mt-1 w-full border border-input bg-white px-3 py-2 text-xs outline-none focus:border-accent"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="sec-meta-group" className="text-xs font-medium text-stone-700">
                        Group
                      </label>
                      <select
                        id="sec-meta-group"
                        value={draftGroup}
                        onChange={(e) => setDraftGroup(e.target.value)}
                        className="mt-1 w-full border border-input bg-white px-2.5 py-2 text-xs outline-none focus:border-accent"
                      >
                        {SECTION_GROUP_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="sec-meta-order" className="text-xs font-medium text-stone-700">
                        Order
                      </label>
                      <input
                        id="sec-meta-order"
                        type="number"
                        min={0}
                        value={draftSortOrder}
                        onChange={(e) => setDraftSortOrder(Math.max(0, Number(e.target.value) || 0))}
                        className="mt-1 w-full border border-input bg-white px-2.5 py-2 text-xs outline-none focus:border-accent"
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-3">
                    <label htmlFor="sec-meta-desc" className="text-xs font-medium text-stone-700">
                      Notes / Placement Description
                    </label>
                    <input
                      id="sec-meta-desc"
                      type="text"
                      value={draftDescription}
                      onChange={(e) => setDraftDescription(e.target.value)}
                      placeholder="Short note explaining where this section is shown"
                      className="mt-1 w-full border border-input bg-white px-3 py-2 text-xs outline-none focus:border-accent"
                    />
                  </div>
                </div>

                {/* Type-specific content editor */}
                {showRawJson || selectedSection.type === "custom" ? (
                  <JsonConfigEditor
                    value={rawJson}
                    error={jsonError}
                    onChange={handleRawJsonChange}
                  />
                ) : selectedSection.type === "video" ? (
                  <VideoSectionEditor config={draftConfig} onChange={updateConfigFromVisual} />
                ) : selectedSection.type === "media" ? (
                  <MediaSectionEditor config={draftConfig} onChange={updateConfigFromVisual} />
                ) : selectedSection.type === "banner_strip" ? (
                  <StripSectionEditor config={draftConfig} onChange={updateConfigFromVisual} />
                ) : (
                  <TextSectionEditor config={draftConfig} onChange={updateConfigFromVisual} />
                )}
              </div>

              {/* Footer save bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-background/60 px-5 py-4 sm:px-6">
                <span className="text-[11px] text-muted-foreground">
                  Last updated:{" "}
                  {selectedSection.updatedAt ? selectedSection.updatedAt.slice(0, 16).replace("T", " ") : "—"}
                </span>
                <button
                  type="button"
                  onClick={() => void handleSave()}
                  disabled={saving || (showRawJson && Boolean(jsonError))}
                  className="inline-flex items-center gap-1.5 bg-accent px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-accent/90 disabled:opacity-50"
                >
                  <Save size={14} />
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {createOpen && (
        <CreateSectionDialog
          submitting={creating}
          onClose={() => setCreateOpen(false)}
          onSubmit={handleCreate}
        />
      )}
    </section>
  );
}
