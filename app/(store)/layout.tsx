import type { ReactNode } from "react";
import { StorefrontProvider } from "@/components/storefront/cart-provider";
import { SiteSettingsProvider } from "@/components/providers/site-settings-provider";
import { NewsletterModal } from "@/components/storefront/newsletter-modal";
import { JsonLd } from "@/src/lib/seo/json-ld";
import {
  buildOrganizationSchema,
  buildWebsiteSchema,
} from "@/src/lib/seo/schema-builders";
import { fetchHomePayload } from "@/src/lib/seo/storefront-server";

export default async function StoreLayout({ children }: { children: ReactNode }) {
  const home = await fetchHomePayload(60);

  return (
    <SiteSettingsProvider>
      <StorefrontProvider>
        <JsonLd
          data={[buildOrganizationSchema(home.settings), buildWebsiteSchema()]}
        />
        {children}
        <NewsletterModal />
      </StorefrontProvider>
    </SiteSettingsProvider>
  );
}
