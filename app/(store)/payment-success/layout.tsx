import type { Metadata } from "next";
import type { ReactNode } from "react";
import { createPageMetadata } from "@/src/lib/seo/site-metadata";

export const metadata: Metadata = createPageMetadata({
  title: "Payment Confirmed",
  description: "Your Kala Qila order payment confirmation.",
  path: "/payment-success",
  noIndex: true,
});

export default function PaymentSuccessLayout({ children }: { children: ReactNode }) {
  return children;
}
