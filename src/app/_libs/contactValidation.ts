export interface ContactData {
  name: string;
  email: string;
  message: string;
}

export type ContactField = keyof ContactData;
export type ContactErrors = Partial<Record<ContactField, string>>;

export const contactFields: ContactField[] = ["name", "email", "message"];
export const contactFieldSettings: Record<ContactField, {
  label: string;
  limit: number;
  required: string;
}> = {
  name: { label: "Name", limit: 100, required: "Please enter your name." },
  email: { label: "Email address", limit: 254, required: "Enter your email address." },
  message: { label: "Message", limit: 5000, required: "Please enter a message." },
};

const localPartPattern = /^[a-zA-Z0-9!#$%&'*+/=?^_`{|}~.-]+$/;
const domainLabelPattern = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?$/;
const controlCharacters = /[\x00-\x1f\x7f]/;

function isValidEmail(value: string): boolean {
  if (controlCharacters.test(value)) return false;

  const parts = value.trim().split("@");
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  if (!local || local.length > 64 || !localPartPattern.test(local)) return false;
  if (local.startsWith(".") || local.endsWith(".") || local.includes("..")) {
    return false;
  }

  const labels = domain.split(".");
  return labels.length >= 2 && labels.every((label) =>
    label.length <= 63 && domainLabelPattern.test(label),
  );
}

export function validateContactField(
  field: ContactField,
  value: unknown,
): string | undefined {
  if (typeof value !== "string" || !value.trim()) {
    return contactFieldSettings[field].required;
  }

  if (value.length > contactFieldSettings[field].limit) {
    return `${contactFieldSettings[field].label} must be ${contactFieldSettings[field].limit} characters or fewer.`;
  }

  if (field === "email" && !isValidEmail(value)) {
    return "Enter a valid email address.";
  }

  return undefined;
}

export function validateContact(data: ContactData): ContactErrors {
  return contactFields.reduce<ContactErrors>((errors, field) => {
    const error = validateContactField(field, data[field]);
    if (error) errors[field] = error;
    return errors;
  }, {});
}
