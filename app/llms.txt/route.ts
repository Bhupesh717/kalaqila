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
      : `- [Collection Catalog](${absoluteUrl("/collection")}): Browse handloom textiles, ethnic & contemporary fashion, and B2B wholesale clothing.`;

  const body = `# ${SITE_NAME}

> ${SITE_TAGLINE}. ${SITE_DEFAULT_DESCRIPTION}

## Core Verticals
- **Handloom Textiles**: Mulberry silk, Bagru block-printed organic cotton, natural AZO-free dyes for apparel.
- **Ethnic & Contemporary Fashion**: Tailored ethnic wear, kurtas, block-printed dresses, and seasonal ready-to-wear silhouettes.
- **B2B Wholesale Apparel**: Size-graded bulk garment lots, private-label production, and boutique retail supply.

## Primary Pages
- [Home](${absoluteUrl("/")}): Featured collections, active showcases, and brand overview.
- [Full Catalog](${absoluteUrl("/collection")}): Filterable catalog of all clothing, fabric, and B2B apparel offerings.
- [Our Story](${absoluteUrl("/about")}): Brand ethos, weaver sourcing, tailoring process, and B2B wholesale architecture.
- [FAQ](${absoluteUrl("/faq")}): Answers on orders, pan-India free shipping above INR 1,999, B2B bulk MOQs, and support.
- [Blog & Journal](${absoluteUrl("/blog")}): Textile notes, seasonal fashion guides, and B2B sourcing insights.
- [Contact & Inquiries](${absoluteUrl("/contact")}): Reach our Jaipur studio (${DEFAULT_CONTACT_EMAIL}).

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
