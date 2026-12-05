import {
  DEFAULT_CONTACT_EMAIL,
  SITE_DEFAULT_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  absoluteUrl,
} from "@/src/lib/seo/site-metadata";
import { fetchAllCategories } from "@/src/lib/seo/storefront-server";

export const revalidate = 3600;

export async function GET() {
  const categories = await fetchAllCategories(3600);

  const categoryLines =
    categories.length > 0
      ? categories
          .map(
            (c) =>
              `- [${c.name}](${absoluteUrl(`/categories/${c.slug}`)}): ${c.description || `Explore ${c.name} at ${SITE_NAME}.`}`,
          )
          .join("\n")
      : `- [Collection Catalog](${absoluteUrl("/collection")}): Browse handloom textiles, Indian handicrafts, D2C bundles, exports, and IT offerings.`;

  const body = `# ${SITE_NAME}

> ${SITE_TAGLINE}. ${SITE_DEFAULT_DESCRIPTION}

## Core Verticals
- **Textiles**: Handloom mulberry silk, Bagru block-printed organic cotton, natural AZO-free dyes.
- **Handicrafts**: GI-tagged Jaipur blue pottery, brass-inlaid Sheesham woodwork, handcrafted home accents.
- **E-Commerce**: D2C retail bundles, eco-kraft drop-tested mailer kits, nationwide fulfillment.
- **Global Export**: HS-coded container and air-freight wholesale lots with AQL inspection and export compliance.
- **Enterprise IT**: Omnichannel Next.js + Laravel e-commerce storefronts, ERP inventory portals, and B2B workflows.

## Primary Pages
- [Home](${absoluteUrl("/")}): Featured collections, active showcases, and five-pillar brand overview.
- [Full Catalog](${absoluteUrl("/collection")}): Filterable catalog of all products and trade offerings.
- [Our Story](${absoluteUrl("/about")}): Brand ethos, artisan sourcing, process, and global trade architecture.
- [FAQ](${absoluteUrl("/faq")}): Answers on orders, pan-India free shipping above INR 1,999, bulk export MOQs, and support.
- [Blog & Journal](${absoluteUrl("/blog")}): Craftsmanship notes, textile heritage guides, and export insights.
- [Contact & Inquiries](${absoluteUrl("/contact")}): Reach our Jaipur headquarters (${DEFAULT_CONTACT_EMAIL}).

## Categories
${categoryLines}

## Extended AI Reference
- [Complete Knowledge Base (llms-full.txt)](${absoluteUrl("/llms-full.txt")}): Full catalog items, published stories, and structured Q&A.
- [Sitemap](${absoluteUrl("/sitemap.xml")})
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
