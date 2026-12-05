"use client";

import { useState, type FormEvent } from "react";
import {
  ContactInfoColumn,
  ContactInquiryForm,
  ContactSuccessCard,
} from "@/components/storefront/contact-views";
import { apiFetch } from "@/src/lib/api/http-client";
import { validateContactField } from "@/src/lib/store/contact-form";

export function ContactPageClient() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [topic, setTopic] = useState("Textile & fabric sourcing");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  function handleBlur(field: string, value: string) {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({
      ...prev,
      [field]: validateContactField(field, value),
    }));
  }

  function handleChange(field: string, value: string) {
    if (field === "name") setName(value);
    else if (field === "email") setEmail(value);
    else if (field === "phone") setPhone(value);
    else if (field === "message") setMessage(value);

    if (touched[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: validateContactField(field, value),
      }));
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMsg("");

    const nextErrors = {
      name: validateContactField("name", name),
      email: validateContactField("email", email),
      phone: validateContactField("phone", phone),
      message: validateContactField("message", message),
    };

    setTouched({ name: true, email: true, phone: true, message: true });
    setErrors(nextErrors);

    if (
      nextErrors.name ||
      nextErrors.email ||
      nextErrors.phone ||
      nextErrors.message
    ) {
      setErrorMsg("Please correct the errors in the form before submitting.");
      return;
    }

    setLoading(true);
    try {
      const response = await apiFetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim() || null,
          topic,
          subject: topic,
          message: message.trim(),
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        setErrorMsg(
          errData?.error?.message ||
            "Unable to submit inquiry. Please check the fields and try again.",
        );
        return;
      }

      const data = await response.json().catch(() => null);
      if (!data?.success) {
        setErrorMsg(
          data?.error?.message ||
            "Unable to submit inquiry. Please check the fields and try again.",
        );
        return;
      }

      setSent(true);
    } catch {
      setErrorMsg(
        "Network error. Could not connect to support server. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setName("");
    setEmail("");
    setPhone("");
    setTopic("Textile & fabric sourcing");
    setMessage("");
    setSent(false);
    setErrorMsg("");
    setTouched({});
    setErrors({});
  }

  return (
    <section className="mx-auto grid max-w-6xl gap-12 px-5 py-12 pb-20 md:grid-cols-[.8fr_1.2fr] lg:px-8">
      <ContactInfoColumn />

      {sent ? (
        <ContactSuccessCard name={name} topic={topic} onReset={resetForm} />
      ) : (
        <ContactInquiryForm
          values={{ name, email, phone, topic, message }}
          touched={touched}
          errors={errors}
          errorMsg={errorMsg}
          loading={loading}
          onChange={handleChange}
          onBlur={handleBlur}
          onTopicChange={setTopic}
          onSubmit={submit}
        />
      )}
    </section>
  );
}
