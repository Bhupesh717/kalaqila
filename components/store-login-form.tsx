"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Mail } from "lucide-react";
import { setCustomerToken, setCustomerUser } from "@/src/lib/api/customer-auth";
import {
  StoreLoginBrandPanel,
  StoreLoginEmailStep,
  StoreLoginVerifyStep,
} from "@/components/storefront/store-login-views";

export function StoreLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  async function sendCode(event?: React.FormEvent<HTMLFormElement>) {
    if (event) event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/auth/otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ action: "send", email }),
      });
      if (!response.ok) {
        const errPayload = await response.json().catch(() => null);
        setError(
          errPayload?.error?.message ?? "Unable to send verification code.",
        );
        return;
      }
      const payload = await response.json().catch(() => null);
      if (!payload?.success) {
        setError(
          payload?.error?.message ?? "Unable to send verification code.",
        );
        return;
      }
      setSent(true);
      setResendCooldown(60);
      setError("");
    } catch {
      setError("Could not connect to authentication server.");
    } finally {
      setLoading(false);
    }
  }

  async function verifyCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/auth/otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ action: "verify", email, code }),
      });
      if (!response.ok) {
        const errPayload = await response.json().catch(() => null);
        setError(
          errPayload?.error?.message ?? "Invalid or expired verification code.",
        );
        return;
      }
      const payload = await response.json().catch(() => null);
      if (!payload?.success) {
        setError(
          payload?.error?.message ?? "Invalid or expired verification code.",
        );
        return;
      }
      setError("");
      setVerified(true);
      if (payload.data?.token) {
        setCustomerToken(payload.data.token);
      }
      const customerData = payload.data?.user || payload.data?.customer;
      if (customerData) {
        setCustomerUser(customerData, false);
      }

      const targetUrl =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("redirect") ||
          "/collection"
          : "/collection";

      setTimeout(() => {
        router.push(targetUrl);
      }, 600);
    } catch {
      setError("Could not verify code with server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-background text-foreground lg:grid-cols-[1.05fr_.95fr]">
      <StoreLoginBrandPanel />
      <section className="flex min-h-screen items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="flex items-center justify-between gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs text-muted-foreground transition hover:text-accent"
            >
              <ArrowLeft size={14} /> Back to the store
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-2 lg:hidden"
              aria-label="KiddieQuick home"
            >
              <Image
                src="/logo.png"
                alt="KiddieQuick Logo"
                width={619}
                height={624}
                className="size-8 object-contain"
              />
              <span className="font-serif text-lg font-bold text-primary">
                KiddieQuick
              </span>
            </Link>
          </div>
          <div className="mt-10 lg:mt-14">
            <div className="flex size-12 items-center justify-center rounded-full bg-secondary text-accent">
              <Mail size={20} />
            </div>
            <p className="mt-7 text-[10px] font-semibold uppercase tracking-[0.28em] text-accent">
              Customer account
            </p>
            <h2 className="mt-2 font-serif text-4xl text-primary">
              Welcome back
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Sign in with a one-time code sent to your email.
            </p>
          </div>
          {!sent ? (
            <StoreLoginEmailStep
              email={email}
              loading={loading}
              onEmailChange={setEmail}
              onSubmit={sendCode}
            />
          ) : (
            <StoreLoginVerifyStep
              email={email}
              code={code}
              loading={loading}
              verified={verified}
              resendCooldown={resendCooldown}
              onCodeChange={setCode}
              onResend={() => sendCode()}
              onChangeEmail={() => {
                setSent(false);
                setCode("");
                setError("");
                setResendCooldown(0);
              }}
              onSubmit={verifyCode}
            />
          )}

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-accent"
            >
              <span>{error}</span>
            </div>
          )}

          {verified && (
            <div
              role="status"
              className="mt-4 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800"
            >
              <div className="flex items-center gap-2 font-medium">
                <Check size={15} className="text-emerald-600" />
                <span>Account verified and signed in successfully!</span>
              </div>
              <p className="mt-1 text-[11px] text-emerald-700">
                Redirecting to collection page in a moment... Or{" "}
                <Link
                  href="/collection"
                  className="font-semibold underline underline-offset-2 hover:text-emerald-900"
                >
                  click here to open now
                </Link>
                .
              </p>
            </div>
          )}
          <p className="mt-10 border-t border-border pt-5 text-center text-[10px] leading-5 text-muted-foreground">
            By continuing, you agree to our{" "}
            <Link href="/terms" className="underline underline-offset-2">
              Terms & Conditions
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="underline underline-offset-2">
              Privacy Policy
            </Link>
            .
          </p>
          <p className="mt-8 text-center text-[10px] uppercase tracking-[0.17em] text-muted-foreground">
            Need help?{" "}
            <Link
              href="/contact"
              className="text-accent underline underline-offset-2"
            >
              Contact customer care
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
