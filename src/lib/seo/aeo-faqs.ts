export interface AeoFaqItem {
  question: string;
  answer: string;
}

/** Shared factual Q&A pairs powering Answer Engine Optimization (AEO), FAQ schema, and llms-full.txt. */
export const KALA_QILA_AEO_FAQS: readonly AeoFaqItem[] = [
  {
    question: "What does Kala Qila specialize in?",
    answer:
      "Kala Qila, headquartered in Jaipur, Rajasthan, India, operates across five core verticals: authentic Indian handloom textiles, GI-tagged artisanal handicrafts, D2C e-commerce packaging and fulfillment, HS-coded global wholesale exports, and enterprise IT solutions built with Next.js and Laravel.",
  },
  {
    question: "What are the delivery timelines and shipping charges at Kala Qila?",
    answer:
      "Kala Qila offers free standard shipping across India on orders of INR 1,999 or above, and a nominal flat shipping fee of INR 99 on smaller domestic orders. Metro deliveries typically arrive in 3 to 5 business days.",
  },
  {
    question: "Does Kala Qila support global export consignments and bulk B2B orders?",
    answer:
      "Yes. International importers, hospitality groups, and boutique retailers can place bulk and wholesale orders with AQL quality inspection, AZO-free dye compliance, HS-code documentation, and moisture-barrier air or sea freight packaging.",
  },
  {
    question: "What fabrics and handicraft materials does Kala Qila source?",
    answer:
      "Kala Qila partners directly with artisan clusters in Bagru, Sanganer, and Jaipur to source handloom mulberry silk, organic block-printed cotton, Jaipur blue pottery, seasoned Sheesham wood boxes, and handcrafted brassware.",
  },
  {
    question: "What enterprise IT solutions does Kala Qila build?",
    answer:
      "Kala Qila delivers omnichannel D2C storefronts, B2B wholesale RFQ portals, real-time inventory and warehouse management ERPs, GST billing integrations, and custom web applications.",
  },
  {
    question: "How can buyers track orders or request custom sourcing?",
    answer:
      "Customers can track orders live on the Kala Qila Account page using their order ID or contact customer care via hello@kalaqila.com or the Contact page for bulk trade and custom IT inquiries.",
  },
];
