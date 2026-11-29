export type ContactFormValues = {
  name: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
};

export function validateContactField(field: string, value: string): string {
  const trimmed = value.trim();
  if (field === "name") {
    if (!trimmed) return "Please enter your full name.";
    if (trimmed.length < 2) return "Name must be at least 2 characters.";
    if (trimmed.length > 120) return "Name cannot exceed 120 characters.";
    if (!/^[a-zA-Z\s.'-]+$/.test(trimmed)) {
      return "Name should only contain letters and standard characters.";
    }
    return "";
  }
  if (field === "email") {
    if (!trimmed) return "Please enter your email address.";
    if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(trimmed)) {
      return "Please enter a valid email address (e.g. name@example.com).";
    }
    return "";
  }
  if (field === "phone") {
    if (!trimmed) return "";
    const digits = trimmed.replace(/\D/g, "");
    if (digits.length === 10) {
      return /^[6-9]\d{9}$/.test(digits)
        ? ""
        : "Enter a valid 10-digit Indian mobile number (starts with 6-9).";
    }
    if (digits.length >= 7 && digits.length <= 15) return "";
    return "Please enter a valid 10-digit mobile number.";
  }
  if (field === "message") {
    if (!trimmed) return "Please tell us how we can help.";
    if (trimmed.length < 10) {
      return "Message must be at least 10 characters so we can assist you accurately.";
    }
    if (trimmed.length > 3000) return "Message cannot exceed 3,000 characters.";
    return "";
  }
  return "";
}
