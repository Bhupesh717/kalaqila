"use client";

import { useEffect, useRef, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, Heart, Search, ShoppingBag, X } from "lucide-react";
import { useSiteSettings } from "@/components/providers/site-settings-provider";

export function SiteHeaderBrand() {
  const { settings } = useSiteSettings();
  return (
    <Link
      href="/"
      className="inline-flex shrink-0 items-center gap-1.5 sm:gap-2.5"
      aria-label={`${settings.brand_name || "KiddieQuick"} home`}
    >
      <Image
        src="/logo.png"
        alt="Logo"
        width={619}
        height={624}
        priority
        className="size-7 sm:size-9 md:size-10 object-contain shrink-0"
      />
      <div className="flex flex-col items-start">
        <div className="flex items-center gap-1">
          <Image
            src="/KiddieQuick-Logo.svg"
            alt={settings.brand_name || "KiddieQuick"}
            width={704}
            height={121}
            priority
            className="h-[17px] sm:h-6 md:h-[28px] w-auto object-contain"
          />
        </div>
        <span className="text-[7.5px] sm:text-[9px] font-medium uppercase tracking-[0.12em] sm:tracking-[0.18em] text-muted-foreground leading-none mt-0.5">
          {settings.tagline || "Kids · Men · Women Wear"}
        </span>
      </div>
    </Link>
  );
}

const STATIC_NAV_LINKS = [
  { href: "/about", label: "Our Story", match: (p: string) => p === "/about" },
  {
    href: "/blog",
    label: "Blog",
    match: (p: string) => p === "/blog" || p.startsWith("/blog/"),
  },
  { href: "/contact", label: "Contact", match: (p: string) => p === "/contact" },
];

export function SiteHeaderDesktopNav({
  pathname,
  collectionMenuOpen,
  onCollectionEnter,
  onCollectionLeave,
}: {
  pathname: string;
  collectionMenuOpen: boolean;
  onCollectionEnter: () => void;
  onCollectionLeave: () => void;
}) {
  const collectionActive =
    collectionMenuOpen || pathname === "/collection" || pathname.startsWith("/categories/");

  return (
    <nav
      aria-label="Main navigation"
      className="hidden items-center gap-6 text-[11px] font-medium uppercase tracking-[0.16em] lg:flex"
    >
      <div onMouseEnter={onCollectionEnter} onMouseLeave={onCollectionLeave}>
        <Link
          href="/collection"
          className={`inline-flex items-center gap-1.5 py-2 text-foreground/90 transition hover:text-accent ${
            collectionActive ? "font-semibold text-accent" : ""
          }`}
        >
          <span>Collection</span>
          <ChevronDown
            size={13}
            className={`transition-transform duration-200 ${
              collectionMenuOpen ? "rotate-180 text-accent" : "text-muted-foreground"
            }`}
          />
        </Link>
      </div>
      {STATIC_NAV_LINKS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={
            item.match(pathname)
              ? "py-2 font-semibold text-accent"
              : "py-2 text-foreground/90 transition hover:text-accent"
          }
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

export function SiteHeaderQuickIcons({
  searchOpen,
  wishlistCount,
  cartCount,
  onToggleSearch,
  onOpenCart,
}: {
  searchOpen: boolean;
  wishlistCount: number;
  cartCount: number;
  onToggleSearch: () => void;
  onOpenCart: () => void;
}) {
  return (
    <>
      <button
        type="button"
        onClick={onToggleSearch}
        aria-label={searchOpen ? "Close search" : "Search collection"}
        aria-expanded={searchOpen}
        className="p-1 text-foreground transition hover:text-accent"
      >
        <Search size={18} />
      </button>
      <Link
        href="/collection?wishlist=1"
        aria-label={`View wishlist, ${wishlistCount} saved items`}
        className="relative hidden p-1 text-foreground transition hover:text-accent sm:block"
      >
        <Heart size={18} />
        {wishlistCount > 0 && (
          <span className="absolute -right-2 -top-2 flex size-4 items-center justify-center rounded-full bg-primary text-[9px] text-primary-foreground">
            {wishlistCount}
          </span>
        )}
      </Link>
      <button
        type="button"
        onClick={onOpenCart}
        aria-label={`Open shopping bag, ${cartCount} items`}
        className="relative p-1 text-foreground transition hover:text-accent"
      >
        <ShoppingBag size={19} />
        {cartCount > 0 && (
          <span className="absolute -right-2 -top-2 flex size-4 items-center justify-center rounded-full bg-accent text-[9px] text-white">
            {cartCount}
          </span>
        )}
      </button>
    </>
  );
}

export function SiteHeaderSearchBar({
  searchQuery,
  onQueryChange,
  onSubmit,
  onClose,
}: {
  searchQuery: string;
  onQueryChange: (val: string) => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  onClose: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <div className="border-t border-border bg-popover px-4 py-3 sm:px-6">
      <form onSubmit={onSubmit} className="container mx-auto flex items-center gap-3">
        <Search size={16} className="shrink-0 text-muted-foreground" />
        <input
          ref={inputRef}
          type="search"
          value={searchQuery}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search kids t-shirts, dresses, shirts, kurtis, tops..."
          aria-label="Search collection"
          className="w-full bg-transparent py-1 text-sm text-foreground outline-none placeholder:text-muted-foreground/70"
        />
        <button
          type="submit"
          className="rounded-lg bg-primary px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary-foreground transition hover:opacity-90"
        >
          Search
        </button>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close search bar"
          className="p-1 text-muted-foreground hover:text-primary"
        >
          <X size={16} />
        </button>
      </form>
    </div>
  );
}
