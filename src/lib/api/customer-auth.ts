import { apiFetch } from "@/src/lib/api/http-client";

const CUSTOMER_USER_KEY = "kalaqila_customer_user";

export interface CustomerUser {
  id: number | string;
  name: string;
  email: string | null;
  phone?: string | null;
  role: string;
  totalOrders?: number;
  totalSpent?: number;
}

export function getCustomerUser(): CustomerUser | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(CUSTOMER_USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as CustomerUser;
  } catch {
    return null;
  }
}

export function setCustomerUser(user: CustomerUser, notify = true): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CUSTOMER_USER_KEY, JSON.stringify(user));
  if (notify) {
    notifyCustomerAuthChanged();
  }
}

export function clearCustomerUser(notify = true): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(CUSTOMER_USER_KEY);
  if (notify) {
    notifyCustomerAuthChanged();
  }
}

export function hasCustomerSessionSnapshot(): boolean {
  return Boolean(getCustomerUser());
}

export function getCustomerAuthHeaders(includeContentType = true): HeadersInit {
  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (includeContentType) {
    headers["Content-Type"] = "application/json";
  }
  return headers;
}

export function notifyCustomerAuthChanged(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event("kalaqila_customer_auth_changed"));
}

export function subscribeCustomerAuth(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("kalaqila_customer_auth_changed", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("kalaqila_customer_auth_changed", callback);
    window.removeEventListener("storage", callback);
  };
}

export async function fetchCustomerSession(): Promise<{
  authenticated: boolean;
  user: CustomerUser | null;
}> {
  try {
    const response = await apiFetch("/api/auth/session", { cache: "no-store" });
    if (!response.ok) {
      return { authenticated: false, user: null };
    }
    const payload = (await response.json().catch(() => null)) as {
      success?: boolean;
      data?: { authenticated?: boolean; user?: CustomerUser | null };
    } | null;

    const isAuthed = Boolean(payload?.success && payload.data?.authenticated && payload.data.user);
    if (!isAuthed || !payload?.data?.user) {
      clearCustomerUser(false);
      return { authenticated: false, user: null };
    }

    setCustomerUser(payload.data.user, false);
    return { authenticated: true, user: payload.data.user };
  } catch {
    return { authenticated: false, user: null };
  }
}

export async function customerLogout(): Promise<void> {
  try {
    await apiFetch("/api/auth/logout", {
      method: "POST",
      headers: getCustomerAuthHeaders(false),
    });
  } catch {
    // Ignore network errors on logout
  } finally {
    clearCustomerUser();
  }
}
