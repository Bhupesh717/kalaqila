"use client";

import { useEffect, useState, type ComponentType, type MouseEvent, type ReactNode } from "react";
import Link from "next/link";
import { ChevronRight, List, Mail } from "lucide-react";
import { useSiteSettings } from "@/components/providers/site-settings-provider";

export interface PolicySectionItem {
  id: string;
  title: string;
  shortTitle: string;
  icon: ComponentType<{ size?: number; className?: string }>;
  badge?: string;
  content: ReactNode;
}

function PolicyNavLinks({
  sections,
  variant,
  activeSection,
  onSelect,
}: {
  sections: PolicySectionItem[];
  variant: "sidebar" | "mobile";
  activeSection: string;
  onSelect: (e: MouseEvent<HTMLAnchorElement>, id: string) => void;
}) {
  return (
    <>
      {sections.map((sec) => {
        const isActive = activeSection === sec.id;
        if (variant === "mobile") {
          return (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              onClick={(e) => onSelect(e, sec.id)}
              className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                isActive
                  ? "bg-accent text-white shadow-sm"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {sec.shortTitle}
            </a>
          );
        }

        return (
          <a
            key={sec.id}
            href={`#${sec.id}`}
            onClick={(e) => onSelect(e, sec.id)}
            className={`group flex items-center justify-between rounded-lg px-3 py-2 transition-colors ${
              isActive
                ? "bg-accent/10 font-semibold text-accent"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            }`}
          >
            <span className="truncate">{sec.title}</span>
            <ChevronRight
              size={13}
              className={`shrink-0 transition-transform ${
                isActive
                  ? "translate-x-0.5 text-accent opacity-100"
                  : "opacity-0 group-hover:opacity-60"
              }`}
            />
          </a>
        );
      })}
    </>
  );
}

function PolicyTocSidebar({
  sections,
  activeSection,
  navSubtitle,
  helpHeading,
  helpDescription,
  onSelect,
}: {
  sections: PolicySectionItem[];
  activeSection: string;
  navSubtitle: string;
  helpHeading: string;
  helpDescription: string;
  onSelect: (e: MouseEvent<HTMLAnchorElement>, id: string) => void;
}) {
  const { settings } = useSiteSettings();
  const email = settings.support_email || "hello@kiddiequick.in";

  return (
    <aside className="sticky top-24 z-10 hidden lg:col-span-4 lg:block">
      <div className="flex max-h-[calc(100vh-7.5rem)] flex-col rounded-2xl border border-border bg-card p-5 shadow-sm">
        <div className="flex items-center gap-2.5 border-b border-border pb-3">
          <span className="flex size-7 items-center justify-center rounded-md bg-accent/10 text-accent">
            <List size={16} />
          </span>
          <div>
            <h3 className="font-serif text-sm font-bold text-primary">Table of Contents</h3>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              {navSubtitle}
            </p>
          </div>
        </div>

        <nav className="mt-3 flex-1 space-y-1 overflow-y-auto pr-1 text-xs">
          <PolicyNavLinks
            sections={sections}
            variant="sidebar"
            activeSection={activeSection}
            onSelect={onSelect}
          />
        </nav>

        <div className="mt-4 border-t border-border/80 pt-3">
          <div className="rounded-xl bg-secondary/60 p-3 text-[11px]">
            <p className="font-semibold text-primary">{helpHeading}</p>
            <p className="mt-0.5 text-[10px] text-muted-foreground">{helpDescription}</p>
            <a
              href={`mailto:${email}`}
              className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-accent hover:underline"
            >
              <Mail size={12} />
              <span>{email}</span>
            </a>
          </div>
        </div>
      </div>
    </aside>
  );
}

function PolicyArticleCard({
  sec,
  isActive,
}: {
  sec: PolicySectionItem;
  isActive: boolean;
}) {
  const Icon = sec.icon;
  return (
    <article
      id={sec.id}
      className={`scroll-mt-28 rounded-2xl border p-6 transition-all duration-300 sm:p-7 ${
        isActive
          ? "border-accent/40 bg-card shadow-sm ring-1 ring-accent/20"
          : "border-border bg-card/60"
      }`}
    >
      <div className="mb-4 flex items-start justify-between gap-3 border-b border-border/60 pb-3.5">
        <div className="flex items-center gap-3">
          <span
            className={`flex size-9 items-center justify-center rounded-xl transition-colors ${
              isActive ? "bg-accent text-white shadow-sm" : "bg-accent/10 text-accent"
            }`}
          >
            <Icon size={18} />
          </span>
          <h2 className="font-serif text-xl font-bold text-primary sm:text-2xl">{sec.title}</h2>
        </div>
        {sec.badge && (
          <span className="hidden rounded-full bg-secondary px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground sm:inline-block">
            {sec.badge}
          </span>
        )}
      </div>

      {sec.content}
    </article>
  );
}

/** Shared sticky-TOC document layout used by Privacy Policy and Terms & Conditions pages. */
export function LegalPolicyLayout({
  sections,
  metaIcon: MetaIcon,
  navSubtitle,
  helpHeading,
  helpDescription,
  footerPrompt,
}: {
  sections: PolicySectionItem[];
  metaIcon: ComponentType<{ size?: number; className?: string }>;
  navSubtitle: string;
  helpHeading: string;
  helpDescription: string;
  footerPrompt: string;
}) {
  const [activeSection, setActiveSection] = useState<string>(sections[0]?.id ?? "introduction");

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 180;
      for (const section of sections) {
        const el = document.getElementById(section.id);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(section.id);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [sections]);

  const scrollToSection = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      const headerOffset = 100;
      const elementPosition = el.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
      setActiveSection(id);
      window.history.replaceState(null, "", `#${id}`);
    }
  };

  return (
    <div className="container mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <MetaIcon size={16} className="text-accent" />
          <span>Effective Date: 1 January 2026</span>
        </div>
        <span>Last Updated: November 2026</span>
      </div>

      <div className="items-start lg:grid lg:grid-cols-12 lg:gap-8">
        <PolicyTocSidebar
          sections={sections}
          activeSection={activeSection}
          navSubtitle={navSubtitle}
          helpHeading={helpHeading}
          helpDescription={helpDescription}
          onSelect={scrollToSection}
        />

        <div className="scrollbar-none sticky top-16 z-20 -mx-4 mb-6 flex gap-2 overflow-x-auto border-b border-border bg-background/95 px-4 py-2 backdrop-blur lg:hidden">
          <PolicyNavLinks
            sections={sections}
            variant="mobile"
            activeSection={activeSection}
            onSelect={scrollToSection}
          />
        </div>

        <div className="space-y-6 lg:col-span-8">
          {sections.map((sec) => (
            <PolicyArticleCard key={sec.id} sec={sec} isActive={activeSection === sec.id} />
          ))}

          <div className="mt-10 rounded-2xl border border-border bg-secondary/40 p-6 text-center text-xs text-muted-foreground">
            <p>
              {footerPrompt}{" "}
              <Link
                href="/contact"
                className="font-semibold text-accent underline underline-offset-4 hover:text-accent/90"
              >
                Contact our concierge team
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
