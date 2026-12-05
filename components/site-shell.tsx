"use client";

import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useRef, type FormEvent } from "react";
import { Menu, X } from "lucide-react";
import type { StoreCategory } from "@/src/lib/store/catalog";
import type { MasterItem } from "@/src/lib/store/masters";
import { useCart } from "@/components/storefront/cart-provider";
import { storefrontApiService } from "@/src/lib/api/services/storefront-service";
import subHeaderBg from "@/public/sub-header.png";
import { SiteHeaderUserMenu } from "@/components/storefront/layout/site-header-user-menu";
import { SiteHeaderMegaMenu } from "@/components/storefront/layout/site-header-mega-menu";
import { SiteHeaderMobileDrawer } from "@/components/storefront/layout/site-header-mobile-drawer";
import { SiteFooterColumns } from "@/components/storefront/layout/site-footer-columns";
import {
  SiteHeaderBrand,
  SiteHeaderDesktopNav,
  SiteHeaderQuickIcons,
  SiteHeaderSearchBar,
} from "@/components/storefront/layout/site-header-parts";
import { useHeaderData } from "@/src/lib/hooks/use-header-data";
import { useSiteSettings } from "@/components/providers/site-settings-provider";

export function SiteHeader({
  initialCategories,
  initialSubcategories,
}: {
  initialCategories?: StoreCategory[];
  initialSubcategories?: MasterItem[];
} = {}) {
  const pathname = usePathname();
  const router = useRouter();
  const { count, wishlistCount, openCart } = useCart();
  const { navGroups, customer, customerLoggedIn, handleLogout } =
    useHeaderData(initialCategories, initialSubcategories);
  const { settings } = useSiteSettings();

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [collectionMenuOpen, setCollectionMenuOpen] = useState(false);
  const [mobileCollectionOpen, setMobileCollectionOpen] = useState(false);
  const [mobileActiveCategory, setMobileActiveCategory] = useState<
    string | null
  >(null);
  const [bannerVisible, setBannerVisible] = useState(true);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isHome = pathname === "/";

  const flyoutTimerRef = useRef<NodeJS.Timeout | null>(null);
  const userMenuRef = useRef<HTMLDivElement | null>(null);
  const userMenuTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!isHome) {
      setScrolled(false);
      return;
    }
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome]);

  useEffect(() => {
    const onOutside = (event: MouseEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setUserDropdownOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setSearchOpen(false);
        setCollectionMenuOpen(false);
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setCollectionMenuOpen(false);
    setUserDropdownOpen(false);
  }, [pathname]);

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    router.push(
      trimmed ? `/collection?q=${encodeURIComponent(trimmed)}` : "/collection",
    );
  }

  const handleCollectionEnter = () => {
    if (flyoutTimerRef.current) clearTimeout(flyoutTimerRef.current);
    setCollectionMenuOpen(true);
  };

  const handleCollectionLeave = () => {
    flyoutTimerRef.current = setTimeout(
      () => setCollectionMenuOpen(false),
      200,
    );
  };

  const handleUserLogout = async () => {
    setUserDropdownOpen(false);
    await handleLogout();
  };

  const isTransparentHomeHeader =
    isHome && !scrolled && !collectionMenuOpen && !searchOpen && !menuOpen;

  const headerClassName = isHome
    ? `relative w-full transition-colors duration-300 ${
        isTransparentHomeHeader
          ? "border-b border-transparent bg-gradient-to-b from-white/55 via-white/20 to-transparent"
          : "border-b border-border bg-background/95 backdrop-blur shadow-xs"
      }`
    : "sticky top-0 z-30 w-full border-b border-border bg-background/95 backdrop-blur";

  const headerElement = (
    <header className={headerClassName}>
      <div className="container mx-auto flex items-center justify-between gap-2 px-3 py-2 sm:gap-4 sm:px-6 sm:py-3 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <div className="flex items-center justify-start">
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="p-1.5 lg:hidden text-foreground -ml-1"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <SiteHeaderDesktopNav
            pathname={pathname}
            collectionMenuOpen={collectionMenuOpen}
            onCollectionEnter={handleCollectionEnter}
            onCollectionLeave={handleCollectionLeave}
          />
        </div>

        <div className="flex justify-center">
          <SiteHeaderBrand />
        </div>

        <div className="flex items-center justify-end gap-2 sm:gap-3">
          <SiteHeaderQuickIcons
            searchOpen={searchOpen}
            wishlistCount={wishlistCount}
            cartCount={count}
            onToggleSearch={() => setSearchOpen((open) => !open)}
            onOpenCart={openCart}
          />
          <SiteHeaderUserMenu
            customerLoggedIn={customerLoggedIn}
            customer={customer}
            userDropdownOpen={userDropdownOpen}
            userMenuRef={userMenuRef}
            onOpenChange={setUserDropdownOpen}
            onMouseEnter={() => {
              if (userMenuTimeoutRef.current)
                clearTimeout(userMenuTimeoutRef.current);
              setUserDropdownOpen(true);
            }}
            onMouseLeave={() => {
              userMenuTimeoutRef.current = setTimeout(
                () => setUserDropdownOpen(false),
                220,
              );
            }}
            onLogout={handleUserLogout}
          />
        </div>
      </div>

      <SiteHeaderMegaMenu
        open={collectionMenuOpen}
        navGroups={navGroups}
        onClose={() => setCollectionMenuOpen(false)}
        onMouseEnter={handleCollectionEnter}
        onMouseLeave={handleCollectionLeave}
      />

      {searchOpen && (
        <SiteHeaderSearchBar
          searchQuery={searchQuery}
          onQueryChange={setSearchQuery}
          onSubmit={handleSearchSubmit}
          onClose={() => setSearchOpen(false)}
        />
      )}

      <SiteHeaderMobileDrawer
        open={menuOpen}
        customerLoggedIn={customerLoggedIn}
        customer={customer}
        navGroups={navGroups}
        wishlistCount={wishlistCount}
        mobileCollectionOpen={mobileCollectionOpen}
        mobileActiveCategory={mobileActiveCategory}
        onToggleCollection={() => setMobileCollectionOpen((p) => !p)}
        onSelectCategory={setMobileActiveCategory}
        onClose={() => setMenuOpen(false)}
        onLogout={handleUserLogout}
      />
    </header>
  );

  return (
    <>
      {bannerVisible && (
        <div className="relative bg-primary px-8 py-1.5 text-center text-[10px] font-medium tracking-[0.16em] text-primary-foreground">
          <span>
            {settings.announcement_text ||
              `${settings.brand_name} · Textile, Handicraft, E-Commerce, Export & IT · Free Shipping above ₹${Number(settings.free_shipping_threshold).toLocaleString("en-IN")}`}
          </span>
          <button
            type="button"
            onClick={() => setBannerVisible(false)}
            aria-label="Dismiss announcement"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-primary-foreground/75 transition hover:text-primary-foreground cursor-pointer"
          >
            <X size={13} />
          </button>
        </div>
      )}

      {isHome ? (
        <div className="sticky top-0 z-30 h-0 overflow-visible">
          {headerElement}
        </div>
      ) : (
        headerElement
      )}
    </>
  );
}

export function PageIntro({
  eyebrow,
  title,
  copy,
}: {
  eyebrow: string;
  title: string;
  copy: string;
}) {
  return (
    <section className="relative overflow-hidden border-b border-border bg-background px-4 py-12 text-center sm:px-6 sm:py-16">
      <Image
        src={subHeaderBg}
        alt=""
        fill
        priority
        placeholder="blur"
        sizes="100vw"
        className="object-cover object-center"
      />
      <div className="relative z-10 container mx-auto">
        <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-accent">
          {eyebrow}
        </p>
        <h1 className="max-w-4xl mx-auto mt-3 font-serif text-4xl text-primary sm:text-6xl">
          {title}
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-foreground/80">
          {copy}
        </p>
      </div>
    </section>
  );
}

export function SiteFooter() {
  const [categoryList, setCategoryList] = useState<StoreCategory[]>([]);

  useEffect(() => {
    let active = true;
    storefrontApiService
      .getCategories()
      .then((cats) => {
        if (active && cats.length > 0) setCategoryList(cats);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <footer className="border-t border-white/10 bg-primary text-primary-foreground">
      <SiteFooterColumns categoryList={categoryList} />
    </footer>
  );
}
