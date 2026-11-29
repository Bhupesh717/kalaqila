import { getAuthHeaders } from "@/src/lib/api/auth-token";
import { parseApiEnvelope } from "@/src/lib/api/http-client";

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
  currency_symbol: string;
  instagram_url: string;
  facebook_url: string;
  youtube_url: string;
  meta_title: string;
  meta_description: string;
  updated_at?: string;
};

export const DEFAULT_WEBSITE_SETTINGS: WebsiteSettings = {
  brand_name: "KiddieQuick",
  tagline: "Smart Kids & Occasion Wear",
  support_email: "hello@kiddiequick.in",
  support_phone: "+91 98765 43210",
  whatsapp_number: "+91 98765 43210",
  address: "Plot No. 12, Fashion Street, Mansarovar",
  city: "Jaipur",
  state: "Rajasthan",
  pincode: "302001",
  announcement_text: "Complimentary shipping across India on orders above ₹1,999",
  free_shipping_threshold: 1999,
  default_shipping_fee: 99,
  currency_symbol: "₹",
  instagram_url: "https://instagram.com/kiddiequick",
  facebook_url: "https://facebook.com/kiddiequick",
  youtube_url: "",
  meta_title: "KiddieQuick — Contemporary Indian Kidswear",
  meta_description: "Handcrafted occasion kidswear made with organic and skin-friendly fabrics.",
};

const parseEnvelope = <T>(response: Response) =>
  parseApiEnvelope<T>(response, "Failed to communicate with settings server");

export const settingsApiService = {
  /**
   * Admin: Get current website settings (with Bearer token)
   */
  async getAdminSettings(): Promise<WebsiteSettings> {
    const response = await fetch("/api/admin/settings", {
      headers: getAuthHeaders(false),
      cache: "no-store",
    });
    return parseEnvelope<WebsiteSettings>(response);
  },

  /**
   * Admin: Update website settings (with Bearer token)
   */
  async updateAdminSettings(patch: Partial<WebsiteSettings>): Promise<WebsiteSettings> {
    const response = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: getAuthHeaders(true),
      body: JSON.stringify(patch),
    });
    return parseEnvelope<WebsiteSettings>(response);
  },

  /**
   * Public: Get storefront website settings
   */
  async getPublicSettings(): Promise<WebsiteSettings> {
    const response = await fetch("/api/settings", {
      cache: "no-store",
    });
    return parseEnvelope<WebsiteSettings>(response);
  },
};
