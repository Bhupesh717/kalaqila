import { apiFetch } from "@/src/lib/api/http-client";
import { getCustomerAuthHeaders } from "@/src/lib/api/customer-auth";
import type { CheckoutInitiationResponse } from "@/src/lib/api/services/payment-service";
import type {
  CheckoutFieldErrors,
  CheckoutFieldName,
} from "@/src/lib/store/checkout-validation";

export type PincodeLookupData = {
  pincode: string;
  stateCode: string;
  stateName: string;
  city: string;
  office: string;
  cities: string[];
};

export type CouponValidationData = {
  valid: boolean;
  code: string;
  discountType?: string;
  discountValue: number;
  label?: string;
  message?: string;
};

export class CheckoutApiError extends Error {
  fieldErrors?: CheckoutFieldErrors;

  constructor(message: string, fieldErrors?: CheckoutFieldErrors) {
    super(message);
    this.fieldErrors = fieldErrors;
  }
}

function mapServerFieldErrors(raw: unknown): CheckoutFieldErrors | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const mapped: CheckoutFieldErrors = {};
  for (const [k, msgs] of Object.entries(raw as Record<string, unknown>)) {
    if (Array.isArray(msgs) && msgs.length > 0 && typeof msgs[0] === "string") {
      mapped[k as CheckoutFieldName] = msgs[0];
    }
  }
  return Object.keys(mapped).length > 0 ? mapped : undefined;
}

export async function lookupCheckoutPincode(
  pin: string,
  signal?: AbortSignal,
): Promise<PincodeLookupData> {
  const res = await apiFetch(`/api/shipping/pincode/${encodeURIComponent(pin)}`, {
    signal,
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
    throw new Error(err?.error?.message ?? "Enter a valid 6-digit Indian PIN code.");
  }
  const payload = (await res.json().catch(() => null)) as {
    success?: boolean;
    data?: PincodeLookupData;
    error?: { message?: string };
  } | null;

  if (!payload?.success || !payload.data) {
    throw new Error(payload?.error?.message ?? "Enter a valid 6-digit Indian PIN code.");
  }
  return payload.data;
}

export async function fetchIndiaCitiesByState(stateCode: string): Promise<string[]> {
  const res = await apiFetch(
    `/api/locations/india?stateCode=${encodeURIComponent(stateCode)}`,
  );
  if (!res.ok) return [];
  const payload = (await res.json().catch(() => null)) as {
    success?: boolean;
    data?: { cities?: string[] };
  } | null;
  return payload?.success && Array.isArray(payload.data?.cities)
    ? payload.data.cities
    : [];
}

export async function validateCheckoutCoupon(
  code: string,
  subtotal: number,
): Promise<{
  ok: boolean;
  coupon?: CouponValidationData;
  message: string;
}> {
  const res = await apiFetch("/api/coupons/validate", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ code, subtotal, cartTotal: subtotal }),
  });

  if (!res.ok) {
    const err = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
    return {
      ok: false,
      message:
        err?.error?.message ?? "Code not valid or expired. Try WELCOME10 or FESTIVE25.",
    };
  }

  const payload = (await res.json().catch(() => null)) as {
    success?: boolean;
    data?: CouponValidationData;
    error?: { message?: string };
  } | null;

  if (!payload?.success || !payload.data?.valid) {
    return {
      ok: false,
      message:
        payload?.error?.message ?? "Code not valid or expired. Try WELCOME10 or FESTIVE25.",
    };
  }

  return {
    ok: true,
    coupon: payload.data,
    message: payload.data.message || `Applied ${payload.data.code} successfully!`,
  };
}

export async function createCheckoutOrder(
  body: Record<string, unknown>,
): Promise<CheckoutInitiationResponse> {
  const res = await apiFetch("/api/checkout", {
    method: "POST",
    headers: getCustomerAuthHeaders(),
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = (await res.json().catch(() => null)) as {
      error?: { message?: string; fieldErrors?: Record<string, unknown> };
    } | null;
    throw new CheckoutApiError(
      err?.error?.message ?? "Failed to initiate order.",
      mapServerFieldErrors(err?.error?.fieldErrors),
    );
  }

  const payload = (await res.json().catch(() => null)) as {
    success?: boolean;
    data?: CheckoutInitiationResponse;
    error?: { message?: string; fieldErrors?: Record<string, unknown> };
  } | null;

  if (!payload?.success || !payload.data) {
    throw new CheckoutApiError(
      payload?.error?.message ?? "Failed to initiate order.",
      mapServerFieldErrors(payload?.error?.fieldErrors),
    );
  }

  return payload.data;
}
