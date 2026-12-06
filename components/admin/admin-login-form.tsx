"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  ShieldCheck,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { apiFetch } from "@/src/lib/api/http-client";
import { setAdminUser } from "@/src/lib/api/auth-token";
import { AdminResetPasswordPanel } from "@/components/admin/admin-reset-password-panel";

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [notice, setNotice] = useState("");
  const [resetMode, setResetMode] = useState(false);

  async function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setNotice("");
    setLoading(true);

    try {
      const response = await apiFetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const errPayload = await response.json().catch(() => null);
        const errorMsg =
          errPayload?.error?.message ??
          errPayload?.error?.fieldErrors?.email?.[0] ??
          errPayload?.error?.fieldErrors?.password?.[0] ??
          "Invalid email or password credentials.";
        setErrorMessage(errorMsg);
        return;
      }

      const payload = await response.json().catch(() => null);

      if (!payload?.success || !payload.data?.user) {
        const errorMsg =
          payload?.error?.message ??
          payload?.error?.fieldErrors?.email?.[0] ??
          payload?.error?.fieldErrors?.password?.[0] ??
          "Invalid email or password credentials.";
        setErrorMessage(errorMsg);
        return;
      }

      // Verify user is an admin
      if (payload.data.user?.role !== "admin") {
        setErrorMessage(
          "Access denied: You do not have administrator privileges.",
        );
        return;
      }

      setAdminUser(payload.data.user);
      router.push("/admin");
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Unable to connect to authentication server. Please verify backend is running.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-background text-foreground lg:grid-cols-[1.05fr_.95fr]">
      <section className="hidden min-h-screen flex-col justify-between bg-primary p-12 text-primary-foreground lg:flex">
        <Link
          href="/"
          className="inline-flex w-fit items-center rounded-md bg-background px-4 py-2.5 shadow-sm"
          aria-label="Kala Qila Admin home"
        >
          <Image
            src="/logo.svg"
            alt="Kala Qila Admin"
            width={2014}
            height={416}
            priority
            className="h-9 w-auto object-contain"
          />
        </Link>
        <div className="max-w-lg">
          <p className="text-[10px] uppercase tracking-[0.32em] text-emerald-100/80">
            Private workspace
          </p>
          <h1 className="mt-5 font-serif text-6xl leading-[1.02]">
            Steward the <em className="text-emerald-100/80">brand.</em>
          </h1>
          <p className="mt-6 max-w-md text-sm leading-7 text-emerald-100/80">
            A considered space to manage the collections, orders and customers
            behind Kala Qila.
          </p>
        </div>
        <p className="text-[10px] uppercase tracking-[0.2em] text-emerald-100/80">
          Authorized team only · Kala Qila
        </p>
      </section>

      <section className="flex min-h-screen items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="flex items-center justify-between gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs text-muted-foreground transition hover:text-accent"
            >
              <ArrowLeft size={14} /> Return to storefront
            </Link>
            <Link
              href="/"
              className="inline-block lg:hidden"
              aria-label="Kala Qila home"
            >
              <Image
                src="/logo.svg"
                alt="Kala Qila"
                width={2014}
                height={416}
                priority
                className="h-8 w-auto object-contain"
              />
            </Link>
          </div>
          <div className="mt-10 flex size-12 items-center justify-center rounded-full bg-secondary text-accent lg:mt-14">
            <LockKeyhole size={20} />
          </div>
          <p className="mt-7 text-[10px] font-semibold uppercase tracking-[0.28em] text-accent">
            Store administration
          </p>
          <h2 className="mt-2 font-serif text-4xl text-primary">
            Team sign in
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Enter your administrator credentials to securely manage the atelier.
          </p>

          {errorMessage && (
            <div
              role="alert"
              className="mt-6 flex items-start gap-3 border border-accent/30 bg-accent/10 p-3 text-xs leading-5 text-accent"
            >
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <div>{errorMessage}</div>
            </div>
          )}

          {resetMode ? (
            <AdminResetPasswordPanel
              initialEmail={email}
              onBackToLogin={() => setResetMode(false)}
              onResetSuccess={(updatedEmail, message) => {
                setEmail(updatedEmail);
                setPassword("");
                setErrorMessage("");
                setNotice(message);
                setResetMode(false);
              }}
            />
          ) : (
            <>
              <form onSubmit={submitLogin} className="mt-6 flex flex-col gap-5">
                <label
                  htmlFor="admin-email"
                  className="flex flex-col gap-2 text-xs font-medium text-foreground/90"
                >
                  Work email
                  <input
                    id="admin-email"
                    type="email"
                    required
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter work email"
                    className="h-12 border border-border bg-white px-4 text-sm outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/15"
                  />
                </label>

                <div className="flex flex-col gap-2 text-xs font-medium text-foreground/90">
                  <label htmlFor="admin-password">Password</label>
                  <span className="flex h-12 border border-border bg-white focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/15">
                    <input
                      id="admin-password"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="min-w-0 flex-1 bg-transparent px-4 text-sm outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((visible) => !visible)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="px-4 text-muted-foreground"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </span>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMessage("");
                      setNotice("");
                      setResetMode(true);
                    }}
                    className="text-xs text-accent underline underline-offset-4"
                  >
                    Forgot password? Reset via email OTP
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex h-12 items-center justify-center gap-2 bg-accent text-[10px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-accent/90 disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      Verifying credentials{" "}
                      <Loader2 size={15} className="animate-spin" />
                    </>
                  ) : (
                    <>
                      Sign in securely <ShieldCheck size={15} />
                    </>
                  )}
                </button>
              </form>

              {notice && (
                <p
                  role="status"
                  className="mt-5 border border-emerald-200 bg-emerald-50 p-3 text-xs leading-5 text-emerald-800"
                >
                  {notice}
                </p>
              )}
            </>
          )}
        </div>
      </section>
    </main>
  );
}
