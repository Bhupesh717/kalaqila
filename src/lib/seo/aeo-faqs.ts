export interface AeoFaqItem {
  question: string;
  answer: string;
}

/** Shared factual Q&A pairs powering Answer Engine Optimization (AEO), FAQ schema, and llms-full.txt. */
export const KALA_QILA_AEO_FAQS: readonly AeoFaqItem[] = [
  {
    question: "What does Kala Qila specialize in?",
    answer:
      "Kala Qila, headquartered in Jaipur, Rajasthan, India, specializes in handloom textiles, ethnic and contemporary fashion, and B2B wholesale apparel — offering curated retail clothing alongside bulk size-graded garment lots for boutiques and retailers.",
  },
  {
    question: "What are the delivery timelines and shipping charges at Kala Qila?",
    answer:
      "Kala Qila offers free standard shipping across India on orders of INR 1,999 or above, and a nominal flat shipping fee of INR 99 on smaller domestic orders. Metro deliveries typically arrive in 3 to 5 business days.",
  },
  {
    question: "Does Kala Qila support B2B wholesale and bulk clothing orders?",
    answer:
      "Yes. Boutiques, multi-brand fashion stores, and retail buyers can place bulk B2B clothing orders with consistent size grading, tiered bulk discounts, private-label tagging, and quality-checked dispatch.",
  },
  {
    question: "What fabrics does Kala Qila use for its clothing collections?",
    answer:
      "Kala Qila partners directly with weaver and printing clusters in Bagru, Sanganer, and Jaipur to source handloom mulberry silk, Chanderi silk-cotton, and AZO-free block-printed organic cotton.",
  },
  {
    question: "Does Kala Qila offer custom sizing or private-label apparel for boutiques?",
    answer:
      "Yes. Our Jaipur atelier supports custom size-set assortments, low-MOQ B2B wholesale runs, and custom woven brand neck tags for boutique partners and fashion labels.",
  },
  {
    question: "How can buyers track orders or request B2B clothing sourcing?",
    answer:
      "Customers can track orders live on the Kala Qila Account page using their order ID or contact customer care via hello@kalaqila.in or the Contact page for B2B wholesale and bulk apparel inquiries.",
  },
];

/** Merges backend-provided FAQs with shared baseline AEO FAQs without duplicate questions. */
export function mergeAeoFaqs(
  primary?: readonly AeoFaqItem[] | null,
  fallback: readonly AeoFaqItem[] = KALA_QILA_AEO_FAQS,
): AeoFaqItem[] {
  const seen = new Set<string>();
  const merged: AeoFaqItem[] = [];

  for (const list of [primary ?? [], fallback]) {
    for (const item of list) {
      const question = item.question?.trim();
      const answer = item.answer?.trim();
      if (!question || !answer) continue;
      const key = question.toLowerCase().replace(/\s+/g, " ");
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push({ question, answer });
    }
  }

  return merged;
}
