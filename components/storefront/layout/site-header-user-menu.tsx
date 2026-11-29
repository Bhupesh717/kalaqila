"use client";

import Link from "next/link";
import { LogOut, ShoppingBag, Truck, User } from "lucide-react";
import type { CustomerUser } from "@/src/lib/api/customer-auth";
import type { RefObject } from "react";

type SiteHeaderUserMenuProps = {
  customerLoggedIn: boolean;
  customer: CustomerUser | null;
  userDropdownOpen: boolean;
  userMenuRef: RefObject<HTMLDivElement | null>;
  onOpenChange: (open: boolean) => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onLogout: () => void;
};

export function SiteHeaderUserMenu({
  customerLoggedIn,
  customer,
  userDropdownOpen,
  userMenuRef,
  onOpenChange,
  onMouseEnter,
  onMouseLeave,
  onLogout,
}: SiteHeaderUserMenuProps) {
  if (!customerLoggedIn) {
    return (
      <Link
        href="/login"
        aria-label="Account sign in"
        title="Sign in"
        className="p-1 text-foreground transition hover:text-accent"
      >
        <User size={19} />
      </Link>
    );
  }

  return (
    <div
      ref={userMenuRef}
      className="relative"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <button
        type="button"
        onClick={() => onOpenChange(!userDropdownOpen)}
        aria-expanded={userDropdownOpen}
        aria-haspopup="menu"
        title={customer?.name ? `${customer.name} (Account)` : "My Account"}
        className="relative flex size-8 items-center justify-center rounded-full border border-border bg-secondary/80 text-foreground transition hover:border-accent hover:text-accent focus:outline-none"
      >
        {customer?.name ? (
          <span className="text-xs font-bold uppercase text-accent">
            {customer.name.trim().charAt(0)}
          </span>
        ) : (
          <User size={17} />
        )}
        <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-background bg-emerald-500" />
      </button>

      {userDropdownOpen && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-2 w-72 rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-2xl animate-in fade-in slide-in-from-top-1 z-50"
        >
          <div className="flex items-center gap-3 border-b border-border/80 px-3 py-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-bold text-white shadow-sm">
              {customer?.name ? customer.name.trim().charAt(0).toUpperCase() : "K"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-primary">
                {customer?.name || "Customer Account"}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {customer?.email || "Signed In"}
              </p>
              <span className="mt-1 inline-flex items-center gap-1 rounded bg-emerald-50 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-700">
                <span className="size-1.5 rounded-full bg-emerald-500" /> Verified Customer
              </span>
            </div>
          </div>

          <div className="py-1.5 space-y-0.5">
            <Link
              href="/account?tab=profile"
              onClick={() => onOpenChange(false)}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-foreground transition hover:bg-secondary hover:text-accent"
            >
              <User size={15} className="text-muted-foreground shrink-0" />
              <div className="flex flex-col text-left">
                <span className="font-semibold text-primary">My Profile</span>
                <span className="text-[10px] text-muted-foreground">
                  Personal info &amp; addresses
                </span>
              </div>
            </Link>

            <Link
              href="/account?tab=orders"
              onClick={() => onOpenChange(false)}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-foreground transition hover:bg-secondary hover:text-accent"
            >
              <ShoppingBag size={15} className="text-muted-foreground shrink-0" />
              <div className="flex flex-col text-left">
                <span className="font-semibold text-primary">My Orders</span>
                <span className="text-[10px] text-muted-foreground">
                  Order history &amp; receipts
                </span>
              </div>
            </Link>

            <Link
              href="/account?tab=track"
              onClick={() => onOpenChange(false)}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-foreground transition hover:bg-secondary hover:text-accent"
            >
              <Truck size={15} className="text-muted-foreground shrink-0" />
              <div className="flex flex-col text-left">
                <span className="font-semibold text-primary">Track Order</span>
                <span className="text-[10px] text-muted-foreground">
                  Live shipment timeline
                </span>
              </div>
            </Link>
          </div>

          <div className="border-t border-border/80 pt-1">
            <button
              type="button"
              onClick={onLogout}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 hover:text-red-700"
            >
              <LogOut size={15} className="shrink-0" />
              <span className="font-semibold">Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
