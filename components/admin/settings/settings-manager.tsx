"use client";

import { Globe, Mail, RefreshCw, Save, Share2, Store, Truck } from "lucide-react";
import { AdminFeedbackBanner } from "@/components/admin/shared-feedback-banner";
import {
  ContactSettingsCard,
  GeneralSettingsCard,
  ShippingSettingsCard,
  SocialSeoSettingsCard,
} from "@/components/admin/settings/settings-views";
import {
  useWebsiteSettings,
  type SettingsTab,
} from "@/src/lib/hooks/use-website-settings";

const SETTINGS_TABS: Array<{ id: SettingsTab; label: string; icon: typeof Store }> = [
  { id: "general", label: "Brand & Identity", icon: Store },
  { id: "contact", label: "Contact & Address", icon: Mail },
  { id: "shipping", label: "Shipping & Commerce", icon: Truck },
  { id: "social", label: "Social & SEO", icon: Share2 },
];

/** Admin workspace for viewing and modifying global website configuration. */
export function WebsiteSettingsManager() {
  const {
    settings,
    loading,
    saving,
    activeTab,
    setActiveTab,
    feedback,
    updateField,
    handleSave,
    formattedLastModified,
    reload,
  } = useWebsiteSettings();

  return (
    <section className="container mx-auto px-6 py-8 lg:px-10 lg:py-12">
      <div className="flex flex-col justify-between gap-5 border-b border-border pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">
            Configuration
          </p>
          <h1 className="mt-2 font-serif text-4xl text-primary">Website Settings</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Manage your brand identity, contact hotlines, registered atelier address, and global
            store commerce rules.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={reload}
            disabled={loading || saving}
            className="inline-flex items-center gap-1.5 border border-border bg-white px-3.5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-primary transition hover:bg-stone-50 disabled:opacity-50"
            title="Reload settings"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={loading || saving}
            className="inline-flex items-center gap-1.5 bg-accent px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-accent/90 disabled:opacity-50"
          >
            <Save size={14} />
            <span>{saving ? "Saving..." : "Save Settings"}</span>
          </button>
        </div>
      </div>

      <AdminFeedbackBanner feedback={feedback} />

      <div className="mt-8">
        <div className="flex flex-wrap gap-2 border-b border-border pb-px text-xs font-medium">
          {SETTINGS_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 transition ${
                  isActive
                    ? "border-accent text-accent font-semibold"
                    : "border-transparent text-muted-foreground hover:text-primary"
                }`}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSave} className="mt-6 space-y-6">
          {activeTab === "general" && (
            <GeneralSettingsCard settings={settings} onChange={updateField} />
          )}

          {activeTab === "contact" && (
            <ContactSettingsCard settings={settings} onChange={updateField} />
          )}

          {activeTab === "shipping" && (
            <ShippingSettingsCard settings={settings} onChange={updateField} />
          )}

          {activeTab === "social" && (
            <SocialSeoSettingsCard settings={settings} onChange={updateField} />
          )}

          <div className="flex items-center justify-between border-t border-border pt-4">
            <span className="text-[11px] text-muted-foreground">{formattedLastModified}</span>

            <button
              type="submit"
              disabled={loading || saving}
              className="inline-flex items-center gap-1.5 bg-primary px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-primary/90 disabled:opacity-50"
            >
              <Save size={14} />
              <span>{saving ? "Saving..." : "Save Changes"}</span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
