import { KALA_QILA_AEO_FAQS } from "@/src/lib/seo/aeo-faqs";
import {
  DEFAULT_CONTACT_EMAIL,
  DEFAULT_PHONE,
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

export const revalidate = 3600;

export async function GET() {
  const [home, productResult, blogs] = await Promise.all([
    fetchHomePayload(3600),
    fetchAllProducts(100, 3600),
    fetchBlogPosts(3600),
  ]);

  const settings = home.settings;
  const brand = settings?.brand_name || SITE_NAME;
  const email = settings?.support_email || DEFAULT_CONTACT_EMAIL;
  const phone = settings?.support_phone || DEFAULT_PHONE;
  const address = settings?.address || "Plot No. 12, Industrial & Craft Hub, Mansarovar";
  const city = settings?.city || "Jaipur";
  const state = settings?.state || "Rajasthan";
  const faqs =
    home.seo?.faqs && home.seo.faqs.length > 0 ? home.seo.faqs : KALA_QILA_AEO_FAQS;

  const categoriesBlock =
    home.categories.length > 0
      ? home.categories
          .map(
            (cat) =>
              `- **${cat.name}** (${absoluteUrl(`/categories/${cat.slug}`)}): ${cat.description || "Curated category"}`,
          )
          .join("\n")
      : "- All categories available at " + absoluteUrl("/collection");

  const productsBlock =
    productResult.items.length > 0
      ? productResult.items
          .map(
            (p) =>
              `- **${p.name}** (${p.currency || "INR"} ${p.price}) — Category: ${p.category} | URL: ${absoluteUrl(`/products/${p.slug}`)}\n  ${p.description}`,
          )
          .join("\n")
      : "- Live catalog synced from Laravel API at " + absoluteUrl("/collection");

  const blogBlock =
    blogs.length > 0
      ? blogs
          .map(
            (post) =>
              `- **${post.title}** (${post.publishedAt}) — ${absoluteUrl(`/blog/${post.slug}`)}\n  ${post.excerpt}`,
          )
          .join("\n")
      : "- Articles published at " + absoluteUrl("/blog");

  const faqBlock = faqs
    .map((faq) => `### ${faq.question}\n${faq.answer}`)
    .join("\n\n");

  const body = `# ${brand} — Complete Storefront & Trade Knowledge Base

> ${SITE_TAGLINE}. ${SITE_DEFAULT_DESCRIPTION}

## Organization Profile
- **Brand**: ${brand}
- **Headquarters**: ${address}, ${city}, ${state}, India
- **Canonical Website**: ${absoluteUrl("/")}
- **Contact Email**: ${email}
- **Support Phone**: ${phone}
- **Summary Index**: ${absoluteUrl("/llms.txt")}

## Categories
${categoriesBlock}

## Catalog Items (${productResult.items.length})
${productsBlock}

## Published Journal Stories (${blogs.length})
${blogBlock}

## Frequently Asked Questions (AEO Reference)
${faqBlock}
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
