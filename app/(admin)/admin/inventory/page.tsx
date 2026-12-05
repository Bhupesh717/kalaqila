import type { Metadata } from "next";
import { InventoryManager } from "@/components/admin/inventory-manager";

export const metadata: Metadata = {
  title: "Admin Inventory",
};

export default function AdminInventoryPage() {
  return <InventoryManager />;
}
