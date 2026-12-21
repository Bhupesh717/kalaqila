"use client";

import type { WebsiteSettings } from "@/src/lib/api/services/settings-service";

type SettingUpdater = <K extends keyof WebsiteSettings>(
  key: K,
  value: WebsiteSettings[K],
) => void;

/** General branding & top-bar announcement banner fields. */
export function GeneralSettingsCard({
  settings,
  onChange,
}: {
  settings: WebsiteSettings;
  onChange: SettingUpdater;
}) {
  return (
    <div className="space-y-5 border border-border bg-white p-6 shadow-xs">
      <div>
        <h3 className="font-serif text-lg text-primary">Identity &amp; Storefront Brand</h3>
        <p className="text-xs text-muted-foreground">
          Core identity details displayed in the navigation header, invoices, and titles.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="brand_name" className="text-xs font-medium text-stone-700">
            Brand / Website Name *
          </label>
          <input
            id="brand_name"
            type="text"
            required
            value={settings.brand_name}
            onChange={(e) => onChange("brand_name", e.target.value)}
            placeholder="e.g. Kala Qila"
            className="mt-1 w-full border border-input bg-white px-3 py-2.5 text-xs outline-none focus:border-accent"
          />
        </div>

        <div>
          <label htmlFor="tagline" className="text-xs font-medium text-stone-700">
            Storefront Tagline
          </label>
          <input
            id="tagline"
            type="text"
            value={settings.tagline}
            onChange={(e) => onChange("tagline", e.target.value)}
            placeholder="e.g. Clothing, Fashion & B2B Apparel"
            className="mt-1 w-full border border-input bg-white px-3 py-2.5 text-xs outline-none focus:border-accent"
          />
        </div>
      </div>

      <div>
        <label htmlFor="announcement_text" className="text-xs font-medium text-stone-700">
          Top Header Announcement Bar
        </label>
        <input
          id="announcement_text"
          type="text"
          value={settings.announcement_text}
          onChange={(e) => onChange("announcement_text", e.target.value)}
          placeholder="e.g. Complimentary shipping across India on orders above ₹1,999"
          className="mt-1 w-full border border-input bg-white px-3 py-2.5 text-xs outline-none focus:border-accent"
        />
        <p className="mt-1 text-[11px] text-muted-foreground">
          Displayed at the very top announcement ribbon on the customer storefront.
        </p>
      </div>
    </div>
  );
}

/** Official communication, support hotline, and registered address. */
export function ContactSettingsCard({
  settings,
  onChange,
}: {
  settings: WebsiteSettings;
  onChange: SettingUpdater;
}) {
  return (
    <div className="space-y-5 border border-border bg-white p-6 shadow-xs">
      <div>
        <h3 className="font-serif text-lg text-primary">Contact &amp; Physical Address</h3>
        <p className="text-xs text-muted-foreground">
          Official contact information displayed in Footer, Contact Us, and order confirmations.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="support_email" className="text-xs font-medium text-stone-700">
            Support Email *
          </label>
          <input
            id="support_email"
            type="email"
            required
            value={settings.support_email}
            onChange={(e) => onChange("support_email", e.target.value)}
            placeholder="hello@kalaqila.in"
            className="mt-1 w-full border border-input bg-white px-3 py-2.5 text-xs outline-none focus:border-accent"
          />
        </div>

        <div>
          <label htmlFor="support_phone" className="text-xs font-medium text-stone-700">
            Phone Hotline *
          </label>
          <input
            id="support_phone"
            type="text"
            required
            value={settings.support_phone}
            onChange={(e) => onChange("support_phone", e.target.value)}
            placeholder="+91 98765 43210"
            className="mt-1 w-full border border-input bg-white px-3 py-2.5 text-xs outline-none focus:border-accent"
          />
        </div>

        <div>
          <label htmlFor="whatsapp_number" className="text-xs font-medium text-stone-700">
            WhatsApp Hotline
          </label>
          <input
            id="whatsapp_number"
            type="text"
            value={settings.whatsapp_number}
            onChange={(e) => onChange("whatsapp_number", e.target.value)}
            placeholder="+91 98765 43210"
            className="mt-1 w-full border border-input bg-white px-3 py-2.5 text-xs outline-none focus:border-accent"
          />
        </div>
      </div>

      <div>
        <label htmlFor="address" className="text-xs font-medium text-stone-700">
          Street / Premise Address
        </label>
        <textarea
          id="address"
          rows={2}
          value={settings.address}
          onChange={(e) => onChange("address", e.target.value)}
          placeholder="Plot No. 12, Fashion Street, Mansarovar"
          className="mt-1 w-full border border-input bg-white px-3 py-2 text-xs outline-none focus:border-accent"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="city" className="text-xs font-medium text-stone-700">
            City
          </label>
          <input
            id="city"
            type="text"
            value={settings.city}
            onChange={(e) => onChange("city", e.target.value)}
            placeholder="Jaipur"
            className="mt-1 w-full border border-input bg-white px-3 py-2 text-xs outline-none focus:border-accent"
          />
        </div>

        <div>
          <label htmlFor="state" className="text-xs font-medium text-stone-700">
            State
          </label>
          <input
            id="state"
            type="text"
            value={settings.state}
            onChange={(e) => onChange("state", e.target.value)}
            placeholder="Rajasthan"
            className="mt-1 w-full border border-input bg-white px-3 py-2 text-xs outline-none focus:border-accent"
          />
        </div>

        <div>
          <label htmlFor="pincode" className="text-xs font-medium text-stone-700">
            PIN Code
          </label>
          <input
            id="pincode"
            type="text"
            value={settings.pincode}
            onChange={(e) => onChange("pincode", e.target.value)}
            placeholder="302001"
            className="mt-1 w-full border border-input bg-white px-3 py-2 text-xs font-mono outline-none focus:border-accent"
          />
        </div>
      </div>
    </div>
  );
}

/** Global e-commerce currency and shipping threshold settings. */
export function ShippingSettingsCard({
  settings,
  onChange,
}: {
  settings: WebsiteSettings;
  onChange: SettingUpdater;
}) {
  return (
    <div className="space-y-5 border border-border bg-white p-6 shadow-xs">
      <div>
        <h3 className="font-serif text-lg text-primary">Shipping &amp; Commerce Rules</h3>
        <p className="text-xs text-muted-foreground">
          Default checkout shipping calculation and store currency settings.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="currency_symbol" className="text-xs font-medium text-stone-700">
            Currency Symbol
          </label>
          <input
            id="currency_symbol"
            type="text"
            value={settings.currency_symbol}
            onChange={(e) => onChange("currency_symbol", e.target.value)}
            placeholder="₹"
            className="mt-1 w-full border border-input bg-white px-3 py-2.5 text-xs font-semibold outline-none focus:border-accent"
          />
        </div>

        <div>
          <label htmlFor="free_shipping_threshold" className="text-xs font-medium text-stone-700">
            Free Shipping Threshold (Rs.)
          </label>
          <input
            id="free_shipping_threshold"
            type="number"
            min={0}
            step={1}
            value={settings.free_shipping_threshold}
            onChange={(e) => onChange("free_shipping_threshold", Number(e.target.value) || 0)}
            placeholder="1999"
            className="mt-1 w-full border border-input bg-white px-3 py-2.5 text-xs outline-none focus:border-accent"
          />
          <p className="mt-1 text-[11px] text-muted-foreground">
            Cart total above this receives complimentary shipping.
          </p>
        </div>

        <div>
          <label htmlFor="default_shipping_fee" className="text-xs font-medium text-stone-700">
            Standard Shipping Fee (Rs.)
          </label>
          <input
            id="default_shipping_fee"
            type="number"
            min={0}
            step={1}
            value={settings.default_shipping_fee}
            onChange={(e) => onChange("default_shipping_fee", Number(e.target.value) || 0)}
            placeholder="99"
            className="mt-1 w-full border border-input bg-white px-3 py-2.5 text-xs outline-none focus:border-accent"
          />
          <p className="mt-1 text-[11px] text-muted-foreground">
            Charged when order value is below free shipping threshold.
          </p>
        </div>
      </div>
    </div>
  );
}

/** Social links and search engine meta configuration. */
export function SocialSeoSettingsCard({
  settings,
  onChange,
}: {
  settings: WebsiteSettings;
  onChange: SettingUpdater;
}) {
  return (
    <div className="space-y-5 border border-border bg-white p-6 shadow-xs">
      <div>
        <h3 className="font-serif text-lg text-primary">Social Channels &amp; SEO Meta</h3>
        <p className="text-xs text-muted-foreground">
          Social media profiles linked across the website, and default search meta tags.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label htmlFor="instagram_url" className="text-xs font-medium text-stone-700">
            Instagram URL
          </label>
          <input
            id="instagram_url"
            type="url"
            value={settings.instagram_url}
            onChange={(e) => onChange("instagram_url", e.target.value)}
            placeholder="https://instagram.com/kalaqila"
            className="mt-1 w-full border border-input bg-white px-3 py-2.5 text-xs outline-none focus:border-accent"
          />
        </div>

        <div>
          <label htmlFor="facebook_url" className="text-xs font-medium text-stone-700">
            Facebook URL
          </label>
          <input
            id="facebook_url"
            type="url"
            value={settings.facebook_url}
            onChange={(e) => onChange("facebook_url", e.target.value)}
            placeholder="https://facebook.com/kalaqila"
            className="mt-1 w-full border border-input bg-white px-3 py-2.5 text-xs outline-none focus:border-accent"
          />
        </div>

        <div>
          <label htmlFor="youtube_url" className="text-xs font-medium text-stone-700">
            YouTube / Media URL
          </label>
          <input
            id="youtube_url"
            type="url"
            value={settings.youtube_url}
            onChange={(e) => onChange("youtube_url", e.target.value)}
            placeholder="https://youtube.com/@kalaqila"
            className="mt-1 w-full border border-input bg-white px-3 py-2.5 text-xs outline-none focus:border-accent"
          />
        </div>

        <div>
          <label htmlFor="snapchat_url" className="text-xs font-medium text-stone-700">
            Snapchat URL
          </label>
          <input
            id="snapchat_url"
            type="url"
            value={settings.snapchat_url ?? ""}
            onChange={(e) => onChange("snapchat_url", e.target.value)}
            placeholder="https://www.snapchat.com/add/kalaqila"
            className="mt-1 w-full border border-input bg-white px-3 py-2.5 text-xs outline-none focus:border-accent"
          />
        </div>

        <div>
          <label htmlFor="linkedin_url" className="text-xs font-medium text-stone-700">
            LinkedIn URL
          </label>
          <input
            id="linkedin_url"
            type="url"
            value={settings.linkedin_url ?? ""}
            onChange={(e) => onChange("linkedin_url", e.target.value)}
            placeholder="https://www.linkedin.com/company/kalaqila"
            className="mt-1 w-full border border-input bg-white px-3 py-2.5 text-xs outline-none focus:border-accent"
          />
        </div>
      </div>

      <div>
        <label htmlFor="meta_title" className="text-xs font-medium text-stone-700">
          Default Meta Title
        </label>
        <input
          id="meta_title"
          type="text"
          value={settings.meta_title}
          onChange={(e) => onChange("meta_title", e.target.value)}
          placeholder="Kala Qila — Clothing, Fashion & B2B Apparel"
          className="mt-1 w-full border border-input bg-white px-3 py-2.5 text-xs outline-none focus:border-accent"
        />
      </div>

      <div>
        <label htmlFor="meta_description" className="text-xs font-medium text-stone-700">
          Default Meta Description
        </label>
        <textarea
          id="meta_description"
          rows={2}
          value={settings.meta_description}
          onChange={(e) => onChange("meta_description", e.target.value)}
          placeholder="Handloom textiles, ethnic & contemporary fashion, and B2B wholesale apparel."
          className="mt-1 w-full border border-input bg-white px-3 py-2 text-xs outline-none focus:border-accent"
        />
      </div>
    </div>
  );
}
