export type RazorpaySuccessResponse = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};

export type RazorpayFailedEvent = {
  error?: {
    code?: string;
    description?: string;
    source?: string;
    step?: string;
    reason?: string;
    metadata?: {
      order_id?: string;
      payment_id?: string;
    };
  };
};

type RazorpayInstanceOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description?: string;
  order_id: string;
  method?: {
    upi?: boolean;
    card?: boolean;
    netbanking?: boolean;
    wallet?: boolean;
    emi?: boolean;
    paylater?: boolean;
  };
  config?: {
    display?: {
      hide?: Array<{ method: string }>;
      preferences?: {
        show_default_blocks?: boolean;
      };
    };
  };
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  notes?: Record<string, string>;
  theme?: {
    color?: string;
  };
  modal?: {
    ondismiss?: () => void;
    escape?: boolean;
    confirm_close?: boolean;
  };
  handler: (response: RazorpaySuccessResponse) => void;
};

type RazorpayInstance = {
  open: () => void;
  close: () => void;
  on: (event: "payment.failed", callback: (response: RazorpayFailedEvent) => void) => void;
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayInstanceOptions) => RazorpayInstance;
  }
}

const RAZORPAY_SCRIPT_URL = "https://checkout.razorpay.com/v1/checkout.js";
let scriptPromise: Promise<void> | null = null;

export function loadRazorpayScript(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Razorpay checkout is only available in the browser."));
  }

  if (window.Razorpay) {
    return Promise.resolve();
  }

  if (scriptPromise) {
    return scriptPromise;
  }

  scriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${RAZORPAY_SCRIPT_URL}"]`,
    );

    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => {
          scriptPromise = null;
          reject(new Error("Unable to load Razorpay payment gateway. Please check your connection."));
        },
        { once: true },
      );
      return;
    }

    const script = document.createElement("script");
    script.src = RAZORPAY_SCRIPT_URL;
    script.async = true;
    script.onload = () => {
      if (window.Razorpay) {
        resolve();
      } else {
        scriptPromise = null;
        reject(new Error("Razorpay failed to initialize."));
      }
    };
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error("Unable to load Razorpay payment gateway. Please check your connection."));
    };
    document.body.appendChild(script);
  });

  return scriptPromise;
}

export type OpenRazorpayCheckoutParams = {
  keyId: string;
  razorpayOrderId: string;
  amount: number;
  currency?: string;
  brandName?: string;
  description?: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  notes?: Record<string, string>;
  onSuccess: (response: RazorpaySuccessResponse) => void;
  onFailed: (reason: string, event?: RazorpayFailedEvent) => void;
  onDismiss: () => void;
};

export async function openRazorpayCheckout({
  keyId,
  razorpayOrderId,
  amount,
  currency = "INR",
  brandName = "Kala Qila",
  description,
  prefill,
  notes,
  onSuccess,
  onFailed,
  onDismiss,
}: OpenRazorpayCheckoutParams): Promise<void> {
  await loadRazorpayScript();

  if (!window.Razorpay) {
    throw new Error("Razorpay Checkout is unavailable. Please refresh and try again.");
  }

  let settled = false;
  let lastFailure: RazorpayFailedEvent | null = null;

  const rzp = new window.Razorpay({
    key: keyId,
    amount,
    currency,
    name: brandName,
    description,
    order_id: razorpayOrderId,
    method: {
      upi: true,
      card: true,
      netbanking: true,
      wallet: false,
      emi: false,
      paylater: false,
    },
    config: {
      display: {
        hide: [
          { method: "wallet" },
          { method: "emi" },
          { method: "paylater" },
          { method: "cardless_emi" },
        ],
        preferences: {
          show_default_blocks: true,
        },
      },
    },
    prefill,
    notes,
    theme: {
      color: "#182535",
    },
    handler: (response) => {
      if (settled) return;
      settled = true;
      onSuccess(response);
    },
    modal: {
      escape: true,
      confirm_close: true,
      ondismiss: () => {
        if (settled) return;
        settled = true;
        if (lastFailure) {
          const reason =
            lastFailure.error?.description ||
            lastFailure.error?.reason ||
            "Payment failed at Razorpay.";
          onFailed(reason, lastFailure);
        } else {
          onDismiss();
        }
      },
    },
  });

  rzp.on("payment.failed", (event) => {
    lastFailure = event;
  });

  rzp.open();
}
