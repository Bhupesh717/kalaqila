import type { NextRequest } from "next/server";
import { mergeAeoFaqs } from "@/src/lib/seo/aeo-faqs";
import {
  DEFAULT_CITY,
  DEFAULT_CONTACT_EMAIL,
  DEFAULT_FREE_SHIPPING_THRESHOLD,
  DEFAULT_PHONE,
  DEFAULT_SHIPPING_FEE,
  DEFAULT_STATE,
  DEFAULT_STREET_ADDRESS,
  SITE_DEFAULT_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  absoluteUrl,
} from "@/src/lib/seo/site-metadata";
import {
  fetchAllProducts,
  fetchBlogPosts,
  fetchHomePayload,
} from "@/src/lib/seo/storefront-server";

export const revalidate = 1800;

/** Serves a clean, token-efficient Markdown representation for AI agents requesting text/markdown. */
export async function GET(request: NextRequest) {
  const rawPath = (request.nextUrl.searchParams.get("path") || "/").trim();
  const safePath = rawPath.startsWith("/") ? rawPath.split("?")[0] : "/";

  const [home, productResult, blogs] = await Promise.all([
    fetchHomePayload(1800),
    fetchAllProducts(40, 1800),
    fetchBlogPosts(1800),
  ]);

  const settings = home.settings;
  const brand = settings?.brand_name || SITE_NAME;
  const tagline = settings?.tagline || SITE_TAGLINE;
  const description = settings?.meta_description || SITE_DEFAULT_DESCRIPTION;
  const email = settings?.support_email || DEFAULT_CONTACT_EMAIL;
  const phone = settings?.support_phone || DEFAULT_PHONE;
  const city = settings?.city || DEFAULT_CITY;
  const state = settings?.state || DEFAULT_STATE;
  const address = settings?.address || DEFAULT_STREET_ADDRESS;
  const freeThreshold = Number(
    settings?.free_shipping_threshold ?? DEFAULT_FREE_SHIPPING_THRESHOLD,
  );
  const shippingFee = Number(settings?.default_shipping_fee ?? DEFAULT_SHIPPING_FEE);
  const faqs = mergeAeoFaqs(home.seo?.faqs);

  let markdown: string;

  if (safePath === "/about") {
    markdown = `# About ${brand}

> ${tagline}. ${description}

${brand} is headquartered in ${address}, ${city}, ${state}, India. We craft Indian handloom textiles, ethnic & contemporary fashion, and scalable B2B wholesale apparel for modern wardrobes and retail boutiques.

- **Email**: ${email}
- **Phone**: ${phone}
- **Catalog**: ${absoluteUrl("/collection")}
- **Contact**: ${absoluteUrl("/contact")}
- **Terms & Conditions**: ${absoluteUrl("/terms")}
- **Privacy Policy**: ${absoluteUrl("/privacy")}
`;
  } else if (safePath === "/contact") {
    markdown = `# Contact ${brand}

- **Email**: ${email}
- **Phone**: ${phone}
- **WhatsApp**: ${settings?.whatsapp_number || phone}
- **Address**: ${address}, ${city}, ${state}, India
- **Website**: ${absoluteUrl("/")}
`;
  } else if (safePath === "/faq") {
    markdown = `# ${brand} — Frequently Asked Questions\n\n${faqs
      .map((faq) => `## ${faq.question}\n${faq.answer}`)
      .join("\n\n")}\n`;
  } else if (safePath === "/shipping") {
    markdown = `# ${brand} — Shipping & Returns

- Free standard shipping across India on orders of INR ${freeThreshold} or more.
- Flat INR ${shippingFee} shipping fee on orders below INR ${freeThreshold}.
- For B2B bulk apparel orders and boutique inquiries, contact ${email}.
`;
  } else if (safePath === "/privacy" || safePath === "/terms") {
    const heading = safePath === "/privacy" ? "Privacy Policy" : "Terms & Conditions";
    markdown = `# ${brand} — ${heading}

Read the full HTML version at ${absoluteUrl(safePath)}.

- **Contact Email**: ${email}
- **Location**: ${city}, ${state}, India
`;
  } else if (safePath === "/blog") {
    const list =
      blogs.length > 0
        ? blogs
            .map(
              (post) =>
                `- [${post.title}](${absoluteUrl(`/blog/${post.slug}`)}): ${post.excerpt}`,
            )
            .join("\n")
        : `- Browse articles at ${absoluteUrl("/blog")}`;
    markdown = `# ${brand} — Blog & Journal\n\n${list}\n`;
  } else {
    const categoriesMd =
      home.categories.length > 0
        ? home.categories
            .map(
              (c) =>
                `- [${c.name}](${absoluteUrl(`/categories/${c.slug}`)}): ${c.description || `Explore ${c.name}`}`,
            )
            .join("\n")
        : `- [All Collections](${absoluteUrl("/collection")})`;

    const featured = (home.featuredProducts.length > 0
      ? home.featuredProducts
      : productResult.items
    ).slice(0, 12);

    const productsMd =
      featured.length > 0
        ? featured
            .map(
              (p) =>
                `- [${p.name}](${absoluteUrl(`/products/${p.slug}`)}) — ${p.currency || "INR"} ${p.price} (${p.category})`,
            )
            .join("\n")
        : `- Browse catalog at ${absoluteUrl("/collection")}`;

    markdown = `# ${brand} — ${tagline}

> ${description}

## Store Information
- **Location**: ${address}, ${city}, ${state}, India
- **Contact**: ${email} | ${phone}
- **Shipping**: Free across India above INR ${freeThreshold} (otherwise INR ${shippingFee})

## Categories
${categoriesMd}

## Featured Products
${productsMd}

## Key Pages
- [About Us](${absoluteUrl("/about")})
- [Full Catalog](${absoluteUrl("/collection")})
- [Blog & Journal](${absoluteUrl("/blog")})
- [FAQ](${absoluteUrl("/faq")})
- [Contact Us](${absoluteUrl("/contact")})
- [Shipping & Returns](${absoluteUrl("/shipping")})
- [Privacy Policy](${absoluteUrl("/privacy")})
- [Terms & Conditions](${absoluteUrl("/terms")})

## Machine-Readable Resources
- [LLM Summary](${absoluteUrl("/llms.txt")})
- [Full Knowledge Base](${absoluteUrl("/llms-full.txt")})
- [MCP Server Card](${absoluteUrl("/.well-known/mcp/server-card.json")})
- [Sitemap](${absoluteUrl("/sitemap.xml")})
`;
  }

  return new Response(markdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      Vary: "Accept",
      "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=86400",
    },
  });
}
