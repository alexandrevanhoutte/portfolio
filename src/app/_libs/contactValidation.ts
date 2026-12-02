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

export const contactLabels: Record<ContactField, string> = {
  name: "Name",
  email: "Email address",
  message: "Message",
};

const requiredMessages: Record<ContactField, string> = {
  name: "Please enter your name.",
  email: "Enter your email address.",
  message: "Please enter a message.",
};

const localPartPattern = /^[a-zA-Z0-9!#$%&'*+/=?^_`{|}~.-]+$/;
const domainLabelPattern = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?$/;
const controlCharacters = /[\x00-\x1f\x7f]/;

function isValidEmail(value: string): boolean {
  if (controlCharacters.test(value)) return false;

  const parts = value.trim().split("@");
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  if (!local || !localPartPattern.test(local)) return false;
  if (local.startsWith(".") || local.endsWith(".") || local.includes("..")) {
    return false;
  }

  const labels = domain.split(".");
  return labels.length >= 2 && labels.every((label) => domainLabelPattern.test(label));
}

export function validateContactField(
  field: ContactField,
  value: unknown,
): string | undefined {
  if (typeof value !== "string" || !value.trim()) {
    return requiredMessages[field];
  }

  if (value.length > contactLimits[field]) {
    return `${contactLabels[field]} must be ${contactLimits[field]} characters or fewer.`;
  }

  if (field === "email" && !isValidEmail(value)) {
    return "Enter a valid email address.";
  }

  return undefined;
}

export function validateContact(data: Record<ContactField, unknown>):
  | { success: true; data: ContactData }
  | { success: false; errors: ContactErrors } {
  const errors = contactFields.reduce<ContactErrors>((errors, field) => {
    const error = validateContactField(field, data[field]);
    if (error) errors[field] = error;
    return errors;
  }, {});

  if (
    Object.keys(errors).length > 0 ||
    typeof data.name !== "string" ||
    typeof data.email !== "string" ||
    typeof data.message !== "string"
  ) {
    return { success: false, errors };
  }

  return {
    success: true,
    data: {
      name: data.name.trim(),
      email: data.email.trim(),
      message: data.message.trim(),
    },
  };
}
