"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  DEFAULT_WEBSITE_SETTINGS,
  settingsApiService,
  type WebsiteSettings,
} from "@/src/lib/api/services/settings-service";

export type SettingsTab = "general" | "contact" | "shipping" | "social";

/** Hook managing website configuration draft, loading, tabs, and update mutations. */
export function useWebsiteSettings() {
  const [settings, setSettings] = useState<WebsiteSettings>(DEFAULT_WEBSITE_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<SettingsTab>("general");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const data = await settingsApiService.getAdminSettings();
      if (data && typeof data === "object") {
        setSettings((prev) => ({ ...prev, ...data }));
      }
    } catch (err) {
      console.error("Failed to load settings from server, using defaults", err);
      // Keep defaults gracefully if DB table or network is initial
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const updateField = useCallback(
    <K extends keyof WebsiteSettings>(key: K, value: WebsiteSettings[K]) => {
      setSettings((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const handleSave = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      setSaving(true);
      setFeedback(null);
      try {
        const { bulk_discount_tiers: _omitBulkTiers, ...settingsPayload } = settings;
        void _omitBulkTiers;
        const updated = await settingsApiService.updateAdminSettings(settingsPayload);
        setSettings((prev) => ({ ...prev, ...updated }));
        setFeedback({
          type: "success",
          message: "Website settings have been successfully updated.",
        });
      } catch (err) {
        setFeedback({
          type: "error",
          message: err instanceof Error ? err.message : "Failed to update website settings.",
        });
      } finally {
        setSaving(false);
      }
    },
    [settings],
  );

  const formattedLastModified = useMemo(() => {
    if (!settings.updated_at) return "Default configuration active";
    try {
      const d = new Date(settings.updated_at);
      const day = String(d.getDate()).padStart(2, "0");
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const year = d.getFullYear();
      return `Last modified: ${day}/${month}/${year}`;
    } catch {
      return "Default configuration active";
    }
  }, [settings.updated_at]);

  return {
    settings,
    loading,
    saving,
    activeTab,
    setActiveTab,
    feedback,
    setFeedback,
    updateField,
    handleSave,
    formattedLastModified,
    reload: loadSettings,
  };
}
