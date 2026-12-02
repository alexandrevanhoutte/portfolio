export interface ContactData {
  name: string;
  email: string;
  message: string;
}

export type ContactField = keyof ContactData;
export type ContactErrors = Partial<Record<ContactField, string>>;

export const contactFields: ContactField[] = ["name", "email", "message"];
export const contactLimits: Record<ContactField, number> = {
  name: 100,
  email: 254,
  message: 5000,
};

export function validateContactField(
  field: ContactField,
  value: unknown,
): string | undefined {
  if (typeof value !== "string" || !value.trim()) {
    return field === "name"
      ? "Please enter your name."
      : field === "email"
        ? "Enter your email address."
        : "Please enter a message.";
  }

  if (value.length > contactLimits[field]) {
    return `${field === "email" ? "Email address" : field === "name" ? "Name" : "Message"} must be ${contactLimits[field]} characters or fewer.`;
  }

  if (
    field === "email" &&
    (!/^[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?\.)+[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?$/.test(value.trim()) ||
      /[\x00-\x1f\x7f]/.test(value))
  ) {
    return "Enter a valid email address.";
  }

  return undefined;
}

export function validateContact(data: Record<ContactField, unknown>): ContactErrors {
  return contactFields.reduce<ContactErrors>((errors, field) => {
    const error = validateContactField(field, data[field]);
    if (error) errors[field] = error;
    return errors;
  }, {});
}
