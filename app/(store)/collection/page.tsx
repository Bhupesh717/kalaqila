import type { Metadata } from "next";
import { Suspense } from "react";
import { PageIntro, SiteFooter, SiteHeader } from "@/components/site-shell";
import { CollectionCatalogView } from "@/components/storefront/collection/collection-catalog-view";
import { JsonLd } from "@/src/lib/seo/json-ld";
import {
  buildBreadcrumbSchema,
  buildCollectionSchema,
} from "@/src/lib/seo/schema-builders";
import { createPageMetadata } from "@/src/lib/seo/site-metadata";
import {
  fetchAllCategories,
  fetchAllProducts,
} from "@/src/lib/seo/storefront-server";

export const revalidate = 120;

export const metadata: Metadata = createPageMetadata({
  title: "Full Collection & Catalog",
  description:
    "Explore the complete Kala Qila catalog across Indian handloom textiles, Jaipur handicrafts, D2C e-commerce bundles, wholesale exports, and IT solutions.",
  path: "/collection",
  keywords: [
    "Kala Qila collection",
    "Handloom textiles catalog",
    "Jaipur handicrafts online",
    "Export wholesale catalog",
  ],
});

export default async function CollectionPage() {
  const [{ items, total }, categoryList] = await Promise.all([
    fetchAllProducts(24, 120),
    fetchAllCategories(120),
  ]);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <JsonLd
        data={[
          buildCollectionSchema({
            name: "Kala Qila Collection",
            description:
              "Discover curated offerings across Textile, Handicraft, E-Commerce, Export, and Enterprise IT.",
            path: "/collection",
            products: items,
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Collection", path: "/collection" },
          ]),
        ]}
      />
      <SiteHeader initialCategories={categoryList} />
      <PageIntro
        eyebrow="Curated Catalog"
        title="Kala Qila Collection"
        copy="Discover our curated catalog across Textile, Handicraft, E-Commerce, Export, and Enterprise IT."
      />
      <Suspense
        fallback={
          <div className="container mx-auto px-6 py-16 text-center text-sm text-muted-foreground">
            Loading collection...
          </div>
        }
      >
        <CollectionCatalogView
          initialProducts={items}
          initialTotal={total}
          initialCategories={categoryList}
        />
      </Suspense>
      <SiteFooter />
    </main>
  );
}
