import { validateContactField, type ContactData } from "../../_libs/contactValidation.ts";
import nodemailer from "nodemailer";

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
