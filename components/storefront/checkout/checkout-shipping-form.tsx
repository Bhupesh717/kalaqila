"use client";

import { Loader2, LockKeyhole, MapPinCheck, ShieldCheck } from "lucide-react";
import type {
  CheckoutFieldErrors,
  CheckoutFieldName,
} from "@/src/lib/store/checkout-validation";
import type { IndianStateOption } from "@/src/lib/api/services/storefront-service";

function inputBorderClass(hasError?: string) {
  return hasError ? "border-accent bg-accent/10" : "border-input bg-white focus:border-primary";
}

type CheckoutShippingFormProps = {
  fullName: string;
  email: string;
  address: string;
  pinCode: string;
  stateCode: string;
  city: string;
  phone: string;
  states: IndianStateOption[];
  cities: string[];
  loadingCities: boolean;
  lookingUpPin: boolean;
  pinVerifiedInfo: string;
  pinLookupError: string;
  fieldErrors: CheckoutFieldErrors;
  onFullNameChange: (val: string) => void;
  onEmailChange: (val: string) => void;
  onAddressChange: (val: string) => void;
  onPinCodeChange: (digits: string) => void;
  onStateChange: (nextCode: string) => void;
  onCityChange: (val: string) => void;
  onPhoneChange: (cleaned: string) => void;
  onValidateField: (name: CheckoutFieldName, override?: string) => void;
};

function FieldErrorAlert({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <span role="alert" className="mt-1.5 block text-[11px] font-normal text-accent">
      {message}
    </span>
  );
}

function PinCodeInputField({
  pinCode,
  lookingUpPin,
  pinLookupError,
  pinVerifiedInfo,
  fieldError,
  onChange,
  onValidate,
}: {
  pinCode: string;
  lookingUpPin: boolean;
  pinLookupError: string;
  pinVerifiedInfo: string;
  fieldError?: string;
  onChange: (digits: string) => void;
  onValidate: (val?: string) => void;
}) {
  const errText = pinLookupError || fieldError;
  return (
    <label className="text-xs font-medium text-foreground/90">
      PIN code *
      <div className="relative mt-2">
        <input
          required
          inputMode="numeric"
          maxLength={6}
          autoComplete="postal-code"
          value={pinCode}
          aria-invalid={Boolean(errText)}
          onChange={(event) => {
            const digits = event.target.value.replace(/\D/g, "").slice(0, 6);
            onChange(digits);
            if (fieldError) onValidate(digits);
          }}
          onBlur={() => onValidate()}
          className={`w-full rounded-lg border px-3 py-3 pr-9 text-sm font-normal text-foreground outline-none ${inputBorderClass(errText)}`}
          placeholder="6-digit PIN (e.g. 302001)"
        />
        {lookingUpPin && (
          <Loader2
            size={15}
            className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-accent"
          />
        )}
      </div>
      {errText ? (
        <FieldErrorAlert message={errText} />
      ) : pinVerifiedInfo ? (
        <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-normal text-success">
          <MapPinCheck size={12} /> {pinVerifiedInfo}
        </span>
      ) : (
        <span className="mt-1.5 block text-[11px] font-normal text-muted-foreground">
          Enter 6-digit PIN to auto-fill State &amp; City
        </span>
      )}
    </label>
  );
}

function PaymentMethodSection() {
  return (
    <>
      <div className="mt-8 flex items-center gap-2 border-b border-border pb-4">
        <span className="flex size-7 items-center justify-center rounded-full bg-primary text-xs text-white">
          2
        </span>
        <h2 className="font-serif text-2xl">Payment method</h2>
      </div>
      <div className="mt-4">
        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-primary bg-background px-4 py-3.5 text-xs font-medium">
          <span className="flex items-center gap-2.5">
            <input
              type="radio"
              name="paymentMethod"
              value="Razorpay"
              checked
              readOnly
              className="accent-accent"
            />
            <ShieldCheck size={16} className="text-accent" />
            <span>
              Razorpay Secure Checkout{" "}
              <span className="text-muted-foreground font-normal">
                (UPI, Cards, Net Banking, Wallets)
              </span>
            </span>
          </span>
          <span className="shrink-0 rounded bg-accent/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-accent">
            256-bit SSL
          </span>
        </label>
      </div>
      <div className="mt-6 flex gap-3 border-t border-border pt-5 text-xs leading-5 text-muted-foreground">
        <LockKeyhole size={15} className="mt-0.5 shrink-0 text-emerald-600" />
        <p>
          Pay securely via Razorpay using Google Pay, PhonePe, Paytm, Credit/Debit Cards, Net
          Banking, or Wallets. Every transaction is verified cryptographically.
        </p>
      </div>
    </>
  );
}

export function CheckoutShippingForm(props: CheckoutShippingFormProps) {
  const { fieldErrors, onValidateField } = props;
  const cityPlaceholder = !props.stateCode
    ? "Select state first"
    : props.loadingCities
      ? "Loading cities..."
      : "Select city";

  return (
    <section className="rounded-2xl border border-border bg-white p-5 shadow-xs sm:p-7">
      <div className="flex items-center gap-2 border-b border-border pb-4">
        <span className="flex size-7 items-center justify-center rounded-full bg-primary text-xs text-white">
          1
        </span>
        <h2 className="font-serif text-2xl">Shipping details</h2>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="text-xs font-medium text-foreground/90">
          Full name *
          <input
            required
            autoComplete="name"
            value={props.fullName}
            aria-invalid={Boolean(fieldErrors.fullName)}
            onChange={(e) => {
              props.onFullNameChange(e.target.value);
              if (fieldErrors.fullName) onValidateField("fullName", e.target.value);
            }}
            onBlur={() => onValidateField("fullName")}
            className={`mt-2 w-full rounded-lg border px-3 py-3 text-sm font-normal text-foreground outline-none ${inputBorderClass(fieldErrors.fullName)}`}
            placeholder="Your full name"
          />
          <FieldErrorAlert message={fieldErrors.fullName} />
        </label>

        <label className="text-xs font-medium text-foreground/90">
          Email address *
          <input
            required
            type="email"
            autoComplete="email"
            value={props.email}
            aria-invalid={Boolean(fieldErrors.email)}
            onChange={(e) => {
              props.onEmailChange(e.target.value);
              if (fieldErrors.email) onValidateField("email", e.target.value);
            }}
            onBlur={() => onValidateField("email")}
            className={`mt-2 w-full rounded-lg border px-3 py-3 text-sm font-normal text-foreground outline-none ${inputBorderClass(fieldErrors.email)}`}
            placeholder="you@example.com"
          />
          <FieldErrorAlert message={fieldErrors.email} />
        </label>

        <label className="text-xs font-medium text-foreground/90 sm:col-span-2">
          Address *
          <input
            required
            autoComplete="street-address"
            value={props.address}
            aria-invalid={Boolean(fieldErrors.address)}
            onChange={(e) => {
              props.onAddressChange(e.target.value);
              if (fieldErrors.address) onValidateField("address", e.target.value);
            }}
            onBlur={() => onValidateField("address")}
            className={`mt-2 w-full rounded-lg border px-3 py-3 text-sm font-normal text-foreground outline-none ${inputBorderClass(fieldErrors.address)}`}
            placeholder="House / flat number, building and street"
          />
          <FieldErrorAlert message={fieldErrors.address} />
        </label>

        <PinCodeInputField
          pinCode={props.pinCode}
          lookingUpPin={props.lookingUpPin}
          pinLookupError={props.pinLookupError}
          pinVerifiedInfo={props.pinVerifiedInfo}
          fieldError={fieldErrors.pinCode}
          onChange={props.onPinCodeChange}
          onValidate={(val) => onValidateField("pinCode", val)}
        />

        <label className="text-xs font-medium text-foreground/90">
          State *
          <select
            required
            autoComplete="address-level1"
            value={props.stateCode}
            aria-invalid={Boolean(fieldErrors.stateCode)}
            onChange={(e) => props.onStateChange(e.target.value)}
            onBlur={() => onValidateField("stateCode")}
            className={`mt-2 w-full rounded-lg border px-3 py-3 text-sm font-normal text-foreground outline-none ${inputBorderClass(fieldErrors.stateCode)}`}
          >
            <option value="">Select state</option>
            {props.states.map((item) => (
              <option key={item.code} value={item.code}>
                {item.name}
              </option>
            ))}
          </select>
          <FieldErrorAlert message={fieldErrors.stateCode} />
        </label>

        <label className="text-xs font-medium text-foreground/90">
          City *
          <select
            required
            disabled={!props.stateCode || props.loadingCities}
            autoComplete="address-level2"
            value={props.city}
            aria-invalid={Boolean(fieldErrors.city)}
            onChange={(e) => {
              props.onCityChange(e.target.value);
              if (fieldErrors.city) onValidateField("city", e.target.value);
            }}
            onBlur={() => onValidateField("city")}
            className={`mt-2 w-full rounded-lg border px-3 py-3 text-sm font-normal text-foreground outline-none disabled:cursor-not-allowed disabled:bg-secondary/60 ${inputBorderClass(fieldErrors.city)}`}
          >
            <option value="">{cityPlaceholder}</option>
            {props.cities.map((cityName) => (
              <option key={cityName} value={cityName}>
                {cityName}
              </option>
            ))}
          </select>
          <FieldErrorAlert message={fieldErrors.city} />
        </label>

        <label className="text-xs font-medium text-foreground/90">
          Phone number *
          <input
            required
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={14}
            value={props.phone}
            aria-invalid={Boolean(fieldErrors.phone)}
            onChange={(e) => {
              const cleaned = e.target.value.replace(/[^+\d\s-]/g, "");
              props.onPhoneChange(cleaned);
              if (fieldErrors.phone) onValidateField("phone", cleaned);
            }}
            onBlur={() => onValidateField("phone")}
            className={`mt-2 w-full rounded-lg border px-3 py-3 text-sm font-normal text-foreground outline-none ${inputBorderClass(fieldErrors.phone)}`}
            placeholder="+91 98765 43210"
          />
          {fieldErrors.phone ? (
            <FieldErrorAlert message={fieldErrors.phone} />
          ) : (
            <span className="mt-1.5 block text-[11px] font-normal text-muted-foreground">
              10-digit Indian mobile number for courier updates
            </span>
          )}
        </label>
      </div>

      <PaymentMethodSection />
    </section>
  );
}
