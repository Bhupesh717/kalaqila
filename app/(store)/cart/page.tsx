import type { Metadata } from "next";
import { CartPage } from "@/components/storefront/cart-page";
import { createPageMetadata } from "@/src/lib/seo/site-metadata";

export const metadata: Metadata = createPageMetadata({
  title: "Shopping Cart",
  description: "Review your selected Kala Qila pieces before checkout.",
  path: "/cart",
  noIndex: true,
});

export default function ShoppingCartRoute() {
  return <CartPage />;
}
