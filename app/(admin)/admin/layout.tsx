import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminAuthShell } from "@/components/admin/admin-auth-shell";
import { createPageMetadata } from "@/src/lib/seo/site-metadata";

export const metadata: Metadata = createPageMetadata({
  title: "Admin Console",
  description: "Internal Kala Qila administration portal.",
  path: "/admin",
  noIndex: true,
});

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminAuthShell>{children}</AdminAuthShell>;
}
