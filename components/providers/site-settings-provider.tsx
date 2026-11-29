"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  DEFAULT_WEBSITE_SETTINGS,
  settingsApiService,
  type WebsiteSettings,
} from "@/src/lib/api/services/settings-service";

interface SiteSettingsContextValue {
  settings: WebsiteSettings;
  loading: boolean;
}

const SiteSettingsContext = createContext<SiteSettingsContextValue>({
  settings: DEFAULT_WEBSITE_SETTINGS,
  loading: false,
});

/** Provides global storefront website settings with zero layout-shift default fallback. */
export function SiteSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<WebsiteSettings>(DEFAULT_WEBSITE_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    settingsApiService
      .getPublicSettings()
      .then((data) => {
        if (active && data && typeof data === "object") {
          setSettings((prev) => ({ ...prev, ...data }));
        }
      })
      .catch((err) => {
        console.error("Failed to load storefront website settings, using defaults", err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(() => ({ settings, loading }), [settings, loading]);

  return (
    <SiteSettingsContext.Provider value={value}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

/** Hook to access global website branding, hotline, address, and commerce settings. */
export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}
