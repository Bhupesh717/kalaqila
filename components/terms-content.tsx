"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useSiteSettings } from "@/components/providers/site-settings-provider";
import type { WebsiteSettings } from "@/src/lib/api/services/settings-service";
import {
  FileText,
  Scale,
  Globe,
  User,
  CreditCard,
  Truck,
  RotateCcw,
  Copyright,
  AlertTriangle,
  ShieldCheck,
  FileEdit,
  Gavel,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";
import { LegalPolicyLayout, type PolicySectionItem } from "@/components/legal-policy-layout";

type SectionItem = PolicySectionItem;

function getTermsSections(settings: WebsiteSettings): SectionItem[] {
  const brand = settings.brand_name || "Kala Qila";
  const email = settings.support_email || "hello@kalaqila.in";
  const phone = settings.support_phone || "+91 (882) 470-0162";
  const cleanPhone = phone.replace(/[^0-9+]/g, "");
  const addressStr =
    [settings.address, settings.city, settings.state, settings.pincode, "India"]
      .filter(Boolean)
      .join(", ") || "10/523 Malviya Nagar Road, Jaipur 302017, Rajasthan, India";

  return [
    {
      id: "introduction",
      title: "1. Introduction",
      shortTitle: "Introduction",
      icon: FileText,
      badge: "Agreement",
      content: (
        <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
          <p>
            Welcome to <strong className="text-foreground">{brand} LLP</strong> (&ldquo;we,&rdquo; &ldquo;us,&rdquo; &ldquo;our&rdquo;). By accessing or using our e-commerce platform, you agree to comply with these Terms of Use. Please review these terms carefully.
          </p>
        </div>
      ),
    },
    {
      id: "acceptance-of-terms",
      title: "2. Acceptance of Terms",
      shortTitle: "Acceptance",
      icon: Scale,
      badge: "Binding Terms",
      content: (
        <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
          <p>
            By accessing or using our platform, you agree to be bound by these Terms of Use and all applicable laws. If you do not agree to these terms, please discontinue using our platform.
          </p>
        </div>
      ),
    },
    {
      id: "use-of-the-platform",
      title: "3. Use of the Platform",
      shortTitle: "Platform Use",
      icon: Globe,
      badge: "Permitted Use",
      content: (
        <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
          <p>
            You agree to use our platform only for lawful purposes and in a manner that does not infringe upon the rights of, restrict, or inhibit any other user&rsquo;s experience on the platform.
          </p>
        </div>
      ),
    },
    {
      id: "user-accounts",
      title: "4. User Accounts",
      shortTitle: "User Accounts",
      icon: User,
      badge: "Security",
      content: (
        <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
          <p>
            To access certain features of our platform, you may need to create an account. You are responsible for maintaining the confidentiality of your account credentials and for any activity conducted under your account.
          </p>
        </div>
      ),
    },
    {
      id: "purchases-and-payments",
      title: "5. Purchases and Payments",
      shortTitle: "Purchases & Payments",
      icon: CreditCard,
      badge: "Orders & Pricing",
      content: (
        <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
          <p>
            By purchasing items on our platform, you agree to provide accurate and complete payment information. We reserve the right to refuse or cancel any order at our discretion. Prices, product descriptions, and availability are subject to change without notice.
          </p>
        </div>
      ),
    },
    {
      id: "shipping-and-delivery",
      title: "6. Shipping and Delivery",
      shortTitle: "Shipping & Delivery",
      icon: Truck,
      badge: "Logistics",
      content: (
        <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
          <p>
            Shipping times and costs may vary based on location and product selection. Kala Qila LLP is not liable for any delays due to unforeseen events beyond our control, including but not limited to, weather conditions, customs delays, or carrier issues.
          </p>
        </div>
      ),
    },
    {
      id: "returns-and-refunds",
      title: "7. Returns and Refunds",
      shortTitle: "Returns & Refunds",
      icon: RotateCcw,
      badge: "Return Policy",
      content: (
        <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
          <p>
            Our return and refund policies are outlined separately on our platform. Please refer to the{" "}
            <Link
              href="/shipping"
              className="text-accent underline underline-offset-4 font-semibold hover:text-accent/90"
            >
              &ldquo;Returns &amp; Refunds&rdquo;
            </Link>{" "}
            section for full details on eligibility and procedures for returning items and receiving refunds.
          </p>
        </div>
      ),
    },
    {
      id: "intellectual-property",
      title: "8. Intellectual Property",
      shortTitle: "Intellectual Property",
      icon: Copyright,
      badge: "Copyrights",
      content: (
        <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
          <p>
            All content on our platform, including text, graphics, logos, images, and software, is the property of Kala Qila LLP and is protected by intellectual property laws. Unauthorized use of any content is strictly prohibited.
          </p>
        </div>
      ),
    },
    {
      id: "limitation-of-liability",
      title: "9. Limitation of Liability",
      shortTitle: "Limitation of Liability",
      icon: AlertTriangle,
      badge: "Liability",
      content: (
        <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
          <p>
            To the fullest extent permitted by law, Kala Qila LLP shall not be liable for any direct, indirect, incidental, or consequential damages resulting from your use or inability to use our platform.
          </p>
        </div>
      ),
    },
    {
      id: "indemnification",
      title: "10. Indemnification",
      shortTitle: "Indemnification",
      icon: ShieldCheck,
      badge: "Legal Protection",
      content: (
        <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
          <p>
            You agree to indemnify and hold harmless Kala Qila LLP, its affiliates, employees, and agents from any claims, liabilities, damages, or expenses arising from your use of our platform or breach of these Terms.
          </p>
        </div>
      ),
    },
    {
      id: "changes-to-terms",
      title: "11. Changes to Terms",
      shortTitle: "Changes to Terms",
      icon: FileEdit,
      badge: "Modifications",
      content: (
        <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
          <p>
            Kala Qila LLP reserves the right to modify these Terms of Use at any time. Any changes will take effect immediately upon being posted on our platform. Continued use of our platform following any modifications constitutes acceptance of the revised terms.
          </p>
        </div>
      ),
    },
    {
      id: "governing-law",
      title: "12. Governing Law",
      shortTitle: "Governing Law",
      icon: Gavel,
      badge: "Jurisdiction",
      content: (
        <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
          <p>
            These Terms of Use are governed by the laws of India. Any disputes arising from these terms shall be subject to the exclusive jurisdiction of the courts in Jaipur, Rajasthan, India.
          </p>
        </div>
      ),
    },
    {
      id: "questions-about-terms",
      title: "13. Questions About These Terms?",
      shortTitle: "Contact Us",
      icon: Mail,
      badge: "Support Desk",
      content: (
        <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
          <p>
            If you have any questions or concerns about these Terms of Use, please contact us via our official support channels:
          </p>
          <div className="mt-3 grid gap-3 rounded-xl border border-border bg-background p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
                <Mail size={16} />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Email Support</p>
                <a
                  href={`mailto:${email}`}
                  className="text-sm font-semibold text-accent hover:underline break-all"
                >
                  {email}
                </a>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
                <Phone size={16} />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Phone Support</p>
                <a
                  href={`tel:${cleanPhone}`}
                  className="text-sm font-semibold text-accent hover:underline"
                >
                  {phone}
                </a>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
                <MapPin size={16} />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Registered Address</p>
                <p className="text-xs text-foreground font-medium">
                  {addressStr}
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
  ];
}

export function TermsContent() {
  const { settings } = useSiteSettings();
  const sections = useMemo(() => getTermsSections(settings), [settings]);

  return (
    <LegalPolicyLayout
      sections={sections}
      metaIcon={Scale}
      navSubtitle="Terms Navigation"
      helpHeading="Questions About Our Terms?"
      helpDescription="Our customer concierge is here to help clarify any policy."
      footerPrompt="Need further legal or policy assistance?"
    />
  );
}
