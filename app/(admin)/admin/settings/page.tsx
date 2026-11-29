import type { Metadata } from "next";
import { WebsiteSettingsManager } from "@/components/admin/settings/settings-manager";

export const metadata: Metadata = {
  title: "Website Settings · KiddieQuick Admin",
  description: "Configure website identity, support hotlines, physical address, and global store settings.",
};

export default function AdminSettingsPage() {
  return <WebsiteSettingsManager />;
}
