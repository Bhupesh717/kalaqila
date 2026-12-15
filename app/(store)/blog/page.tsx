import type { Metadata } from "next";
import { PageIntro, SiteFooter, SiteHeader } from "@/components/site-shell";
import { BlogListing } from "@/components/storefront/blog-listing";
import { JsonLd } from "@/src/lib/seo/json-ld";
import { buildBreadcrumbSchema } from "@/src/lib/seo/schema-builders";
import { createPageMetadata } from "@/src/lib/seo/site-metadata";
import { fetchBlogPosts } from "@/src/lib/seo/storefront-server";

export const revalidate = 300;

export const metadata: Metadata = createPageMetadata({
  title: "Blog & Journal",
  description:
    "Insights from Kala Qila — handloom textile craft, ethnic & contemporary fashion, and B2B wholesale apparel sourcing.",
  path: "/blog",
  keywords: [
    "Kala Qila Journal",
    "Handloom fashion stories",
    "B2B apparel sourcing India",
    "Jaipur clothing blog",
  ],
});

export default async function BlogPage() {
  const activePosts = await fetchBlogPosts(300);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Blog & Journal", path: "/blog" },
        ])}
      />
      <SiteHeader />
      <PageIntro
        eyebrow="The Kala Qila Journal"
        title="Fashion Stories & B2B Insights"
        copy="Textile notes, seasonal style guides, and B2B apparel sourcing insights from Kala Qila."
      />
      <BlogListing posts={activePosts} />
      <SiteFooter />
    </main>
  );
}
