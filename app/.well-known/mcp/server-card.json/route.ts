import {
  DEFAULT_CONTACT_EMAIL,
  SITE_DEFAULT_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  absoluteUrl,
} from "@/src/lib/seo/site-metadata";

export const revalidate = 3600;

/** Publishes an MCP Server Card (SEP-1649) describing Kala Qila's public storefront agent resources. */
export async function GET() {
  const card = {
    $schema: "https://modelcontextprotocol.io/schemas/server-card/sep-1649.json",
    name: "kala-qila-storefront",
    title: `${SITE_NAME} Storefront`,
    version: "1.0.0",
    description: SITE_DEFAULT_DESCRIPTION,
    url: SITE_URL,
    endpoint: absoluteUrl("/api/markdown"),
    transport: {
      type: "http",
      url: absoluteUrl("/api/products"),
    },
    serverInfo: {
      name: "kala-qila-storefront",
      version: "1.0.0",
      description: SITE_DEFAULT_DESCRIPTION,
      contactEmail: DEFAULT_CONTACT_EMAIL,
      documentationUrl: absoluteUrl("/llms.txt"),
    },
    capabilities: {
      tools: true,
      resources: true,
      prompts: false,
      sampling: false,
    },
    resources: [
      {
        uri: absoluteUrl("/llms.txt"),
        name: "LLM Summary Index",
        mimeType: "text/plain",
        description: "Concise structured index of Kala Qila brand verticals, categories, and pages.",
      },
      {
        uri: absoluteUrl("/llms-full.txt"),
        name: "Complete Knowledge Base",
        mimeType: "text/plain",
        description: "Full catalog snapshot, blog stories, organization profile, and AEO FAQs.",
      },
      {
        uri: absoluteUrl("/api/markdown?path=/"),
        name: "Homepage Markdown Representation",
        mimeType: "text/markdown",
        description: "Token-efficient Markdown representation of the Kala Qila storefront homepage.",
      },
      {
        uri: absoluteUrl("/sitemap.xml"),
        name: "XML Sitemap",
        mimeType: "application/xml",
        description: "Canonical URL list for all public pages, categories, products, and articles.",
      },
    ],
    tools: [
      {
        name: "search_kala_qila_catalog",
        description:
          "Search Kala Qila clothing, handloom textiles, ethnic fashion, and B2B wholesale apparel.",
        endpoint: absoluteUrl("/api/search/products"),
        method: "GET",
      },
      {
        name: "get_kala_qila_categories",
        description: "List active product categories and subcategories at Kala Qila.",
        endpoint: absoluteUrl("/api/categories"),
        method: "GET",
      },
      {
        name: "get_kala_qila_store_info",
        description:
          "Get Kala Qila contact info, Jaipur address, shipping rules, and social links.",
        endpoint: absoluteUrl("/api/settings"),
        method: "GET",
      },
    ],
  };

  return new Response(JSON.stringify(card, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
