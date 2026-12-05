import type { MetadataRoute } from "next";
import { SITE_URL } from "@/src/lib/seo/site-metadata";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/collection",
          "/categories/",
          "/products/",
          "/about",
          "/blog",
          "/faq",
          "/contact",
          "/shipping",
          "/privacy",
          "/terms",
          "/llms.txt",
          "/llms-full.txt",
        ],
        disallow: [
          "/admin",
          "/admin/",
          "/api/",
          "/account",
          "/cart",
          "/checkout",
          "/login",
          "/orders",
          "/profile",
          "/payment-success",
          "/payment-failed",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
