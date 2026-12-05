import type { Metadata } from "next";
import { PageIntro, SiteFooter, SiteHeader } from "@/components/site-shell";
import { PrivacyContent } from "@/components/privacy-content";
import { createPageMetadata } from "@/src/lib/seo/site-metadata";

export const metadata: Metadata = createPageMetadata({
  title: "Privacy Policy",
  description:
    "Learn how Kala Qila collects, uses, and safeguards your personal information, orders, cookies, and data security.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      <PageIntro
        eyebrow="Trust & Transparency"
        title="Privacy Policy"
        copy="Learn how Kala Qila LLP collects, protects, and handles your personal information across our e-commerce platform."
      />

      <PrivacyContent />

      <SiteFooter />
    </main>
  );
}
