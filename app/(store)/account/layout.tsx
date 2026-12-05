import type { Metadata } from "next";
import type { ReactNode } from "react";
import { createPageMetadata } from "@/src/lib/seo/site-metadata";

export const metadata: Metadata = createPageMetadata({
  title: "Customer Account",
  description: "Manage your Kala Qila profile, saved addresses, and order history.",
  path: "/account",
  noIndex: true,
});

export default function AccountLayout({ children }: { children: ReactNode }) {
  return children;
}
