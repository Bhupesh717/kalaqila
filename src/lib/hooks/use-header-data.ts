import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { StoreCategory } from "@/src/lib/store/catalog";
import type { MasterItem } from "@/src/lib/store/masters";
import {
  getCustomerToken,
  getCustomerUser,
  setCustomerUser,
  customerLogout,
  type CustomerUser,
} from "@/src/lib/api/customer-auth";
import { accountApiService } from "@/src/lib/api/services/account-service";
import { storefrontApiService } from "@/src/lib/api/services/storefront-service";
import type { NavGroup } from "@/components/storefront/layout/nav-types";

export function useHeaderData() {
  const pathname = usePathname();
  const router = useRouter();
  const [categoryList, setCategoryList] = useState<StoreCategory[]>([]);
  const [subCategoryList, setSubCategoryList] = useState<MasterItem[]>([]);
  const [customer, setCustomer] = useState<CustomerUser | null>(null);
  const [customerLoggedIn, setCustomerLoggedIn] = useState(false);

  useEffect(() => {
    let active = true;
    let isFetching = false;

    function syncCustomer() {
      const token = getCustomerToken();
      if (!token) {
        setCustomer(null);
        setCustomerLoggedIn(false);
        return;
      }
      setCustomerLoggedIn(true);
      const cached = getCustomerUser();
      if (cached && active) setCustomer(cached);

      if (isFetching) return;
      isFetching = true;

      accountApiService
        .getProfile(token)
        .then((res) => {
          if (!active) return;
          if (res.unauthorized) {
            setCustomer(null);
            setCustomerLoggedIn(false);
            return;
          }
          if (res.user) {
            setCustomer(res.user);
            setCustomerUser(res.user, false);
          }
        })
        .catch(() => {})
        .finally(() => {
          isFetching = false;
        });
    }

    syncCustomer();
    window.addEventListener("kiddiequick_customer_auth_changed", syncCustomer);
    window.addEventListener("storage", syncCustomer);

    return () => {
      active = false;
      window.removeEventListener(
        "kiddiequick_customer_auth_changed",
        syncCustomer,
      );
      window.removeEventListener("storage", syncCustomer);
    };
  }, []);

  useEffect(() => {
    let active = true;
    storefrontApiService
      .getCategories()
      .then((cats) => {
        if (active && cats.length > 0) setCategoryList(cats);
      })
      .catch(() => {});

    storefrontApiService
      .getSubcategories()
      .then((subs) => {
        if (active && subs.length > 0) setSubCategoryList(subs);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const navGroups = useMemo<NavGroup[]>(() => {
    return categoryList.map((category) => ({
      title: category.name,
      categorySlug: category.slug,
      path: `/categories/${category.slug}`,
      subcategories: subCategoryList.filter(
        (sub) => sub.categorySlug === category.slug,
      ),
    }));
  }, [categoryList, subCategoryList]);

  async function handleLogout() {
    await customerLogout();
    setCustomer(null);
    setCustomerLoggedIn(false);
    if (pathname.startsWith("/account")) {
      router.push("/");
    }
  }

  return {
    categoryList,
    navGroups,
    customer,
    customerLoggedIn,
    handleLogout,
  };
}
