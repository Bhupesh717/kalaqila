"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { apiFetch } from "@/src/lib/api/http-client";

type ResetStep = "send" | "verify" | "reset";

function extractErrorMessage(payload: unknown, fallback: string): string {
  const err = (payload as { error?: { message?: string; fieldErrors?: Record<string, string[]> } } | null)
    ?.error;
  if (!err) return fallback;
  const firstField = err.fieldErrors ? Object.values(err.fieldErrors)[0]?.[0] : undefined;
  return firstField || err.message || fallback;
}

export function AdminResetPasswordPanel({
  initialEmail,
  onBackToLogin,
  onResetSuccess,
}: {
  initialEmail: string;
  onBackToLogin: () => void;
  onResetSuccess: (email: string, message: string) => void;
}) {
  const [step, setStep] = useState<ResetStep>("send");
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  async function callResetEndpoint(body: Record<string, string>) {
    const response = await apiFetch("/api/auth/admin/password-reset", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
    });

    const payload = await response.json().catch(() => null);
    if (!response.ok || !payload?.success) {
      throw new Error(extractErrorMessage(payload, "Unable to process password reset request."));
    }
    return payload.data as { message?: string; email?: string };
  }

  async function handleSendOtp(e?: FormEvent) {
    e?.preventDefault();
    setErrorMessage("");
    setStatusMessage("");
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      return setErrorMessage("Please enter your administrator email address.");
    }

    setLoading(true);
    try {
      const data = await callResetEndpoint({ action: "send", email: trimmedEmail });
      setEmail(data.email || trimmedEmail);
      setCode("");
      setStep("verify");
      setStatusMessage(data.message || `Verification code sent to ${trimmedEmail}.`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to send reset OTP.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: FormEvent) {
    e.preventDefault();
    setErrorMessage("");
    setStatusMessage("");
    const trimmedCode = code.trim();
    if (trimmedCode.length < 4) {
      return setErrorMessage("Please enter the 6-digit verification code sent to your email.");
    }

    setLoading(true);
    try {
      const data = await callResetEndpoint({ action: "verify", email, code: trimmedCode });
      setStep("reset");
      setStatusMessage(data.message || "OTP verified. Enter your new password below.");
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Invalid or expired verification code.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPassword(e: FormEvent) {
    e.preventDefault();
    setErrorMessage("");
    setStatusMessage("");

    if (password.length < 8) {
      return setErrorMessage("New password must be at least 8 characters long.");
    }
    if (password !== confirmPassword) {
      return setErrorMessage("Passwords do not match.");
    }

    setLoading(true);
    try {
      const data = await callResetEndpoint({
        action: "reset",
        email,
        code: code.trim(),
        password,
        password_confirmation: confirmPassword,
      });
      onResetSuccess(
        data.email || email,
        data.message || "Password updated successfully. Please sign in with your new password.",
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to update password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-6">
      <div className="mb-5 flex items-center justify-between border-b border-border pb-3">
        <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          <KeyRound size={14} className="text-accent" />
          Reset Admin Password
        </span>
        <button
          type="button"
          onClick={onBackToLogin}
          className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition hover:text-accent"
        >
          <ArrowLeft size={13} /> Back to sign in
        </button>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 border border-accent/30 bg-accent/10 p-3 text-xs leading-5 text-accent"
        >
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {statusMessage && (
        <div
          role="status"
          className="mb-4 flex items-start gap-2.5 border border-emerald-200 bg-emerald-50 p-3 text-xs leading-5 text-emerald-800"
        >
          <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-600" />
          <span>{statusMessage}</span>
        </div>
      )}

      {step === "send" && (
        <form onSubmit={handleSendOtp} className="flex flex-col gap-4">
          <label
            htmlFor="reset-admin-email"
            className="flex flex-col gap-2 text-xs font-medium text-foreground/90"
          >
            Administrator email
            <input
              id="reset-admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter administrator or recovery email"
              className="h-12 border border-border bg-white px-4 text-sm outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/15"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="flex h-12 items-center justify-center gap-2 bg-accent text-[10px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-accent/90 disabled:opacity-60"
          >
            {loading ? (
              <>
                Sending OTP <Loader2 size={15} className="animate-spin" />
              </>
            ) : (
              <>
                Send reset OTP <Mail size={15} />
              </>
            )}
          </button>
        </form>
      )}

      {step === "verify" && (
        <form onSubmit={handleVerifyOtp} className="flex flex-col gap-4">
          <label
            htmlFor="reset-admin-otp"
            className="flex flex-col gap-2 text-xs font-medium text-foreground/90"
          >
            6-digit verification code
            <input
              id="reset-admin-otp"
              type="text"
              inputMode="numeric"
              required
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="Enter 6-digit OTP"
              className="h-12 border border-border bg-white px-4 text-center font-mono text-lg tracking-[0.35em] outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/15"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="flex h-12 items-center justify-center gap-2 bg-accent text-[10px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-accent/90 disabled:opacity-60"
          >
            {loading ? (
              <>
                Verifying OTP <Loader2 size={15} className="animate-spin" />
              </>
            ) : (
              <>
                Verify OTP <ShieldCheck size={15} />
              </>
            )}
          </button>
          <div className="flex items-center justify-between text-xs">
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setStep("send");
                setErrorMessage("");
                setStatusMessage("");
              }}
              className="text-muted-foreground underline underline-offset-4 hover:text-primary"
            >
              Change email
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => void handleSendOtp()}
              className="text-accent underline underline-offset-4 disabled:opacity-50"
            >
              Resend OTP
            </button>
          </div>
        </form>
      )}

      {step === "reset" && (
        <form onSubmit={handleResetPassword} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2 text-xs font-medium text-foreground/90">
            <label htmlFor="reset-new-password">New password (min 8 characters)</label>
            <span className="flex h-12 border border-border bg-white focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/15">
              <input
                id="reset-new-password"
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter new password"
                className="min-w-0 flex-1 bg-transparent px-4 text-sm outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="px-4 text-muted-foreground"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </span>
          </div>

          <label
            htmlFor="reset-confirm-password"
            className="flex flex-col gap-2 text-xs font-medium text-foreground/90"
          >
            Confirm new password
            <input
              id="reset-confirm-password"
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              className="h-12 border border-border bg-white px-4 text-sm outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/15"
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="flex h-12 items-center justify-center gap-2 bg-primary text-[10px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-primary/90 disabled:opacity-60"
          >
            {loading ? (
              <>
                Updating password <Loader2 size={15} className="animate-spin" />
              </>
            ) : (
              <>
                Update password <ShieldCheck size={15} />
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
