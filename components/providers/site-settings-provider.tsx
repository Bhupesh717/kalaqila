"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_WEBSITE_SETTINGS,
  settingsApiService,
  type WebsiteSettings,
} from "@/src/lib/api/services/settings-service";

interface SiteSettingsContextValue {
  settings: WebsiteSettings;
  loading: boolean;
  hydrateSettings: (incoming: Partial<WebsiteSettings> | null | undefined) => void;
}

const SiteSettingsContext = createContext<SiteSettingsContextValue>({
  settings: DEFAULT_WEBSITE_SETTINGS,
  loading: false,
  hydrateSettings: () => {},
});

/** Provides global storefront website settings with zero layout-shift default fallback. */
export function SiteSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<WebsiteSettings>(DEFAULT_WEBSITE_SETTINGS);
  const [loading, setLoading] = useState(true);
  const hydratedByPageRef = useRef(false);

  const hydrateSettings = useCallback(
    (incoming: Partial<WebsiteSettings> | null | undefined) => {
      if (!incoming || typeof incoming !== "object") return;
      hydratedByPageRef.current = true;
      setSettings((prev) => ({ ...prev, ...incoming }));
      setLoading(false);
    },
    [],
  );

  useEffect(() => {
    if (hydratedByPageRef.current) {
      setLoading(false);
      return;
    }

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

  const value = useMemo(
    () => ({ settings, loading, hydrateSettings }),
    [settings, loading, hydrateSettings],
  );

  return (
    <SiteSettingsContext.Provider value={value}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

/** Hydrates SiteSettingsProvider from an SSR/ISR payload (such as /api/home) to avoid a duplicate client request. */
export function HomeSettingsHydrator({
  settings,
}: {
  settings: Partial<WebsiteSettings> | null | undefined;
}) {
  const { hydrateSettings } = useSiteSettings();

  useEffect(() => {
    hydrateSettings(settings);
  }, [hydrateSettings, settings]);

  return null;
}

/** Hook to access global website branding, hotline, address, and commerce settings. */
export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}
