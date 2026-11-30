"use client";

import Image from "next/image";
import Link from "next/link";
import { Loader2, Mail, ShieldCheck } from "lucide-react";
import type { FormEvent } from "react";
import { useSiteSettings } from "@/components/providers/site-settings-provider";

export function StoreLoginBrandPanel() {
  const { settings } = useSiteSettings();
  const brand = settings.brand_name || "Kala Qila";
  const city = settings.city || "Jaipur";

  return (
    <section className="relative hidden flex-col justify-between overflow-hidden bg-primary p-10 text-primary-foreground lg:flex">
      <Link
        href="/"
        className="inline-flex items-center gap-2.5 text-primary-foreground"
      >
        <Image
          src="/logo.png"
          alt="Logo"
          width={619}
          height={624}
          className="size-10 object-contain"
        />
        <span className="font-serif text-xl font-bold tracking-tight">
          {brand}
        </span>
      </Link>
      <div className="max-w-md">
        <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-emerald-100/80">
          Member access
        </p>
        <h1 className="mt-4 font-serif text-4xl leading-tight">
          Everyday styles and festive silhouettes crafted for the whole family.
        </h1>
        <p className="mt-4 text-sm leading-6 text-primary-foreground/80">
          Sign in to revisit your favourites, track your orders and discover our
          newest collections for kids, boys, girls, men &amp; women.
        </p>
      </div>
      <p className="text-[10px] uppercase tracking-[0.2em] text-emerald-100/80">
        {brand} · {city}, India
      </p>
      <div
        aria-hidden="true"
        className="absolute -bottom-24 -right-16 size-96 rounded-full border border-emerald-200/20"
      />
    </section>
  );
}

export function StoreLoginEmailStep({
  email,
  loading,
  onEmailChange,
  onSubmit,
}: {
  email: string;
  loading: boolean;
  onEmailChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-5">
      <label
        className="flex flex-col gap-2 text-xs font-medium text-foreground/90"
        htmlFor="store-email"
      >
        Email address
        <input
          id="store-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => onEmailChange(event.target.value)}
          placeholder="you@example.com"
          className="h-12 rounded-xl border border-border bg-white px-4 text-sm outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/15"
        />
      </label>
      <button
        type="submit"
        disabled={loading}
        className="flex h-12 items-center justify-center gap-2 rounded-xl bg-accent text-[10px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-accent/90 disabled:opacity-60"
      >
        {loading ? (
          <>
            Sending code <Loader2 size={14} className="animate-spin" />
          </>
        ) : (
          <>
            Send sign-in code <Mail size={14} />
          </>
        )}
      </button>
    </form>
  );
}

export function StoreLoginVerifyStep({
  email,
  code,
  loading,
  verified,
  resendCooldown,
  onCodeChange,
  onResend,
  onChangeEmail,
  onSubmit,
}: {
  email: string;
  code: string;
  loading: boolean;
  verified: boolean;
  resendCooldown: number;
  onCodeChange: (value: string) => void;
  onResend: () => void;
  onChangeEmail: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-5">
      <div className="rounded-lg border border-orange-200/80 bg-orange-50/70 p-3.5 text-xs text-slate-700">
        <div className="flex items-start gap-2.5">
          <Mail size={16} className="mt-0.5 shrink-0 text-orange-600" />
          <div className="flex-1">
            <p className="font-semibold text-slate-900">
              Verification code sent
            </p>
            <p className="mt-0.5 text-slate-600">
              We sent a 6-digit code to{" "}
              <strong className="text-slate-900">{email}</strong>.
            </p>
            <div className="mt-2.5 flex items-center gap-3">
              <button
                type="button"
                disabled={loading || resendCooldown > 0}
                onClick={onResend}
                className="font-medium text-orange-700 underline underline-offset-4 hover:text-orange-900 disabled:text-slate-400 disabled:no-underline"
              >
                {resendCooldown > 0
                  ? `Resend code in ${resendCooldown}s`
                  : "Resend code"}
              </button>
              <span className="text-slate-300">•</span>
              <button
                type="button"
                disabled={loading || verified}
                onClick={onChangeEmail}
                className="text-slate-500 underline underline-offset-4 hover:text-slate-800"
              >
                Use another email
              </button>
            </div>
          </div>
        </div>
      </div>

      <label
        className="flex flex-col gap-2 text-xs font-medium text-foreground/90"
        htmlFor="store-code"
      >
        Six-digit code
        <input
          id="store-code"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]{6}"
          maxLength={6}
          required
          value={code}
          onChange={(event) =>
            onCodeChange(event.target.value.replace(/\D/g, ""))
          }
          placeholder="000000"
          className="h-12 rounded-xl border border-border bg-white px-4 text-center font-mono text-lg tracking-[0.5em] outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/15"
        />
      </label>
      <button
        type="submit"
        disabled={loading || verified}
        className="flex h-12 items-center justify-center gap-2 rounded-xl bg-accent text-[10px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-accent/90 disabled:opacity-60"
      >
        {loading ? (
          <>
            Verifying <Loader2 size={15} className="animate-spin" />
          </>
        ) : verified ? (
          <>
            Redirecting... <Loader2 size={15} className="animate-spin" />
          </>
        ) : (
          <>
            Verify code <ShieldCheck size={15} />
          </>
        )}
      </button>
    </form>
  );
}
