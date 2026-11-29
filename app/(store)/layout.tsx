import type { ReactNode } from "react";
import { StorefrontProvider } from "@/components/storefront/cart-provider";
import { SiteSettingsProvider } from "@/components/providers/site-settings-provider";
import { NewsletterModal } from "@/components/storefront/newsletter-modal";

export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <SiteSettingsProvider>
      <StorefrontProvider>
        {children}
        <NewsletterModal />
      </StorefrontProvider>
    </SiteSettingsProvider>
  );
}
