import { apiFetch } from "@/src/lib/api/http-client";

const ADMIN_USER_KEY = "kalaqila_admin_user";

export interface AdminUser {
  id: number | string;
  name: string;
  email: string;
  role: string;
}

export function getAdminUser(): AdminUser | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(ADMIN_USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AdminUser;
  } catch {
    return null;
  }
}

export function setAdminUser(user: AdminUser): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(user));
}

export function clearAdminUser(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ADMIN_USER_KEY);
}

export function getAuthHeaders(includeContentType = true): HeadersInit {
  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (includeContentType) {
    headers["Content-Type"] = "application/json";
  }
  return headers;
}

export async function fetchAdminSession(): Promise<{
  authenticated: boolean;
  user: AdminUser | null;
}> {
  try {
    const response = await apiFetch("/api/admin/session", { cache: "no-store" });
    if (!response.ok) {
      clearAdminUser();
      return { authenticated: false, user: null };
    }
    const payload = (await response.json().catch(() => null)) as {
      success?: boolean;
      data?: { authenticated?: boolean; user?: AdminUser | null };
    } | null;

    const isAuthed = Boolean(payload?.success && payload.data?.authenticated && payload.data.user);
    if (!isAuthed || !payload?.data?.user) {
      clearAdminUser();
      return { authenticated: false, user: null };
    }

    setAdminUser(payload.data.user);
    return { authenticated: true, user: payload.data.user };
  } catch {
    return { authenticated: false, user: null };
  }
}

export async function adminLogout(): Promise<void> {
  try {
    await apiFetch("/api/admin/logout", {
      method: "POST",
      headers: getAuthHeaders(false),
    });
  } catch {
    // Clear local UI state even if network request fails
  } finally {
    clearAdminUser();
  }
}
