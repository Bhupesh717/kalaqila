import type { Metadata } from "next";
import { StoreLoginForm } from "@/components/store-login-form";
import { createPageMetadata } from "@/src/lib/seo/site-metadata";

export const metadata: Metadata = createPageMetadata({
  title: "Customer Sign In",
  description: "Sign in to your Kala Qila customer account.",
  path: "/login",
  noIndex: true,
});

export default function StoreLoginPage() {
  return <StoreLoginForm />;
}
