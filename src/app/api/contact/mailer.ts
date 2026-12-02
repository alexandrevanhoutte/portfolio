import { validateContactField, type ContactData } from "../../_libs/contactValidation.ts";
import nodemailer from "nodemailer";

const smtpErrorCodes = new Set([
  "ECONNECTION", "ETIMEDOUT", "ESOCKET", "ETLS", "EAUTH", "EOAUTH2",
  "EENVELOPE", "EMESSAGE", "EPROTOCOL", "EDNS", "ESTREAM", "ECONFIG",
  "ECONNREFUSED", "ECONNRESET", "ENOTFOUND", "EAI_AGAIN",
]);
const smtpCommands = new Set([
  "CONN", "EHLO", "HELO", "STARTTLS", "AUTH", "AUTH PLAIN", "AUTH LOGIN",
  "MAIL FROM", "RCPT TO", "DATA", "QUIT",
]);

export function smtpErrorMetadata(error: unknown): {
  code?: string;
  responseCode?: number;
  command?: string;
} {
  if (typeof error !== "object" || error === null) return {};
  const candidate = error as Record<string, unknown>;
  const metadata: { code?: string; responseCode?: number; command?: string } = {};
  if (typeof candidate.code === "string" && smtpErrorCodes.has(candidate.code)) {
    metadata.code = candidate.code;
  }
  if (typeof candidate.responseCode === "number" && Number.isInteger(candidate.responseCode) &&
      candidate.responseCode >= 100 && candidate.responseCode <= 599) {
    metadata.responseCode = candidate.responseCode;
  }
  if (typeof candidate.command === "string" && smtpCommands.has(candidate.command)) {
    metadata.command = candidate.command;
  }
  return metadata;
}

interface SmtpConfig {
  username: string;
  password: string;
  recipient: string;
}

export function getSmtpConfig():
  | { success: true; config: SmtpConfig }
  | { success: false; usernameInvalid: boolean; passwordMissing: boolean; recipientInvalid: boolean } {
  const username = process.env.NODEMAIL_EMAIL_USERNAME?.trim() ?? "";
  const password = process.env.NODEMAIL_EMAIL_PASSWORD ?? "";
  const recipient = process.env.NODEMAIL_PERSONAL_EMAIL?.trim() ?? "";
  const usernameInvalid = Boolean(validateContactField("email", username));
  const passwordMissing = !password?.trim();
  const recipientInvalid = Boolean(validateContactField("email", recipient));

  if (usernameInvalid || passwordMissing || recipientInvalid) {
    return { success: false, usernameInvalid, passwordMissing, recipientInvalid };
  }
  return { success: true, config: { username, password, recipient } };
}

export async function sendContactMail(data: ContactData, config: SmtpConfig): Promise<void> {
  await nodemailer.createTransport({
    service: "gmail",
    auth: { user: config.username, pass: config.password },
    connectionTimeout: 5000,
    greetingTimeout: 5000,
    socketTimeout: 10000,
  }).sendMail({
    from: config.username,
    to: config.recipient,
    replyTo: data.email,
    subject: "Portfolio: New contact message",
    text: `Name: ${data.name}\nEmail: ${data.email}\n\nMessage:\n${data.message}`,
  });
}
