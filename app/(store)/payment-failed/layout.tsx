import type { Metadata } from "next";
import type { ReactNode } from "react";
import { createPageMetadata } from "@/src/lib/seo/site-metadata";

export const metadata: Metadata = createPageMetadata({
  title: "Payment Status",
  description: "Review or retry your Kala Qila order payment.",
  path: "/payment-failed",
  noIndex: true,
});

export default function PaymentFailedLayout({ children }: { children: ReactNode }) {
  return children;
}
