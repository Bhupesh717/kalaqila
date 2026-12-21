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
  lines.push("Content-Signal: search=yes, ai-input=yes, ai-train=no");
  for (const path of PUBLIC_ALLOW_PATHS) {
    lines.push(`Allow: ${path}`);
  }
  for (const path of PRIVATE_DISALLOW_PATHS) {
    lines.push(`Disallow: ${path}`);
  }
  return lines.join("\n");
}

export async function GET() {
  const body = [
    "# Kala Qila robots.txt with AI Content Signals",
    formatRuleBlock(["*"]),
    "",
    formatRuleBlock(AI_CRAWLERS),
    "",
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    `Host: ${SITE_URL}`,
    "",
  ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
