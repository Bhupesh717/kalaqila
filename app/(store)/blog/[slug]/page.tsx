import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteFooter, SiteHeader } from "@/components/site-shell";
import { BlogDetail } from "@/components/storefront/blog-detail";
import { JsonLd } from "@/src/lib/seo/json-ld";
import {
  buildArticleSchema,
  buildBreadcrumbSchema,
} from "@/src/lib/seo/schema-builders";
import { createPageMetadata } from "@/src/lib/seo/site-metadata";
import {
  fetchBlogBySlug,
  fetchBlogPosts,
} from "@/src/lib/seo/storefront-server";

export const revalidate = 300;

export async function generateStaticParams(): Promise<Array<{ slug: string }>> {
  const posts = await fetchBlogPosts(300);
  return posts.filter((p) => Boolean(p.slug)).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await fetchBlogBySlug(slug, 300);
  if (!post) {
    return createPageMetadata({
      title: "Story not found",
      path: `/blog/${slug}`,
      noIndex: true,
    });
  }

  return createPageMetadata({
    title: post.title,
    description: post.excerpt,
    path: `/blog/${post.slug}`,
    image: post.coverImage,
    type: "article",
    publishedTime: post.publishedAt,
    authors: post.author ? [post.author] : ["Kala Qila Editorial"],
    keywords: [post.title, post.category, "Kala Qila Journal"],
  });
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, allPosts] = await Promise.all([
    fetchBlogBySlug(slug, 300),
    fetchBlogPosts(300),
  ]);

  if (!post) {
    notFound();
  }

  const related = allPosts.filter((item) => item.id !== post.id).slice(0, 3);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <JsonLd
        data={[
          buildArticleSchema(post),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Blog & Journal", path: "/blog" },
            { name: post.title, path: `/blog/${post.slug}` },
          ]),
        ]}
      />
      <SiteHeader />
      <BlogDetail post={post} relatedPosts={related} />
      <SiteFooter />
    </main>
  );
}
