import {
  contactFields,
  validateContact,
  validateContactField,
} from "../../_libs/contactValidation.ts";
import { randomUUID } from "node:crypto";
import nodemailer from "nodemailer";

const maxBodyBytes = 64 * 1024;

const smtpErrorCodes = new Set([
  "ECONNECTION", "ETIMEDOUT", "ESOCKET", "ETLS", "EAUTH", "EOAUTH2",
  "EENVELOPE", "EMESSAGE", "EPROTOCOL", "EDNS", "ESTREAM", "ECONFIG",
  "ECONNREFUSED", "ECONNRESET", "ENOTFOUND", "EAI_AGAIN",
]);
const smtpCommands = new Set([
  "CONN", "EHLO", "HELO", "STARTTLS", "AUTH", "AUTH PLAIN", "AUTH LOGIN",
  "MAIL FROM", "RCPT TO", "DATA", "QUIT",
]);

function smtpErrorMetadata(error: unknown): {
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
  if (
    typeof candidate.responseCode === "number" &&
    Number.isInteger(candidate.responseCode) &&
    candidate.responseCode >= 100 &&
    candidate.responseCode <= 599
  ) {
    metadata.responseCode = candidate.responseCode;
  }
  if (typeof candidate.command === "string" && smtpCommands.has(candidate.command)) {
    metadata.command = candidate.command;
  }
  return metadata;
}

export async function POST(request: Request): Promise<Response> {
  const requestId = randomUUID();
  function rejectRequest(message: string, status: number, reason: string): Response {
    console.warn(JSON.stringify({ event: "contact.validation_failed", requestId, status, reason }));
    return Response.json({ message }, { status });
  }

  const origin = request.headers.get("origin");
  if (
    (origin && origin !== new URL(request.url).origin) ||
    request.headers.get("sec-fetch-site") === "cross-site"
  ) {
    return rejectRequest("Request not allowed.", 403, "origin");
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!/^multipart\/form-data(?:\s*;|$)/i.test(contentType)) {
    return rejectRequest("Unsupported content type.", 415, "content_type");
  }

  const contentLength = request.headers.get("content-length");
  if (contentLength && /^\d+$/.test(contentLength) && Number(contentLength) > maxBodyBytes) {
    return rejectRequest("Request is too large.", 413, "body_too_large");
  }

  let formData: FormData;
  try {
    const reader = request.body?.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    if (reader) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > maxBodyBytes) {
          void reader.cancel().catch(() => {});
          return rejectRequest("Request is too large.", 413, "body_too_large");
        }
        chunks.push(value);
      }
    }
    const body = new Blob(chunks as BlobPart[]);
    formData = await new Response(body, {
      headers: { "content-type": contentType },
    }).formData();
  } catch {
    return rejectRequest("Invalid request body.", 400, "malformed_body");
  }

  if (
    [...formData.keys()].some((key) => !contactFields.includes(key as typeof contactFields[number])) ||
    contactFields.some((field) => formData.getAll(field).length !== 1)
  ) {
    return rejectRequest("Please check your contact details.", 400, "invalid_fields");
  }

  const data = {
    name: formData.get("name"),
    email: formData.get("email"),
    message: formData.get("message"),
  };
  if (Object.keys(validateContact(data)).length > 0) {
    return rejectRequest("Please check your contact details.", 400, "invalid_fields");
  }

  const username = process.env.NODEMAIL_EMAIL_USERNAME?.trim();
  const password = process.env.NODEMAIL_EMAIL_PASSWORD;
  const recipient = process.env.NODEMAIL_PERSONAL_EMAIL?.trim();
  const usernameInvalid = !username || Boolean(validateContactField("email", username));
  const passwordMissing = !password?.trim();
  const recipientInvalid = !recipient || Boolean(validateContactField("email", recipient));
  if (
    usernameInvalid || passwordMissing || recipientInvalid || !username || !password || !recipient
  ) {
    console.error(JSON.stringify({
      event: "contact.smtp_configuration_invalid",
      requestId,
      usernameInvalid,
      passwordMissing,
      recipientInvalid,
    }));
    return Response.json(
      { message: "The message could not be sent. Please try again later." },
      { status: 503 },
    );
  }

  const startedAt = performance.now();
  console.info(JSON.stringify({ event: "contact.delivery_attempt", requestId }));
  try {
    await nodemailer.createTransport({
      service: "gmail",
      auth: { user: username, pass: password },
    }).sendMail({
      from: username,
      to: recipient,
      replyTo: (data.email as string).trim(),
      subject: "Portfolio: New contact message",
      text: `Name: ${(data.name as string).trim()}\nEmail: ${(data.email as string).trim()}\n\nMessage:\n${(data.message as string).trim()}`,
    });
    console.info(JSON.stringify({
      event: "contact.delivery_succeeded",
      requestId,
      durationMs: Math.round(performance.now() - startedAt),
    }));
    return Response.json({ message: "The message has been sent." });
  } catch (error: unknown) {
    console.error(JSON.stringify({
      event: "contact.delivery_failed",
      requestId,
      durationMs: Math.round(performance.now() - startedAt),
      ...smtpErrorMetadata(error),
    }));
    return Response.json(
      { message: "The message could not be sent. Please try again later." },
      { status: 502 },
    );
  }
}
