import { useEffect, useState, useSyncExternalStore, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  getCustomerToken,
  getCustomerUser,
  setCustomerUser,
  customerLogout,
  getCustomerAuthHeaders,
  subscribeCustomerAuth,
  type CustomerUser,
} from "@/src/lib/api/customer-auth";
import {
  accountApiService,
  type AccountAddress,
  type AccountOrder,
} from "@/src/lib/api/services/account-service";
import type { NewAddressDraft } from "@/components/storefront/account/account-profile-tab";

export type AccountTabType = "profile" | "orders" | "track";

const EMPTY_ADDRESS: NewAddressDraft = {
  fullName: "",
  phone: "",
  addressLine: "",
  city: "",
  stateName: "Rajasthan",
  pincode: "",
};

const emptySubscribe = () => () => {};

export function useCustomerAccount() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialTab = (searchParams.get("tab") as AccountTabType) || "profile";
  const initialRef = searchParams.get("reference") || searchParams.get("order") || "";

  const isMounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const token = useSyncExternalStore(subscribeCustomerAuth, getCustomerToken, () => null);
  const [activeTab, setActiveTab] = useState<AccountTabType>(initialTab);

  const [user, setUser] = useState<CustomerUser | null>(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [addresses, setAddresses] = useState<AccountAddress[]>([]);
  const [loadingAddresses, setLoadingAddresses] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);
  const [newAddress, setNewAddress] = useState<NewAddressDraft>(EMPTY_ADDRESS);

  const [orders, setOrders] = useState<AccountOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  const [trackingReference, setTrackingReference] = useState(initialRef);
  const [trackingPhone, setTrackingPhone] = useState("");
  const [trackingResult, setTrackingResult] = useState<AccountOrder | null>(null);
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [trackingError, setTrackingError] = useState("");

  useEffect(() => {
    const tabFromUrl = searchParams.get("tab") as AccountTabType;
    if (tabFromUrl && (tabFromUrl === "profile" || tabFromUrl === "orders" || tabFromUrl === "track")) {
      setActiveTab(tabFromUrl);
    }
    const refFromUrl = searchParams.get("reference") || searchParams.get("order");
    if (refFromUrl) {
      setTrackingReference(refFromUrl);
      setActiveTab("track");
    }
  }, [searchParams]);

  useEffect(() => {
    const storedToken = getCustomerToken();
    if (!storedToken) return;
    let active = true;

    const cached = getCustomerUser();
    if (cached) {
      Promise.resolve().then(() => {
        if (!active) return;
        setUser(cached);
        setNameInput(cached.name || "");
        setPhoneInput(cached.phone || "");
      });
    }

    accountApiService
      .getProfile()
      .then((res) => {
        if (!active) return;
        if (res.unauthorized) {
          customerLogout();
          setUser(null);
          return;
        }
        if (res.user) {
          setUser(res.user);
          setCustomerUser(res.user, false);
          setNameInput(res.user.name || "");
          setPhoneInput(res.user.phone || "");
        }
      })
      .catch(() => {});

    accountApiService
      .getAddresses()
      .then((list) => {
        if (active) setAddresses(list);
      })
      .catch(() => {});

    accountApiService
      .getOrders()
      .then((list) => {
        if (active) setOrders(list);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!initialRef || initialTab !== "track") return;
    let active = true;

    accountApiService
      .trackOrder(initialRef)
      .then((order) => {
        if (active) setTrackingResult(order);
      })
      .catch((err) => {
        if (active) {
          setTrackingError(
            err instanceof Error
              ? err.message
              : "No matching order found. Please check your order reference number.",
          );
        }
      });

    return () => {
      active = false;
    };
  }, [initialRef, initialTab]);

  function refreshAddresses() {
    setLoadingAddresses(true);
    accountApiService
      .getAddresses()
      .then((list) => setAddresses(list))
      .catch(() => {})
      .finally(() => setLoadingAddresses(false));
  }

  function refreshOrders() {
    setLoadingOrders(true);
    accountApiService
      .getOrders()
      .then((list) => setOrders(list))
      .catch(() => {})
      .finally(() => setLoadingOrders(false));
  }

  async function handleProfileSave(e: FormEvent) {
    e.preventDefault();
    setProfileMessage(null);
    setSavingProfile(true);
    try {
      const res = await fetch("/api/users/me", {
        method: "PUT",
        headers: getCustomerAuthHeaders(),
        body: JSON.stringify({
          name: nameInput.trim(),
          phone: phoneInput.trim() || null,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => null);
        setProfileMessage({
          type: "error",
          text: err?.error?.message || "Failed to update profile. Please verify your phone number.",
        });
        return;
      }
      const data = await res.json().catch(() => null);
      if (!data?.success) {
        setProfileMessage({
          type: "error",
          text: data?.error?.message || "Failed to update profile. Please verify your phone number.",
        });
        return;
      }
      setUser(data.data);
      setCustomerUser(data.data);
      setEditingProfile(false);
      setProfileMessage({ type: "success", text: "Profile details updated successfully!" });
      setTimeout(() => setProfileMessage(null), 4000);
    } catch {
      setProfileMessage({ type: "error", text: "Unable to connect to server. Please try again." });
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleAddressSave(e: FormEvent) {
    e.preventDefault();
    setSavingAddress(true);
    try {
      const res = await fetch("/api/users/me/addresses", {
        method: "POST",
        headers: getCustomerAuthHeaders(),
        body: JSON.stringify({ ...newAddress, isDefault: addresses.length === 0 }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => null);
        alert(
          err?.error?.message || "Please enter valid address details (10-digit phone, 6-digit PIN).",
        );
        return;
      }
      const data = await res.json().catch(() => null);
      if (!data?.success) {
        alert(
          data?.error?.message || "Please enter valid address details (10-digit phone, 6-digit PIN).",
        );
        return;
      }
      setShowAddressForm(false);
      setNewAddress(EMPTY_ADDRESS);
      refreshAddresses();
    } catch {
      alert("Could not save address. Please try again.");
    } finally {
      setSavingAddress(false);
    }
  }

  async function performTracking(refToTrack?: string) {
    const targetRef = (refToTrack || trackingReference).trim();
    if (!targetRef) {
      setTrackingError("Please enter your Order Reference or ID (e.g. #KQ-10023).");
      return;
    }

    setTrackingLoading(true);
    setTrackingError("");
    setTrackingResult(null);
    try {
      const order = await accountApiService.trackOrder(
        targetRef,
        refToTrack ? undefined : trackingPhone,
      );
      setTrackingResult(order);
    } catch (err) {
      setTrackingError(
        err instanceof Error
          ? err.message
          : "No matching order found. Please check your order reference number.",
      );
    } finally {
      setTrackingLoading(false);
    }
  }

  async function handleSignOut() {
    await customerLogout();
    router.push("/");
  }

  function selectTab(tab: AccountTabType) {
    setActiveTab(tab);
    router.replace(`/account?tab=${tab}`);
  }

  return {
    isMounted,
    token,
    activeTab,
    selectTab,
    user,
    editingProfile,
    setEditingProfile,
    nameInput,
    setNameInput,
    phoneInput,
    setPhoneInput,
    savingProfile,
    profileMessage,
    addresses,
    loadingAddresses,
    showAddressForm,
    setShowAddressForm,
    savingAddress,
    newAddress,
    setNewAddress,
    orders,
    loadingOrders,
    expandedOrderId,
    setExpandedOrderId,
    trackingReference,
    setTrackingReference,
    trackingPhone,
    setTrackingPhone,
    trackingResult,
    trackingLoading,
    trackingError,
    refreshOrders,
    handleProfileSave,
    handleAddressSave,
    performTracking,
    handleSignOut,
  };
}
