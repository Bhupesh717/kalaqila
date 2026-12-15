"use client";

import type { FormEvent } from "react";
import { AlertCircle, Check, CheckCircle2, Loader2, Mail, MapPin, Phone } from "lucide-react";
import type { ContactFormValues } from "@/src/lib/store/contact-form";
import { useSiteSettings } from "@/components/providers/site-settings-provider";

export function ContactInfoColumn() {
  const { settings } = useSiteSettings();
  const addressText = settings.address
    ? `${settings.address}, ${settings.city} - ${settings.pincode}, ${settings.state}, India`
    : "10/523, Malviya Nagar Road, Jaipur - 302017, Rajasthan, India";

  return (
    <div className="flex flex-col gap-5 text-sm text-muted-foreground">
      <p className="flex items-center gap-3">
        <MapPin size={17} className="text-accent" /> {addressText}
      </p>
      <a
        href={`tel:${settings.support_phone}`}
        className="flex items-center gap-3 hover:text-accent transition"
      >
        <Phone size={17} className="text-accent" /> {settings.support_phone}
      </a>
      <a
        href={`mailto:${settings.support_email}`}
        className="flex items-center gap-3 hover:text-accent transition"
      >
        <Mail size={17} className="text-accent" /> {settings.support_email}
      </a>
      <div className="mt-6 border-t border-border pt-6 leading-7">
        Monday–Saturday
        <br />
        9:30 AM – 7:00 PM IST
      </div>
    </div>
  );
}

export function ContactSuccessCard({
  name,
  topic,
  onReset,
}: {
  name: string;
  topic: string;
  onReset: () => void;
}) {
  return (
    <div className="flex flex-col items-start justify-center border border-border bg-secondary p-8 rounded-xl shadow-sm animate-in fade-in duration-300">
      <span className="flex size-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
        <Check size={20} />
      </span>
      <h2 className="mt-4 font-serif text-3xl font-bold text-primary">Inquiry Received!</h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Thank you, <strong className="text-primary">{name || "friend"}</strong>. Your inquiry about{" "}
        <strong>{topic}</strong> has been logged in our support desk. Our team will review and
        contact you shortly.
      </p>
      <button
        type="button"
        onClick={onReset}
        className="mt-6 rounded-lg bg-accent px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-accent/90"
      >
        Send Another Inquiry
      </button>
    </div>
  );
}

function getFieldBorderClass(hasError: boolean, isValid: boolean) {
  if (hasError) return "border-red-500 focus:border-red-600";
  if (isValid) return "border-emerald-500 focus:border-emerald-600";
  return "border-input focus:border-accent";
}

function ContactTextField({
  id,
  label,
  type = "text",
  required = false,
  placeholder,
  value,
  touched,
  error,
  showValidWhenEmpty = true,
  onChange,
  onBlur,
}: {
  id: string;
  label: string;
  type?: "text" | "email" | "tel";
  required?: boolean;
  placeholder: string;
  value: string;
  touched?: boolean;
  error?: string;
  showValidWhenEmpty?: boolean;
  onChange: (val: string) => void;
  onBlur: () => void;
}) {
  const isDirtyValid = Boolean(
    touched && !error && (showValidWhenEmpty || value.trim().length > 0),
  );
  const hasError = Boolean(touched && error);

  return (
    <div>
      <label
        htmlFor={id}
        className="text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground/80 flex items-center justify-between"
      >
        <span>{label}</span>
        {isDirtyValid && (
          <span className="text-[10px] text-emerald-600 flex items-center gap-1 font-normal normal-case">
            <CheckCircle2 size={11} /> Valid
          </span>
        )}
      </label>
      <input
        id={id}
        required={required}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        placeholder={placeholder}
        className={`mt-2 w-full border-b bg-transparent px-1 py-3 text-sm font-normal normal-case tracking-normal text-foreground placeholder:text-muted-foreground outline-none transition-colors ${getFieldBorderClass(hasError, isDirtyValid)}`}
      />
      {hasError && (
        <p className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-red-600">
          <AlertCircle size={12} className="shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

const CONTACT_TOPICS = [
  "Textile & fabric sourcing",
  "Ethnic & contemporary fashion",
  "B2B wholesale & bulk clothing",
  "Private-label apparel production",
  "Sizing & custom tailoring",
  "Shipping & returns",
  "Other question",
];

export function ContactInquiryForm({
  values,
  touched,
  errors,
  errorMsg,
  loading,
  onChange,
  onBlur,
  onTopicChange,
  onSubmit,
}: {
  values: ContactFormValues;
  touched: Record<string, boolean>;
  errors: Record<string, string>;
  errorMsg: string;
  loading: boolean;
  onChange: (field: string, value: string) => void;
  onBlur: (field: string, value: string) => void;
  onTopicChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const msgHasError = Boolean(touched.message && errors.message);
  const msgValid = Boolean(touched.message && !errors.message && values.message.trim());

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="flex flex-col gap-5 border border-border bg-secondary p-6 md:p-8 rounded-xl shadow-sm"
    >
      {errorMsg && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          <AlertCircle size={15} className="shrink-0 text-red-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <ContactTextField
          id="contact-name"
          label="Your name *"
          required
          placeholder="Enter your full name"
          value={values.name}
          touched={touched.name}
          error={errors.name}
          onChange={(val) => onChange("name", val)}
          onBlur={() => onBlur("name", values.name)}
        />
        <ContactTextField
          id="contact-phone"
          label="Phone number (optional)"
          type="tel"
          placeholder="e.g. 9876543210"
          value={values.phone}
          touched={touched.phone}
          error={errors.phone}
          showValidWhenEmpty={false}
          onChange={(val) => onChange("phone", val)}
          onBlur={() => onBlur("phone", values.phone)}
        />
      </div>

      <ContactTextField
        id="contact-email"
        label="Email address *"
        type="email"
        required
        placeholder="you@example.com"
        value={values.email}
        touched={touched.email}
        error={errors.email}
        onChange={(val) => onChange("email", val)}
        onBlur={() => onBlur("email", values.email)}
      />

      <div>
        <label
          htmlFor="contact-topic"
          className="text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground/80"
        >
          Topic
        </label>
        <select
          id="contact-topic"
          value={values.topic}
          onChange={(event) => onTopicChange(event.target.value)}
          className="mt-2 w-full border-b border-input bg-transparent px-1 py-3 text-sm font-normal normal-case tracking-normal text-foreground outline-none focus:border-accent cursor-pointer"
        >
          {CONTACT_TOPICS.map((topic) => (
            <option key={topic} value={topic}>
              {topic}
            </option>
          ))}
        </select>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label
            htmlFor="contact-message"
            className="text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground/80"
          >
            How can we help? *
          </label>
          <span className="text-[10px] text-muted-foreground">
            {values.message.trim().length} / 3000 chars
          </span>
        </div>
        <textarea
          id="contact-message"
          required
          rows={4}
          value={values.message}
          onChange={(e) => onChange("message", e.target.value)}
          onBlur={() => onBlur("message", values.message)}
          placeholder="Tell us what you are looking for (minimum 10 characters)..."
          className={`mt-2 w-full border-b bg-transparent px-1 py-3 text-sm font-normal leading-relaxed normal-case tracking-normal text-foreground placeholder:text-muted-foreground outline-none transition-colors ${getFieldBorderClass(msgHasError, msgValid)}`}
        />
        {msgHasError && (
          <p className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-red-600">
            <AlertCircle size={12} className="shrink-0" />
            <span>{errors.message}</span>
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={loading}
        className="mt-2 inline-flex h-12 items-center justify-center gap-2 bg-primary px-6 text-[10px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-accent/90 disabled:opacity-60 rounded-lg shadow-sm"
      >
        {loading ? (
          <>
            Sending message <Loader2 size={14} className="animate-spin" />
          </>
        ) : (
          "Send message"
        )}
      </button>
    </form>
  );
}
