"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import QRCode from "qrcode";
import { Loader2, ShieldCheck, Smartphone, X } from "lucide-react";
import { formatPrice } from "@/src/lib/store/catalog";
import {
  paymentApiService,
  type PaymentStatusResponse,
} from "@/src/lib/api/services/payment-service";

type UpiQrPaymentModalProps = {
  open: boolean;
  upiIntentUrl: string;
  custRefNum: string;
  orderReference: string;
  amount: number;
  onPaid: (status: PaymentStatusResponse) => void;
  onFailed: (status: PaymentStatusResponse) => void;
  onCancel: () => void;
};

const emptySubscribe = () => () => {};

function isMobileBrowser(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent,
  );
}

export function UpiQrPaymentModal({
  open,
  upiIntentUrl,
  custRefNum,
  orderReference,
  amount,
  onPaid,
  onFailed,
  onCancel,
}: UpiQrPaymentModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [qrError, setQrError] = useState<string>("");
  const isMobile = useSyncExternalStore(
    emptySubscribe,
    isMobileBrowser,
    () => false,
  );

  const onPaidRef = useRef(onPaid);
  const onFailedRef = useRef(onFailed);

  useEffect(() => {
    onPaidRef.current = onPaid;
    onFailedRef.current = onFailed;
  }, [onPaid, onFailed]);

  // Generate QR code & auto-launch UPI intent on mobile
  useEffect(() => {
    if (!open || !upiIntentUrl) {
      setQrDataUrl("");
      setQrError("");
      return;
    }

    let cancelled = false;
    QRCode.toDataURL(upiIntentUrl, { width: 240, margin: 2 })
      .then((url) => {
        if (!cancelled) {
          setQrDataUrl(url);
          setQrError("");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setQrError("Could not generate QR code. Please use the UPI app link.");
        }
      });

    let redirectTimer: ReturnType<typeof setTimeout> | null = null;
    if (isMobileBrowser()) {
      redirectTimer = setTimeout(() => {
        window.location.href = upiIntentUrl;
      }, 700);
    }

    return () => {
      cancelled = true;
      if (redirectTimer) clearTimeout(redirectTimer);
    };
  }, [open, upiIntentUrl]);

  // Poll PrimeXPay payment status every 4 seconds
  useEffect(() => {
    if (!open || !custRefNum) return;

    let active = true;

    const pollOnce = async () => {
      try {
        const res = await paymentApiService.checkStatus(custRefNum);
        if (!active) return;
        if (res.paymentStatus === "paid") {
          active = false;
          onPaidRef.current(res);
        } else if (res.paymentStatus === "failed") {
          active = false;
          onFailedRef.current(res);
        }
      } catch {
        // Keep polling smoothly on transient network errors
      }
    };

    const intervalId = setInterval(pollOnce, 4000);

    return () => {
      active = false;
      clearInterval(intervalId);
    };
  }, [open, custRefNum]);

  if (!open) return null;

  return (
    <dialog
      open
      aria-modal="true"
      aria-labelledby="upi-qr-modal-title"
      className="fixed inset-0 z-50 m-0 flex h-dvh w-screen max-w-none max-h-none items-center justify-center border-0 bg-black/70 p-4 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-md rounded-2xl border border-border bg-white p-6 text-center shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onCancel}
          aria-label="Cancel payment"
          className="absolute right-4 top-4 rounded-full p-1.5 text-muted-foreground transition hover:bg-secondary hover:text-primary"
        >
          <X size={18} />
        </button>

        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-accent">
          Order {orderReference}
        </p>
        <h3 id="upi-qr-modal-title" className="mt-1.5 font-serif text-2xl text-primary">
          {isMobile ? "Complete UPI Payment" : "Scan & Pay via UPI"}
        </h3>
        <p className="mt-1 text-2xl font-bold text-primary">
          {formatPrice(amount)}
        </p>
        <p className="mt-1.5 text-xs text-muted-foreground">
          {isMobile
            ? "Approve the payment request in Google Pay, PhonePe, Paytm, or any UPI app."
            : "Scan this QR code with Google Pay, PhonePe, Paytm, or any UPI app."}
        </p>

        <div className="mt-5 flex justify-center">
          {qrDataUrl ? (
            <div className="inline-block rounded-xl border border-border bg-background p-3 shadow-xs">
              <img
                src={qrDataUrl}
                alt="PrimeXPay UPI QR Code"
                width={208}
                height={208}
                className="size-52 object-contain"
              />
            </div>
          ) : qrError ? (
            <div className="rounded-xl border border-dashed border-accent/40 bg-accent/5 p-4 text-xs text-accent">
              {qrError}
            </div>
          ) : (
            <div className="flex size-52 items-center justify-center rounded-xl border border-border bg-secondary">
              <Loader2 size={24} className="animate-spin text-accent" />
            </div>
          )}
        </div>

        {isMobile && upiIntentUrl && (
          <a
            href={upiIntentUrl}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-accent/90"
          >
            <Smartphone size={15} />
            Open UPI App
          </a>
        )}

        <div className="mt-5 flex items-center justify-center gap-2.5 text-xs font-medium text-primary">
          <Loader2 size={15} className="animate-spin text-accent" />
          <span>Waiting for payment confirmation...</span>
        </div>

        <div className="mt-4 flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground">
          <ShieldCheck size={13} className="text-emerald-600" />
          <span>Do not refresh or close this window until payment completes.</span>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="mt-5 w-full rounded-xl border border-input bg-secondary py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary transition hover:bg-border/50"
        >
          Cancel Payment
        </button>
      </div>
    </dialog>
  );
}
