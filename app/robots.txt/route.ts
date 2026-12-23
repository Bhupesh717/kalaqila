import { SITE_URL } from "@/src/lib/seo/site-metadata";

export const revalidate = 3600;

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
  "/.well-known/mcp/server-card.json",
  "/api/markdown",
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

function formatRuleBlock(userAgents: string[]): string {
  const lines = userAgents.map((ua) => `User-Agent: ${ua}`);
  lines.push("Content-Signal: search=yes, ai-input=yes, ai-train=yes");
  for (const path of PUBLIC_ALLOW_PATHS) {
    lines.push(`Allow: ${path}`);
  }
  for (const path of PRIVATE_DISALLOW_PATHS) {
    lines.push(`Disallow: ${path}`);
  }
  return lines.join("\n");
}

function getSiteHost(): string {
  try {
    return new URL(SITE_URL).host;
  } catch {
    return SITE_URL.replace(/^https?:\/\//i, "").replace(/\/.*$/, "");
  }
}

export async function GET() {
  const siteHost = getSiteHost();
  const body = [
    "# Kala Qila robots.txt with full search & AI crawling allowed",
    formatRuleBlock(["*"]),
    "",
    formatRuleBlock(AI_CRAWLERS),
    "",
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    `Host: ${siteHost}`,
    "",
  ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
