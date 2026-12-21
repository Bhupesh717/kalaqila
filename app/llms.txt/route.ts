import {
  DEFAULT_CONTACT_EMAIL,
  SITE_DEFAULT_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  absoluteUrl,
} from "@/src/lib/seo/site-metadata";
import { fetchHomePayload } from "@/src/lib/seo/storefront-server";

export const revalidate = 3600;

export async function GET() {
  const home = await fetchHomePayload(3600);
  const settings = home.settings;
  const brand = settings?.brand_name || SITE_NAME;
  const tagline = settings?.tagline || SITE_TAGLINE;
  const description = settings?.meta_description || SITE_DEFAULT_DESCRIPTION;
  const email = settings?.support_email || DEFAULT_CONTACT_EMAIL;
  const city = settings?.city || "Jaipur";
  const state = settings?.state || "Rajasthan";
  const categories = home.categories;

  const categoryLines =
    categories.length > 0
      ? categories
          .map(
            (c) =>
              `- [${c.name}](${absoluteUrl(`/categories/${c.slug}`)}): ${c.description || `Explore ${c.name} at ${brand}.`}`,
          )
          .join("\n")
      : `- [Collection Catalog](${absoluteUrl("/collection")}): Browse handloom textiles, ethnic & contemporary fashion, and B2B wholesale clothing.`;

  const body = `# ${brand}

> ${tagline}. ${description}

## Brand Summary
- **Location**: ${city}, ${state}, India
- **Contact**: ${email}
- **Website**: ${absoluteUrl("/")}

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
- [Contact & Inquiries](${absoluteUrl("/contact")}): Reach our ${city} studio (${email}).

## Categories
${categoryLines}

## Extended AI Reference
- [Complete Knowledge Base (llms-full.txt)](${absoluteUrl("/llms-full.txt")}): Full catalog items, published stories, and structured Q&A.
- [Sitemap](${absoluteUrl("/sitemap.xml")})
- [Robots Policy](${absoluteUrl("/robots.txt")})
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
