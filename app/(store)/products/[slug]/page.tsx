import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/storefront/product-detail";
import { JsonLd } from "@/src/lib/seo/json-ld";
import {
  buildBreadcrumbSchema,
  buildProductSchema,
} from "@/src/lib/seo/schema-builders";
import { createPageMetadata } from "@/src/lib/seo/site-metadata";
import {
  fetchAllProducts,
  fetchHomePayload,
  fetchProductBySlug,
} from "@/src/lib/seo/storefront-server";
import { resolveShippingConfig } from "@/src/lib/store/catalog";

export const revalidate = 60;

export async function generateStaticParams(): Promise<Array<{ slug: string }>> {
  const { items } = await fetchAllProducts(100, 300);
  return items.filter((p) => Boolean(p.slug)).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await fetchProductBySlug(slug, 60);
  if (!product) {
    return createPageMetadata({
      title: "Product not found",
      path: `/products/${slug}`,
      noIndex: true,
    });
  }

  return createPageMetadata({
    title: product.name,
    description: product.description || product.longDescription,
    path: `/products/${product.slug}`,
    image: product.image,
    keywords: [
      product.name,
      product.category,
      product.subCategory || "",
      product.fabric || "",
      "Kala Qila",
    ].filter(Boolean),
  });
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, home] = await Promise.all([
    fetchProductBySlug(slug, 60),
    fetchHomePayload(60),
  ]);
  if (!product) notFound();

  const { freeThreshold, standardFee } = resolveShippingConfig(home.settings ?? undefined);

  return (
    <>
      <JsonLd
        data={[
          buildProductSchema(product, {
            freeShippingThreshold: freeThreshold,
            shippingFee: standardFee,
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Collection", path: "/collection" },
            {
              name: product.category,
              path: `/categories/${product.categorySlug}`,
            },
            { name: product.name, path: `/products/${product.slug}` },
          ]),
        ]}
      />
      <ProductDetail key={product.id} product={product} />
    </>
  );
}
