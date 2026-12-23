export const supportFields = ["firstName", "lastName", "email", "phone", "message", "terms"] as const;

export type SupportField = (typeof supportFields)[number];
export type SupportErrors = Partial<Record<SupportField, string>>;

export const supportLimits = { name: 60, email: 254, phone: 24, message: 2000 };

/** Checks the support form. The values are never stored or sent. */
export function validateSupport(data: FormData): SupportErrors {
  const text = (field: SupportField) => String(data.get(field) ?? "").trim();
  const errors: SupportErrors = {};

  if (!text("firstName")) errors.firstName = "Enter your first name.";
  if (!text("lastName")) errors.lastName = "Enter your last name.";

  if (!text("email")) errors.email = "Enter your email address.";
  else if (!/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(text("email"))) {
    errors.email = "Enter an email address like name@example.com.";
  }

  if (!text("phone")) errors.phone = "Enter your phone number.";
  else if (!/^\d{6,14}$/.test(text("phone").replace(/[\s().-]/g, ""))) {
    errors.phone = "Enter 6 to 14 digits, without the country code.";
  }

  if (!text("message")) errors.message = "Enter your message.";
  if (!data.get("terms")) errors.terms = "Agree to the terms to continue.";
  return errors;
}
