import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter, SiteHeader } from "@/components/site-shell";
import { SyncedProductGrid } from "@/components/storefront/synced-product-grid";
import subHeaderBg from "@/public/sub-header.png";
import { JsonLd } from "@/src/lib/seo/json-ld";
import {
  buildBreadcrumbSchema,
  buildCollectionSchema,
} from "@/src/lib/seo/schema-builders";
import { createPageMetadata } from "@/src/lib/seo/site-metadata";
import {
  fetchAllCategories,
  fetchCategoryBySlug,
  fetchCategoryProducts,
} from "@/src/lib/seo/storefront-server";

export const revalidate = 120;

export async function generateStaticParams(): Promise<Array<{ slug: string }>> {
  const categories = await fetchAllCategories(300);
  return categories
    .filter((cat) => Boolean(cat.slug))
    .map((cat) => ({ slug: cat.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await fetchCategoryBySlug(slug, 120);
  if (!category) {
    return createPageMetadata({
      title: "Category not found",
      path: `/categories/${slug}`,
      noIndex: true,
    });
  }

  return createPageMetadata({
    title: category.name,
    description:
      category.description ||
      `Explore Kala Qila ${category.name} — curated offerings across handloom textiles, Indian handicrafts, e-commerce, global export, and enterprise IT.`,
    path: `/categories/${category.slug}`,
    image: category.image || undefined,
    keywords: [category.name, "Kala Qila", "Jaipur crafts", "Indian export"],
  });
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [category, categoryProducts] = await Promise.all([
    fetchCategoryBySlug(slug, 120),
    fetchCategoryProducts(slug, 24, 120),
  ]);
  if (!category) notFound();

  const categoryDescription =
    category.description ||
    `Explore Kala Qila ${category.name} across Indian handloom textiles, handicrafts, e-commerce, global export, and IT solutions.`;

  return (
    <main className="min-h-screen bg-background text-foreground">
      <JsonLd
        data={[
          buildCollectionSchema({
            name: category.name,
            description: categoryDescription,
            path: `/categories/${category.slug}`,
            products: categoryProducts.items,
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Collection", path: "/collection" },
            { name: category.name, path: `/categories/${category.slug}` },
          ]),
        ]}
      />
      <SiteHeader />
      <section className="relative overflow-hidden border-b border-border bg-background px-4 py-12 text-center sm:px-6 sm:py-16">
        <Image
          src={subHeaderBg}
          alt={category.name}
          fill
          priority
          placeholder="blur"
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="relative z-10 container mx-auto">
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-accent">
            Shop by category
          </p>
          <h1 className="mt-3 font-serif text-4xl text-primary sm:text-6xl">
            {category.name}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-foreground/80">
            {categoryDescription}
          </p>
          <nav
            aria-label="Breadcrumb"
            className="mt-6 flex justify-center gap-2 text-xs text-foreground/70"
          >
            <Link href="/" className="hover:text-primary">
              Home
            </Link>
            <span>/</span>
            <Link href="/collection" className="hover:text-primary">
              Collection
            </Link>
            <span>/</span>
            <span className="text-primary">{category.name}</span>
          </nav>
        </div>
      </section>

      <section className="container mx-auto px-4 py-10 sm:px-6 sm:py-14">
        <div className="mb-6 flex items-end justify-between border-b border-border pb-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-accent">
              The {category.name} edit
            </p>
            <h2 className="mt-1 font-serif text-3xl">Made to be remembered</h2>
          </div>
          <span className="text-xs text-muted-foreground">
            {categoryProducts.total}{" "}
            {categoryProducts.total === 1 ? "piece" : "pieces"}
          </span>
        </div>

        {categoryProducts.items.length ? (
          <SyncedProductGrid
            fallbackProducts={categoryProducts.items}
            initialTotal={categoryProducts.total}
            categorySlug={slug}
            enableLoadMore
          />
        ) : (
          <div className="py-16 text-center">
            <p className="font-serif text-2xl">This edit is being curated</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Explore the complete collection while we prepare this category.
            </p>
            <Link
              href="/collection"
              className="mt-5 inline-block rounded-lg border border-input px-5 py-3 text-[10px] uppercase tracking-wider"
            >
              Shop all pieces
            </Link>
          </div>
        )}
      </section>
      <SiteFooter />
    </main>
  );
}
