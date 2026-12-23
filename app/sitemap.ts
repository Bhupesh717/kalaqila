import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/src/lib/seo/site-metadata";
import {
  fetchAllCategories,
  fetchAllProductsPaginated,
  fetchBlogPosts,
} from "@/src/lib/seo/storefront-server";

export const revalidate = 3600;

function toValidDate(raw?: string | null): Date | undefined {
  if (!raw) return undefined;
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

function toAbsoluteImages(urls: Array<string | null | undefined>): string[] {
  return Array.from(
    new Set(
      urls
        .filter((u): u is string => Boolean(u && u.trim() && u.trim() !== "/placeholder.jpg"))
        .map((u) => absoluteUrl(u)),
    ),
  );
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products, blogs] = await Promise.all([
    fetchAllCategories(3600),
    fetchAllProductsPaginated(200, 3600),
    fetchBlogPosts(3600),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), changeFrequency: "daily", priority: 1.0 },
    { url: absoluteUrl("/collection"), changeFrequency: "daily", priority: 0.9 },
    { url: absoluteUrl("/about"), changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl("/blog"), changeFrequency: "weekly", priority: 0.8 },
    { url: absoluteUrl("/faq"), changeFrequency: "monthly", priority: 0.7 },
    { url: absoluteUrl("/contact"), changeFrequency: "monthly", priority: 0.7 },
    { url: absoluteUrl("/shipping"), changeFrequency: "monthly", priority: 0.6 },
    { url: absoluteUrl("/privacy"), changeFrequency: "yearly", priority: 0.4 },
    { url: absoluteUrl("/terms"), changeFrequency: "yearly", priority: 0.4 },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = categories
    .filter((cat) => Boolean(cat.slug))
    .map((cat) => {
      const lastModified = toValidDate(cat.updatedAt);
      const images = toAbsoluteImages([cat.image]);
      return {
        url: absoluteUrl(`/categories/${cat.slug}`),
        ...(lastModified ? { lastModified } : {}),
        ...(images.length > 0 ? { images } : {}),
        changeFrequency: "weekly",
        priority: 0.85,
      };
    });

  const productRoutes: MetadataRoute.Sitemap = products
    .filter((product) => Boolean(product.slug))
    .map((product) => {
      const lastModified = toValidDate(product.updatedAt);
      const images = toAbsoluteImages([product.image, ...(product.images ?? [])]);
      return {
        url: absoluteUrl(`/products/${product.slug}`),
        ...(lastModified ? { lastModified } : {}),
        ...(images.length > 0 ? { images } : {}),
        changeFrequency: "weekly",
        priority: 0.8,
      };
    });

  const blogRoutes: MetadataRoute.Sitemap = blogs
    .filter((post) => Boolean(post.slug))
    .map((post) => {
      const lastModified = toValidDate(post.updatedAt || post.publishedAt);
      const images = toAbsoluteImages([post.coverImage]);
      return {
        url: absoluteUrl(`/blog/${post.slug}`),
        ...(lastModified ? { lastModified } : {}),
        ...(images.length > 0 ? { images } : {}),
        changeFrequency: "monthly",
        priority: 0.7,
      };
    });

  return [...staticRoutes, ...categoryRoutes, ...productRoutes, ...blogRoutes];
}
