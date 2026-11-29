"use client";

import { useMemo } from "react";
import { useSiteSettings } from "@/components/providers/site-settings-provider";
import type { WebsiteSettings } from "@/src/lib/api/services/settings-service";

import {
  FileText,
  Database,
  Eye,
  Share2,
  Lock,
  Clock,
  UserCheck,
  Cookie,
  ExternalLink,
  Baby,
  FileEdit,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { LegalPolicyLayout, type PolicySectionItem } from "@/components/legal-policy-layout";

type SectionItem = PolicySectionItem;

function getPrivacySections(settings: WebsiteSettings): SectionItem[] {
  const brand = settings.brand_name || "KiddieQuick";
  const email = settings.support_email || "hello@kiddiequick.in";
  const phone = settings.support_phone || "+91 98765 43210";
  const cleanPhone = phone.replace(/[^0-9+]/g, "");
  const addressStr =
    [settings.address, settings.city, settings.state, settings.pincode, "India"]
      .filter(Boolean)
      .join(", ") || "10/523 Malviya Nagar Road, Jaipur 302017, Rajasthan, India";

  const supportChannels = [
    {
      id: "email",
      label: "Email Support",
      value: email,
      href: `mailto:${email}`,
      icon: Mail,
      breakAll: true,
    },
    {
      id: "phone",
      label: "Phone Support",
      value: phone,
      href: `tel:${cleanPhone}`,
      icon: Phone,
      breakAll: false,
    },
    {
      id: "address",
      label: "Registered Address",
      value: addressStr,
      href: null,
      icon: MapPin,
      breakAll: false,
    },
  ];

  return [
    {
      id: "introduction",
      title: "1. Introduction",
      shortTitle: "Introduction",
      icon: FileText,
      badge: "Overview",
      content: (
        <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
          <p>
            <strong className="text-foreground">{brand} LLP</strong> (&ldquo;we,&rdquo; &ldquo;our,&rdquo; or &ldquo;us&rdquo;) is committed to protecting your privacy and ensuring the security of your personal information. This Privacy Policy outlines how we collect, use, and safeguard your data when you visit our e-commerce website, {brand}, and make purchases through our platform.
          </p>
          <p>
            We prioritize transparency and will keep you informed of any updates to this Privacy Policy as we continue to enhance our e-commerce services. By using our website, you agree to the collection and use of information in accordance with this Privacy Policy.
          </p>
        </div>
      ),
    },
    {
    id: "information-we-collect",
    title: "2. Information We Collect",
    shortTitle: "Information We Collect",
    icon: Database,
    badge: "Data Collection",
    content: (
      <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          We collect various types of information to facilitate and optimize your shopping experience:
        </p>
        <div className="grid gap-3 pt-1">
          <div className="rounded-lg border border-border/80 bg-background/60 p-3.5">
            <h4 className="font-semibold text-foreground text-xs uppercase tracking-wider text-accent">Personal Information</h4>
            <p className="mt-1">
              When you create an account, place an order, or subscribe to our newsletter, we collect your name, email address, shipping address, phone number, payment details (such as credit card information), and other necessary information.
            </p>
          </div>

          <div className="rounded-lg border border-border/80 bg-background/60 p-3.5">
            <h4 className="font-semibold text-foreground text-xs uppercase tracking-wider text-accent">Order Information</h4>
            <p className="mt-1">
              Details related to your purchases, including product information, order history, shipping preferences, and other transaction-related data.
            </p>
          </div>

          <div className="rounded-lg border border-border/80 bg-background/60 p-3.5">
            <h4 className="font-semibold text-foreground text-xs uppercase tracking-wider text-accent">Technical Data</h4>
            <p className="mt-1">
              This includes IP addresses, device type, browser type, time zone settings, and other technology-related information used to access our website.
            </p>
          </div>

          <div className="rounded-lg border border-border/80 bg-background/60 p-3.5">
            <h4 className="font-semibold text-foreground text-xs uppercase tracking-wider text-accent">Usage Data</h4>
            <p className="mt-1">
              Information about how you navigate and interact with our website, such as pages viewed, time spent on the site, and shopping preferences.
            </p>
          </div>

          <div className="rounded-lg border border-border/80 bg-background/60 p-3.5">
            <h4 className="font-semibold text-foreground text-xs uppercase tracking-wider text-accent">Cookies and Tracking Technologies</h4>
            <p className="mt-1">
              We use cookies and similar technologies to remember your preferences, track your shopping cart, and collect analytics data.
            </p>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "how-we-use-information",
    title: "3. How We Use Your Information",
    shortTitle: "How We Use Information",
    icon: Eye,
    badge: "Usage Purposes",
    content: (
      <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>We use the information collected for various operational and customer-centric purposes, including:</p>
        <ul className="space-y-2.5">
          <li className="flex items-start gap-2.5">
            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" />
            <div>
              <strong className="text-foreground">To Process Transactions:</strong> To process and fulfill your orders, manage shipping, and provide customer support.
            </div>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" />
            <div>
              <strong className="text-foreground">To Improve User Experience:</strong> To enhance our website&rsquo;s functionality, personalize your shopping experience, and make navigation more efficient.
            </div>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" />
            <div>
              <strong className="text-foreground">To Provide Customer Support:</strong> To respond to inquiries, manage returns or exchanges, and address any issues with your orders.
            </div>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" />
            <div>
              <strong className="text-foreground">Marketing and Promotions:</strong> With your consent, we may send promotional offers, updates on new products, and personalized recommendations based on your previous purchases and preferences.
            </div>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" />
            <div>
              <strong className="text-foreground">Fraud Prevention:</strong> To detect and prevent fraud, identity theft, and other illegal activities.
            </div>
          </li>
        </ul>
      </div>
    ),
  },
  {
    id: "sharing-your-information",
    title: "4. Sharing Your Information",
    shortTitle: "Sharing Information",
    icon: Share2,
    badge: "Third Parties",
    content: (
      <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>We only share your information with third parties in the following specific situations:</p>
        <div className="grid gap-3 pt-1">
          <div className="rounded-lg border border-border/80 bg-background/60 p-3.5">
            <h4 className="font-semibold text-foreground text-xs uppercase tracking-wider text-accent">Service Providers</h4>
            <p className="mt-1">
              We share your data with third-party vendors who assist us in operating our e-commerce platform, processing payments, fulfilling orders, managing shipping, and conducting marketing activities.
            </p>
          </div>

          <div className="rounded-lg border border-border/80 bg-background/60 p-3.5">
            <h4 className="font-semibold text-foreground text-xs uppercase tracking-wider text-accent">Payment Processing</h4>
            <p className="mt-1">
              Your payment information is shared with secure third-party payment processors, and we do not store your complete credit card information on our servers.
            </p>
          </div>

          <div className="rounded-lg border border-border/80 bg-background/60 p-3.5">
            <h4 className="font-semibold text-foreground text-xs uppercase tracking-wider text-accent">Legal Compliance</h4>
            <p className="mt-1">
              We may disclose your data if required by law, court order, or to enforce our Terms of Service.
            </p>
          </div>

          <div className="rounded-lg border border-border/80 bg-background/60 p-3.5">
            <h4 className="font-semibold text-foreground text-xs uppercase tracking-wider text-accent">Business Transactions</h4>
            <p className="mt-1">
              In the event of a merger, acquisition, or sale of assets, your personal information may be transferred as part of the business transaction.
            </p>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "data-security",
    title: "5. Data Security",
    shortTitle: "Data Security",
    icon: Lock,
    badge: "Protection",
    content: (
      <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          We implement industry-standard security measures to protect your personal and payment information from unauthorized access, alteration, or disclosure.
        </p>
        <div className="rounded-lg border border-accent/20 bg-accent/5 p-4 text-xs text-foreground/90">
          <p className="font-medium">
            While we strive to safeguard your data using encryption and rigorous administrative safeguards, please note that no method of transmission over the Internet or electronic storage is 100% secure.
          </p>
        </div>
      </div>
    ),
  },
  {
    id: "data-retention",
    title: "6. Data Retention",
    shortTitle: "Data Retention",
    icon: Clock,
    badge: "Retention",
    content: (
      <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          We retain your information only for as long as necessary to fulfill the purposes for which it was collected or as required by law.
        </p>
        <ul className="space-y-2.5">
          <li className="flex items-start gap-2.5">
            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" />
            <div>
              <strong className="text-foreground">Personal Information:</strong> We will retain your personal information for optimization and user experience as long as your account is active or as needed to provide you with services.
            </div>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" />
            <div>
              <strong className="text-foreground">Usage Data:</strong> We may retain usage data for 7 to 21 days to analyze trends and improve our services.
            </div>
          </li>
        </ul>
        <p className="text-xs text-muted-foreground/90">
          When your information is no longer needed, we will securely delete or anonymize it in accordance with applicable data protection laws.
        </p>
      </div>
    ),
  },
  {
    id: "your-rights",
    title: "7. Your Rights",
    shortTitle: "Your Rights",
    icon: UserCheck,
    badge: "User Control",
    content: (
      <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          Depending on your jurisdiction, you may have the following rights regarding your personal information:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          <div className="rounded-lg border border-border bg-background/60 p-3">
            <span className="font-bold text-xs uppercase tracking-wider text-accent">Access</span>
            <p className="mt-1 text-xs">The right to access your personal information stored with us.</p>
          </div>
          <div className="rounded-lg border border-border bg-background/60 p-3">
            <span className="font-bold text-xs uppercase tracking-wider text-accent">Correction</span>
            <p className="mt-1 text-xs">The right to correct inaccurate or incomplete data.</p>
          </div>
          <div className="rounded-lg border border-border bg-background/60 p-3">
            <span className="font-bold text-xs uppercase tracking-wider text-accent">Deletion</span>
            <p className="mt-1 text-xs">The right to request permanent deletion of your data.</p>
          </div>
          <div className="rounded-lg border border-border bg-background/60 p-3">
            <span className="font-bold text-xs uppercase tracking-wider text-accent">Objection</span>
            <p className="mt-1 text-xs">The right to object to the processing of your data for marketing.</p>
          </div>
          <div className="rounded-lg border border-border bg-background/60 p-3 sm:col-span-2">
            <span className="font-bold text-xs uppercase tracking-wider text-accent">Portability</span>
            <p className="mt-1 text-xs">The right to request a transfer of your data to another service provider.</p>
          </div>
        </div>
        <p className="text-xs">
          To exercise any of these rights, please contact us at the details provided in the{" "}
          <button
            type="button"
            onClick={() =>
              document
                .getElementById("contact-us")
                ?.scrollIntoView({ behavior: "smooth" })
            }
            className="text-accent underline underline-offset-4 font-medium cursor-pointer"
          >
            Contact Us
          </button>{" "}
          section below.
        </p>
      </div>
    ),
  },
  {
    id: "cookies",
    title: "8. Cookies",
    shortTitle: "Cookies",
    icon: Cookie,
    badge: "Preferences",
    content: (
      <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          We use cookies to enhance your shopping experience by remembering your preferences and tracking your cart.
        </p>
        <p>
          You can manage your cookie preferences through your browser settings, but disabling cookies may affect the functionality of certain features on our website (such as persistent shopping cart and secure session logins).
        </p>
      </div>
    ),
  },
  {
    id: "third-party-links",
    title: "9. Third-Party Links",
    shortTitle: "Third-Party Links",
    icon: ExternalLink,
    badge: "External Sites",
    content: (
      <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          Our website may contain links to third-party sites (e.g., payment gateways, shipping carriers, social platforms). We are not responsible for the privacy practices or content of these external websites.
        </p>
        <p className="text-xs">
          Please review their privacy policies before sharing any personal information when navigating away from our domain.
        </p>
      </div>
    ),
  },
  {
    id: "childrens-privacy",
    title: "10. Children's Privacy",
    shortTitle: "Children's Privacy",
    icon: Baby,
    badge: "Under 18 Policy",
    content: (
      <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          Our website is not intended for individuals under the age of 18. We do not knowingly collect personal data from children.
        </p>
        <p>
          If we learn that we have inadvertently collected such data without verified parental consent, we will take immediate steps to delete it promptly from our active databases.
        </p>
      </div>
    ),
  },
  {
    id: "changes-to-policy",
    title: "11. Changes to This Policy",
    shortTitle: "Changes to Policy",
    icon: FileEdit,
    badge: "Revisions",
    content: (
      <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          We may update this Privacy Policy to reflect changes in our e-commerce practices or legal obligations. Any updates will be posted directly on this page, and we encourage you to review it periodically.
        </p>
        <p className="text-xs">
          The &ldquo;Effective Date&rdquo; at the top of this document indicates when the policy was last officially updated.
        </p>
      </div>
    ),
  },
  {
    id: "contact-us",
    title: "12. Questions About This Privacy Policy?",
    shortTitle: "Contact Us",
    icon: Mail,
    badge: "Support Desk",
    content: (
      <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          If you have any questions or concerns about our Privacy Policy or data handling practices, please contact us via our official support channels:
        </p>
        <div className="mt-3 grid gap-3 rounded-xl border border-border bg-background p-4 sm:p-5">
          {supportChannels.map((channel) => {
            const ChannelIcon = channel.icon;
            return (
              <div key={channel.id} className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
                  <ChannelIcon size={16} />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {channel.label}
                  </p>
                  {channel.href ? (
                    <a
                      href={channel.href}
                      className={`text-sm font-semibold text-accent hover:underline ${
                        channel.breakAll ? "break-all" : ""
                      }`}
                    >
                      {channel.value}
                    </a>
                  ) : (
                    <p className="text-xs text-foreground font-medium">
                      {channel.value}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    ),
  },
  ];
}

export function PrivacyContent() {
  const { settings } = useSiteSettings();
  const sections = useMemo(() => getPrivacySections(settings), [settings]);

  return (
    <LegalPolicyLayout
      sections={sections}
      metaIcon={ShieldCheck}
      navSubtitle="Quick Navigation"
      helpHeading="Need Privacy Assistance?"
      helpDescription="Our data protection team is available to assist you."
      footerPrompt="Have specific questions about our data collection or privacy practices?"
    />
  );
}
