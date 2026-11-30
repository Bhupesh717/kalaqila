"use client";

import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  LogOut,
  ShoppingBag,
  Truck,
  User,
} from "lucide-react";
import type { CustomerUser } from "@/src/lib/api/customer-auth";
import type { NavGroup } from "@/components/storefront/layout/nav-types";
import { useSiteSettings } from "@/components/providers/site-settings-provider";

type SiteHeaderMobileDrawerProps = {
  open: boolean;
  customerLoggedIn: boolean;
  customer: CustomerUser | null;
  navGroups: NavGroup[];
  wishlistCount: number;
  mobileCollectionOpen: boolean;
  mobileActiveCategory: string | null;
  onToggleCollection: () => void;
  onSelectCategory: (slug: string | null) => void;
  onClose: () => void;
  onLogout: () => void;
};

export function SiteHeaderMobileDrawer({
  open,
  customerLoggedIn,
  customer,
  navGroups,
  wishlistCount,
  mobileCollectionOpen,
  mobileActiveCategory,
  onToggleCollection,
  onSelectCategory,
  onClose,
  onLogout,
}: SiteHeaderMobileDrawerProps) {
  const { settings } = useSiteSettings();
  if (!open) return null;

  return (
    <nav
      aria-label="Mobile navigation"
      className="absolute inset-x-0 top-full flex max-h-[85vh] flex-col gap-1 overflow-auto rounded-b-2xl border-b border-border bg-background p-5 text-xs uppercase tracking-[0.14em] shadow-xl lg:hidden"
    >
      <div className="border-b border-border pb-3.5 mb-1 normal-case">
        {customerLoggedIn ? (
          <div className="space-y-2.5">
            <div className="flex items-center gap-3 rounded-lg bg-secondary/70 p-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-bold text-white shadow-sm">
                {customer?.name
                  ? customer.name.trim().charAt(0).toUpperCase()
                  : "K"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-primary">
                  {customer?.name || "Customer Account"}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {customer?.email}
                </p>
                <span className="mt-0.5 inline-block text-[9px] font-semibold text-emerald-700">
                  ● Active Customer
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1.5 pt-0.5">
              <Link
                href="/account?tab=profile"
                onClick={onClose}
                className="flex flex-col items-center gap-1.5 rounded-lg border border-border bg-card p-2 text-center text-xs font-medium text-foreground transition hover:border-accent hover:text-accent"
              >
                <User size={16} className="text-accent" />
                <span className="text-[11px]">Profile</span>
              </Link>
              <Link
                href="/account?tab=orders"
                onClick={onClose}
                className="flex flex-col items-center gap-1.5 rounded-lg border border-border bg-card p-2 text-center text-xs font-medium text-foreground transition hover:border-accent hover:text-accent"
              >
                <ShoppingBag size={16} className="text-accent" />
                <span className="text-[11px]">Orders</span>
              </Link>
              <Link
                href="/account?tab=track"
                onClick={onClose}
                className="flex flex-col items-center gap-1.5 rounded-lg border border-border bg-card p-2 text-center text-xs font-medium text-foreground transition hover:border-accent hover:text-accent"
              >
                <Truck size={16} className="text-accent" />
                <span className="text-[11px]">Track</span>
              </Link>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onLogout();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50/50 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
            >
              <LogOut size={14} />
              <span>Sign Out</span>
            </button>
          </div>
        ) : (
          <Link
            href="/login"
            onClick={onClose}
            className="flex items-center justify-between rounded-lg bg-accent/10 px-3 py-2.5 text-xs font-bold text-accent"
          >
            <span className="flex items-center gap-2">
              <User size={16} /> Sign In to {settings.brand_name || "KiddieQuick"}
            </span>
            <ArrowRight size={14} />
          </Link>
        )}
      </div>

      <div className="border-b border-border pb-2">
        <button
          type="button"
          onClick={onToggleCollection}
          className="flex w-full items-center justify-between py-2.5 font-bold text-accent"
        >
          <span>Collection / Categories</span>
          <ChevronDown
            size={15}
            className={`transition-transform duration-200 ${mobileCollectionOpen ? "rotate-180" : ""}`}
          />
        </button>

        {mobileCollectionOpen && (
          <div className="ml-2 mt-1 space-y-3 border-l-2 border-accent/30 pl-3 pt-1">
            <Link
              href="/collection"
              onClick={onClose}
              className="block text-xs font-semibold text-accent"
            >
              Shop All Products →
            </Link>

            {navGroups.map((group) => {
              const isCatOpen = mobileActiveCategory === group.categorySlug;
              return (
                <div key={group.categorySlug} className="space-y-1">
                  <div className="flex items-center justify-between py-1">
                    <Link
                      href={group.path}
                      onClick={onClose}
                      className="font-medium text-primary hover:text-accent"
                    >
                      {group.title}
                    </Link>
                    {group.subcategories.length > 0 && (
                      <button
                        type="button"
                        aria-label={`Toggle ${group.title} subcategories`}
                        onClick={() =>
                          onSelectCategory(isCatOpen ? null : group.categorySlug)
                        }
                        className="p-1 text-muted-foreground"
                      >
                        <ChevronDown
                          size={12}
                          className={`transition-transform ${isCatOpen ? "rotate-180 text-accent" : ""}`}
                        />
                      </button>
                    )}
                  </div>

                  {isCatOpen && group.subcategories.length > 0 && (
                    <div className="ml-3 space-y-1.5 border-l border-input pl-2.5">
                      {group.subcategories.map((sub) => (
                        <Link
                          key={sub.slug}
                          href={`/collection?category=${sub.categorySlug}&subcategory=${sub.slug}`}
                          onClick={onClose}
                          className="block text-[11px] normal-case text-muted-foreground hover:text-accent"
                        >
                          {sub.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Link href="/collection?wishlist=1" onClick={onClose} className="py-2 text-primary hover:text-accent">
        Wishlist ({wishlistCount})
      </Link>
      <Link href="/about" onClick={onClose} className="py-2 text-primary hover:text-accent">
        Our Story
      </Link>
      <Link href="/blog" onClick={onClose} className="py-2 text-primary hover:text-accent">
        Blog
      </Link>
      <Link href="/shipping" onClick={onClose} className="py-2 text-primary hover:text-accent">
        Shipping &amp; Returns
      </Link>
      <Link href="/faq" onClick={onClose} className="py-2 text-primary hover:text-accent">
        FAQ
      </Link>
      <Link href="/contact" onClick={onClose} className="py-2 text-primary hover:text-accent">
        Contact
      </Link>
      <div className="mt-4 border-t border-border pt-4">
        <Link
          href="/admin/login"
          onClick={onClose}
          className="text-[10px] text-muted-foreground hover:text-accent"
        >
          Admin Portal
        </Link>
      </div>
    </nav>
  );
}
