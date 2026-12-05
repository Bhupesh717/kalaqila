import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/src/lib/seo/site-metadata";
import {
  fetchAllCategories,
  fetchAllProducts,
  fetchBlogPosts,
} from "@/src/lib/seo/storefront-server";

export const revalidate = 3600;

function toValidDate(raw?: string | null): Date {
  if (!raw) return new Date();
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: absoluteUrl("/collection"), lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: absoluteUrl("/about"), lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl("/blog"), lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: absoluteUrl("/faq"), lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: absoluteUrl("/contact"), lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: absoluteUrl("/shipping"), lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: absoluteUrl("/privacy"), lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: absoluteUrl("/terms"), lastModified: now, changeFrequency: "yearly", priority: 0.4 },
  ];

  const [categories, productResult, blogs] = await Promise.all([
    fetchAllCategories(3600),
    fetchAllProducts(500, 3600),
    fetchBlogPosts(3600),
  ]);

  const categoryRoutes: MetadataRoute.Sitemap = categories
    .filter((cat) => Boolean(cat.slug))
    .map((cat) => ({
      url: absoluteUrl(`/categories/${cat.slug}`),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    }));

  const productRoutes: MetadataRoute.Sitemap = productResult.items
    .filter((product) => Boolean(product.slug))
    .map((product) => ({
      url: absoluteUrl(`/products/${product.slug}`),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

  const blogRoutes: MetadataRoute.Sitemap = blogs
    .filter((post) => Boolean(post.slug))
    .map((post) => ({
      url: absoluteUrl(`/blog/${post.slug}`),
      lastModified: toValidDate(post.updatedAt || post.publishedAt),
      changeFrequency: "monthly",
      priority: 0.7,
    }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes, ...blogRoutes];
}
