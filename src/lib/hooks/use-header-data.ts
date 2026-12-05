import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { StoreCategory } from "@/src/lib/store/catalog";
import type { MasterItem } from "@/src/lib/store/masters";
import {
  clearCustomerUser,
  fetchCustomerSession,
  getCustomerUser,
  setCustomerUser,
  customerLogout,
  type CustomerUser,
} from "@/src/lib/api/customer-auth";
import { storefrontApiService } from "@/src/lib/api/services/storefront-service";
import type { NavGroup } from "@/components/storefront/layout/nav-types";

export function useHeaderData(
  initialCategories?: StoreCategory[],
  initialSubcategories?: MasterItem[],
) {
  const pathname = usePathname();
  const router = useRouter();
  const [categoryList, setCategoryList] = useState<StoreCategory[]>(
    () => initialCategories ?? [],
  );
  const [subCategoryList, setSubCategoryList] = useState<MasterItem[]>(
    () => initialSubcategories ?? [],
  );
  const [customer, setCustomer] = useState<CustomerUser | null>(null);
  const [customerLoggedIn, setCustomerLoggedIn] = useState(false);

  const hasInitialNavData =
    Boolean(initialCategories && initialCategories.length > 0) ||
    Boolean(initialSubcategories && initialSubcategories.length > 0);

  useEffect(() => {
    let active = true;
    let isFetching = false;

    function syncCustomer() {
      const cached = getCustomerUser();
      if (cached && active) {
        setCustomer(cached);
        setCustomerLoggedIn(true);
      }

      if (isFetching) return;
      isFetching = true;

      fetchCustomerSession()
        .then((res) => {
          if (!active) return;
          if (!res.authenticated || !res.user) {
            clearCustomerUser(false);
            setCustomer(null);
            setCustomerLoggedIn(false);
            return;
          }
          setCustomer(res.user);
          setCustomerLoggedIn(true);
          setCustomerUser(res.user, false);
        })
        .catch(() => {})
        .finally(() => {
          isFetching = false;
        });
    }

    syncCustomer();
    window.addEventListener("kalaqila_customer_auth_changed", syncCustomer);
    window.addEventListener("storage", syncCustomer);

    return () => {
      active = false;
      window.removeEventListener(
        "kalaqila_customer_auth_changed",
        syncCustomer,
      );
      window.removeEventListener("storage", syncCustomer);
    };
  }, []);

  useEffect(() => {
    if (hasInitialNavData) return;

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
  }, [hasInitialNavData]);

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
