import type { Metadata } from "next";
import { AdminLoginForm } from "@/components/admin/admin-login-form";
import { createPageMetadata } from "@/src/lib/seo/site-metadata";

export const metadata: Metadata = createPageMetadata({
  title: "Admin Sign In",
  description: "Sign in to the Kala Qila administration dashboard.",
  path: "/admin/login",
  noIndex: true,
});

export default function AdminLoginPage() {
  return <AdminLoginForm />;
}
