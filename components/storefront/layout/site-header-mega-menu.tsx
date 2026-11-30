"use client";

import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles, Truck } from "lucide-react";
import type { NavGroup } from "@/components/storefront/layout/nav-types";
import { useSiteSettings } from "@/components/providers/site-settings-provider";

export function SiteHeaderMegaMenu({
  open,
  navGroups,
  onClose,
  onMouseEnter,
  onMouseLeave,
}: {
  open: boolean;
  navGroups: NavGroup[];
  onClose: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}) {
  const { settings } = useSiteSettings();
  if (!open) return null;

  return (
    <div
      role="menu"
      className="absolute inset-x-0 top-full w-full max-w-full overflow-hidden rounded-b-2xl border-b border-border bg-popover shadow-2xl animate-in fade-in slide-in-from-top-1"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className="container mx-auto px-4 py-7 sm:px-6">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-accent">
              Explore by Category &amp; Style
            </p>
            <h3 className="font-serif text-lg text-primary">
              KiddieQuick Collections
            </h3>
          </div>
          <Link
            href="/collection"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-accent-foreground transition hover:bg-accent/90"
          >
            <span>Shop All Products</span>
            <ArrowRight size={12} />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5">
          {navGroups.map((group) => (
            <div key={group.categorySlug} className="space-y-3">
              <Link
                href={group.path}
                onClick={onClose}
                className="group block border-b border-border pb-1.5"
              >
                <span className="font-serif text-sm font-bold uppercase tracking-wider text-primary group-hover:text-accent">
                  {group.title}
                </span>
              </Link>

              {group.subcategories.length > 0 ? (
                <ul className="space-y-2">
                  {group.subcategories.map((sub) => (
                    <li key={sub.slug}>
                      <Link
                        href={`/collection?category=${sub.categorySlug}&subcategory=${sub.slug}`}
                        onClick={onClose}
                        className="text-xs text-foreground/80 transition-[color,transform] hover:translate-x-0.5 hover:font-medium hover:text-accent"
                      >
                        {sub.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[11px] text-muted-foreground">
                  Explore all items
                </p>
              )}

              <div>
                <Link
                  href={group.path}
                  onClick={onClose}
                  className="inline-block text-[10px] font-semibold uppercase tracking-wider text-accent hover:underline"
                >
                  All {group.title} →
                </Link>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Sparkles size={14} className="text-accent" />
            Bio-washed, Skin-friendly Cotton &amp; Linens
          </span>
          <span className="flex items-center gap-1.5">
            <Truck size={14} className="text-accent" />
            Free shipping across India on orders over Rs. {Number(settings.free_shipping_threshold || 1999).toLocaleString("en-IN")}
          </span>
          <span className="flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-accent" />
            100% Genuine {settings.brand_name || "KiddieQuick"} Brand Quality
          </span>
        </div>
      </div>
    </div>
  );
}
