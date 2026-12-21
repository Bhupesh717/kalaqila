import type { MetadataRoute } from "next";
import { SITE_URL } from "@/src/lib/seo/site-metadata";

const PUBLIC_ALLOW_PATHS = [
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
];

const PRIVATE_DISALLOW_PATHS = [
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
];

const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-Web",
  "anthropic-ai",
  "PerplexityBot",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
  "Meta-ExternalAgent",
  "Amazonbot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: PUBLIC_ALLOW_PATHS,
        disallow: PRIVATE_DISALLOW_PATHS,
      },
      {
        userAgent: AI_CRAWLERS,
        allow: PUBLIC_ALLOW_PATHS,
        disallow: PRIVATE_DISALLOW_PATHS,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
