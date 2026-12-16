import { getAuthHeaders } from "@/src/lib/api/auth-token";
import { apiFetch, parseApiEnvelope } from "@/src/lib/api/http-client";

export type ContactInquiry = {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  subject?: string | null;
  message: string;
  status: "new" | "read" | "replied" | "archived";
  admin_notes?: string | null;
  created_at: string;
  formattedDate?: string;
};

export type NewsletterSubscriber = {
  id: number;
  email: string;
  status: string;
  source?: string | null;
  created_at: string;
  formattedDate?: string;
};

const INQUIRY_DATE_FMT = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "numeric",
  month: "short",
  year: "numeric",
});

const SUBSCRIBER_DATE_FMT = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export type InquiryCounts = {
  total: number;
  new: number;
  read: number;
  replied: number;
};

export type SubscriberCounts = {
  total: number;
  active: number;
  unsubscribed: number;
};

export const inquiryApiService = {
  async listInquiries(params?: {
    status?: string;
    q?: string;
  }): Promise<{ items: ContactInquiry[]; counts?: InquiryCounts }> {
    const sp = new URLSearchParams();
    if (params?.status && params.status !== "all") sp.set("status", params.status);
    if (params?.q?.trim()) sp.set("q", params.q.trim());

    const res = await apiFetch(`/api/admin/inquiries?${sp.toString()}`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) return { items: [] };
    const payload = await res.json().catch(() => null);
    const rawItems: ContactInquiry[] =
      payload?.success && Array.isArray(payload.data) ? payload.data : [];
    return {
      items: rawItems.map((inq) => ({
        ...inq,
        formattedDate: inq.created_at
          ? INQUIRY_DATE_FMT.format(new Date(inq.created_at))
          : "—",
      })),
      counts: payload?.meta?.counts,
    };
  },

  async listSubscribers(params?: {
    q?: string;
  }): Promise<{ items: NewsletterSubscriber[]; counts?: SubscriberCounts }> {
    const sp = new URLSearchParams();
    if (params?.q?.trim()) sp.set("q", params.q.trim());

    const res = await apiFetch(`/api/admin/subscribers?${sp.toString()}`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) return { items: [] };
    const payload = await res.json().catch(() => null);
    const rawItems: NewsletterSubscriber[] =
      payload?.success && Array.isArray(payload.data) ? payload.data : [];
    return {
      items: rawItems.map((sub) => ({
        ...sub,
        formattedDate: sub.created_at
          ? SUBSCRIBER_DATE_FMT.format(new Date(sub.created_at))
          : "—",
      })),
      counts: payload?.meta?.counts,
    };
  },

  async updateInquiry(
    id: number,
    body: { status?: string; admin_notes?: string },
  ): Promise<ContactInquiry> {
    const res = await apiFetch(`/api/admin/inquiries/${id}`, {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify(body),
    });
    return parseApiEnvelope<ContactInquiry>(
      res,
      "Failed to update inquiry",
      true,
    );
  },

  async deleteInquiry(id: number): Promise<boolean> {
    const res = await apiFetch(`/api/admin/inquiries/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
    return res.ok;
  },

  async deleteSubscriber(id: number): Promise<boolean> {
    const res = await apiFetch(`/api/admin/subscribers/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
    return res.ok;
  },
};
