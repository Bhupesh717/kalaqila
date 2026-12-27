import { getAuthHeaders } from "@/src/lib/api/auth-token";
import { apiFetch, parseApiEnvelope } from "@/src/lib/api/http-client";
import type { BulkTierConfig } from "@/src/lib/store/bulk-order";

export type WebsiteSettings = {
  id?: number;
  brand_name: string;
  tagline: string;
  support_email: string;
  support_phone: string;
  whatsapp_number: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  announcement_text: string;
  free_shipping_threshold: number;
  default_shipping_fee: number;
  bulk_discount_tiers?: BulkTierConfig[];
  currency_symbol: string;
  instagram_url: string;
  facebook_url: string;
  youtube_url: string;
  snapchat_url: string;
  linkedin_url: string;
  meta_title: string;
  meta_description: string;
  updated_at?: string;
};

export const DEFAULT_WEBSITE_SETTINGS: WebsiteSettings = {
  brand_name: "Kala Qila",
  tagline: "Clothing, Fashion & B2B Apparel",
  support_email: "hello@kalaqila.in",
  support_phone: "+91 98765 43210",
  whatsapp_number: "+91 98765 43210",
  address: "Plot No. 12, Textile & Apparel Hub, Mansarovar",
  city: "Jaipur",
  state: "Rajasthan",
  pincode: "302001",
  announcement_text: "Handloom Textiles, Ethnic & Contemporary Fashion & B2B Wholesale — Free India Shipping above ₹999",
  free_shipping_threshold: 999,
  default_shipping_fee: 99,
  bulk_discount_tiers: [
    { minUnits: 50, percent: 5 },
    { minUnits: 100, percent: 10 },
    { minUnits: 200, percent: 15 },
    { minUnits: 500, percent: 20 },
    { minUnits: 1000, percent: 25 },
  ],
  currency_symbol: "₹",
  instagram_url: "https://instagram.com/kalaqilafashion",
  facebook_url: "https://facebook.com/kalaqila",
  youtube_url: "",
  snapchat_url: "",
  linkedin_url: "",
  meta_title: "Kala Qila (Kalaqila) — Official Handloom Fashion & B2B Apparel",
  meta_description:
    "Kala Qila (Kalaqila) — Official store for handloom textiles, ethnic & contemporary fashion, and B2B wholesale apparel crafted in Rajasthan, India.",
};

const parseEnvelope = <T>(response: Response) =>
  parseApiEnvelope<T>(response, "Failed to communicate with settings server");

export const settingsApiService = {
  /**
   * Admin: Get current website settings (with Bearer token)
   */
  async getAdminSettings(): Promise<WebsiteSettings> {
    const response = await apiFetch("/api/admin/settings", {
      headers: getAuthHeaders(false),
      cache: "no-store",
    });
    return parseEnvelope<WebsiteSettings>(response);
  },

  /**
   * Admin: Update website settings (with Bearer token)
   */
  async updateAdminSettings(patch: Partial<WebsiteSettings>): Promise<WebsiteSettings> {
    const response = await apiFetch("/api/admin/settings", {
      method: "PUT",
      headers: getAuthHeaders(true),
      body: JSON.stringify(patch),
    });
    return parseEnvelope<WebsiteSettings>(response);
  },

  /**
   * Admin: Update bulk quantity discount tiers from Discounts or Settings tab
   */
  async updateBulkTiers(tiers: BulkTierConfig[]): Promise<WebsiteSettings> {
    const response = await apiFetch("/api/admin/settings/bulk-tiers", {
      method: "PUT",
      headers: getAuthHeaders(true),
      body: JSON.stringify({ tiers }),
    });
    return parseEnvelope<WebsiteSettings>(response);
  },

  /**
   * Public: Get storefront website settings
   */
  async getPublicSettings(): Promise<WebsiteSettings> {
    const response = await apiFetch("/api/settings", {
      cache: "no-store",
    });
    return parseEnvelope<WebsiteSettings>(response);
  },
};
