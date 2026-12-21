import type { Metadata } from "next";
import { PageSectionsManager } from "@/components/admin/sections/section-manager";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Page Sections · Kala Qila Admin",
  description: "Manage dynamic storefront blocks, showcase videos, promo strips, and custom sections.",
};

export default function AdminSectionsPage() {
  return <PageSectionsManager />;
}
